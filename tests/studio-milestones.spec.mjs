import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  for (const width of [320, 390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 720 }, isMobile: width < 768, hasTouch: width < 768 });
    page.setDefaultTimeout(10000);
    const button = name => page.getByRole("button", { name, exact: true });
    const time = i => page.getByLabel("Giờ hoạt động " + i);
    const label = i => page.getByLabel("Tên hoạt động " + i);
    const check = () => page.waitForFunction(() => {
      const doc = document.querySelector("iframe.pointer-events-auto")?.contentDocument;
      return ["#lich", "#sh-quick"].every(selector => {
        const rows = doc?.querySelectorAll(selector + " .sh-milestones");
        return rows?.length === 2 && rows[0].textContent.includes("08:05 · Đón khách09:30 · Dâng trà") &&
          rows[1].textContent.includes("09:30 · Tặng hoa") && !rows[1].textContent.includes("Đón khách");
      });
    });
    await page.goto(new URL("/tao-thiep/?mau=stitch&chu=Nam&dau=An&ngay=2028-06-23",
      process.env.WEB_URL || "http://localhost:3000").href);
    await button("Nội dung").click();
    await page.locator("summary").filter({ hasText: "Thêm mốc giờ" }).click();
    await time(1).fill("2560");
    await label(1).fill("Dâng trà");
    assert.equal(await button("Thêm hoạt động").isDisabled(), true);
    await time(1).fill("930");
    await time(1).blur();
    assert.equal(await time(1).inputValue(), "09:30");
    await button("Thêm hoạt động").click();
    await time(2).fill("0805");
    await label(2).fill("Đón khách");
    assert.ok(await page.getByRole("dialog").evaluate(el => el.scrollWidth <= el.clientWidth));
    await button("Nhân bản").click();
    await page.locator("summary").filter({ hasText: "Mốc giờ · 2" }).click();
    assert.equal(await label(1).inputValue(), "Dâng trà");
    await label(1).fill("Tặng hoa");
    await button("Xóa mốc giờ 2").click();
    await page.keyboard.press("Escape");
    await check();
    await page.reload();
    await check();
    console.log("PASS milestones", width);
    await page.close();
  }
} finally { await browser.close(); }
