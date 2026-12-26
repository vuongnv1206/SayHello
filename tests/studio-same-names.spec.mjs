import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser=await chromium.launch();
try {
  for(const width of [320,390,1440]){
    const page=await browser.newPage({viewport:{width,height:800},hasTouch:width<768,isMobile:width<768});
    page.setDefaultTimeout(10000);
    const reversed=width===390;
    await page.addInitScript(reversed=>{
      if(window===window.top&&!localStorage.getItem("sayhello:nhap-thiep"))
        localStorage.setItem("sayhello:nhap-thiep",JSON.stringify({theme:"stitch",groom:"An",bride:"An",order:reversed?"bride-first":"groom-first"}));
    },reversed);
    await page.goto((process.env.WEB_URL||"http://localhost:3000")+"/tao-thiep/?mau=stitch&mo=1");
    const heading=page.frameLocator("iframe.pointer-events-auto").locator("html.sh-open .st-names h1");
    const open=()=>width<768?heading.tap():heading.click();
    const names=bride=>page.waitForFunction(expected=>{
      const doc=document.querySelector("iframe.pointer-events-auto")?.contentDocument;
      return doc && [...doc.querySelectorAll(".st-names h1 span")].map(el=>el.textContent).join("/")===expected;
    },reversed?bride+"/An":"An/"+bride);
    const form=page.locator("form",{hasText:"Tên hai bạn"});
    const bride=form.getByLabel("Cô dâu");
    await names("An");
    await open();
    assert.equal(await form.getByLabel("Chú rể").inputValue(),"An");
    await bride.fill("Bình");
    await names("Bình");
    await form.getByRole("button",{name:"Huỷ"}).click();
    await names("An");
    await open();
    await bride.fill("Hà");
    await names("Hà");
    await form.getByRole("button",{name:"Áp dụng"}).click();
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep")).bride==="Hà");
    await page.reload();
    await names("Hà");
    console.log("PASS same names",width);
    await page.close();
  }
  for(const [width,first,second] of [[320,"",""],[390,"Lâm",""],[1440,"","Hạnh"]]){
    const page=await browser.newPage({viewport:{width,height:800},hasTouch:width<768,isMobile:width<768});
    page.setDefaultTimeout(12000);
    const url=new URL("/tao-thiep/",process.env.WEB_URL||"http://localhost:3000");
    url.search=new URLSearchParams({mau:"stitch",mo:"1",chu:first,dau:second});
    await page.goto(url.href);
    const frame=page.frameLocator("iframe.pointer-events-auto");
    const heading=frame.locator("html.sh-open .st-names h1");
    const open=()=>width<768?heading.tap():heading.click();
    await open();
    const form=page.locator("form",{hasText:"Tên hai bạn"});
    const groom=form.getByLabel("Chú rể");
    const bride=form.getByLabel("Cô dâu");
    assert.equal(await groom.inputValue(),first);
    assert.equal(await bride.inputValue(),second);
    assert.equal(await heading.locator("span").count(),2);
    const expected=second?["","Mai"]:["Nam",""];
    await (second?bride:groom).fill(second?"Mai":"Nam");
    await form.getByRole("button",{name:"Áp dụng"}).click();
    await page.waitForFunction(([g,b])=>{
      const draft=JSON.parse(localStorage.getItem("sayhello:nhap-thiep"));
      return draft?.groom===g && draft?.bride===b;
    },expected);
    await page.goto(url.origin+"/tao-thiep/?mau=stitch&mo=1");
    await open();
    assert.deepEqual([await groom.inputValue(),await bride.inputValue()],expected);
    console.log("PASS demo names stay out of draft",width);
    await page.close();
  }
} finally {await browser.close();}
