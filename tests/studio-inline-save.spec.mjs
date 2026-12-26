import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  for (const width of [320,390,1440]) {
    const page=await browser.newPage({viewport:{width,height:800},isMobile:width<768,hasTouch:width<768});
    page.setDefaultTimeout(10000);
    await page.addInitScript(()=>{
      if(window===window.top && !localStorage.getItem("sayhello:nhap-thiep"))
        localStorage.setItem("sayhello:nhap-thiep",JSON.stringify({theme:"stitch",groom:"An",bride:"Mai",main:0,
          events:[{title:"Vu quy",date:"2030-12-10T11:00",venue:"Nhà hàng",address:"Hà Nội",lunar:""}]}));
    });
    await page.goto((process.env.WEB_URL || "http://localhost:3000")+"/tao-thiep/?mau=stitch&mo=1");
    const frame=page.frameLocator("iframe.pointer-events-auto");
    const tap=el=>width<768?el.tap():el.click();
    const heading=frame.locator("html.sh-open #lich h2").first();
    await page.evaluate(()=>{
      window.edits=[];
      window.addEventListener("message",e=>{
        if(e.data?.type==="sh-studio:inline-edit") window.edits.push(e.data.field);
      });
    });
    await tap(heading);
    const title=frame.locator("html.sh-open #lich [data-ev='0'] h3");
    const field=page.getByRole("textbox",{name:"Tên buổi lễ",exact:true});
    for(const value of ["Lễ gia tiên","Tiệc tân hôn"]) {
      await tap(title);
      await field.waitFor();
      assert.equal(await field.getAttribute("maxlength"),"40");
      await field.fill(value);
      await field.press("Enter");
      await field.waitFor({state:"detached"});
      await page.waitForFunction(value=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep")).events[0].title===value,value);
    }
    assert.equal(await heading.innerText().then(s=>s.toLowerCase()),"lịch lễ");
    assert.deepEqual(await page.evaluate(()=>window.edits),["eventTitle","eventTitle"]);
    await page.reload();
    const restored=frame.locator("#lich [data-ev='0'] h3");
    await restored.waitFor({state:"attached"});
    assert.equal(await restored.textContent(),"Tiệc tân hôn");
    console.log("PASS inline persistence",width);
    await page.close();
  }
} finally {await browser.close();}
