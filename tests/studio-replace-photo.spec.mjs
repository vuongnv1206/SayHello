import assert from "node:assert/strict";
import { chromium } from "playwright";
import sharp from "sharp";

const browser=await chromium.launch();
const image=async color=>({name:color+".png",mimeType:"image/png",buffer:await sharp({
  create:{width:300,height:400,channels:3,background:color},
}).png().toBuffer()});
try {
  for(const width of [320,390,1440]){
    const page=await browser.newPage({viewport:{width,height:840},isMobile:width<768,hasTouch:width<768});
    page.setDefaultTimeout(12000);
    const button=name=>page.getByRole("button",{name,exact:true});
    const draft=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep")));
    const color=red=>page.waitForFunction(red=>{
      const doc=document.querySelector("iframe.pointer-events-auto")?.contentDocument;
      const images=[...(doc?.images||[])].filter(img=>img.src.startsWith("blob:"));
      if(!images.length || new Set(images.map(img=>img.src)).size!==1) return false;
      const img=images.find(img=>img.naturalWidth);
      if(!img)return false;
      const ctx=document.createElement("canvas").getContext("2d");
      ctx.drawImage(img,0,0);
      const pixel=ctx.getImageData(1,1,1,1).data;
      return red?pixel[0]>220:pixel[2]>220;
    },red);
    await page.goto((process.env.WEB_URL||"http://localhost:3000")+"/tao-thiep/?mau=stitch&mo=1");
    await button("Ảnh").click();
    await page.getByLabel("Tải ảnh cưới nháp").setInputFiles(await image("red"));
    await color(true);
    const currentFrame=page.locator("iframe.pointer-events-auto");
    const previous=await currentFrame.elementHandle();
    await currentFrame.contentFrame().locator("html.sh-open").waitFor();
    // The couple keeps scrolling while the pinned layout is rendering.
    const started = page.waitForRequest("**/api/xem-thu/");
    const release = Promise.withResolvers();
    await page.route("**/api/xem-thu/", async route => {
      await release.promise;
      await route.continue();
    }, { times: 1 });
    await button("Ghim ảnh 1").click();
    await started;
    const offset = await currentFrame.evaluate(el => {
      const win = el.contentWindow;
      win.scrollTo({ top: 480, behavior: "instant" });
      return win.scrollY;
    });
    release.resolve();
    assert.ok(offset > 300);
    await page.waitForFunction(el=>el!==document.querySelector("iframe.pointer-events-auto"),previous);
    await color(true);
    await currentFrame.contentFrame().locator("html.sh-open").waitFor();
    assert.ok(Math.abs(await currentFrame.evaluate(el => el.contentWindow.scrollY) - offset) < 4, "lost scroll while pinning");
    await currentFrame.evaluate(el => el.contentWindow.scrollTo({ top: 0, behavior: "instant" }));
    await button("Tùy chọn ảnh 1").click();
    await page.getByRole("menuitem",{name:"Căn ảnh"}).click();
    await page.getByRole("slider",{name:"Thu phóng ảnh"}).press("End");
    await button("Áp dụng").click();
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep"))?.placements?.[0]?.frame?.zoom===300);
    await button("Đóng").click();
    await color(true);
    const choose=async theme=>{
      await page.goto((process.env.WEB_URL||"http://localhost:3000")+"/tao-thiep/?mau="+theme+"&mo=1");
      await page.waitForFunction(theme=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep"))?.theme===theme,theme);
    };
    await choose("hiyori-b");
    await color(true);
    await choose("stitch");
    await color(true);
    const hero=page.frameLocator("iframe.pointer-events-auto").locator('figure img[src^="blob:"]').first();
    await page.frameLocator("iframe.pointer-events-auto").locator("html.sh-open").waitFor();
    const [chooser]=await Promise.all([page.waitForEvent("filechooser"),width<768?hero.tap():hero.click()]);
    await chooser.setFiles(await image("blue"));
    await color(false);
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep"))?.placements?.length===2);
    const replacement=(await draft()).placements;
    const original=replacement.find(item=>item.hidden);
    assert.equal(original.pinned,true);
    assert.equal(original.frame.zoom,300);
    assert.equal(replacement[0].frame,undefined);
    if(width===390) {
      await page.reload();
      await color(false);
    }
    const waitVisible=id=>page.waitForFunction(id=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep"))?.placements?.some(item=>item.id===id&&!item.hidden),id);
    await button("Quay lại bước trước").click();
    await color(true);
    await waitVisible(original.id);
    const before=(await draft()).placements;
    assert.deepEqual(before.find(item=>!item.hidden).frame,original.frame);
    assert.equal(before.filter(item=>item.hidden).length,1);
    assert.equal(before.find(item=>!item.hidden).pinned,true);
    await button("Làm lại bước vừa hoàn tác").click();
    await color(false);
    await waitVisible(replacement[0].id);
    await choose("hiyori-b");
    await color(true);
    const saved=(await draft()).placements;
    assert.equal(saved.find(photo=>photo.id===replacement[0].id)?.hidden,true);
    await choose("stitch");
    await color(false);
    assert.equal((await draft()).placements.find(photo=>photo.id===original.id)?.hidden,true);
    console.log("PASS replacement, undo, redo and saved theme isolation",width);
    await page.close();
  }
} finally {await browser.close();}
