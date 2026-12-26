import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({args:['--enable-unsafe-swiftshader']});
try {
  for (const width of [320, 390, 1440]) {
    const page = await browser.newPage({viewport:{width:width===320?1440:390,height:844}});
    page.setDefaultTimeout(10000);
    let qrRequests = 0;
    await page.route("https://img.vietqr.io/**", route => { if (route.request().url().includes("9999999999")) qrRequests++; return route.abort(); });
    if (width !== 320) await page.route("**/studio-focus.js", route => route.fulfill({contentType:"text/javascript",
      body:"self.onmessage=({data})=>{data.close();self.postMessage({focus:50,faces:[{x:.5,y:.5,w:.2,h:.2},{x:.15,y:.5,w:.15,h:.15}]})}"}));
    await page.route("**/api/thiep/test/anh/cover/",route=>route.fulfill(width===320 ? {path:"packages/themes/bien-som/images/coast/bride.webp",contentType:"image/webp"} : {contentType:"image/svg+xml",
      body:'<svg xmlns="http://www.w3.org/2000/svg" width="640" height="320"><rect width="640" height="320" fill="white"/></svg>'}));
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "hardwareConcurrency", { value: 8 });
      Object.defineProperty(navigator, "deviceMemory", { value: 8 });
      if (window === top) localStorage.setItem("sayhello:nhap-thiep",JSON.stringify({
        theme:"hiyori-b",groom:"Quang",bride:"Như",accepting:true,
        thanks:"Cảm ơn bạn!\nHẹn gặp lại.",rsvpLead:"Mong nhận được hồi âm.",
        accounts:[{bankCode:"VCB",number:"0000000000",name:"TEST"},{bankCode:"",number:"",name:""}],
        main:1,
        events:[{title:"Lễ cưới",date:"2030-02-13T09:00",venue:"Tư gia",address:"Huế",lunar:""},
          {title:"Tiệc cưới",date:"2030-02-14T18:30",venue:"Nhà riêng",mapLink:"https://maps.app.goo.gl/ABC123",address:"Huế",lunar:""}]
      }));
    });
    await page.route("**/api/xem-thu/",async route=>{
      if (!route.request().postDataJSON().guestPreview) return route.continue();
      await route.fulfill({contentType:"text/html",body:`<!doctype html>
      <style>@media (width:${width}px){p{overflow:hidden;width:5px;white-space:nowrap}}</style>
      <body>
      <article data-ev="0"><p>Huế</p></article>
      <article data-ev="1"><p>Huế</p><p>Tiệc cưới</p></article>
      <p>Huế</p>
      <p><span class="split" aria-label="Quang"><span class="split-w"><span aria-hidden="true">Qu</span><span aria-hidden="true">ang</span></span></span></p>
      <p aria-hidden="true">Như</p>
      <p><span class="split" aria-label="Khác"><span aria-hidden="true">Như</span></span></p>
      <section data-scene="cam-on"><div style="height:21px;line-height:20px;overflow-y:hidden">${width===390?"Cảm ơn bạn!<br>Hẹn gặp lại.":"Cảm <em>ơn bạn!</em><br><strong>Hẹn <span>gặp lại.</span></strong>"}</div></section>
      <section data-scene="rsvp"><p>${width===390?"Mong nhận được hồi âm.":"Mong <span>nhận được</span> hồi âm."}</p></section>
      <div style="background:#fff"><span style="${width===320?"color:#ccc;background:#fff":width===390?"color:rgba(0,0,0,.35);background:rgba(255,255,255,.4)":"color:#222"}">Tư gia</span></div>
      <div style="height:22px;line-height:20px;overflow:hidden">Buổi lễ<br><span>Nhà riêng</span></div>
      <div style="background:linear-gradient(135deg,#111 0%,#222 100%)"><span style="color:${width===1440?"#333":"white"}">Huế</span></div>
      <img data-contrast-photo="personal" src="/api/thiep/test/anh/cover/" style="position:absolute;left:0;top:100px;width:200px;height:${width===320?32:200}px;object-fit:cover">
      <span style="position:absolute;left:90px;top:190px">Như</span><img src="/api/thiep/not-found/anh/missing/">
      <a data-evs="0" href="https://maps.app.goo.gl/ABC123">Sai buổi</a>
      <img data-sh="qr" src="https://img.vietqr.io/image/VCB-9999999999-qr_only.png?accountName=TEST">
      <script type="application/json" id="sh-data">{"simulate":true,"accepting":true,"date":"2030-02-13T09:00:00+07:00","accounts":[{"who":"Chú rể","bankCode":"VCB","number":"0000000000","name":"TEST"}]}</script>
      <script>parent.reviewRan=true</script></body>`});
    });
    await page.goto(process.env.WEB_URL+"/tao-thiep/"+(width===390?"":"?thuCanAnh=1"),{waitUntil:"domcontentloaded"});
    await page.getByRole("button",{name:/^(Lưu & gửi|Gửi)$/}).click();
    const note=page.getByText(/Kiểm tra dòng “Quang”/);
    await note.waitFor();
    assert.equal(await page.getByText(/Kiểm tra dòng “Như”/).count(),0);
    assert.match(await note.innerText(),width===1440?/máy tính/:/điện thoại/);
    assert.match(await page.getByText(/Kiểm tra dòng “Nhà riêng”/).innerText(),/điện thoại và máy tính/);
    assert.match(await page.getByText(/Kiểm tra dòng “Lời cảm ơn”/).innerText(),/điện thoại và máy tính/);
    assert.match(await page.getByText(/Kiểm tra dòng “Lời mời xác nhận”/).innerText(),width===1440?/máy tính/:/điện thoại/);
    assert.equal(await page.getByText(/Chữ trên nền màu/).count(),1);
    assert.equal(await page.getByText(/cắt khuôn mặt/).count(),width===390?0:1);
    assert.equal(await page.getByText(/che khuôn mặt/).count(),width===1440?1:0);
    await page.getByText(/Có ảnh chưa tải/).waitFor();
    await page.getByText(/chưa thấy biểu mẫu/).waitFor();
    await page.getByText(/Ngày giờ trên thiệp/).waitFor();
    await page.getByText(/chỉ đường của buổi 2/).waitFor();
    await page.getByText(/Mã QR chưa khớp/).waitFor();
    assert.doesNotMatch(await page.getByRole("dialog").innerText(),/0000000000|9999999999/);
    assert.equal(await page.evaluate(()=>window.reviewRan),undefined);
    assert.equal(await page.locator('iframe[sandbox="allow-same-origin"]').count(),0);
    const back = page.getByRole("button",{name:/Về mục Gửi/});
    await page.getByText(/Kiểm tra dòng “Lời cảm ơn”/).click();
    const thanks = page.getByRole("dialog").getByRole("textbox",{name:"Lời cảm ơn",exact:true});
    await thanks.waitFor();
    assert.ok(await thanks.evaluate(el=>el===document.activeElement));
    assert.ok(await back.evaluate(el=>{const rect=el.getBoundingClientRect();return rect.top>=0 && rect.bottom<=innerHeight;}));
    await thanks.fill("Cảm ơn cả nhà.");
    await back.click();
    await page.getByText(/chỉ đường của buổi 2/).waitFor();
    assert.equal(await page.getByText(/Kiểm tra dòng “Lời cảm ơn”/).count(),0);
    const dialog=page.getByRole("dialog");
    const sharedAddress=dialog.getByText(/Kiểm tra dòng “Huế” có thể/);
    assert.equal(await sharedAddress.evaluate(el=>el.closest("button")===null),true);
    for (const [index,venue] of [[1,"Tư gia"],[2,"Nhà riêng"]]) {
      await dialog.getByRole("button",{name:new RegExp("Kiểm tra dòng “Huế” ở buổi "+index)}).click();
      const address=dialog.getByPlaceholder("Địa chỉ chi tiết (tuỳ chọn)");
      await address.waitFor();
      assert.ok(await address.evaluate(el=>el===document.activeElement));
      assert.equal(await dialog.getByPlaceholder("Địa điểm",{exact:true}).inputValue(),venue);
      await back.click();
    }
    await dialog.getByText(/Kiểm tra dòng “Tiệc cưới” ở buổi 2/).click();
    assert.ok(await dialog.getByPlaceholder("Tên buổi lễ").evaluate(el=>el===document.activeElement));
    await back.click();
    await page.getByText(/chỉ đường của buổi 2/).click();
    assert.equal(await page.getByPlaceholder("Địa điểm",{exact:true}).inputValue(),"Nhà riêng");
    await back.click();
    await page.getByText(/Mã QR chưa khớp/).click();
    await page.getByRole("heading",{name:"Mừng cưới",exact:true}).first().waitFor();
    await back.click();
    await note.click();
    assert.ok(await page.getByRole("dialog").getByRole("textbox",{name:"Chú rể",exact:true}).evaluate(el=>el===document.activeElement));
    await back.click();
    await note.waitFor();
    if (width === 390) {
      await page.keyboard.press("Escape");
      await page.unroute("**/api/xem-thu/");
      const rendered = page.waitForResponse(res => res.url().endsWith("/api/xem-thu/") && res.request().postDataJSON().guestPreview);
      await page.getByRole("button",{name:/^(Lưu & gửi|Gửi)$/}).click();
      const result=await rendered;
      assert.equal(result.status(),200);
      const html=await result.text();
      assert.ok(html.includes("VCB-0000000000-qr_only.png"));
      assert.ok(html.includes('data-evs="1" href="https://maps.app.goo.gl/ABC123"'));
      await page.waitForFunction(()=>document.querySelector('iframe[sandbox="allow-same-origin"]')===null);
      await page.waitForTimeout(600);
      assert.equal(await page.locator('iframe[sandbox="allow-same-origin"]').count(),0);
      assert.equal(await page.getByRole("dialog").locator("ul[role=status]").count(),0,await page.getByRole("dialog").innerText());
      console.log("PASS real guest markup, no warnings");
      const request=page.waitForRequest(req=>req.url().endsWith("/api/xem-thu/anh/"));
      await page.getByText("Xem và tải ảnh thiệp").click();
      const data=(await request).postDataJSON();
      assert.equal(data.accounts,undefined);
      assert.equal(data.guest,undefined);
      assert.equal(data.main,1);
      await page.getByAltText("Ảnh xem trước đường dẫn").waitFor();
      await page.getByRole("button",{name:"Thiệp ảnh dọc"}).click();
      const download=page.waitForEvent("download");
      await page.getByRole("link",{name:/1080 × 1350/}).click();
      assert.equal((await download).suggestedFilename(),"thiep-cuoi-doc.png");
      const bounds=await page.getByAltText("Thiệp ảnh dọc").boundingBox();
      assert.ok(bounds.x>=0 && bounds.x+bounds.width<=390);
      console.log("PASS mobile draft PNG download");
    }
    assert.equal(qrRequests,0,"The audit must not fetch the mismatched QR");
    await page.close();
    console.log("PASS publish review",width);
  }
  for (const theme of ["exhibit","botanical-pressed-wildflower","stitch","heritage","hiyori-b","vows","tin-hy"]) {
    const page = await browser.newPage({viewport:{width:390,height:844}});
    page.setDefaultTimeout(15000);
    await page.addInitScript(theme=>{
      if (window===top) localStorage.setItem("sayhello:nhap-thiep",JSON.stringify({
        theme,groom:"Quang",bride:"Như",accepting:true,main:0,
        thanks:"Cảm ơn bạn!\nHẹn gặp lại.",rsvpLead:"Mong nhận được hồi âm.",
        events:[{title:"Tiệc cưới",date:"2030-02-14T18:30",venue:"Nhà riêng",address:"Huế",lunar:""}],
      }));
    },theme);
    await page.goto(process.env.WEB_URL+"/tao-thiep/",{waitUntil:"domcontentloaded"});
    await page.evaluate(()=>{
      const observer = new MutationObserver(records=>{
        if (records.some(record=>[...record.removedNodes].some(node=>node.matches?.('iframe[sandbox="allow-same-origin"]')))) {
          window.reviewDone = true;
          observer.disconnect();
        }
      });
      observer.observe(document.body,{childList:true});
    });
    const rendered=page.waitForResponse(res=>res.url().endsWith("/api/xem-thu/") && res.request().postDataJSON().guestPreview);
    await page.getByRole("button",{name:/^(Lưu & gửi|Gửi)$/}).click();
    const result = await rendered;
    assert.equal(result.request().postDataJSON().theme,theme);
    assert.equal(result.status(),200);
    if (theme==="tin-hy") {
      assert.match(await result.text(),/form[^>]+data-sh="wish"/);
      await page.getByText("Nhận lời chúc",{exact:true}).waitFor({state:"attached"});
    }
    await page.waitForFunction(()=>window.reviewDone);
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    assert.deepEqual(await page.getByRole("dialog").locator("ul[role=status]").allTextContents(),[],theme);
    await page.close();
    console.log("PASS real publish review",theme);
  }
} finally { await browser.close(); }
