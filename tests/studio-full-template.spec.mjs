import { demoThemeId } from "../apps/web/src/lib/demo-cases.ts";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const origin = process.env.WEB_URL || "http://localhost:3000";
const registry = readFileSync("apps/web/src/lib/themes.generated.ts", "utf8");
const ids = [...registry.matchAll(/^  "([a-z0-9-]+)": \{$/gm)].map(match => match[1]);
assert.ok(ids.length > 0);
const failures = [];
for (const id of ids) {
  const demo = await fetch(origin + "/demo/" + id + "/");
  const html = await demo.text();
  const theme = demoThemeId(id);
  if (html.includes("/demo-studio.js")) assert.ok(html.includes('data-studio-theme="' + theme + '"'), id);
  const preview = (draftRoles, hasDraftPhotos = false) => fetch(origin + "/api/xem-thu/", {
    method: "POST", headers: { Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify({ theme, studio: true, groom: "Minh Tân", events: [{}], draftRoles, hasDraftPhotos }),
  });
  const [editor, personal, hidden] = await Promise.all([preview(""), preview("h", true), preview("", true)]);
  assert.ok(demo.ok && editor.ok && personal.ok && hidden.ok, theme);
  const inspect = html => ({
    scenes: [...html.matchAll(/\bdata-scene="([^"]+)"/g)].map(m => m[1]),
    // The couple order can swap portraits. QR notes include personalized names.
    images: [...html.matchAll(/<img\b[^>]*?\bsrc="([^"]+)"/g)]
      .map(m => m[1].replace(/&amp;addInfo=[^&]*/g, "")).sort(),
  });
  const expected = inspect(html);
  const actual = inspect(await editor.text());
  const uploaded = inspect(await personal.text());
  const empty = inspect(await hidden.text());
  assert.deepEqual(empty.images.filter(src => !src.startsWith("https://img.vietqr.io/") &&
    (expected.images.includes(src) || src.includes("/anh/draft-"))), [], theme + " shows photos after hiding all");
  assert.ok(uploaded.images.some(src => src.includes("/anh/draft-0/")), theme + " missing uploaded photo");
  assert.deepEqual(uploaded.images.filter(src => !src.startsWith("https://img.vietqr.io/") &&
    expected.images.includes(src)), [], theme + " still shows demo photos");
  if (JSON.stringify(expected) !== JSON.stringify(actual)) {
    failures.push({ theme, missing: expected.scenes.filter(id => !actual.scenes.includes(id)),
      images: [expected.images.length, actual.images.length] });
  }
}
assert.deepEqual(failures, []);
console.log("PASS full demo sections, images and replacement on first upload", ids.length);

for (const theme of ["phong-thu", "stitch", "hiyori-b"]) {
  const read = async (sectionLayout, extra = {}) => {
    const response = await fetch(origin + "/api/xem-thu/", {
      method: "POST", headers: { Origin: origin, "Content-Type": "application/json" },
      body: JSON.stringify({ theme, studio: true, events: [{}], sectionLayout, ...extra }),
    });
    assert.ok(response.ok);
    return response.text();
  };
  const unused = ["unused:album", "unused:chuyen", "unused:bia", "unused:rsvp"];
  const hidden = await read(unused);
  assert.match(hidden, /data-hidden-scene="album" data-auto-hidden="1"/, theme);
  assert.match(hidden, /data-scene="bia"/);
  const personal = {
    draftRoles: "haaaaaaaaaaaaaaa", hasDraftPhotos: true,
    vows: { story: [{ title: "Ngày mình gặp nhau", text: "Mùa xuân" }] },
  };
  const restored = await read(unused, personal);
  assert.match(restored, /data-scene="album"/, theme);
  if (theme !== "phong-thu") {
    assert.match(hidden, /data-hidden-scene="chuyen"/, theme);
    assert.match(restored, /data-scene="chuyen"/, theme);
    assert.match(restored, /Ngày mình gặp nhau/, theme);
  }
  const manual = await read([...unused, "hide:album"], personal);
  assert.doesNotMatch(manual, /data-scene="album"/, theme);
  assert.match(manual, /data-hidden-scene="album" data-auto-hidden="0"/, theme);
}
console.log("PASS automatic restoration and manual overrides");

const {chromium} = await import("playwright");
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {});
try {
  for (const [id,width] of [["vows",320],["hiyori-b",390],["stitch",1440]]) {
    const page = await browser.newPage({viewport:{width,height:844}});
    page.setDefaultTimeout(12000);
    await page.goto(origin+"/demo/"+id+"/",{waitUntil:"domcontentloaded"});
    const scenes = nodes=>nodes.map(node=>node.dataset.scene);
    const expected = await page.locator("[data-scene]").evaluateAll(scenes);
    assert.ok(expected.length>1,id);
    await page.getByRole("link",{name:"Dùng mẫu này"}).click();
    await page.waitForURL("**/tao-thiep/**",{waitUntil:"domcontentloaded"});
    assert.equal(new URL(page.url()).searchParams.get("mau"),demoThemeId(id));
    const content = page.frameLocator("iframe.pointer-events-auto").locator("[data-scene]");
    await content.first().waitFor({state:"attached"});
    assert.deepEqual(await content.evaluateAll(scenes),expected,id);
    await page.close();
    console.log("PASS demo to Studio",id,width);
  }
} finally { await browser.close(); }
