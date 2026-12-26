import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  for (const [width,theme,selector] of [
    [320,"stitch","#lich [data-ev='0'] time"],
    [390,"hiyori-b",".hy-place[data-ev='0'] em"],
    [390,"stitch",".sh-cd"],
    [1440,"stitch","#lich [data-ev='0'] time"],
  ]) {
    const page = await browser.newPage({viewport:{width,height:820},isMobile:width<768,hasTouch:width<768});
    page.setDefaultTimeout(12000);
    const events = ["Vu quy","Tân hôn"].map((title,i)=>({
      title, date:"2030-05-1"+i+"T11:30", venue:"Nhà hàng "+i, address:"Hà Nội", lunar:"", countdown:i===0,
    }));
    await page.addInitScript(draft=>{
      if(window===window.top) localStorage.setItem("sayhello:nhap-thiep",JSON.stringify(draft));
    },{theme,main:1,events,groom:"Nam",bride:"Mai"});
    await page.goto((process.env.WEB_URL || "http://localhost:3000")+"/tao-thiep/?mau="+theme+"&mo=1");
    const frame=page.frameLocator("iframe.pointer-events-auto");
    const target=frame.locator("html.sh-open "+selector).first();
    if(width<768) await target.tap(); else await target.click();
    const title=page.getByPlaceholder("Tên buổi lễ");
    await title.waitFor();
    assert.equal(await title.inputValue(),"Vu quy");
    const panel = page.getByRole("dialog");
    assert.equal(await panel.getByRole("textbox",{name:"Chú rể",exact:true}).count(),0);
    assert.equal(await panel.getByRole("button",{name:"Xoá",exact:true}).count(),0);
    await page.waitForFunction(()=>{
      const box=document.querySelector('input[placeholder="Tên buổi lễ"]')?.getBoundingClientRect();
      return box && box.top>=0 && box.bottom<=innerHeight;
    });
    await title.fill("Lễ nhà gái");
    const button=name=>page.getByRole("button",{name,exact:true});
    if(width===1440) {
      await button("Quản lý lịch lễ").click();
      await panel.getByRole("group",{name:"Chọn buổi lễ"}).waitFor();
      assert.equal(await title.inputValue(),"Lễ nhà gái");
    }
    await button("Đóng").click();
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep")).events[0].title==="Lễ nhà gái");
    await button("Nội dung").click();
    await title.waitFor();
    assert.equal(await title.inputValue(),"Tân hôn");
    await button("Đóng").click();
    if(theme==="stitch") {
      const mainTime=frame.locator("html.sh-open #lich [data-ev='1'] time");
      if(width<768) await mainTime.tap(); else await mainTime.click();
      await button("Áp dụng").waitFor();
      await button("Huỷ").click();
      const venue=frame.locator("html.sh-open #lich [data-ev='1'] p").filter({hasText:"Nhà hàng 1"});
      if(width<768) await venue.tap(); else await venue.click();
      await title.waitFor();
      assert.equal(await title.inputValue(),"Tân hôn");
      await panel.getByPlaceholder("Địa chỉ chi tiết (tuỳ chọn)").fill("12 phố Huế");
      await button("Đóng").click();
      await page.waitForFunction(()=>document.querySelector("iframe.pointer-events-auto")?.contentDocument
        ?.querySelector("#lich [data-ev='1']")?.textContent.includes("12 phố Huế"));
      await page.waitForFunction(()=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep")).events[1].address==="12 phố Huế");
    }
    const draft=await page.evaluate(()=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep")));
    assert.equal(draft.main,1);
    assert.equal(draft.events[0].address,"Hà Nội");
    assert.equal(draft.events[1].venue,"Nhà hàng 1");
    assert.equal(draft.groom,"Nam");
    assert.equal(draft.bride,"Mai");
    assert.deepEqual(draft.events.map(e=>e.date),events.map(e=>e.date));
    const direct=async(selector,label,value,key)=>{
      const target=frame.locator("html.sh-open "+selector).first();
      if(width<768) await target.tap(); else await target.click();
      const field=page.getByRole("textbox",{name:label,exact:true});
      await field.waitFor();
      assert.equal(await field.inputValue(),draft.events[0][key]);
      await field.fill(value);
      await button("Xong").click();
      await page.waitForFunction(({key,value})=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep")).events[0][key]===value,{key,value});
      const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep")));
      assert.equal(saved.main,1);
      assert.deepEqual(saved.events[1],draft.events[1]);
      await page.waitForFunction(({selector,value})=>document.querySelector("iframe.pointer-events-auto")?.contentDocument?.querySelector(selector)?.textContent===value,{selector,value});
    };
    if(theme==="stitch") {
      await direct("#lich [data-ev='0'] h3","Tên buổi lễ","Tân hôn","title");
    } else {
      await direct(".hy-place[data-ev='0'] p","Địa chỉ","Huế","address");
      await direct(".hy-place[data-ev='0'] h3","Địa điểm","Sảnh Sen","venue");
    }
    console.log("PASS event targeting",theme,width);
    await page.close();
  }
} finally { await browser.close(); }
