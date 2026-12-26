import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
try {
  for (const mode of ["default", "weak", "enabled", "offline"]) {
    const width = mode === "enabled" ? 390 : 1440;
    const page = await browser.newPage({ viewport: { width, height: 844 }, isMobile: width < 500 });
    page.setDefaultTimeout(9000);
    await page.addInitScript(weak => {
      Object.defineProperty(navigator, "hardwareConcurrency", { value: weak ? 2 : 8 });
      Object.defineProperty(navigator, "deviceMemory", { value: 8 });
    }, mode === "weak");
    const workers = [], requests = [];
    page.on("worker", w => workers.push(w.url()));
    page.context().on("request", req => {
      if (req.url().includes("/studio-face/")) requests.push(req.url());
    });
    if (mode === "offline") await page.route("**/studio-focus.js", route => route.abort());
    const origin = process.env.WEB_URL || "http://localhost:3000";
    const open = () => page.getByRole("button", { name: "Ảnh", exact: true }).click();
    await page.goto(origin + "/tao-thiep/?mau=stitch&chu=An&dau=Mai" + (mode === "default" ? "" : "&thuCanAnh=1"));
    await open();
    const blank = await page.evaluate(() => document.createElement("canvas").toDataURL().split(",")[1]);
    const input = page.getByLabel("Tải ảnh cưới nháp");
    await input.setInputFiles("packages/themes/bien-som/images/coast/bride.webp");
    const auto = mode === "enabled";
    await page.getByText(auto ? "#1 · Trên" : "#1 · Giữa", { exact: true }).waitFor();
    if (auto) {
      assert.equal(workers.filter(url => url.endsWith("/studio-focus.js")).length, 1);
      assert.ok(requests.some(url => url.endsWith(".wasm")));
      assert.ok(requests.every(url => new URL(url).origin === origin));
      await input.setInputFiles({ name: "blank.png", mimeType: "image/png", buffer: Buffer.from(blank, "base64") });
      await page.getByText("#2 · Giữa", { exact: true }).waitFor();
      const photo = page.getByAltText("Ảnh nháp 1");
      const bounds = await photo.boundingBox();
      await photo.locator("..").click({ position: { x: 20, y: bounds.height - 8 } });
      await page.waitForFunction(() => JSON.parse(localStorage.getItem("sayhello:nhap-thiep"))?.placements?.[0]?.focus === 80);
      await page.reload();
      await open();
      await page.getByText("#1 · Dưới", { exact: true }).waitFor();
      assert.equal(workers.filter(url => url.endsWith("/studio-focus.js")).length, 1);
    } else assert.equal(requests.length, 0);
    console.log(mode, "PASS", requests.length);
    await page.close();
  }
} finally {
  await browser.close();
}
