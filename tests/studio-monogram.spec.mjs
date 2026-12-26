import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
const origin = process.env.WEB_URL || "http://localhost:3000";
try {
  for (const [theme, width, selector, automatic] of [
    ["phong-thu", 320, ".chu-long:not(.mot)", "NM"],
    ["hiyori-b", 390, ".hy-stamp", "NM"],
    ["stitch", 1440, ".seam b", "ĐĐ"],
    ["dao-xuan", 390, ".dx-monogram", "NM"],
    ["jardim", 390, ".jd-heading > span", "ĐĐ"],
    ["heritage", 390, ".hr-cover b", "ĐĐ"],
    ["korean", 390, ".kr-wax", "ĐĐ"],
  ]) {
    const page = await browser.newPage({ viewport: { width, height: 840 }, isMobile: width < 768, hasTouch: width < 768 });
    page.setDefaultTimeout(20000);
    const button = name => page.getByRole("button", { name, exact: true });
    const mark = value => page.waitForFunction(([selector, value]) => {
      const doc = document.querySelector("iframe.pointer-events-auto")?.contentDocument;
      const node = doc?.querySelector(selector);
      return node && node.textContent.replace(/[&·\s]/g, "") === value;
    }, [selector, value]);
    const more = async () => {
      await button("Nội dung").click();
      await page.getByText(/Thông tin thêm \(khách thử/).click();
    };
    if (["dao-xuan", "phong-thu"].includes(theme)) {
      await page.addInitScript(theme => {
        if (window === window.top && !localStorage.getItem("sayhello:nhap-thiep"))
          localStorage.setItem("sayhello:nhap-thiep", JSON.stringify({theme, groom:"Đăng Minh", bride:"Đan Nhi"}));
      }, theme);
      await page.goto(origin + "/tao-thiep/", {waitUntil:"domcontentloaded"});
    } else await page.goto(origin + "/tao-thiep/?mau=" + theme + "&chu=Đăng+Minh&dau=Đan+Nhi", {waitUntil:"domcontentloaded"});
    await mark(automatic === "NM" ? "MN" : "ĐĐ");
    await more();
    await page.getByLabel("Chữ chú rể").fill("đ");
    await page.getByLabel("Chữ cô dâu").fill("ánh".normalize("NFD"));
    await mark("ĐÁ");
    for (let i = 0; i < 3; i++) await button("Đổi thứ tự tên").click();
    await mark("ÁĐ");
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("sayhello:nhap-thiep"))?.order === "bride-first");
    assert.ok(await page.getByRole("dialog").evaluate(el => el.scrollWidth <= el.clientWidth + 1));
    await page.reload({waitUntil:"domcontentloaded"});
    await mark("ÁĐ");
    await more();
    await button("Dùng chữ tự động").click();
    await mark(automatic);
    const data = await page.evaluate(() => JSON.parse(localStorage.getItem("sayhello:nhap-thiep")));
    assert.deepEqual([data.groom, data.bride], ["Đăng Minh", "Đan Nhi"]);
    console.log("PASS", width, theme, "automatic, manual, reversed, restored and reset");
    await page.close();
  }
} finally { await browser.close(); }
