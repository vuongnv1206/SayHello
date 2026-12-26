import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser=await chromium.launch();
const origin=process.env.WEB_URL||"http://localhost:3000";
try {
  for(const width of [320,390,1440]){
    const page=await browser.newPage({viewport:{width,height:800},hasTouch:width<768,isMobile:width<768});
    page.setDefaultTimeout(12000);
    const requests=[];
    await page.route("**/api/ban-xem/**",route=>{
      const body=route.request().postDataJSON();
      requests.push(body.action);
      return route.fulfill({json:body.action==="stage"?{id:"test",version:"v",sources:[]}:{url:origin+"/preview/test/"}});
    });
    await page.addInitScript(()=>{
      if(window===window.top&&!localStorage.getItem("sayhello:nhap-thiep"))localStorage.setItem("sayhello:nhap-thiep",JSON.stringify({
        theme:"stitch",groom:"Quang",bride:"Mai",main:0,
        events:[{title:"Tiệc cưới",date:"2030-10-10T11:00",venue:"Hà Nội",address:"",lunar:""}],
      }));
    });
    await page.goto(origin+"/tao-thiep/");
    const button=name=>page.getByRole("button",{name,exact:true});
    const open=async()=>{
      await button("Xem thử").click();
      await button("Chia sẻ bản xem thử").click();
    };
    const stale=page.getByText(/vẫn mở bản cũ/);
    await open();
    await button("Tạo link và QR").click();
    await page.getByText(/Hết hạn lúc/).waitFor();
    assert.equal(await stale.count(),0);
    await button("Đóng bản chia sẻ").click();
    await button("Quay lại sửa").click();
    await button("Nội dung").click();
    await page.getByLabel("Chú rể",{exact:true}).fill("Đăng Minh");
    await button("Đóng").click();
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep")).groom==="Đăng Minh");
    await page.reload();
    await open();
    await stale.waitFor();
    assert.deepEqual(requests,["stage","commit"]);
    await button("Cập nhật link").click();
    await page.getByText(/Đã cập nhật\. Tải lại/).waitFor();
    assert.equal(await stale.count(),0);
    assert.deepEqual(requests,["stage","commit","stage","commit"]);
    assert.doesNotMatch(await page.evaluate(()=>localStorage.getItem("sayhello:preview:draft")),/Đăng Minh|Hà Nội/);
    await page.evaluate(()=>{
      const key="sayhello:preview:draft";
      const saved=JSON.parse(localStorage.getItem(key));
      saved.expires=Date.now()+60000;
      localStorage.setItem(key,JSON.stringify(saved));
    });
    await page.clock.install();
    await page.reload();
    await open();
    await page.getByText(/Hết hạn lúc/).waitFor();
    await page.clock.fastForward(5000);
    assert.equal(await stale.count(),0);
    await page.clock.fastForward(60000);
    await button("Tạo link và QR").waitFor();
    assert.equal(await button("Chép link").count(),0);
    assert.equal(requests.length,4);
    console.log("PASS preview update notice",width);
    await page.close();
  }
} finally {await browser.close();}
