import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  for (const width of [320, 390, 1440]) {
    const page = await browser.newPage({
      viewport: { width, height: 720 }, isMobile: width < 768, hasTouch: width < 768,
      permissions: width === 390 ? [] : ["geolocation"],
      geolocation: { latitude: 16.4637, longitude: 107.5909 },
    });
    page.setDefaultTimeout(9000);
    const button = name => page.getByRole("button", { name, exact: true });
    const map = page.getByLabel("Liên kết Google Maps");
    const testLink = page.getByRole("link", { name: /Mở thử chỉ đường/ });
    const address = page.getByPlaceholder("Địa chỉ chi tiết (tuỳ chọn)");
    const link = "https://maps.app.goo.gl/StudioTest";
    await page.goto(new URL("/tao-thiep/?mau=stitch&chu=Nam&dau=An&ngay=2028-06-23",
      process.env.WEB_URL || "http://localhost:3000").href);
    await button("Nội dung").click();
    await page.getByPlaceholder("Địa điểm", { exact: true }).fill("Nhà hàng");
    await address.fill("Huế");
    await page.locator("summary").filter({ hasText: "Chỉ đường" }).click();
    assert.equal(new URL(await testLink.getAttribute("href")).searchParams.get("query"), "Huế");
    await map.fill("https://example.org/maps");
    assert.equal(await map.getAttribute("aria-invalid"), "true");
    assert.equal(await testLink.count(), 0);
    await map.fill("");
    await button("Lấy vị trí hiện tại").click();
    if (width === 390) {
      await page.getByText(/Không lấy được vị trí/).waitFor();
      assert.equal(await map.inputValue(), "");
    } else {
      await page.getByText(/Đã lấy vị trí/).waitFor();
      assert.equal(new URL(await testLink.getAttribute("href")).searchParams.get("query"), "16.463700,107.590900");
    }
    await map.fill(link);
    await address.fill("Hà Nội");
    await button("Giữ vị trí này").click();
    assert.equal(await testLink.getAttribute("href"), link);
    assert.equal(await testLink.getAttribute("target"), "_blank");
    await page.context().route(link, route => route.fulfill({ contentType: "text/plain", body: "Map test" }));
    const popup = page.waitForEvent("popup");
    await testLink.click();
    const opened = await popup;
    await opened.waitForURL(link);
    await opened.close();
    assert.ok(await page.getByRole("dialog").evaluate(el => el.scrollWidth <= el.clientWidth));
    await page.keyboard.press("Escape");
    const rendered = () => page.waitForFunction(url => {
      const doc = document.querySelector("iframe.pointer-events-auto")?.contentDocument;
      return [...(doc?.querySelectorAll("a") || [])].some(a => a.href === url) && doc.body.textContent.includes("Hà Nội");
    }, link);
    await rendered();
    await page.reload();
    await rendered();
    await button("Nội dung").click();
    await page.getByText("Chỉ đường · Đã chọn vị trí").click();
    await map.fill("");
    assert.equal(new URL(await testLink.getAttribute("href")).searchParams.get("query"), "Hà Nội");
    await page.close();
    console.log("PASS directions", width);
  }
} finally { await browser.close(); }
