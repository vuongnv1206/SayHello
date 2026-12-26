import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  for (const width of [320, 390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 844 }, isMobile: width < 500, hasTouch: width < 500 });
    page.setDefaultTimeout(6500);
    const click = name => page.getByRole("button", { name, exact: true }).click();
    const action = name => page.getByRole("menuitem", { name, exact: true }).click();
    await page.goto((process.env.WEB_URL || "http://localhost:3000") + "/tao-thiep/?mau=stitch&chu=Nam&dau=An");
    await click("Ảnh");
    const files = (await page.evaluate(() => [2400, 200].map(width => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = 600;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "red";
      ctx.fillRect(0,0,100,100);
      return canvas.toDataURL().split(",")[1];
    }))).map((data,i) => ({ name: i + ".png", mimeType: "image/png", buffer: Buffer.from(data, "base64") }));
    await page.getByLabel("Tải ảnh cưới nháp").setInputFiles(files);
    await click("Tùy chọn ảnh 2");
    await action("Đổi chỗ");
    await click("Đổi với ảnh 1");
    await page.waitForFunction(() => {
      const items = JSON.parse(localStorage.getItem("sayhello:nhap-thiep"))?.placements;
      return items?.length === 2 && items.every(item => item.pinned) && items[0].role === "hero";
    });
    await page.reload();
    await click("Ảnh");
    const thumbs = page.locator('img[alt^="Ảnh nháp"]');
    await thumbs.nth(1).scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelectorAll('img[alt^="Ảnh nháp"][src]').length === 2);
    assert.deepEqual(await thumbs.evaluateAll(images => Promise.all(images.map(async image => {
      await image.decode();
      const ctx = document.createElement("canvas").getContext("2d");
      ctx.drawImage(image,0,0);
      return [image.naturalWidth, ctx.getImageData(150,120,1,1).data[3]];
    }))), [[200,0],[2048,0]]);
    for (const i of [0,1]) {
      await click("Tùy chọn ảnh " + (2-i));
      const ready = page.waitForEvent("download");
      await action("Tải ảnh gốc");
      const dl = await ready;
      assert.equal(dl.suggestedFilename(), files[i].name);
      assert.ok((await readFile(await dl.path())).equals(files[i].buffer));
    }
    await page.close();
  }
} finally {
  await browser.close();
}
