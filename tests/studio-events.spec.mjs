import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  for (const width of [320, 390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 700 }, isMobile: width < 768, hasTouch: width < 768 });
    page.setDefaultTimeout(8000);
    const button = name => page.getByRole("button", { name, exact: true });
    const title = page.getByPlaceholder("Tên buổi lễ");
    await page.goto(new URL("/tao-thiep/?mau=stitch&chu=Nam&dau=An&ngay=2028-06-23", process.env.WEB_URL || "http://localhost:3000").href);
    await button("Nội dung").click();
    await title.fill("Vu quy");
    await button("Nhân bản").click();
    assert.equal(await title.inputValue(), "Vu quy");
    const originalDate = page.getByRole("button", { name: /23.*06.*2028.*tháng 5 nhuận/ });
    await originalDate.click();
    await button("Âm lịch").click();
    await page.getByText("* là tháng nhuận", { exact: true }).waitFor();
    const second = page.getByRole("listbox", { name: "Ngày" }).getByRole("option", { name: "02", exact: true });
    await second.click();
    await page.getByText("Dương lịch: 24/06/2028", { exact: true }).waitFor();
    await page.keyboard.press("Escape");
    await originalDate.click();
    await button("Âm lịch").click();
    await second.click();
    await button("Dương lịch").click();
    await button("Áp dụng").click();
    const updatedDate = page.getByRole("button", { name: /24.*06.*2028.*ngày 2 tháng 5 nhuận/ });
    await updatedDate.waitFor();
    await title.fill("Tân hôn");
    await button("Đặt làm buổi chính").click();
    const timer = async day => page.waitForFunction(day => {
      const doc = document.querySelector("iframe.pointer-events-auto")?.contentDocument;
      return doc?.querySelector(".sh-cd")?.dataset.target.startsWith("2028-06-" + day) &&
        doc.querySelector(".st-date")?.textContent.includes("24");
    }, day);
    await page.getByText("Đếm ngược · Buổi chính", { exact: true }).click();
    await page.getByRole("button", { name: /^1.*Vu quy.*2028/ }).click();
    await timer("23");
    await button("1. Vu quy").click();
    await button("Nhân bản").click();
    await button("3. Chính · Tân hôn").waitFor();
    await originalDate.waitFor();
    await title.fill("Đón dâu");
    await button("+ Thêm buổi lễ").click();
    assert.equal(await title.inputValue(), "");
    assert.equal(await button("Nhân bản").count(), 0);
    await button("Xoá").click();
    assert.equal(await title.inputValue(), "Tân hôn");
    await button("1. Vu quy").click();
    await button("Xoá").click();
    await button("2. Chính · Tân hôn").waitFor();
    await page.getByText("Đếm ngược · Buổi chính", { exact: true }).waitFor();
    await timer("24");
    await page.getByText("Đếm ngược · Buổi chính", { exact: true }).click();
    await page.getByRole("button", { name: /^1.*Đón dâu.*2028/ }).click();
    await timer("23");
    assert.ok(await page.getByRole("dialog").evaluate(el => el.scrollWidth <= el.clientWidth));
    await page.keyboard.press("Escape");
    await page.reload();
    await button("Nội dung").click();
    await button("1. Đón dâu").waitFor();
    assert.equal(await title.inputValue(), "Tân hôn");
    await updatedDate.waitFor();
    await timer("23");
    await page.close();
  }
} finally { await browser.close(); }
