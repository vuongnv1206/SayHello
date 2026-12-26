import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser=await chromium.launch();
try {
  for(const width of [320,390,1440]){
    const page=await browser.newPage({viewport:{width,height:width===320?568:844},hasTouch:width<768,isMobile:width<768});
    page.setDefaultTimeout(10000);
    const requests=[];
    await page.route("**/api/ban-xem/**",route=>{requests.push(route.request().url());return route.abort();});
    await page.addInitScript(()=>{
      if(window===window.top) localStorage.setItem("sayhello:nhap-thiep",JSON.stringify({
        theme:"stitch",groom:"An",bride:"",main:0,
        events:[{title:"Tiệc cưới",date:"2030-10-10T11:00",venue:"Hà Nội",address:"",lunar:""}],
      }));
    });
    await page.goto((process.env.WEB_URL||"http://localhost:3000")+"/tao-thiep/");
    const button=name=>page.getByRole("button",{name,exact:true});
    await button("Xem thử").click();
    await button("Chia sẻ bản xem thử").click();
    const share=page.getByRole("dialog",{name:"Chia sẻ bản xem thử"});
    const quick=page.getByRole("dialog",{name:"Hoàn thiện nhanh"});
    for(const fill of [false,true]){
      await share.getByRole("button",{name:"Hoàn thiện nhanh"}).click();
      await quick.waitFor();
      assert.equal(await quick.getByRole("textbox").count(),1);
      if(fill) await quick.getByLabel("Cô dâu",{exact:true}).fill("Hà");
      await quick.getByRole("button",{name:fill?"Xong":"Đóng",exact:true}).click();
      await share.waitFor();
    }
    await button("Tạo link và QR").waitFor();
    assert.ok(await button("Tạo link và QR").isEnabled());
    await button("Đóng bản chia sẻ").click();
    await page.locator('iframe.pointer-events-auto[data-guest-preview="true"]').waitFor();
    await button("Quay lại sửa").click();
    assert.deepEqual(requests,[]);
    console.log("PASS complete before sharing",width);
    await page.close();
  }
} finally { await browser.close(); }
