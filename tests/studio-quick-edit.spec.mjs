import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
try {
  for (const [width, height] of [[320, 568], [390, 844], [430, 932], [1440, 900]]) {
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: width < 768,
      hasTouch: width < 768,
    });
    const button = (name) => page.getByRole("button", { name, exact: true });
    const dock = page.getByRole("navigation", { name: "Công cụ chỉnh thiệp" });
    const quick = page.getByRole("button", { name: /Hoàn thiện nhanh/ });
    const fresh = await browser.newPage({ viewport: { width, height }, isMobile: width < 768, hasTouch: width < 768 });
    const start = fresh.getByRole("group", { name: "Tên hai bạn" });
    await fresh.goto(new URL("/tao-thiep/", process.env.WEB_URL || "http://localhost:3000").href, { waitUntil: "domcontentloaded" });
    await start.getByLabel("Chú rể").fill("Minh Tân");
    await start.getByLabel("Cô dâu").fill("An Nhiên");
    const cover = fresh.locator('iframe[title^="Bản thảo"]').first().contentFrame().locator(".sh-gate");
    await cover.getByText("Minh Tân", { exact: true }).first().waitFor();
    await cover.getByText("An Nhiên", { exact: true }).first().waitFor();
    assert.equal(await fresh.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await fresh.close();
    await page.goto(new URL("/tao-thiep/?mau=stitch&chu=Nam", process.env.WEB_URL || "http://localhost:3000").href, { waitUntil: "domcontentloaded" });
    await quick.click();
    assert.equal(await page.getByRole("group", { name: "Tên hai bạn" }).count(), 0);
    const dialog = page.getByRole("dialog", { name: "Hoàn thiện nhanh" });
    assert.equal(await dialog.getByLabel("Chú rể").count(), 0);
    await button("Chọn ngày và giờ").click();
    await button("Âm lịch").click();
    await button("Huỷ").click();
    await button("Chọn ngày và giờ").waitFor();
    const bride = dialog.getByLabel("Cô dâu");
    await bride.fill("Ngọc Anh");
    assert.equal(await bride.inputValue(), "Ngọc Anh");
    await dialog.getByPlaceholder("Địa điểm", { exact: true }).fill("Nhà hàng thử");
    await button("Xong").click();
    await quick.click();
    assert.equal(await dialog.getByLabel("Cô dâu").count(), 0);
    assert.equal(await dialog.getByPlaceholder("Địa điểm", { exact: true }).count(), 0);
    await button("Xong").click();
    await button("Ẩn gợi ý").click();
    await page.reload({ waitUntil: "domcontentloaded" });
    await dock.waitFor();
    assert.equal(await quick.count(), 0);
    assert.deepEqual(await dock.getByRole("button").allInnerTexts(), ["Thiết kế", "Nội dung", "Ảnh", "Thêm"]);
    await button("Nội dung").click();
    assert.equal(await page.getByLabel("Cô dâu", { exact: true }).inputValue(), "Ngọc Anh");
    await button("Đóng").click();
    await button("Thiết kế").click();
    await page.getByPlaceholder("Tìm mẫu thiệp...").waitFor();
    assert.equal(await page.getByRole("link", { name: "Xem mẫu gốc" }).getAttribute("href"), "/demo/stitch/");
    await page.keyboard.press("Escape");
    await button("Xem thử").click();
    await dock.waitFor({ state: "hidden" });
    await button("Quay lại sửa").click();
    await dock.waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    console.log("PASS", width, height);
    await page.close();
  }
} finally {
  await browser.close();
}
