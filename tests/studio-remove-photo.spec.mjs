import assert from "node:assert/strict";
import { chromium } from "playwright";
import sharp from "sharp";

const browser=await chromium.launch();
try {
  const buffer=await sharp({create:{width:180,height:240,channels:3,background:"teal"}}).png().toBuffer();
  for(const width of [320,390,1440]){
    const page=await browser.newPage({viewport:{width,height:width===320?568:820},hasTouch:width<768,isMobile:width<768,colorScheme:width===390?"dark":"light"});
    page.setDefaultTimeout(12000);
    const button=name=>page.getByRole("button",{name,exact:true});
    const dialog=page.getByRole("alertdialog");
    const ask=async()=>{
      await button("Tùy chọn ảnh 1").click();
      await page.getByRole("menuitem",{name:"Xoá ảnh nháp 1"}).click();
      await dialog.waitFor();
      assert.ok(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      assert.ok(await dialog.getByAltText("Ảnh sắp xóa").getAttribute("src").then(src=>src.startsWith("blob:")));
    };
    const visit=async theme=>{
      await page.goto((process.env.WEB_URL||"http://localhost:3000")+"/tao-thiep/?mau="+theme);
      await button("Ảnh").click();
    };
    await visit("stitch");
    await page.getByLabel("Tải ảnh cưới nháp").setInputFiles({name:"album-".repeat(13)+".png",mimeType:"image/png",buffer});
    await button("Ẩn ảnh 1").waitFor();
    await ask();
    await button("Huỷ").click();
    await button("Ẩn ảnh 1").waitFor();
    await ask();
    await button("Chỉ ẩn trên mẫu này").click();
    await button("Hiện ảnh 1").waitFor();
    await button("Đóng").click();
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep"))?.placements?.[0]?.hidden);
    await visit("hiyori-b");
    await button("Ẩn ảnh 1").waitFor();
    await ask();
    await button("Xóa khỏi kho").click();
    await button("Tùy chọn ảnh 1").waitFor({state:"detached"});
    const count=await page.evaluate(()=>new Promise(resolve=>{
      const req=indexedDB.open("sayhello-draft-photos");
      req.onsuccess=()=>{const n=req.result.transaction("photos").objectStore("photos").count();n.onsuccess=()=>resolve(n.result);};
    }));
    assert.equal(count,0);
    console.log("PASS cancel, hide and remove",width);
    await page.close();
  }
} finally {await browser.close();}
