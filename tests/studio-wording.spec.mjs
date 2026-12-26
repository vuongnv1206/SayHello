import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  for (const [theme,width] of [["stitch",320],["stitch",390],["stitch",1440],["exhibit",320],["korean",390],["hiyori-a",1440]]) {
    const page = await browser.newPage({ viewport:{ width, height:760 }, isMobile:width<768, hasTouch:width<768 });
    page.setDefaultTimeout(10000);
    await page.goto(new URL("/tao-thiep/?mau=" + theme + "&chu=Nam&dau=An",process.env.WEB_URL || "http://localhost:3000").href);
    await page.getByRole("button",{name:"Nội dung",exact:true}).click();
    const panel = page.locator("details").filter({hasText:"Lời mời và xưng hô"});
    await panel.locator("summary").click();
    const choose = async (i,name) => {
      await panel.getByRole("combobox").nth(i).click();
      await page.getByRole("option",{name,exact:true}).click();
    };
    const check = () => page.waitForFunction(() => {
      const doc = document.querySelector("iframe.pointer-events-auto")?.contentDocument;
      const text = doc?.querySelector(".sh-invitation")?.textContent || "";
      return text.includes("Gia đình nhà gái trân trọng kính mời") && text.includes("nâng ly") &&
        [...doc.querySelectorAll("section")].some(el => el.textContent.includes("Cảm ơn riêng")) &&
        [...doc.querySelectorAll("section")].some(el => el.textContent.includes("Gia đình nhà gái trân trọng kính mời"));
    });
    await panel.getByLabel("Lời cảm ơn").fill("Cảm ơn riêng");
    await choose(1,"Trang trọng");
    if (theme === "stitch") {
      await page.waitForFunction(() => document.querySelector("iframe.pointer-events-auto")?.contentDocument
        ?.querySelector("#loi-moi")?.textContent.includes("Chúng tôi trân trọng kính mời"));
    }
    await choose(0,"Gia đình nhà gái");
    await choose(2,"Miền Nam · Nâng ly mừng tiệc");
    await check();
    assert.match(await panel.locator('[aria-live="polite"]').innerText(), /Gia đình nhà gái trân trọng kính mời quý khách.*nâng ly/);
    assert.ok(await page.getByRole("dialog").evaluate(el=>el.scrollWidth<=el.clientWidth));
    await page.reload();
    await check();
    await page.close();
    console.log("PASS",theme,width);
  }
} finally { await browser.close(); }
