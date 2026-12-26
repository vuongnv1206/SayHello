import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
const origin = process.env.WEB_URL || "http://localhost:3000";
try {
  for (const width of [320,390,1440]) {
    const page = await browser.newPage({ viewport:{width,height:844},isMobile:width<500,hasTouch:width<500 });
    page.setDefaultTimeout(8000);
    const button = name => page.getByRole("button",{name,exact:true});
    const open = async () => {
      await button("Thêm").click();
      await button("Nhạc & cách xưng hô").click();
    };
    const choose = async theme => {
      await button("Đóng").click();
      await button("Thiết kế").click();
      await page.getByPlaceholder("Tìm mẫu thiệp...").fill(theme);
      await page.locator("[role=dialog] button:has(img)").first().click();
      await page.waitForFunction(id => JSON.parse(localStorage.getItem("sayhello:nhap-thiep"))?.theme === id, theme);
      await open();
    };
    const box = page.getByRole("combobox",{name:"Nhạc nền"});
    const track = page.locator("audio");
    await page.goto(origin + "/tao-thiep/?mau=phong-thu&chu=An&dau=Mai");
    await open();
    assert.match(await box.innerText(),/Theo mẫu · Bình minh/);
    assert.equal(await track.getAttribute("src"),"/assets/music/binh-minh.mp3");
    await choose("stitch");
    assert.match(await box.innerText(),/Theo mẫu · Không nhạc/);
    assert.equal(await track.count(),0);
    await choose("mam-qua");
    assert.match(await box.innerText(),/Theo mẫu · Dạo bước/);
    await button("Nâng cao").click();
    await page.getByRole("slider",{name:"Âm lượng"}).press("ArrowRight");
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep"))?.music==="dao-buoc");
    await choose("phong-thu");
    assert.equal(await track.getAttribute("src"),"/assets/music/dao-buoc.mp3");
    await box.click();
    await page.getByRole("option",{name:"Không dùng nhạc"}).click();
    await choose("mam-qua");
    assert.equal(await track.count(),0);
    assert.match(await box.innerText(),/Không dùng nhạc/);
    await page.reload();
    await open();
    assert.match(await box.innerText(),/Không dùng nhạc/);
    await page.close();
    console.log(width,"PASS");
  }
} finally {await browser.close();}
