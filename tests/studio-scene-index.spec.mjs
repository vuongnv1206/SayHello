import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  for (const [theme, width, height] of [["heritage", 320, 568], ["hiyori-b", 390, 844], ["stitch", 1440, 900]]) {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: width < 768, hasTouch: width < 768 });
    page.setDefaultTimeout(12000);
    const button = name => page.getByRole("button", { name, exact: true });
    const frame = page.locator("iframe.pointer-events-auto").contentFrame();
    const origin = process.env.WEB_URL || "http://localhost:3000";
    let posts = 0;
    page.on("request", request => { if (request.url().includes("/api/xem-thu/")) posts++; });
    await page.goto(origin + "/tao-thiep/?mau=" + theme, { waitUntil: "domcontentloaded" });
    await frame.locator("#album").waitFor({ state: "attached" });
    await button("Nội dung").click();
    const toc = page.getByRole("region", { name: "Các phần trên thiệp" });
    await toc.getByText(/Mục lục/).click();
    const actual = await frame.locator(".sh-gate[data-scene], .sh-scene[data-scene]").evaluateAll(elements =>
      elements.filter(el => !el.hidden || el.dataset.kind === "gate").map(el => el.getAttribute("aria-label")));
    const labels = await toc.locator("li button").evaluateAll(elements => elements.map(el => el.getAttribute("aria-label")));
    assert.deepEqual(labels.map(label => label.replace(/^Đến /, "").replace(/ [0-9]+$/, "")), actual);
    assert.ok(new Set(labels).size === labels.length);
    await button("Tổng quan dạng lưới").click();
    assert.equal(await toc.locator("li").count(), actual.length);
    assert.equal(await toc.evaluate(el => el.scrollWidth <= el.clientWidth + 1), true);
    const album = await frame.locator("#album").getAttribute("aria-label");
    const before = posts;
    await button("Đến " + album).click();
    await page.waitForFunction(() => {
      const doc = document.querySelector("iframe.pointer-events-auto")?.contentDocument;
      const rect = doc?.getElementById("album")?.getBoundingClientRect();
      return doc?.documentElement.classList.contains("sh-open") && rect?.top < 100 && rect?.bottom > 100;
    });
    assert.equal(posts, before, "navigating an unchanged invitation must not reload it");
    await button("Nội dung").click();
    await toc.getByText(/Mục lục/).click();
    await button("Đến Bìa thiệp").click();
    await frame.locator("html.sh-locked .sh-gate").waitFor();
    console.log("PASS", theme, width, labels.length, "sections, list, grid, album and cover");
    await button("Nội dung").click();
    await toc.getByText(/Mục lục/).click();
    await button("Sắp xếp và ẩn").click();
    if (theme === "stitch" || theme === "heritage") {
      await button("Đưa Chuyện đôi mình xuống").click();
      await frame.locator("#album + #chuyen").waitFor({ state: "attached" });
    }
    await button("Ẩn " + album).click();
    await frame.locator('template[data-hidden-scene="album"]').waitFor({ state: "attached" });
    assert.equal(await frame.locator("#album").count(), 0);
    await button("Hiện " + album).click();
    await frame.locator("#album").waitFor({ state: "attached" });
    if (theme === "stitch" || theme === "heritage") assert.equal(await frame.locator("#album + #chuyen").count(), 1);
    await toc.getByText(/Ẩn các phần chưa dùng/).click();
    await frame.locator('template[data-hidden-scene="album"][data-auto-hidden="1"]').waitFor({ state: "attached" });
    assert.equal(await toc.getByText(/Ẩn các phần chưa dùng/).count(), 0);
    await button("Hiện " + album).click();
    await frame.locator("#album").waitFor({ state: "attached" });
    console.log("PASS", theme, "section layout and unused sections");
    await page.close();
  }
} finally {
  await browser.close();
}
