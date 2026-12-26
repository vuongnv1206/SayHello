import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({ args: ["--disable-back-forward-cache"] });
const origin = process.env.WEB_URL || "http://localhost:3000";
try {
  for (const width of [320, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 840 }, isMobile: width < 768, hasTouch: width < 768 });
    page.setDefaultTimeout(12000);
    const button = (root, name) => root.getByRole("button", { name, exact: true });
    const search = page.getByLabel("Tìm mẫu thiệp", { exact: true });
    const card = page.locator('[data-gallery-card="hiyori-b"]');
    await page.goto(origin + "/#mau", { waitUntil: "domcontentloaded" });
    const standard = page.getByRole("group", { name: "Hạng mẫu và mức giá" }).getByRole("button", { name: /Standard/ });
    await standard.click();
    await search.fill("Hiyori B");
    await button(card, "Xanh xô thơm").click();
    await button(card, "+ So sánh").click();
    const link = card.getByRole("link", {name: "Xem mẫu", exact: true});
    await link.evaluate(el => el.scrollIntoView({block:"center", behavior:"instant"}));
    const y = (await card.boundingBox()).y;
    await link.click();
    await page.waitForURL(/demo\/hiyori-b\/sage/);
    await page.goBack({ waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => document.querySelector('[aria-label="Tìm mẫu thiệp"]')?.value === "Hiyori B");
    await button(card, "Đã chọn").waitFor();
    assert.equal(await standard.getAttribute("aria-pressed"), "true");
    const saved = await page.evaluate(() => JSON.parse(sessionStorage.getItem(history.state.shGalleryKey)));
    assert.deepEqual(Object.keys(saved).sort(), [
      "announceMode", "collection", "page", "picked", "position", "savedOnly", "search", "selectedVariants", "showAll", "style", "tone",
    ]);
    assert.equal(await button(card, "Xanh xô thơm").getAttribute("aria-pressed"), "true");
    await page.waitForFunction(y => Math.abs(document.querySelector('[data-gallery-card="hiyori-b"]').getBoundingClientRect().top - y) < 20, y);
    await button(page, "Bỏ chọn").click();
    await button(page, "Xoá bộ lọc").click();
    const nav = page.getByRole("navigation", {name:"Phân trang mẫu thiệp"});
    await button(nav, "2").click();
    await nav.locator('[aria-current="page"]').filter({hasText:"2"}).waitFor();
    const second = await page.locator("[data-gallery-card]").nth(5).getAttribute("data-gallery-card");
    await page.locator("[data-gallery-card]").nth(5).evaluate(el => el.scrollIntoView({behavior:"instant"}));
    await page.reload({ waitUntil: "domcontentloaded" });
    await nav.locator('[aria-current="page"]').filter({hasText:"2"}).waitFor();
    assert.equal(await page.locator("[data-gallery-card]").nth(5).getAttribute("data-gallery-card"), second);
    await page.goto(origin + "/?fresh=1#mau", { waitUntil: "domcontentloaded" });
    await button(nav, "1").waitFor();
    assert.equal(await button(nav, "1").getAttribute("aria-current"), "page");
    assert.equal(await standard.getAttribute("aria-pressed"), "false");
    await page.addInitScript(() => {
      if (window === window.top && history.state?.shGalleryKey) sessionStorage.setItem(history.state.shGalleryKey, "{");
    });
    await page.reload({ waitUntil: "domcontentloaded" });
    await search.fill("Hiyori B");
    await card.waitFor();
    console.log("PASS", width, "back, position, case, comparison, page and fresh visit");
    await page.close();
  }
} finally { await browser.close(); }
