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

import sharp from "sharp";
import qrcode from "qrcode-generator";
const qr = qrcode(0,"M");
qr.addData("00020101021138540010A00000072701240006970436011000123456780208QRIBFTTA53037045802VN63046FD0");
qr.make();
const png = await sharp(Buffer.from(qr.createSvgTag(8,32))).png().toBuffer();
const accounts = [{who:"Tài khoản chung",bankCode:"VCB",number:"0012345678",name:"AN MAI"}];
const browser = await chromium.launch();
try {
  const page = await browser.newPage({reducedMotion:"reduce"});
  page.setDefaultTimeout(6000);
  let html, mode = "download";
  const url = origin+"/gift-test/?open=1&tier=lite";
  await page.route("**/*",route=>{
    const req = route.request();
    if (req.url() === url) return route.fulfill({contentType:"text/html",body:html});
    if (req.url().startsWith("https://img.vietqr.io/")) {
      if (mode==="error" || (mode==="manual" && req.resourceType()==="fetch")) return route.abort();
      return route.fulfill({contentType:"image/png",body:png,headers:{"Access-Control-Allow-Origin":"*"}});
    }
    return req.url().startsWith(origin+"/") ? route.continue() : route.abort();
  });
  const failures = [];
  const docs = new Map();
  for (const theme of ids) {
    const res = await preview({theme,accounts});
    assert.equal(res.status,200,theme);
    html = await res.text();
    docs.set(theme,html);
    const result = await page.evaluate(source=>{
      const doc = new DOMParser().parseFromString(source,"text/html");
      const images = [...doc.querySelectorAll('img[src*="img.vietqr.io"]')];
      return [images.length,images.every(img=>img.dataset.sh==="qr" && img.closest("details:not([open])") && !img.closest("summary")),
        !!doc.querySelector('[data-sh=copy][data-copy="0012345678"]')];
    },html);
    if (theme === "tin-hy") {
      assert.deepEqual(result,[0,true,false]);
      assert.ok(!html.includes(accounts[0].number));
      continue;
    }
    if (!result[0] || !result[1] || !result[2]) failures.push([theme,result]);
  }
  assert.deepEqual(failures,[]);
  console.log("PASS closed QR and copy",ids.length-1,"and announcement without QR");
  for (const width of [320,390,1440]) {
    await page.setViewportSize({width,height:850});
    for (const theme of ["dam-sen-v2","son-mai-vip","da-yen","phong-thu","stitch"]) {
      html = docs.get(theme);
      assert.ok(html,theme);
      mode = "download";
      await page.goto(url,{waitUntil:"domcontentloaded"});
      const image = page.locator("img[data-sh=qr]").first();
      await page.locator(".sh-qr-save").first().waitFor({state:"attached"});
      assert.equal(await image.isVisible(),false,theme);
      const open = async () => {
        await image.evaluate(el=>{
          for(let p=el.parentElement;p;p=p.parentElement) if(p.tagName==="DETAILS") p.open=true;
          el.scrollIntoView({block:"center"});
        });
      };
      await image.locator("xpath=ancestor::details[1]").locator("summary").first().click();
      const save = page.locator(".sh-qr-save").first();
      await save.waitFor();
      const rect = await image.boundingBox();
      assert.ok(rect && rect.width>100 && rect.width<=width,theme+" "+JSON.stringify(rect));
      const download = page.waitForEvent("download");
      await save.click();
      const file = await download;
      assert.equal(file.suggestedFilename(),"mung-cuoi.png");
      assert.deepEqual(readFileSync(await file.path()),png);
      if (theme==="phong-thu" && width===390) {
        mode="manual";
        await save.click();
        await page.getByText("Mở ảnh QR để lưu").waitFor();
        mode="error";
        await page.reload({waitUntil:"domcontentloaded"});
        await open();
        await page.getByText(/Chưa tải được mã QR/).first().waitFor();
        assert.equal(await save.isVisible(),false);
        assert.equal(await page.locator('[data-sh=copy]').first().isVisible(),true);
      }
    }
    console.log("PASS downloads",width);
  }
} finally {await browser.close();}
