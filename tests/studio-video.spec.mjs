import assert from "node:assert/strict";
import { chromium } from "playwright";
const origin = process.env.WEB_URL || "http://localhost:3000";
const browser = await chromium.launch();
const video = "https://youtu.be/abcdefghijk?feature=shared";
try {
  for (const width of [320,390,1440]) {
    const page = await browser.newPage({viewport:{width,height:844},isMobile:width<500,hasTouch:width<500});
    page.setDefaultTimeout(7500);
    const requests = [];
    await page.route("https://www.youtube-nocookie.com/**",route=>{
      requests.push(route.request().url());
      return route.fulfill({contentType:"text/html",body:"<p>Local player fixture</p>"});
    });
    const button = name => page.getByRole("button",{name,exact:true});
    const open = async () => {
      await button("Thêm").click();
      await button("Video cưới").click();
    };
    await page.goto(origin+"/tao-thiep/?mau=stitch&chu=An&dau=Mai&ngay=2030-01-01");
    await open();
    const link = page.getByLabel("Liên kết video");
    await link.fill("https://example.org/unsupported");
    await page.getByText("Kiểm tra lại liên kết video.").waitFor();
    await link.fill(video);
    await page.getByRole("combobox",{name:"Ảnh đại diện video"}).click();
    await page.getByRole("option",{name:"Ảnh kết"}).click();
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep"))?.videoPoster==="thanks");
    await page.waitForFunction(()=>document.querySelector('iframe[aria-hidden=false]')?.contentDocument?.querySelector("[data-film-play]"));
    assert.equal(await page.evaluate(()=>document.querySelector('iframe[aria-hidden=false]').contentDocument.querySelectorAll("[data-film-play] img").length),0);
    await page.reload();
    await open();
    assert.equal(await link.inputValue(),video);
    await button("Gỡ video").click();
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep"))?.video==="");
    const resp=await fetch(origin+"/api/xem-thu/",{method:"POST",headers:{"Content-Type":"application/json",Origin:origin},
      body:JSON.stringify({theme:"stitch",guestPreview:true,video,videoPoster:"thanks",draftRoles:"ht",music:"dao-buoc",groom:"An",bride:"Mai",events:[{title:"Tiệc cưới",venue:"Tư gia",address:"Hà Nội",date:"2030-01-01T11:00"}]})});
    assert.ok(resp.ok);
    const html=await resp.text();
    await page.route("**/trial-film/",route=>route.fulfill({body:html,contentType:"text/html"}));
    await page.route("**/anh/draft-*/",route=>route.fulfill({contentType:"image/svg+xml",body:'<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30"/>'}));
    await page.goto(origin+"/trial-film/",{waitUntil:"domcontentloaded"});
    await page.waitForFunction(()=>window.__sayhello?.music);
    assert.match(await page.locator("[data-film-play] img").getAttribute("src"),/draft-1/);
    assert.equal(requests.length,0);
    for (const playing of [false,true]) {
      await page.evaluate(playing=>{
        const music=window.__sayhello.music={playing,play(){this.playing=true;},pause(){this.playing=false;}};
        document.querySelector("[data-film-play]").click();
        if(music.playing) throw Error("Music was not paused");
      },playing);
      const player = page.locator("dialog.sh-film-player iframe");
      await player.waitFor();
      assert.ok(await player.evaluate(el=>el.getBoundingClientRect().width<=innerWidth));
      await page.frameLocator("dialog.sh-film-player iframe").getByText("Local player fixture").waitFor();
      if (playing) await page.keyboard.press("Escape");
      else await page.locator("dialog.sh-film-player button").click();
      await page.waitForFunction(()=>!document.querySelector("dialog.sh-film-player"));
      assert.equal(await page.evaluate(()=>window.__sayhello.music.playing),playing);
    }
    assert.equal(requests.length,2);
    if (width === 390) {
      const direct = await fetch(origin+"/api/xem-thu/",{method:"POST",headers:{"Content-Type":"application/json",Origin:origin},
        body:JSON.stringify({theme:"stitch",studio:true,video:"https://media.example.org/movie.webm",videoPoster:"none",draftRoles:"ht",events:[{}]})});
      assert.ok(direct.ok);
      const directHtml = await direct.text();
      let downloads = 0;
      await page.route("https://media.example.org/**",route=>{downloads++;return route.abort();});
      await page.route("**/trial-file/",route=>route.fulfill({body:directHtml,contentType:"text/html"}));
      await page.goto(origin+"/trial-file/",{waitUntil:"domcontentloaded"});
      await page.waitForFunction(()=>window.__sayhello);
      assert.equal(await page.locator("[data-film-play] img,video").count(),0);
      assert.equal(downloads,0);
      await page.evaluate(()=>document.querySelector("[data-film-play]").click());
      await page.getByText("Không phát được video. Hãy thử lại sau.").waitFor();
      assert.ok(downloads>0);
      await page.keyboard.press("Escape");
      await page.waitForFunction(()=>!document.querySelector("dialog.sh-film-player"));
    }
    await page.close();
    console.log(width,"PASS");
  }
} finally {await browser.close();}
