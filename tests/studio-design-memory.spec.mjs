import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const origin = process.env.WEB_URL || "http://localhost:3000";
  const button = name => page.getByRole("button", { name, exact: true });
  const draft = () => page.evaluate(() => JSON.parse(localStorage.getItem("sayhello:nhap-thiep")));
  const choose = async id => {
    await button("Thiết kế").click();
    await page.getByPlaceholder("Tìm mẫu thiệp...").fill(id);
    await page.locator('[role=dialog] button:has(img)').first().click();
    await page.waitForFunction(id => JSON.parse(localStorage.getItem("sayhello:nhap-thiep"))?.theme === id, id);
  };
  await page.goto(origin + "/tao-thiep/?mau=hiyori-b&chu=An&dau=Mai", { waitUntil: "domcontentloaded" });
  await button("Thiết kế").click();
  await button("Xanh xô thơm").click();
  await page.keyboard.press("Escape");
  await button("Ảnh").click();
  const bytes = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    return canvas.toDataURL().split(",")[1];
  });
  await page.getByLabel("Tải ảnh cưới nháp").setInputFiles([1,2,3].map(i => ({
    name: i + ".png", mimeType: "image/png", buffer: Buffer.from(bytes, "base64"),
  })));
  await button("Ghim ảnh 2").click();
  await page.waitForFunction(() => JSON.parse(localStorage.getItem("sayhello:nhap-thiep"))?.placements?.[1]?.pinned);
  const initial = (await draft()).placements;
  await button("Thử cách sắp ảnh khác").click();
  await button("Ẩn ảnh 1").click();
  await button("Hiện ảnh 1").waitFor();
  await button("Đóng").click();
  await choose("stitch");
  assert.equal((await draft()).palette, "");
  await button("Nội dung").click();
  await page.getByLabel("Chú rể", { exact: true }).fill("Quang");
  await button("Đóng").click();
  await page.reload({ waitUntil: "domcontentloaded" });
  await choose("hiyori-b");
  const restored = await draft();
  assert.equal(restored.groom, "Quang");
  assert.equal(restored.palette, "sage");
  assert.deepEqual(restored.placements, [{ ...initial[2], hidden: true }, initial[1], initial[0]]);
  await button("Thiết kế").click();
  await button("Khôi phục từng phần").click();
  assert.equal(await page.getByRole("menuitem").count(), 1);
  await page.getByRole("menuitem", { name: "Màu sắc" }).click();
  await page.waitForFunction(() => !JSON.parse(localStorage.getItem("sayhello:nhap-thiep")).palette);
  assert.deepEqual((await draft()).placements, restored.placements);
  await button("Quay lại bước trước").click();
  await page.waitForFunction(() => JSON.parse(localStorage.getItem("sayhello:nhap-thiep")).palette === "sage");
  await button("Thiết kế").click();
  await page.getByText("Khôi phục thiết kế gốc", { exact: false }).click();
  await page.waitForFunction(() => !JSON.parse(localStorage.getItem("sayhello:nhap-thiep")).palette);
  assert.equal((await draft()).groom, "Quang");
  const expectedPhotos = restored.placements.map(photo => {
    const centered = { ...photo, focus: 50 };
    delete centered.frame;
    return centered;
  });
  assert.deepEqual((await draft()).placements, expectedPhotos);
  await button("Ảnh").click();
  await button("Hiện ảnh 1").waitFor();
  assert.equal(await button("Ghim ảnh 2").getAttribute("aria-pressed"), "true");
  await button("Đóng").click();
  await button("Quay lại bước trước").click();
  await button("Ảnh").click();
  await button("Ghim ảnh 3").waitFor();
  await button("Hiện ảnh 1").waitFor();
  assert.equal(await button("Ghim ảnh 2").getAttribute("aria-pressed"), "true");
  await page.waitForFunction(() => JSON.parse(localStorage.getItem("sayhello:nhap-thiep")).palette === "sage");
  console.log("PASS Studio theme memory, pins, reset, undo, rapid reload");
  await button("Đóng").click();
  await page.evaluate(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value) {
      if (key === "sayhello:nhap-thiep") throw new DOMException("Storage full", "QuotaExceededError");
      write.call(this, key, value);
    };
    window.restoreWrite = () => { Storage.prototype.setItem = write; };
  });
  await button("Nội dung").click();
  await page.getByLabel("Chú rể", { exact: true }).fill("Huy");
  await button("Đóng").click();
  await button("Thử lưu lại").waitFor();
  assert.equal((await draft()).groom, "Quang");
  const warning = page.waitForEvent("dialog", { timeout: 5000 });
  await page.evaluate(() => setTimeout(() => location.reload(), 0));
  const dialog = await warning;
  assert.equal(dialog.type(), "beforeunload");
  await dialog.dismiss();
  await button("Thử lưu lại").waitFor();
  assert.equal((await draft()).groom, "Quang");
  await page.evaluate(() => window.restoreWrite());
  await button("Thử lưu lại").click();
  await button("Thử lưu lại").waitFor({ state: "detached" });
  assert.equal((await draft()).groom, "Huy");
  console.log("PASS quota failure preserves previous draft and retries user edits");

  const prior = await draft();
  await page.goto(origin + "/tao-thiep/?mau=stitch&chu=Long&ngay=2031-05-10", { waitUntil: "domcontentloaded" });
  const waitTheme = id => page.waitForFunction(id =>
    JSON.parse(localStorage.getItem("sayhello:nhap-thiep"))?.theme === id, id);
  await waitTheme("stitch");
  const selection = await draft();
  assert.equal(selection.groom, "Long");
  assert.equal(selection.events[selection.main].date.slice(0,10), "2031-05-10");
  await page.reload({ waitUntil: "domcontentloaded" });
  await button("Quay lại bước trước").click();
  await waitTheme(prior.theme);
  const reverted = await draft();
  for (const key of ["palette", "placements", "savedDesigns", "groom", "events"]) {
    assert.deepEqual(reverted[key], prior[key], key);
  }
  await page.reload({ waitUntil: "domcontentloaded" });
  await button("Làm lại bước vừa hoàn tác").click();
  await waitTheme("stitch");
  assert.deepEqual((await draft()).events, selection.events);
  await page.goto(origin + "/tao-thiep/?mau=stitch&chu=Long&ngay=2031-05-10", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => !location.search);
  assert.equal(await button("Quay lại bước trước").isDisabled(), true);
  console.log("PASS gallery selection undo and redo across reloads and unchanged selection");

  const editName = async name => {
    await button("Nội dung").click();
    await page.getByLabel("Chú rể", { exact: true }).fill(name);
    await button("Đóng").click();
    await page.waitForFunction(name => JSON.parse(localStorage.getItem("sayhello:nhap-thiep"))?.groom === name, name);
  };
  await editName("Dũng");
  await page.evaluate(() => {
    const key = "sayhello:nhap-thiep";
    const draft = JSON.parse(localStorage.getItem(key));
    localStorage.setItem(key, JSON.stringify({ ...draft, groom: "Tuấn", historyId: "another-tab" }));
  });
  await page.reload();
  await page.waitForFunction(() => JSON.parse(localStorage.getItem("sayhello:nhap-thiep")).historyId !== "another-tab");
  assert.equal((await draft()).groom, "Tuấn");
  assert.ok(await button("Quay lại bước trước").isDisabled());
  await page.evaluate(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value) {
      if (this === sessionStorage) throw new DOMException("Storage full", "QuotaExceededError");
      write.call(this, key, value);
    };
  });
  await editName("Việt");
  await page.reload();
  await button("Nội dung").click();
  assert.equal(await page.getByLabel("Chú rể", { exact: true }).inputValue(), "Việt");
  await button("Đóng").click();
  assert.ok(await button("Quay lại bước trước").isDisabled());
  console.log("PASS unrelated history ignored and draft survives unavailable session storage");
} finally {
  await browser.close();
}
