import assert from "node:assert/strict";
import { chromium } from "playwright";

const origin=process.env.WEB_URL || "http://localhost:3000";
const browser=await chromium.launch();
try {
  const demo=await (await fetch(origin+"/demo/stitch/")).text();
  const example=demo.match(/data-sh="countdown" data-target="([^"]+)"/)?.[1].slice(0,16);
  assert.ok(example);
  for(const width of [320,390,1440]) {
    const page=await browser.newPage({viewport:{width,height:820},isMobile:width<768,hasTouch:width<768});
    page.setDefaultTimeout(10000);
    const date=width===320?"": "2032-08-21T16:35";
    const expected=date||example;
    await page.addInitScript(date=>{
      if(window===window.top) localStorage.setItem("sayhello:nhap-thiep",JSON.stringify({
        theme:"stitch",groom:"Nam",bride:"Mai",main:0,sectionLayout:["omit:countdown"],
        events:[{date,title:"",venue:"",address:"",lunar:""}],
      }));
    },date);
    await page.goto(origin+"/tao-thiep/?mau=stitch&mo=1");
    const frame=page.frameLocator("iframe.pointer-events-auto");
    const target=frame.locator("html.sh-open "+(date?".sh-cal figcaption":"#lich article time")).first();
    if(width<768) await target.tap(); else await target.click();
    const picker=page.getByRole("dialog",{name:"Chỉnh ngày và giờ cưới"});
    await picker.waitFor();
    assert.equal(await frame.locator(".sh-cd").count(),0);
    const selected=await picker.locator('[role="option"][aria-selected="true"]').allTextContents();
    const [year,month,day,hour,minute]=expected.split(/[-T:]/);
    assert.deepEqual(selected,[day,month,year,hour,minute]);
    await picker.getByRole("button",{name:"Huỷ"}).click();
    const draft=await page.evaluate(()=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep")));
    assert.equal(draft.events[0].date,date);
    console.log("PASS calendar without countdown",width,expected);
    await page.close();
  }
} finally {await browser.close();}
