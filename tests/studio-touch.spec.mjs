import assert from "node:assert/strict";
import { chromium } from "playwright";
import { TOUCH_SHAPES } from "../packages/engine/src/touch.js";

const browser = await chromium.launch();
const origin = process.env.WEB_URL || "http://localhost:3000";
try {
  for (const [width,theme,preset,label,shape] of [
    [320,"wild-stems","hoa-roi","Cánh hoa","canh"],
    [390,"starlit","anh-sao","Ánh sao","sao"],
    [1440,"exhibit","kim-tuyen","Mảnh giấy","giay"],
    [390,"stitch"],
  ]) {
    const page = await browser.newPage({viewport:{width,height:800},isMobile:width<500,hasTouch:width<500});
    page.setDefaultTimeout(12000);
    const button = name => page.getByRole("button",{name,exact:true});
    await page.goto(origin + "/tao-thiep/?mau=" + theme);
    const active = page.frameLocator("iframe.pointer-events-auto");
    const waitEffect = enabled => page.waitForFunction(enabled => {
      const doc = document.querySelector("iframe.pointer-events-auto")?.contentDocument;
      return doc?.defaultView?.__sayhello && !!doc.querySelector('[data-sh="fx"]') === enabled;
    }, enabled);
    await waitEffect(true);
    await button("Thêm").click();
    await button("Nhạc & cách xưng hô").click();
    const toggle = page.getByText("Hiệu ứng rơi và chạm",{exact:true});
    const choice = page.getByRole("combobox",{name:"Khi chạm vào thiệp"});
    if (preset) {
      await choice.click();
      await page.getByRole("option",{name:label}).click();
      const burst = await page.waitForFunction(preset => {
        const win = document.querySelector("iframe.pointer-events-auto")?.contentWindow;
        if (!win?.__sayhello || win.document.documentElement.dataset.fxPreset !== preset) return;
        const body = win.document.body;
        body.dispatchEvent(new win.PointerEvent("pointerdown",{bubbles:true,isPrimary:true,clientX:120,clientY:200}));
        return { paths: [...body.querySelectorAll(".sh-cham path")].map(node=>node.getAttribute("d")), reduced: win.__sayhello.reduced };
      }, preset);
      const { paths, reduced } = await burst.jsonValue();
      if (reduced) assert.deepEqual(paths, []);
      else assert.ok(paths.length && paths.every(path=>path===TOUCH_SHAPES[shape]),theme);
      console.log(theme, reduced ? "lite" : shape);
    } else assert.equal(await choice.count(),0);
    await toggle.click();
    await waitEffect(false);
    assert.equal(await choice.count(),0);
    await button("Đóng").click();
    await button("Quay lại bước trước").click();
    await waitEffect(true);
    await page.waitForFunction(theme=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep"))?.theme === theme,theme);
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.reload();
    await waitEffect(true);
    if (preset) assert.equal(await active.locator("html").getAttribute("data-fx-preset"),preset);
    const lite = await active.locator("body").evaluate(body => {
      const win = body.ownerDocument.defaultView;
      body.dispatchEvent(new win.PointerEvent("pointerdown",{bubbles:true,isPrimary:true,clientX:120,clientY:200}));
      return [win.__sayhello.reduced,body.querySelectorAll(".sh-cham path").length];
    });
    assert.deepEqual(lite,[true,0]);
    await page.close();
    console.log("PASS touch effects",theme,width);
  }
} finally { await browser.close(); }
