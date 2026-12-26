import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser=await chromium.launch();
try {
  for (const width of [320,390,1440]) {
    const page=await browser.newPage({viewport:{width,height:800},hasTouch:width<768,isMobile:width<768});
    page.setDefaultTimeout(15000);
    await page.addInitScript(width=>{
      if(window!==window.top) return;
      localStorage.setItem("sayhello:nhap-thiep",JSON.stringify({
        theme:"stitch",groom:"Nam",bride:"Mai",main:0,
        events:[{title:"Tiệc cưới",date:"2030-10-10T11:00",venue:"Hà Nội",address:"",lunar:""}],
      }));
      window.shared=[];
      Object.defineProperty(navigator,"canShare",{value:({files})=>width<768 && files[0].type==="image/png"});
      Object.defineProperty(navigator,"share",{value:async ({files})=>{
        const img=await createImageBitmap(files[0]);
        window.shared.push([files[0].name,img.width,img.height]);
        img.close();
        if(width===320) throw new DOMException("cancel","AbortError");
        if(window.shared.length===2) throw new DOMException("denied","NotAllowedError");
      }});
    },width);
    await page.route("**/api/xem-thu/anh/",route=>route.fulfill({status:503,json:{error:"Lỗi thử nghiệm"}}),{times:1});
    await page.goto((process.env.WEB_URL||"http://localhost:3000")+"/tao-thiep/");
    const button=name=>page.getByRole("button",{name,exact:true});
    await page.getByRole("button",{name:/^(Lưu & gửi|Gửi)$/}).click();
    await page.getByText("Xem và tải ảnh thiệp").click();
    await page.getByText("Lỗi thử nghiệm").waitFor();
    await button("Thử lại").click();
    await page.getByAltText("Ảnh xem trước đường dẫn").waitFor();
    assert.deepEqual(await page.evaluate(()=>window.shared),[]);
    const share=button("Chia sẻ ảnh");
    if(width<768) {
      await share.click();
      await page.waitForFunction(()=>window.shared.length===1);
      await button("Thiệp ảnh dọc").click();
      await page.getByAltText("Thiệp ảnh dọc").waitFor();
      await share.click();
      await page.waitForFunction(()=>window.shared.length===2);
      assert.deepEqual(await page.evaluate(()=>window.shared),[["thiep-cuoi-ngang.png",1200,630],["thiep-cuoi-doc.png",1080,1350]]);
      assert.equal(await page.getByText(/Chưa chia sẻ được/).count(),width===320?0:1);
    } else assert.equal(await share.count(),0);
    const download=page.waitForEvent("download");
    await page.getByRole("link",{name:/Tải ảnh PNG/}).click();
    assert.equal((await download).suggestedFilename(),width<768?"thiep-cuoi-doc.png":"thiep-cuoi-ngang.png");
    console.log("PASS retry, share and download",width);
    await page.close();
  }
} finally {await browser.close();}
