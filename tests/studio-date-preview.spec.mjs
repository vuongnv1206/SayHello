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
    if(!date) {
      const cards=frame.locator("html.sh-open #lich article[data-ev]");
      await cards.nth(1).waitFor();
      for(const i of [1,0]){
        await cards.nth(i).locator("h3").tap();
        const panel=page.getByRole("dialog");
        await panel.getByText(/Lịch trên thiệp là ví dụ/).waitFor();
        assert.equal(await panel.getByPlaceholder("Tên buổi lễ").inputValue(),"");
        await panel.getByRole("button",{name:"Đóng",exact:true}).click();
      }
      const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep")));
      assert.equal(saved.events.length,1);
      assert.equal(saved.events[0].title,"");
    }
    const target=frame.locator("html.sh-open "+(date?".sh-cal figcaption":"#lich article:last-of-type time")).first();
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
    if(!date){
      await target.tap();
      await picker.getByRole("button",{name:"Áp dụng"}).click();
      await page.waitForFunction(expected=>{
        const draft=JSON.parse(localStorage.getItem("sayhello:nhap-thiep"));
        const doc=document.querySelector("iframe.pointer-events-auto")?.contentDocument;
        return draft.events[0].date===expected && doc?.querySelectorAll("#lich article[data-ev]").length===1;
      },expected);
    }
    console.log("PASS calendar without countdown",width,expected);
    await page.close();
  }
} finally {await browser.close();}
