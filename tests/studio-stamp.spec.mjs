import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
const origin = process.env.WEB_URL || "http://localhost:3000";
try {
  for (const [theme,width,selector] of [
    ["hiyori-b",320,".hy-top h1 .hy-stamp"],
    ["stitch",390,".st-tag"],
    ["dao-xuan",390,".dx-monogram"],
    ["phong-thu",390,".sap-cuoi"],
    ["hiyori-b",1440,".hy-top h1 .hy-stamp"],
  ]) {
    const page = await browser.newPage({viewport:{width,height:844},isMobile:width<768,hasTouch:width<768});
    page.setDefaultTimeout(15000);
    if (["dao-xuan","phong-thu"].includes(theme)) {
      await page.addInitScript(theme => {
        if (window === window.top) localStorage.setItem("sayhello:nhap-thiep",JSON.stringify({theme,groom:"An",bride:"Mai"}));
      },theme);
      await page.goto(origin+"/tao-thiep/");
      await page.getByRole("button",{name:"Mở thiệp",exact:true}).click();
    } else await page.goto(origin+"/tao-thiep/?mau="+theme+"&mo=1&chu=An&dau=Mai");
    const mark = page.frameLocator("iframe.pointer-events-auto").locator("html.sh-open "+selector).first();
    if (width<768) await mark.tap();
    else await mark.click();
    const panel = page.getByRole("dialog");
    await panel.getByLabel("Chữ chú rể").fill("Đ");
    assert.equal(await panel.getByRole("textbox").count(),2);
    await panel.getByRole("button",{name:"Đóng",exact:true}).click();
    await page.waitForFunction(selector => document.querySelector("iframe.pointer-events-auto")?.contentDocument?.querySelector(selector)?.textContent.includes("Đ"),selector);
    console.log("PASS direct initials",theme,width);
    await page.close();
  }
} finally { await browser.close(); }
