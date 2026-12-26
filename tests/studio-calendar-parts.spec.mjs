import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  for (const [theme, width, parts] of [
    ["stitch", 320, ["Lịch tháng", "Ngày âm", "Đếm ngược"]],
    ["vows", 390, ["Lịch tháng", "Ngày âm", "Đếm ngược"]],
    ["korean", 1440, ["Lịch tháng", "Đếm ngược"]],
    ["heritage", 390, ["Đếm ngược"]],
  ]) {
    const page = await browser.newPage({ viewport: { width, height: 740 }, isMobile: width < 768, hasTouch: width < 768 });
    page.setDefaultTimeout(10000);
    const button = name => page.getByRole("button", { name, exact: true });
    const open = async () => {
      await button("Nội dung").click();
      await page.locator("summary").filter({ hasText: "Hiển thị trên thiệp" }).click();
    };
    const check = visible => page.waitForFunction(({ visible, parts }) => {
      const doc = document.querySelector("iframe.pointer-events-auto")?.contentDocument;
      if (!doc?.querySelector(".sh-quick-events")?.textContent.includes("11:00")) return false;
      return Boolean(doc.querySelector(".sh-cd")) === visible &&
        (!parts.includes("Lịch tháng") || Boolean(doc.querySelector(".sh-cal")) === visible) &&
        (!parts.includes("Ngày âm") || doc.querySelector(".sh-quick-events").textContent.includes("tháng 5 nhuận") === visible);
    }, { visible, parts });
    await page.goto(new URL("/tao-thiep/?mau=" + theme + "&chu=Nam&dau=An&ngay=2028-06-23",
      process.env.WEB_URL || "http://localhost:3000").href);
    await check(true);
    await open();
    for (const part of parts) {
      assert.equal(await button(part).getAttribute("aria-pressed"), "true");
      await button(part).click();
    }
    await check(false);
    assert.ok(await page.getByRole("dialog").evaluate(el => el.scrollWidth <= el.clientWidth));
    await page.keyboard.press("Escape");
    await page.reload();
    await check(false);
    await open();
    for (const part of parts) {
      assert.equal(await button(part).getAttribute("aria-pressed"), "false");
      await button(part).click();
    }
    await check(true);
    await page.close();
    console.log("PASS calendar", theme, width);
  }
} finally { await browser.close(); }
