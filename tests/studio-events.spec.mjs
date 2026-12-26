import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  for (const width of [320, 390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 700 }, isMobile: width < 768, hasTouch: width < 768 });
    page.setDefaultTimeout(8000);
    const button = name => page.getByRole("button", { name, exact: true });
    const title = page.getByPlaceholder("Tên buổi lễ");
    await page.goto(new URL("/tao-thiep/?mau=stitch&chu=Nam&dau=An", process.env.WEB_URL || "http://localhost:3000").href);
    await button("Nội dung").click();
    await title.fill("Vu quy");
    await button("Nhân bản").click();
    assert.equal(await title.inputValue(), "Vu quy");
    await title.fill("Tân hôn");
    await button("Đặt làm buổi chính").click();
    await button("1. Vu quy").click();
    await button("Nhân bản").click();
    await button("3. Chính · Tân hôn").waitFor();
    await title.fill("Đón dâu");
    await button("+ Thêm buổi lễ").click();
    assert.equal(await title.inputValue(), "");
    assert.equal(await button("Nhân bản").count(), 0);
    await button("Xoá").click();
    assert.equal(await title.inputValue(), "Tân hôn");
    await button("1. Vu quy").click();
    await button("Xoá").click();
    await button("2. Chính · Tân hôn").waitFor();
    assert.ok(await page.getByRole("dialog").evaluate(el => el.scrollWidth <= el.clientWidth));
    await page.keyboard.press("Escape");
    await page.reload();
    await button("Nội dung").click();
    await button("1. Đón dâu").waitFor();
    assert.equal(await title.inputValue(), "Tân hôn");
    await page.close();
  }
} finally { await browser.close(); }
