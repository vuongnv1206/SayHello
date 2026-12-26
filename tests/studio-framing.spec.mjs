import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  for (const width of [320,390,1440]) {
    const page = await browser.newPage({ viewport: { width, height: 844 }, isMobile: width < 500, hasTouch: width < 500 });
    page.setDefaultTimeout(6000);
    const click = name => page.getByRole("button", { name, exact: true }).click();
    const open = async () => {
      await click("Tùy chọn ảnh 1");
      await page.getByRole("menuitem", { name: "Căn ảnh" }).click();
    };
    const placement = () => page.evaluate(() => JSON.parse(localStorage.getItem("sayhello:nhap-thiep"))?.placements?.[0]);
    await page.goto((process.env.WEB_URL || "http://localhost:3000") + "/tao-thiep/?mau=stitch&chu=An&dau=Mai&ngay=2030-01-01");
    await click("Ảnh");
    const data = await page.evaluate(() => {
      const canvas = document.createElement("canvas");
      canvas.width = 600;
      canvas.height = 300;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "red";
      ctx.fillRect(0,0,300,300);
      ctx.fillStyle = "blue";
      ctx.fillRect(300,0,300,300);
      return canvas.toDataURL().split(",")[1];
    });
    await page.getByLabel("Tải ảnh cưới nháp").setInputFiles({ name: "zones.png", mimeType: "image/png", buffer: Buffer.from(data, "base64") });
    await open();
    await page.getByRole("slider", { name: "Thu phóng ảnh" }).press("End");
    const box = await page.getByAltText("Vùng ảnh được giữ").locator("..").boundingBox();
    const x = box.x + box.width / 2, y = box.y + box.height / 2;
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x - box.width * .45,y,{ steps: 8 });
    await page.mouse.up();
    await click("Áp dụng");
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("sayhello:nhap-thiep"))?.placements?.[0]?.frame?.zoom === 300);
    assert.ok((await placement()).frame.x > 65);
    await page.waitForFunction(async () => {
      for (const frame of document.querySelectorAll("iframe[srcdoc]")) {
        const src = frame.srcdoc.match(/blob:https?:[^"'<>)\s]+/)?.[0];
        if (!src) continue;
        try {
          const img = new Image();
          img.src = src;
          await img.decode();
          if (img.naturalWidth === 200 && img.naturalHeight === 100) return true;
        } catch { /* previous preview was released */ }
      }
      return false;
    });
    await page.reload();
    await click("Ảnh");
    const thumb = page.getByAltText("Ảnh nháp 1");
    await thumb.waitFor();
    await page.waitForFunction(() => document.querySelector('img[alt="Ảnh nháp 1"]')?.naturalWidth === 200);
    assert.ok(await thumb.evaluate(img => {
      const ctx = document.createElement("canvas").getContext("2d");
      ctx.drawImage(img,0,0);
      return ctx.getImageData(100,50,1,1).data[2] > 220;
    }));
    await open();
    await click("Đặt lại");
    await click("Hủy");
    assert.equal((await placement()).frame.zoom, 300);
    await open();
    await click("Đặt lại");
    await click("Áp dụng");
    await page.waitForFunction(() => document.querySelector('img[alt="Ảnh nháp 1"]')?.naturalWidth === 600);
    await page.waitForFunction(() => !JSON.parse(localStorage.getItem("sayhello:nhap-thiep"))?.placements?.[0]?.frame);
    await page.close();
  }
} finally {
  await browser.close();
}
