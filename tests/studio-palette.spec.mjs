import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  for (const width of [320,390,1440]) {
    const page = await browser.newPage({viewport:{width,height:844},isMobile:width<500,hasTouch:width<500});
    page.setDefaultTimeout(6500);
    const button = name => page.getByRole("button", {name,exact:true});
    const draft = () => page.evaluate(() => JSON.parse(localStorage.getItem("sayhello:nhap-thiep")));
    await page.goto((process.env.WEB_URL || "http://localhost:3000") + "/tao-thiep/?mau=hiyori-b&chu=An&dau=Mai");
    await button("Thiết kế").click();
    await button("Trà sữa").click();
    await page.keyboard.press("Escape");
    await button("Ảnh").click();
    const files = await page.evaluate(() => ["#6ea050","#517699"].map(color => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = color;
      ctx.fillRect(0,0,300,150);
      return canvas.toDataURL().split(",")[1];
    }));
    await page.getByLabel("Tải ảnh cưới nháp").setInputFiles(files.map((data,i) => ({
      name:i+".png",mimeType:"image/png",buffer:Buffer.from(data,"base64")
    })));
    await button("Ghim ảnh 2").waitFor();
    await button("Đóng").click();
    await button("Thiết kế").click();
    const sage = button("Hợp màu ảnh · Xanh xô thơm");
    await sage.waitFor();
    assert.equal(await button("Trà sữa").getAttribute("aria-pressed"),"true");
    await page.getByPlaceholder("Tìm mẫu thiệp...").fill("hiyori");
    await sage.waitFor({state:"hidden"});
    await page.getByPlaceholder("Tìm mẫu thiệp...").fill("");
    await sage.click();
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("sayhello:nhap-thiep"))?.palette === "sage");
    await page.keyboard.press("Escape");
    await button("Ảnh").click();
    await button("Ẩn ảnh 1").click();
    await button("Đóng").click();
    await button("Thiết kế").click();
    await button("Hợp màu ảnh · Lam khói").waitFor();
    assert.equal((await draft()).palette,"sage");
    assert.equal((await draft()).theme,"hiyori-b");
    await page.close();
  }
} finally {
  await browser.close();
}
