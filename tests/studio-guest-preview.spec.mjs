import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";

const origin = process.env.WEB_URL || "http://localhost:3000";
const registry = readFileSync("apps/web/src/lib/themes.generated.ts", "utf8");
const ids = [...registry.matchAll(/^  "([a-z0-9-]+)": \{$/gm)].map(match => match[1]);
assert.ok(ids.length);
const draft = {
  theme: "hiyori-b", groom: "Quang", bride: "Như", accepting: false,
  events: [{ title: "Tiệc cưới", date: "2030-02-14T18:30", venue: "Nhà riêng", address: "", lunar: "" }],
};
const preview = (fields = {}) => fetch(origin + "/api/xem-thu/", {
  method: "POST", headers: { Origin: origin, "Content-Type": "application/json" },
  body: JSON.stringify({ ...draft, guestPreview: true, ...fields }),
});
assert.equal((await preview({ bride: "" })).status, 400);
for (const theme of ids) {
  const response = await preview({ theme });
  const html = await response.text();
  assert.ok(!html.includes("sh-editor-targets"), theme);
  assert.equal(response.status, 200, theme + " " + html.slice(0, 120));
  const data = JSON.parse(html.match(/id="sh-data">([^<]+)<\/script>/)[1]);
  assert.equal(data.simulate, true);
  assert.equal(data.accepting, false);
  assert.equal(data.apiUrl, "");
  assert.equal(data.sheetUrl, "");
  assert.deepEqual(data.photos, [], theme);
  assert.doesNotMatch(html, /<img\b[^>]*\bsrc="[^"]+"/, theme);
  assert.deepEqual(data.accounts, [], theme);
  assert.ok(!data.slug.startsWith("demo-"));
  assert.ok(!html.includes("img.vietqr.io/image/"), theme);
  const single = await preview({theme,draftRoles:"h",hasDraftPhotos:true});
  assert.equal(single.status,200,theme);
  const singleHtml = await single.text();
  const sources = [...singleHtml.matchAll(/<img\b[^>]*?\bsrc="([^"]+)"/g)].map(match=>match[1]);
  assert.ok(sources.length && sources.every(src=>src==="/api/thiep/xem-thu/anh/draft-0/"),theme);
  const singleData = JSON.parse(singleHtml.match(/id="sh-data">([^<]+)<\/script>/)[1]);
  assert.ok(singleData.photos.every(src=>src==="/api/thiep/xem-thu/anh/draft-0/"),theme);
}
console.log("PASS guest data and isolated replies", ids.length);

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await page.addInitScript(draft => {
    if (window !== top) return;
    localStorage.setItem("sayhello:nhap-thiep", JSON.stringify(draft));
  }, draft);
  await page.goto(origin + "/tao-thiep/", { waitUntil: "domcontentloaded" });
  const active = page.locator("iframe.pointer-events-auto").contentFrame();
  const button = name => page.getByRole("button", { name, exact: true });
  await active.locator(".hy-art img").first().waitFor({ state: "attached" });
  await button("Mở thiệp").click();
  await active.locator("html.sh-open").waitFor();
  const position = await active.locator("html").evaluate(el => {
    const frame = el.ownerDocument.defaultView;
    frame.scrollTo({ top: 460, behavior: "instant" });
    return frame.scrollY;
  });
  assert.ok(position > 100);
  await button("Xem thử").click();
  await active.locator("html.sh-readonly.sh-open").waitFor();
  assert.equal(await active.locator("img").count(), 0);
  await active.locator("html").evaluate(async el => {
    el.ownerDocument.defaultView.scrollTo({ top: 0, behavior: "instant" });
    const backend = el.ownerDocument.defaultView.__sayhello.backend;
    await backend.send({ type: "wish", name: "An", message: "Tin thử" });
    if ((await backend.wishes())[0]?.message !== "Tin thử") throw Error("Missing simulation");
  });
  assert.equal(await page.evaluate(() => localStorage.getItem("sayhello:xem-thu")), null);
  await button("Quay lại sửa").click();
  await active.locator(".hy-art img").first().waitFor({ state: "attached" });
  await active.locator("html.sh-open").waitFor();
  const restored = await active.locator("html").evaluate(el => el.ownerDocument.defaultView.scrollY);
  assert.ok(Math.abs(restored - position) < 5, `Expected ${position}, got ${restored}`);
  console.log("PASS full editor → actual guest preview → open editor");
  const blank = await browser.newPage({ viewport: { width: 320, height: 568 }, isMobile: true });
  await blank.goto(origin + "/tao-thiep/?mau=stitch", { waitUntil: "domcontentloaded" });
  await blank.getByRole("button", { name: "Xem thử", exact: true }).click();
  const reminder = blank.getByRole("button", { name: /Đang xem mẫu/ });
  await reminder.waitFor();
  assert.ok(await reminder.evaluate(el => el.getBoundingClientRect().right <= innerWidth));
  await reminder.click();
  await blank.getByRole("dialog", { name: "Hoàn thiện nhanh" }).waitFor();
  console.log("PASS unfinished preview is labelled and opens only missing fields");
} finally {
  await browser.close();
}
