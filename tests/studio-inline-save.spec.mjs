import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  for (const width of [320,390,1440]) {
    const page=await browser.newPage({viewport:{width,height:800},isMobile:width<768,hasTouch:width<768});
    page.setDefaultTimeout(10000);
    const confirmation=width===390 ? "Chúng mình rất mong được gặp lại bạn.\nCảm ơn bạn!" : "Chúng mình rất mong được gặp bạn tại buổi lễ.";
    const host=width===320?"bride":width===390?"groom":"families";
    await page.addInitScript(({confirmation,host})=>{
      if(window===window.top && !localStorage.getItem("sayhello:nhap-thiep"))
        localStorage.setItem("sayhello:nhap-thiep",JSON.stringify({theme:"stitch",groom:"An",bride:"Mai",main:0,
          wording:{host,region:""},voice:"trang-trong",
          rsvpLead:confirmation,thanks:"Chúng mình rất mong được gặp lại bạn.\nCảm ơn bạn!",
          events:[{title:"Vu quy",date:"2030-12-10T11:00",venue:"Nhà hàng",address:"Hà Nội",lunar:""}]}));
    },{confirmation,host});
    await page.goto((process.env.WEB_URL || "http://localhost:3000")+"/tao-thiep/?mau=stitch&mo=1");
    const frame=page.frameLocator("iframe.pointer-events-auto");
    const tap=el=>width<768?el.tap():el.click();
    const heading=frame.locator("html.sh-open #lich h2").first();
    await page.evaluate(()=>{
      window.edits=[];
      window.addEventListener("message",e=>{
        if(e.data?.type==="sh-studio:inline-edit") window.edits.push(e.data.field);
      });
    });
    await tap(heading);
    const title=frame.locator("html.sh-open #lich [data-ev='0'] h3");
    const field=page.getByRole("textbox",{name:"Tên buổi lễ",exact:true});
    for(const value of ["Lễ gia tiên","Tiệc tân hôn"]) {
      await tap(title);
      await field.waitFor();
      assert.equal(await field.getAttribute("maxlength"),"40");
      await field.fill(value);
      await field.press("Enter");
      await field.waitFor({state:"detached"});
      await page.waitForFunction(value=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep")).events[0].title===value,value);
    }
    assert.equal(await heading.innerText().then(s=>s.toLowerCase()),"lịch lễ");
    assert.deepEqual(await page.evaluate(()=>window.edits),["eventTitle","eventTitle"]);
    const thanks=frame.locator("#cam-on p").first();
    await tap(thanks);
    const note=page.getByRole("textbox",{name:"Lời cảm ơn",exact:true});
    await note.waitFor({timeout:3000});
    assert.equal(await note.inputValue(),"Chúng mình rất mong được gặp lại bạn.\nCảm ơn bạn!");
    const subject={bride:"Gia đình nhà gái",groom:"Gia đình nhà trai",families:"Hai gia đình"}[host];
    const tone=name=>page.getByRole("button",{name,exact:true});
    await tap(tone("Trang trọng"));
    assert.ok((await note.inputValue()).startsWith(subject+" trân trọng cảm ơn quý khách"));
    const bounds = await tone("Xong").evaluate(btn => {
      const bar = btn.parentElement.getBoundingClientRect();
      const field = document.querySelector('textarea[aria-label="Lời cảm ơn"]').getBoundingClientRect();
      return {bar:bar.toJSON(),field:field.toJSON(), targets:[...btn.parentElement.children].map(el=>({
        width:el.offsetWidth,height:el.offsetHeight,fits:el.scrollWidth<=el.clientWidth && el.scrollHeight<=el.clientHeight
      }))};
    });
    assert.ok(bounds.targets.every(target=>target.height>=44 && target.width>=44 && target.fits),JSON.stringify(bounds.targets));
    assert.ok(bounds.bar.height<=56 && bounds.bar.left>=0 && bounds.bar.right<=width);
    assert.ok(bounds.bar.bottom<=bounds.field.top || bounds.bar.top>=bounds.field.bottom);
    if(width<768) {
      await page.evaluate(bottom=>{
        Object.defineProperty(window.visualViewport,"height",{configurable:true,value:bottom});
        window.visualViewport.dispatchEvent(new Event("resize"));
      },bounds.field.bottom+12);
      await page.waitForFunction(()=> {
        const bar=document.querySelector('[aria-label="Chỉnh lời thiệp"]').getBoundingClientRect();
        const field=document.querySelector('textarea[aria-label="Lời cảm ơn"]').getBoundingClientRect();
        return bar.top>=0 && bar.bottom<=visualViewport.height && (bar.bottom<=field.top || bar.top>=field.bottom);
      });
      await page.evaluate(()=>{
        delete window.visualViewport.height;
        window.visualViewport.dispatchEvent(new Event("resize"));
      });
    }
    await tap(tone("Thân mật"));
    assert.ok((await note.inputValue()).startsWith(subject+" cảm ơn bạn"));
    await tap(tone("Thân mật"));
    assert.ok((await note.inputValue()).includes(subject.toLowerCase()));
    await tap(tone("Hoàn tác").last());
    assert.equal(await note.inputValue(),"Chúng mình rất mong được gặp lại bạn.\nCảm ơn bạn!");
    if(width<768) {
      const long=Array.from({length:18},(_,i)=>"Dòng "+(i+1)).join("\n");
      await note.fill(long);
      await note.evaluate(el=>el.setSelectionRange(5,9));
      await page.evaluate(()=>{
        Object.defineProperty(window.visualViewport,"height",{configurable:true,value:350});
        window.visualViewport.dispatchEvent(new Event("resize"));
      });
      await page.waitForFunction(()=>{
        const input=document.querySelector('textarea[aria-label="Lời cảm ơn"]');
        const field=input.getBoundingClientRect();
        const bar=document.querySelector('[aria-label="Chỉnh lời thiệp"]').getBoundingClientRect();
        return document.activeElement===input && field.top>=0 && field.bottom<=bar.top &&
          bar.bottom<=350 && input.scrollHeight>input.clientHeight && getComputedStyle(input).overflowY==="auto";
      });
      assert.equal(await note.inputValue(),long);
      assert.deepEqual(await note.evaluate(el=>[el.selectionStart,el.selectionEnd]),[5,9]);
      await note.dispatchEvent("keydown",{key:"Escape",isComposing:true});
      assert.equal(await note.inputValue(),long);
      await note.press("Control+End");
      await note.press("End");
      await note.press("Space");
      await page.waitForFunction(()=>document.querySelector('textarea[aria-label="Lời cảm ơn"]').scrollTop>0);
      await page.evaluate(()=>{
        delete window.visualViewport.height;
        window.visualViewport.dispatchEvent(new Event("resize"));
      });
    }
    await note.fill("Chúng mình rất mong được gặp lại bạn.");
    await note.press("Enter");
    await note.pressSequentially("Cảm ơn thật nhiều!");
    await tap(page.getByRole("button",{name:"Xong",exact:true}));
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep")).thanks.endsWith("thật nhiều!"));
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep")).rsvpLead),confirmation);
    await page.reload();
    const restored=frame.locator("#lich [data-ev='0'] h3");
    await restored.waitFor({state:"attached"});
    assert.equal(await restored.textContent(),"Tiệc tân hôn");
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep")).thanks),"Chúng mình rất mong được gặp lại bạn.\nCảm ơn thật nhiều!");
    assert.equal(await frame.locator("#cam-on p").first().locator("br").count(),1);
    console.log("PASS inline persistence",width);
    await page.close();
  }
} finally {await browser.close();}
