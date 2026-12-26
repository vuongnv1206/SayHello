import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  for (const width of [320, 390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 800 }, isMobile: width < 500, hasTouch: width < 500 });
    page.setDefaultTimeout(10000);
    const button = name => page.getByRole("button", { name, exact: true });
    const draft = () => page.evaluate(() => localStorage.getItem("sayhello:nhap-thiep"));
    const waitTheme = id => page.waitForFunction(id => JSON.parse(localStorage.getItem("sayhello:nhap-thiep"))?.theme === id, id);
    await page.goto((process.env.WEB_URL || "http://localhost:3000") + "/tao-thiep/?mau=hiyori-b&chu=Thanh&dau=Huong");
    await waitTheme("hiyori-b");
    const before = await draft();
    const original = page.locator("iframe.pointer-events-auto").first();
    await original.waitFor();
    const handle = await original.elementHandle();
    const trial = page.getByRole("dialog", { name: /^Thử mẫu/ });
    const start = async () => {
      await button("Thiết kế").click();
      await page.getByPlaceholder("Tìm mẫu thiệp...").fill("stitch");
      await page.getByRole("button", { name: /^Thử mẫu/ }).first().click();
      const content = trial.frameLocator("iframe.pointer-events-auto").locator("[data-scene]");
      await content.first().waitFor({state:"attached"});
      assert.ok(await content.count() > 2);
      assert.match((await content.allTextContents()).join(" "), /Thanh/);
    };
    await start();
    const hold = button("Giữ để so sánh");
    const box = await hold.boundingBox();
    assert.ok(box.x >= 0 && box.x + box.width <= width);
    const touch = width < 500 ? await page.context().newCDPSession(page) : null;
    if (touch) {
      await touch.send("Input.dispatchTouchEvent", {type:"touchStart", touchPoints:[{x:box.x+10, y:box.y+10}]});
    } else {
      await page.mouse.move(box.x + 10, box.y + 10);
      await page.mouse.down();
    }
    await trial.getByText("Thiệp đang sửa").waitFor();
    assert.equal(await hold.getAttribute("aria-pressed"), "true");
    assert.ok(await trial.locator("iframe.pointer-events-auto").isHidden());
    if (touch) await touch.send("Input.dispatchTouchEvent", {type:"touchEnd", touchPoints:[]});
    else await page.mouse.up();
    await trial.getByText(/^Thử mẫu ·/).waitFor();
    await hold.focus();
    await page.keyboard.down("Space");
    assert.equal(await hold.getAttribute("aria-pressed"), "true");
    await page.keyboard.up("Space");
    assert.equal(await hold.getAttribute("aria-pressed"), "false");
    assert.equal(await draft(), before);
    await button("Hủy").click();
    await trial.waitFor({ state: "detached" });
    assert.ok(await handle.evaluate(el => el.isConnected && el.classList.contains("pointer-events-auto")));
    assert.equal(await draft(), before);
    await start();
    await button("Dùng mẫu này").click();
    await waitTheme("stitch");
    await button("Quay lại bước trước").click();
    await waitTheme("hiyori-b");
    await page.close();
    console.log("PASS full trial, compare, cancel, apply and undo", width);
  }
} finally { await browser.close(); }
