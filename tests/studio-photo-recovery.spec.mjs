import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  for (const width of [320, 390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 844 }, isMobile: width < 500, hasTouch: width < 500 });
    page.setDefaultTimeout(7000);
    const click = name => page.getByRole("button", { name, exact: true }).click();
    await page.goto((process.env.WEB_URL || "http://localhost:3000") + "/tao-thiep/?mau=stitch&chu=Nam&dau=An");
    await click("Ảnh");
    const data = await page.evaluate(() => {
      const put = IDBObjectStore.prototype.put;
      let once = true;
      IDBObjectStore.prototype.put = function (value, ...args) {
        if (once && value?.name === "retry.png") {
          once = false;
          throw new DOMException("Full", "QuotaExceededError");
        }
        return put.call(this, value, ...args);
      };
      return document.createElement("canvas").toDataURL().split(",")[1];
    });
    await page.getByLabel("Tải ảnh cưới nháp").setInputFiles(["first.png","broken.png","retry.png","last.png"].map(name => ({
      name, mimeType: "image/png", buffer: name === "broken.png" ? Buffer.from("broken") : Buffer.from(data, "base64"),
    })));
    const thumbs = page.locator('img[alt^="Ảnh nháp"]');
    const failures = page.locator('[role="alert"] li');
    await failures.filter({ hasText: "retry.png" }).waitFor();
    assert.equal(await failures.count(), 2);
    assert.equal(await thumbs.count(), 2);
    await click("Thử lại ảnh lỗi");
    await thumbs.nth(2).waitFor();
    assert.equal(await failures.count(), 1);
    assert.match(await failures.innerText(), /broken.png/);
    await click("Bỏ qua");
    await thumbs.first().locator("..").click({ position: { x: 10, y: 10 } });
    await page.waitForFunction(() => {
      const photos = JSON.parse(localStorage.getItem("sayhello:nhap-thiep"))?.placements;
      return photos?.[0]?.pinned && photos[0].focus === 20;
    });
    await page.reload();
    await click("Ảnh");
    await thumbs.nth(2).waitFor();
    assert.equal(await thumbs.count(), 3);
    assert.equal(await page.getByRole("button", { name: "Ghim ảnh 1", exact: true }).getAttribute("aria-pressed"), "true");
    await page.close();
  }
} finally {
  await browser.close();
}
