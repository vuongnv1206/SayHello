import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  for (const [theme, width] of [["stitch", 320], ["hiyori-b", 390], ["stitch", 1440]]) {
    const page = await browser.newPage({ viewport: { width, height: width === 320 ? 568 : 844 }, isMobile: width < 768, hasTouch: width < 768 });
    page.setDefaultTimeout(15000);
    const button = name => page.getByRole("button", { name, exact: true });
    const field = name => page.getByRole("textbox", { name, exact: true });
    const frame = page.locator("iframe.pointer-events-auto").contentFrame();
    const scene = (id, hasText) => frame.locator("#" + id).filter({ hasText }).waitFor({ state: "attached" });
    const stitch = theme === "stitch";
    await page.goto((process.env.WEB_URL || "http://localhost:3000") + "/tao-thiep/?mau=" + theme, { waitUntil: "domcontentloaded" });
    await button("Nội dung").click();
    await page.getByText(/Mục lục/).click();
    await button("Sắp xếp và ẩn").click();
    await page.getByText(/Ẩn các phần chưa dùng/).click();
    await frame.locator('template[data-hidden-scene="chuyen"]').waitFor({ state: "attached" });
    await button("Đóng").click();
    await button("Thêm").click();
    await button(stitch ? "Chuyện đôi mình" : "Chuyện chúng mình").click();
    await field("Tên kỷ niệm").fill("Lần đầu cùng đi biển");
    await field("Câu chuyện").fill("Một ngày tháng tám");
    await scene("chuyen", "Một ngày tháng tám");
    await button("Thêm kỷ niệm").click();
    await field("Tên kỷ niệm").last().fill("Lễ đính hôn");
    await scene("chuyen", "Lễ đính hôn");
    await button("Xóa kỷ niệm 2").click();
    await button("Gợi ý trang phục").click();
    await field("Gợi ý trang phục").fill("Xanh bạc hà");
    await scene(stitch ? "mau" : "trang-phuc", "Xanh bạc hà");
    if (stitch) assert.equal(await frame.locator("#mau dl").count(), 0);
    await button("Lưu ý cho khách").click();
    await field("Lưu ý 1").fill("Gửi xe ở cổng sau");
    await scene(stitch ? "mau" : "luu-y", "Gửi xe ở cổng sau");
    await button("Lịch trình buổi tiệc").click();
    await field("Giờ 1").fill("17:43");
    await field("Hoạt động 1").fill("Tiệc trà");
    await field("Ghi chú 1").fill("Bên giàn hoa");
    await scene(stitch ? "mau" : "lich", "Bên giàn hoa");
    await button("Thêm hoạt động").click();
    await field("Hoạt động 2").fill("Tặng quà");
    await scene(stitch ? "mau" : "lich", "Tặng quà");
    await button("Xóa hoạt động 2").click();
    const note = stitch ? "Lời nhắn" : "Lời mời";
    await button(note).click();
    await field(note).fill("Hẹn gặp bên hồ");
    await scene(stitch ? "loi-nhan" : "loi-moi", "Hẹn gặp bên hồ");
    assert.ok(await page.getByRole("dialog").evaluate(el => el.scrollWidth <= el.clientWidth + 1));
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("sayhello:nhap-thiep"))?.vows?.privateNote === "Hẹn gặp bên hồ");
    await page.reload({ waitUntil: "domcontentloaded" });
    await scene("chuyen", "Một ngày tháng tám");
    await scene(stitch ? "mau" : "lich", "Tiệc trà");
    assert.doesNotMatch(await frame.locator(stitch ? "#mau" : "#lich").textContent(), /Tặng quà/);
    assert.doesNotMatch(await frame.locator("#chuyen").textContent(), /Lễ đính hôn/);
    await scene(stitch ? "loi-nhan" : "loi-moi", "Hẹn gặp bên hồ");
    console.log("PASS", theme, width, "add, restore, remove and reload");
    await page.close();
  }
  for (const [theme, dressCode] of [["exhibit", false], ["korean", true], ["phong-thu", false]]) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.goto((process.env.WEB_URL || "http://localhost:3000") + "/tao-thiep/?mau=" + theme, { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Thêm", exact: true }).click();
    const dialog = page.getByRole("dialog");
    await dialog.waitFor();
    assert.equal(await dialog.getByRole("button", { name: "Gợi ý trang phục" }).count(), Number(dressCode));
    assert.equal(await dialog.getByRole("button", { name: "Lịch trình buổi tiệc" }).count(), Number(theme !== "phong-thu"));
    console.log("PASS", theme, "supported fields");
    await page.close();
  }
} finally {
  await browser.close();
}
