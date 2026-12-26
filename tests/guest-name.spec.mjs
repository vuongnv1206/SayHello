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

const cases = new Map();
for (const theme of ids) {
  const res = await preview({theme,accepting:true,events:[{...draft.events[0],date:'2020-02-14T18:30'}]});
  assert.equal(res.status,200,theme);
  const html = await res.text();
  cases.set(theme,html);
  const count = (html.match(/data-guest data-fallback/g)||[]).length;
  assert.ok(count>0,theme);
}
const browser = await chromium.launch();
try {
  const guest = "Cô Hoa & Chú #1";
  const page = await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  page.setDefaultTimeout(6500);
  await page.route("**/*",route=>{
    const req = route.request();
    const url = new URL(req.url());
    if (url.pathname.startsWith("/test-name/")) return route.fulfill({
      contentType:"text/html",body:cases.get(url.pathname.split("/")[2])
    });
    if(url.origin!==origin || ['image','media','font'].includes(req.resourceType())) return route.abort();
    return route.continue();
  });
  const visit = async (theme,suffix) => {
    await page.goto(origin+"/test-name/"+theme+"/"+suffix,{waitUntil:"domcontentloaded"});
    await page.waitForFunction(()=>document.documentElement.classList.contains("sh-ready"));
  };
  for (const theme of ids) {
    await visit(theme,"?k="+encodeURIComponent(guest));
    const info = await page.evaluate(name=>({
      hits:[...document.querySelectorAll('[data-guest]')].filter(el=>el.textContent===name).length,
      forms:[...document.querySelectorAll('[data-guest-value]')].map(el=>el.value),
      timers:[...document.querySelectorAll('[data-sh=countdown]')].every(el=>el.classList.contains("is-done")),
    }),guest);
    assert.ok(info.hits>0 && info.hits<=2,theme+" "+info.hits);
    assert.ok(info.forms.length && info.forms.every(value=>value===guest),theme);
    assert.ok(info.timers,theme);
  }
  console.log("PASS after wedding, named links and forms",ids.length);
  await visit("phong-thu","?khach="+encodeURIComponent("  Cô   Hoa  "));
  assert.equal(await page.locator('[data-guest]').first().textContent(),"Cô Hoa");
  const opened = await page.evaluate(()=>window.__sayhello.opened);
  await page.evaluate(()=>window.__sayhello.open());
  await page.reload();
  await page.waitForFunction(()=>document.documentElement.classList.contains("sh-ready"));
  assert.equal(await page.evaluate(()=>window.__sayhello.opened),opened);
  await visit("stitch","?k="+encodeURIComponent("<b>X</b>\u202e"+"🌷".repeat(60)));
  const first = page.locator('[data-guest]').first();
  assert.equal(await first.textContent(),"<b>X</b>"+"🌷".repeat(52));
  assert.equal(await first.locator("b").count(),0);
  await visit("stitch","");
  assert.equal(await page.locator('[data-guest-value]').first().inputValue(),"");
} finally {await browser.close();}
