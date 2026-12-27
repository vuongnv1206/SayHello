import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  for (const width of [320, 390, 1440]) {
    const page = await browser.newPage({viewport:{width,height:820},isMobile:width<768,hasTouch:width<768});
    page.setDefaultTimeout(10000);
    await page.clock.setFixedTime(new Date("2030-05-10T12:00:00+07:00"));
    const lunar = "Nhằm ngày lành tháng tốt";
    const past = width === 390;
    const date = past ? "2030-05-10T11:30" : "2030-05-10T13:30";
    await page.addInitScript(({date,lunar})=>{
      if(window===window.top && !localStorage.getItem("sayhello:nhap-thiep")) localStorage.setItem("sayhello:nhap-thiep",JSON.stringify({
        theme:"stitch",groom:"Nam",bride:"Mai",main:0,
        events:[{date,lunar,title:"Lễ cưới",venue:"Tư gia",address:"Hà Nội"}],
      }));
    },{date,lunar});
    await page.goto((process.env.WEB_URL || "http://localhost:3000")+"/tao-thiep/?mau=stitch&mo=1");
    const frame=page.frameLocator("iframe.pointer-events-auto");
    const stamp=frame.locator("html.sh-open .st-date").first();
    const timer=frame.locator("[data-sh=countdown]").first();
    async function verify(done) {
      await page.waitForFunction(done=>{
        const t=document.querySelector("iframe.pointer-events-auto")?.contentDocument?.querySelector("[data-sh=countdown]");
        return t && t.classList.contains("is-done")===done && t.querySelectorAll("[data-u]").length===(done?0:4);
      },done);
      if(done) assert.equal(await timer.textContent(),await timer.getAttribute("data-done"));
      else assert.deepEqual(await timer.locator("[data-u]").allTextContents(),["00","01","30","00"]);
      assert.equal(await frame.locator(".st-date + p").first().textContent(),lunar);
    }
    await stamp.waitFor();
    await verify(past);
    for (const action of ["Huỷ","Áp dụng"]) {
      if(width<768) await stamp.tap(); else await stamp.click();
      const picker=page.getByRole("dialog",{name:"Chỉnh ngày và giờ cưới"});
      await picker.getByRole("listbox",{name:"Giờ",exact:true}).getByRole("option",{name:past?"13":"11",exact:true}).click();
      await verify(!past);
      await picker.getByRole("button",{name:action,exact:true}).click();
      const saved=action==="Áp dụng";
      await verify(saved?!past:past);
      const expected=saved?(past?"2030-05-10T13:30":"2030-05-10T11:30"):date;
      await page.waitForFunction(expected=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep")).events[0].date===expected,expected);
      assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep")).events[0].lunar),lunar);
    }
    await page.reload();
    await frame.locator(".st-date").first().waitFor({state:"attached"});
    await verify(!past);
    console.log("PASS countdown restore",width);
    await page.close();
  }
} finally { await browser.close(); }
