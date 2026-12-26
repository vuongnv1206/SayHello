import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  for (const width of [320, 390, 1440]) {
    const page = await browser.newPage({viewport:{width:width===320?1440:390,height:844}});
    page.setDefaultTimeout(10000);
    await page.addInitScript(() => {
      if (window === top) localStorage.setItem("sayhello:nhap-thiep",JSON.stringify({
        theme:"hiyori-b",groom:"Quang",bride:"Như",accepting:true,
        events:[{title:"Tiệc cưới",date:"2030-02-14T18:30",venue:"Nhà riêng",address:"",lunar:""}]
      }));
    });
    await page.route("**/api/xem-thu/",async route=>{
      if (!route.request().postDataJSON().guestPreview) return route.continue();
      await route.fulfill({contentType:"text/html",body:`<!doctype html>
      <style>@media (width:${width}px){p{overflow:hidden;width:5px;white-space:nowrap}}</style>
      <body><p>Quang</p><img src="/api/thiep/not-found/anh/missing/">
      <script type="application/json" id="sh-data">{"simulate":true,"accepting":true}</script>
      <script>parent.reviewRan=true</script></body>`});
    });
    await page.goto(process.env.WEB_URL+"/tao-thiep/",{waitUntil:"domcontentloaded"});
    await page.getByRole("button",{name:/^(Lưu & gửi|Gửi)$/}).click();
    const note=page.getByText(/Kiểm tra dòng/);
    await note.waitFor();
    assert.match(await note.innerText(),width===1440?/máy tính/:/điện thoại/);
    await page.getByText(/Có ảnh chưa tải/).waitFor();
    await page.getByText(/chưa thấy biểu mẫu/).waitFor();
    assert.equal(await page.evaluate(()=>window.reviewRan),undefined);
    assert.equal(await page.locator('iframe[sandbox="allow-same-origin"]').count(),0);
    if (width === 390) {
      await page.keyboard.press("Escape");
      await page.unroute("**/api/xem-thu/");
      const rendered = page.waitForResponse(res => res.url().endsWith("/api/xem-thu/") && res.request().postDataJSON().guestPreview);
      await page.getByRole("button",{name:/^(Lưu & gửi|Gửi)$/}).click();
      assert.equal((await rendered).status(),200);
      await page.waitForFunction(()=>document.querySelector('iframe[sandbox="allow-same-origin"]')===null);
      await page.waitForTimeout(600);
      assert.equal(await page.locator('iframe[sandbox="allow-same-origin"]').count(),0);
      assert.equal(await page.getByRole("dialog").locator("ul[role=status]").count(),0,await page.getByRole("dialog").innerText());
      console.log("PASS real guest markup, no warnings");
    }
    await page.close();
    console.log("PASS publish review",width);
  }
} finally { await browser.close(); }
