import assert from "node:assert/strict";
import { chromium } from "playwright";

const origin = process.env.WEB_URL || "http://localhost:3000";
const browser = await chromium.launch();
try {
  const context = await browser.newContext({viewport:{width:390,height:844},isMobile:true});
  context.setDefaultTimeout(10000);
  const a = await context.newPage(), b = await context.newPage();
  const edit = async (page, name) => {
    await page.getByRole("button",{name:"Nội dung",exact:true}).click();
    await page.getByLabel("Chú rể",{exact:true}).fill(name);
    await page.getByRole("button",{name:"Đóng",exact:true}).click();
  };
  const shared = () => a.evaluate(() => JSON.parse(localStorage.getItem("sayhello:nhap-thiep")).groom);
  const hold = () => a.evaluate(() => new Promise(ready => {
    navigator.locks.request("sayhello:nhap-thiep", () => new Promise(release => {
      window.releaseLock = release;
      ready();
    }));
  }));
  const queued = n => a.waitForFunction(async n => {
    const state = await navigator.locks.query();
    return state.pending.filter(item => item.name === "sayhello:nhap-thiep").length >= n;
  }, n);
  const release = () => a.evaluate(() => window.releaseLock());
  const saved = page => page.getByText("Đã lưu trên thiết bị",{exact:true}).waitFor({state:"attached"});
  await a.goto(origin+"/tao-thiep/?mau=stitch&chu=An&dau=Mai");
  await saved(a);
  await b.goto(origin+"/tao-thiep/");
  await saved(b);
  await hold();
  await edit(a,"Huy");
  await queued(1);
  await edit(a,"Quang");
  await queued(2);
  await edit(b,"Tuấn");
  await queued(3);
  assert.equal(await shared(),"An");
  await release();
  await b.getByRole("button",{name:"Bỏ bản trong tab này"}).waitFor();
  assert.equal(await shared(),"Quang");
  await b.reload();
  await b.getByRole("button",{name:"Nội dung",exact:true}).click();
  assert.equal(await b.getByLabel("Chú rể",{exact:true}).inputValue(),"Tuấn");
  await hold();
  await edit(a,"Dũng");
  await queued(1);
  await a.evaluate(() => window.dispatchEvent(new PageTransitionEvent("pagehide")));
  assert.equal(await shared(),"Dũng");
  await release();
  await a.reload();
  await saved(a);
  assert.equal(await shared(),"Dũng");
  await hold();
  await edit(a,"Lâm");
  await queued(1);
  const prompts = [];
  const accept = dialog => { prompts.push(dialog.type()); return dialog.accept(); };
  a.on("dialog", accept);
  await a.reload();
  a.off("dialog", accept); // Reloading the lock owner releases its lock.
  await saved(a);
  assert.deepEqual(prompts, []);
  assert.equal(await shared(),"Lâm");
  console.log("PASS last-chance save without an unnecessary warning");
  console.log("PASS concurrent queued saves, superseded edit, tab recovery and pagehide");

  const fallback = await browser.newPage();
  await fallback.addInitScript(() => Object.defineProperty(navigator,"locks",{value:undefined}));
  await fallback.goto(origin+"/tao-thiep/?mau=stitch&chu=Nam&dau=Mai");
  await saved(fallback);
  await edit(fallback,"Long");
  await fallback.waitForFunction(() => JSON.parse(localStorage.getItem("sayhello:nhap-thiep")).groom === "Long");
  console.log("PASS autosave without Web Locks");
} finally { await browser.close(); }
