import assert from "node:assert/strict";
import { chromium } from "playwright";

const origin = process.env.WEB_URL || "http://localhost:3000";
const browser = await chromium.launch();
try {
  for (const width of [320, 390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 740 }, isMobile: width < 500 });
    page.setDefaultTimeout(10000);
    let inject = false;
    await page.route("**/api/xem-thu/", async route => {
      if (!inject || await page.evaluate(() => window.retryClicked)) return route.continue();
      const payload = route.request().postDataJSON();
      payload.events[0].date = "invalid";
      return route.continue({ postData: JSON.stringify(payload) });
    });
    const button = name => page.getByRole("button", { name, exact: true });
    await page.goto(origin + "/tao-thiep/?mau=stitch&chu=Quang&dau=Nhung&ngay=2031-05-11");
    const active = page.locator("iframe.pointer-events-auto");
    await active.contentFrame().locator("[data-scene]").first().waitFor({ state: "attached" });
    const initial = await active.getAttribute("data-buffer-key");
    inject = true;
    await button("Thêm").click();
    await button("Mừng cưới").click();
    await page.getByPlaceholder("Số tài khoản").first().fill("001");
    await button("Đóng").click();
    const warning = page.getByRole("alert").filter({hasText:"ngày giờ không hợp lệ"});
    await warning.waitFor();
    assert.match(await warning.innerText(), /bản xem trước gần nhất/);
    assert.equal(await active.getAttribute("data-buffer-key"), initial);
    assert.match(await active.contentFrame().locator("body").textContent(), /Quang/);
    assert.ok(await warning.evaluate(el => el.getBoundingClientRect().right <= innerWidth));
    await button("Thử lại").evaluate(el => el.addEventListener("click", () => { window.retryClicked = true; }, {once:true}));
    await button("Thử lại").click();
    await warning.waitFor({state:"detached"});
    await page.waitForFunction(key => {
      const frame = document.querySelector("iframe.pointer-events-auto");
      return frame && frame.dataset.bufferKey !== key;
    }, initial);
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("sayhello:nhap-thiep"))?.accounts[0].number === "001");
    await page.close();
    console.log("PASS last valid preview, retry and draft", width);
  }
} finally { await browser.close(); }
