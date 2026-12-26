import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  for (const width of [320,390,1440]) {
    const page = await browser.newPage({ viewport: { width, height: 844 }, isMobile: width < 500, hasTouch: width < 500 });
    page.setDefaultTimeout(8000);
    const click = name => page.getByRole("button", { name, exact: true }).click();
    const writes = [];
    await page.route("**/api/cua-toi/**", route => {
      if (route.request().method() === "POST") writes.push(route.request().url());
      return route.fulfill({ status: 503, json: {} });
    });
    await page.goto((process.env.WEB_URL || "http://localhost:3000") + "/tao-thiep/?mau=stitch&chu=An&dau=Mai&ngay=2030-01-01");
    await click("Ảnh");
    const data = await page.evaluate(() => {
      const decode = window.createImageBitmap.bind(window);
      window.createImageBitmap = async (file, ...args) => {
        if (file.name === "10.png" || file.name === "wait.png" || file.name === "drop.png") await new Promise(resolve => { window.releaseImport = resolve; });
        return decode(file, ...args);
      };
      return document.createElement("canvas").toDataURL().split(",")[1];
    });
    const file = name => ({ name, mimeType: "image/png", buffer: Buffer.from(data, "base64") });
    const input = page.getByLabel("Tải ảnh cưới nháp");
    const thumbs = page.locator('img[alt^="Ảnh nháp"]');
    await input.setInputFiles(Array.from({ length: 40 }, (_, i) => file(i + ".png")));
    await page.getByText("Đang thêm ảnh 11/40…").waitFor();
    await thumbs.nth(8).waitFor();
    await click("Đóng");
    await click("Ảnh");
    await page.getByText("Đang thêm ảnh 11/40…").waitFor();
    assert.ok(await input.isEnabled());
    await page.evaluate(() => window.releaseImport());
    await thumbs.nth(39).waitFor();
    assert.equal(await thumbs.count(), 40);
    await page.waitForFunction(() => document.querySelector('img[alt="Ảnh nháp 1"]')?.naturalWidth);
    const loaded = await page.locator('img[alt^="Ảnh nháp"][src]').count();
    assert.ok(loaded > 0 && loaded < 20);
    assert.equal(await thumbs.last().getAttribute("src"), null);
    await thumbs.last().scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('img[alt="Ảnh nháp 40"]')?.naturalWidth);
    console.log(width, "initial thumbnail sources", loaded, "of 40");
    await input.setInputFiles([file("wait.png"), { ...file("broken.png"), buffer: Buffer.from("bad") }]);
    await page.getByText("Đang thêm ảnh 1/2…").waitFor();
    await input.setInputFiles([file("queued.png")]);
    await page.getByText(/Chờ thêm 1 ảnh/).waitFor();
    await input.evaluate((el, data) => {
      const transfer = new DataTransfer();
      const bytes = Uint8Array.from(atob(data), char => char.charCodeAt(0));
      transfer.items.add(new File([bytes], "drop.png", { type: "image/png" }));
      el.closest("label").dispatchEvent(new DragEvent("drop", { bubbles: true, dataTransfer: transfer }));
    }, data);
    await page.getByText(/Chờ thêm 2 ảnh/).waitFor();
    await click("Đóng");
    await click(width >= 640 ? "Lưu & gửi" : "Gửi");
    await page.getByPlaceholder("Địa điểm", { exact: true }).fill("Nhà hàng thử");
    await click("Lưu & tạo đường dẫn");
    await page.getByText("Đang chờ thêm ảnh vào bản nháp…").first().waitFor();
    assert.equal(writes.length, 0);
    await page.evaluate(() => { window.previousRelease = window.releaseImport; window.releaseImport(); });
    await page.waitForFunction(() => window.releaseImport !== window.previousRelease);
    assert.equal(writes.length, 0);
    assert.equal(await page.getByText(/Có ảnh chưa thêm được/).count(), 0);
    await page.evaluate(() => window.releaseImport());
    await page.getByText(/Có ảnh chưa thêm được/).first().waitFor();
    assert.equal(writes.length, 0);
    await click("Đóng");
    await click("Ảnh");
    await page.getByText(/broken.png/).first().waitFor();
    await thumbs.nth(42).waitFor();
    assert.equal(await thumbs.count(), 43);
    await input.setInputFiles([file("after-error.png")]);
    await thumbs.nth(43).waitFor();
    await page.getByText(/broken.png/).first().waitFor();
    await click("Bỏ qua");
    await page.close();
  }
} finally {
  await browser.close();
}
