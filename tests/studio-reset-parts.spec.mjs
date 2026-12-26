import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  for (const width of [320, 390, 1440]) {
    const page = await browser.newPage({
      viewport: { width, height: 740 }, hasTouch: width < 640, isMobile: width < 640,
      colorScheme: width === 390 ? "dark" : "light",
    });
    page.setDefaultTimeout(10000);
    await page.addInitScript(() => {
      // Studio refreshes its preview in child frames after a layout change.
      if (window !== window.top) return;
      localStorage.setItem("sayhello:nhap-thiep", JSON.stringify({
        theme: "hiyori-b", groom: "An", bride: "Mai", palette: "sage",
        effects: false, sectionLayout: ["omit:countdown"],
      }));
    });
    const button = name => page.getByRole("button", { name, exact: true });
    await page.goto((process.env.WEB_URL || "http://localhost:3000") + "/tao-thiep/");
    await button("Thiết kế").click();
    await button("Khôi phục từng phần").click();
    const menu = page.getByRole("menu");
    await menu.waitFor();
    const box = await menu.boundingBox();
    assert.ok(box.x >= 0 && box.x + box.width <= width && box.y >= 0 && box.y + box.height <= 740);
    assert.equal(await menu.getByRole("menuitem").count(), 3);
    await menu.getByRole("menuitem", { name: "Bố cục các phần" }).click();
    await page.waitForFunction(() => !JSON.parse(localStorage.getItem("sayhello:nhap-thiep")).sectionLayout);
    const draft = await page.evaluate(() => JSON.parse(localStorage.getItem("sayhello:nhap-thiep")));
    assert.equal(draft.effects, false);
    assert.equal(draft.palette, "sage");
    assert.equal(draft.groom, "An");
    await button("Quay lại bước trước").click();
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("sayhello:nhap-thiep")).sectionLayout?.includes("omit:countdown"));
    await page.close();
    console.log("PASS partial layout reset and undo", width);
  }
} finally { await browser.close(); }
