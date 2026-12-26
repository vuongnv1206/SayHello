import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
const origin = process.env.WEB_URL || "http://localhost:3000";
try {
  for (const width of [320, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 860 }, isMobile: width < 768, hasTouch: width < 768 });
    page.setDefaultTimeout(20000);
    const button = name => page.getByRole("button", { name, exact: true });
    const dialog = page.getByRole("dialog");
    const heart = dialog.locator('button[aria-label^="Yêu thích "]');
    const palette = value => page.waitForFunction(v => {
      const draft = JSON.parse(localStorage.getItem("sayhello:nhap-thiep"));
      return draft?.theme === "hiyori-b" && draft.palette === v && draft.groom === "An";
    }, value);
    await page.goto(origin + "/tao-thiep/?mau=hiyori-b&chu=An", {waitUntil: "domcontentloaded"});
    await button("Thiết kế").click();
    await button("Xanh xô thơm").click();
    await heart.click();
    assert.equal(await heart.getAttribute("aria-pressed"), "true");
    await palette("sage");
    await page.goto(origin + "/#mau", {waitUntil: "domcontentloaded"});
    const filter = page.getByRole("button", {name: /Yêu thích \(1\)/});
    await filter.click();
    const card = page.locator("article").filter({has: page.locator('a[href*="mau=hiyori-b"]')});
    const create = card.getByRole("link", {name: "Dùng mẫu này"});
    assert.match(await create.getAttribute("href"), /mau-sac=sage/);
    assert.equal(await card.count(), 1);
    assert.ok(await card.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
    const title = await card.locator("h3").first().innerText();
    await filter.click();
    await page.getByLabel("Tìm mẫu thiệp", {exact:true}).fill(title);
    const galleryHeart = card.locator('button[aria-label^="Yêu thích "]');
    assert.equal(await galleryHeart.getAttribute("aria-pressed"), "false");
    await galleryHeart.click();
    await filter.click();
    await card.getByRole("button", {name:"Mặc định", exact:true}).click();
    assert.match(await create.getAttribute("href"), /mau-sac=(&|$)/);
    await create.click();
    await palette("");
    await button("Thiết kế").click();
    await button("♥ Yêu thích").click();
    assert.equal(await dialog.locator("button:has(img)").count(), 2);
    await dialog.locator("button:has(img)").filter({ hasText: "Xanh xô thơm" }).click();
    await palette("sage");
    await button("Thiết kế").click();
    await heart.click();
    assert.equal(await heart.getAttribute("aria-pressed"), "false");
    await page.reload({waitUntil:"domcontentloaded"});
    await button("Thiết kế").click();
    await button("♥ Yêu thích").click();
    assert.equal(await dialog.locator("button:has(img)").count(), 1);
    assert.match(await dialog.locator("button:has(img)").innerText(), /Mặc định/);
    console.log("PASS", width, "save two cases, restore default and sage, remove one and reload");
    await page.close();
  }
} finally { await browser.close(); }
