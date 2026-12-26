import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
const origin = process.env.WEB_URL || "http://localhost:3000";
try {
  for (const [theme, width] of [["stitch", 320], ["hiyori-b", 390], ["stitch", 1440]]) {
    const page = await browser.newPage({ viewport: { width, height: 844 }, isMobile: width < 768, hasTouch: width < 768 });
    page.setDefaultTimeout(15000);
    const frame = page.locator("iframe.pointer-events-auto").contentFrame();
    const vows = {
      story: [{ date: "2023", title: "Ngày đầu gặp mặt", text: "Một buổi sáng" }],
      tips: "Gửi xe|Cổng phía Đông", program: "17:43|Đón khách|Sân ngoài",
      dressCode: "Xanh bạc hà", dressColors: [], privateNote: "Hẹn gặp bên hồ",
    };
    await page.addInitScript(draft => {
      if (window === window.top && !localStorage.getItem("sayhello:nhap-thiep"))
        localStorage.setItem("sayhello:nhap-thiep", JSON.stringify(draft));
    }, { theme, vows });
    await page.goto(origin + "/tao-thiep/?mau=" + theme + "&mo=1", { waitUntil: "domcontentloaded" });
    await frame.locator("html.sh-open #chuyen").waitFor({ state: "attached" });
    const stitch = theme === "stitch";
    const fields = [
      ["chuyen", "Ngày đầu gặp mặt", "Tên kỷ niệm"],
      [stitch ? "mau" : "luu-y", "Cổng phía Đông", "Chi tiết 1"],
      [stitch ? "mau" : "trang-phuc", "Xanh bạc hà", "Gợi ý trang phục"],
      [stitch ? "mau" : "lich", "Đón khách", "Hoạt động 1"],
    ];
    for (const [id, text, label] of fields) {
      const section = frame.locator("#" + id);
      const target = section.getByText(text).last();
      if (width < 768) await target.tap();
      else await target.click();
      const dialog = page.getByRole("dialog");
      const input = dialog.getByRole("textbox", { name: label, exact: true });
      await input.waitFor();
      assert.equal(await input.inputValue(), text);
      assert.equal(await dialog.getByRole("button", { name: "Mừng cưới" }).count(), 0);
      await input.fill(text + " mới");
      await section.filter({ hasText: text + " mới" }).waitFor({ state: "attached" });
      await dialog.getByRole("button", { name: "Đóng" }).click();
    }
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("sayhello:nhap-thiep")).vows.program.includes("Đón khách mới"));
    await page.reload({ waitUntil: "domcontentloaded" });
    for (const [id, text] of fields)
      await frame.locator("#" + id).filter({ hasText: text + " mới" }).waitFor({ state: "attached" });
    console.log("PASS", theme, width, "tap, edit, persist");
    await page.close();
  }
} finally {
  await browser.close();
}
