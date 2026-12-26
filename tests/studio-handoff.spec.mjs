import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const url = new URL("/tao-thiep/", process.env.WEB_URL || "http://localhost:3000");
  await page.goto(url.href, { waitUntil: "domcontentloaded" });
  await page.getByRole("navigation", { name: "Công cụ chỉnh thiệp" }).waitFor();
  const first = { title: "Lễ vu quy", date: "2030-01-01T08:00", venue: "Hà Nội", address: "", lunar: "" };
  const main = { ...first, title: "Tiệc cưới", date: "2030-01-02T18:30", venue: "Huế" };
  await page.evaluate((events) => {
    localStorage.setItem("sayhello:nhap-thiep", JSON.stringify({
      theme: "stitch", groom: "Nam", bride: "An", main: 1, events,
    }));
  }, [first, main]);
  await page.goto(url.href + "?mau=botanical-pressed-wildflower&chu=Minh&ngay=2030-02-14&keep=1");
  await page.waitForFunction(() => !location.search.includes("mau="));
  assert.equal(new URL(page.url()).search, "?keep=1");
  const draft = () => page.evaluate(() => JSON.parse(localStorage.getItem("sayhello:nhap-thiep")));
  const saved = await draft();
  assert.equal(saved.theme, "botanical-pressed-wildflower");
  assert.equal(saved.groom, "Minh");
  assert.equal(saved.bride, "An");
  assert.equal(saved.main, 1);
  assert.deepEqual(saved.events[0], first);
  assert.equal(saved.events[1].date, "2030-02-14T18:30");
  assert.equal(saved.events[1].venue, main.venue);
  assert.equal(saved.events[1].title, main.title);
  const dock = page.getByRole("navigation", { name: "Công cụ chỉnh thiệp" });
  await dock.getByText("Nội dung").click();
  await page.getByLabel("Chú rể", { exact: true }).fill("Quang");
  await page.reload();
  await dock.waitFor();
  assert.equal((await draft()).groom, "Quang");
  const frame = page.locator('iframe[title^="Bản thảo"]:visible').first().contentFrame();
  const date = frame.locator(".bf-date.is-main");
  await date.waitFor({ state: "attached" });
  await page.getByRole("button", { name: "Mở thiệp", exact: true }).click();
  await date.locator("p").first().click();
  await page.getByRole("dialog", { name: "Chỉnh ngày và giờ cưới" }).waitFor();
  console.log("PASS gallery handoff, two events, reload and Botanical date");
  const demo = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await demo.goto(new URL("/thu/stitch/?chu=An&dau=Mai&k=Lan", url).href, { waitUntil: "domcontentloaded" });
  await demo.locator(".sh-gate [data-skip]").click();
  await demo.locator("html.sh-open").waitFor();
  await demo.evaluate(() => scrollTo({ top: 540, behavior: "instant" }));
  const y = await demo.evaluate(() => scrollY);
  assert.ok(y > 100);
  await demo.getByRole("link", { name: "Dùng mẫu này" }).click();
  await demo.getByRole("button", { name: "Xem bìa", exact: true }).waitFor();
  const invitation = demo.locator('iframe[title^="Bản thảo"]').first().contentFrame();
  await invitation.locator("html.sh-open").waitFor();
  const actual = await invitation.locator("html").evaluate(el => el.ownerDocument.defaultView.scrollY);
  assert.ok(Math.abs(actual - y) < 4, `Expected scroll ${y}, got ${actual}`);
  assert.equal(await invitation.getByRole("link", { name: "Dùng mẫu này" }).count(), 0);
  await demo.waitForFunction(() => localStorage.getItem("sayhello:nhap-thiep"));
  const resumed = await demo.evaluate(() => JSON.parse(localStorage.getItem("sayhello:nhap-thiep")));
  assert.deepEqual([resumed.theme, resumed.groom, resumed.bride, resumed.guest], ["stitch", "An", "Mai", "Lan"]);
  console.log("PASS mobile demo to Studio with open card, scroll, couple and guest");
} finally {
  await browser.close();
}
