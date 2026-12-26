import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  for (const width of [320, 390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 844 }, isMobile: width < 500, hasTouch: width < 500 });
    page.setDefaultTimeout(6000);
    const click = name => page.getByRole("button", { name, exact: true }).click();
    await page.goto((process.env.WEB_URL || "http://localhost:3000") + "/tao-thiep/?mau=stitch&chu=Nam&dau=An");
    await click("Ảnh");
    const files = await page.evaluate(() => ["#d12233","#d32435","#1234dd","#d12233"].map(color => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = color;
      ctx.fillRect(0,0,300,150);
      return canvas.toDataURL().split(",")[1];
    }));
    await page.getByLabel("Tải ảnh cưới nháp").setInputFiles(files.map((data,i) => ({
      name: i + ".png", mimeType: "image/png", buffer: Buffer.from(data, "base64"),
    })));
    const check = async () => {
      await page.getByText(/^Trùng ảnh /).first().waitFor();
      await page.getByText(/^Gần giống ảnh /).first().waitFor();
      await page.getByAltText("Ảnh nháp 2").scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelectorAll('img[alt^="Ảnh nháp"][src]').length === 4);
      const colors = await page.locator('img[alt^="Ảnh nháp"]').evaluateAll(imgs => Promise.all(imgs.map(async img => {
        await img.decode();
        const ctx = document.createElement("canvas").getContext("2d");
        ctx.drawImage(img,0,0);
        return ctx.getImageData(0,0,1,1).data[0];
      })));
      assert.equal(colors.length, 4);
      assert.equal(colors[1], 18);
    };
    await check();
    await click("Ghim ảnh 2");
    await click("Thử cách sắp ảnh khác");
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("sayhello:nhap-thiep"))?.placements?.[1]?.pinned);
    assert.doesNotMatch(await page.evaluate(() => localStorage.getItem("sayhello:nhap-thiep")), /"(digest|sample)":/);
    await check();
    await page.reload();
    await click("Ảnh");
    await check();
    await page.close();
  }
} finally {
  await browser.close();
}
