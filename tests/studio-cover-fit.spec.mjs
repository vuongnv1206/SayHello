import assert from "node:assert/strict";
import { chromium } from "playwright";
const browser = await chromium.launch();
try {
  for (const width of [320,390,1440]) {
    const page = await browser.newPage({ viewport:{width,height:844},isMobile:width<500,hasTouch:width<500 });
    page.setDefaultTimeout(8000);
    const button = name => page.getByRole("button",{name,exact:true});
    await page.goto((process.env.WEB_URL || "http://localhost:3000") + "/tao-thiep/?mau=a-good-day&chu=An&dau=Mai");
    await button("Ảnh").click();
    const data = await page.evaluate(() => [4,.46,1,1.6].map((ratio,i) => {
      const c=document.createElement("canvas");
      c.width=500*ratio;
      c.height=500;
      const ctx=c.getContext("2d");
      ctx.fillStyle=["red","green","blue","purple"][i];
      ctx.fillRect(0,0,c.width,c.height);
      return c.toDataURL().split(",")[1];
    }));
    await page.getByLabel("Tải ảnh cưới nháp").setInputFiles(data.map((s,i) => ({
      name:i+".png",mimeType:"image/png",buffer:Buffer.from(s,"base64"),
    })));
    await button("Ghim ảnh 4").waitFor();
    const suggestion = page.getByRole("button",{name:/Thử ảnh .* làm bìa/});
    await suggestion.waitFor();
    const measure = () => page.evaluate(() => {
      const img=document.querySelector('iframe[aria-hidden="false"]').contentDocument.querySelector(".ag-photo");
      return [img.clientWidth/img.clientHeight,img.naturalWidth/img.naturalHeight];
    });
    const [ratio, before] = await measure();
    assert.equal(before,4);
    const fit = n => Math.min(n/ratio,ratio/n);
    const expected = [.46,1,1.6].sort((a,b)=>fit(b)-fit(a))[0];
    console.log(width,ratio,await suggestion.innerText());
    if (width === 1440) {
      await page.setViewportSize({width:390,height:844});
      await page.getByRole("button",{name:/Thử ảnh 2 làm bìa/}).waitFor();
      await page.setViewportSize({width,height:844});
      await page.getByRole("button",{name:/Thử ảnh 3 làm bìa/}).waitFor();
    }
    await button("Ghim ảnh 1").click();
    await suggestion.waitFor({state:"hidden"});
    await button("Ghim ảnh 1").click();
    await suggestion.click();
    await page.waitForFunction(expected => {
      const img=document.querySelector('iframe[aria-hidden="false"]')?.contentDocument?.querySelector(".ag-photo");
      return img && img.naturalWidth/img.naturalHeight===expected;
    },expected);
    assert.equal(await button("Ghim ảnh 1").getAttribute("aria-pressed"),"true");
    await page.reload();
    await button("Ảnh").click();
    await button("Ghim ảnh 4").waitFor();
    await page.waitForFunction(expected => {
      const img=document.querySelector('iframe[aria-hidden="false"]')?.contentDocument?.querySelector(".ag-photo");
      return img && img.naturalWidth/img.naturalHeight===expected;
    },expected);
    assert.equal(await suggestion.count(),0);
    await page.close();
  }
} finally { await browser.close(); }
