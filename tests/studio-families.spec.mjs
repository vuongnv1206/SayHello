import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  for (const [theme, width] of [["stitch", 320], ["hiyori-b", 390], ["heritage", 1440]]) {
    const page = await browser.newPage({ viewport: { width, height: 760 }, isMobile: width < 768, hasTouch: width < 768 });
    page.setDefaultTimeout(10000);
    const button = name => page.getByRole("button", { name, exact: true });
    const side = label => page.locator("summary").filter({ hasText: label });
    const check = both => page.waitForFunction(both => {
      const doc = document.querySelector("iframe.pointer-events-auto")?.contentDocument;
      const card = doc?.querySelector(".sh-family-rep")?.closest("article");
      const text = card?.textContent || "";
      const group = card?.parentElement;
      return text.includes("Đại diện · Dì Mai") && text.includes("Trưởng nữ") &&
        text.includes("Nhà gái") && text.includes("Huế") && !text.includes("Nhà trai") &&
        group.children.length === (both ? 2 : 1) && group.firstElementChild === card &&
        (!both || group.lastElementChild.textContent.replace(/\s+/g," ").includes("Ông Văn Nam"));
    }, both);
    await page.goto(new URL("/tao-thiep/?mau=" + theme + "&chu=Nam&dau=An", process.env.WEB_URL || "http://localhost:3000").href);
    await button("Nội dung").click();
    await side("Nhà gái").click();
    await page.getByLabel("Người đại diện · Nhà gái").fill("Dì Mai");
    await page.getByLabel("Thứ bậc · Nhà gái").fill("Trưởng nữ");
    await page.getByLabel("Địa chỉ · Nhà gái").fill("Huế");
    await check(false);
    assert.ok(await page.getByRole("dialog").evaluate(el => el.scrollWidth <= el.clientWidth));
    await side("Nhà trai").click();
    await page.getByLabel("Tên ông · Nhà trai").fill("Ông Văn Nam");
    await side("Thông tin thêm").click();
    await button("Đổi thứ tự tên").click();
    await check(true);
    await page.keyboard.press("Escape");
    await page.reload();
    await check(true);
    await button("Nội dung").click();
    await side("Nhà gái").click();
    assert.equal(await page.getByLabel("Người đại diện · Nhà gái").inputValue(), "Dì Mai");
    await page.close();
    console.log("PASS families", theme, width);
  }
} finally { await browser.close(); }
