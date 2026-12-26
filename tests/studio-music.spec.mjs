import assert from "node:assert/strict";
import { chromium } from "playwright";

// Eight seconds of silence exercise real media events without playing a track.
const wav = Buffer.alloc(44 + 8*8000*2);
wav.write("RIFF"); wav.writeUInt32LE(wav.length-8,4); wav.write("WAVEfmt ",8);
wav.writeUInt32LE(16,16); wav.writeUInt16LE(1,20); wav.writeUInt16LE(1,22);
wav.writeUInt32LE(8000,24); wav.writeUInt32LE(16000,28);
wav.writeUInt16LE(2,32); wav.writeUInt16LE(16,34); wav.write("data",36); wav.writeUInt32LE(wav.length-44,40);
const origin = process.env.WEB_URL || "http://localhost:3000";
const browser = await chromium.launch();
try {
  for (const width of [320,390,1440]) {
    const page = await browser.newPage({ viewport:{width,height:844},isMobile:width<500,hasTouch:width<500 });
    page.setDefaultTimeout(6000);
    await page.route("**/assets/music/**", route => {
      const range = route.request().headers().range;
      const offset = Number(range?.match(/^bytes=(\d+)-/)?.[1] ?? 0);
      return route.fulfill({status: range ? 206 : 200, contentType:"audio/wav", body:wav.subarray(offset),
        headers: { "Accept-Ranges":"bytes", ...(range ? {"Content-Range": "bytes "+offset+"-"+(wav.length-1)+"/"+wav.length} : {}) }});
    });
    const button = name => page.getByRole("button",{name,exact:true});
    const slider = name => page.getByRole("slider",{name,exact:true});
    const open = async () => {
      await button("Thêm").click();
      await button("Nhạc & cách xưng hô").click();
    };
    await page.goto(origin+"/tao-thiep/?mau=stitch&chu=An&dau=Mai&ngay=2030-01-01");
    await open();
    await page.getByRole("combobox",{name:"Nhạc nền"}).click();
    await page.getByRole("option",{name:"Bình minh"}).click();
    await button("Yêu thích bản nhạc").click();
    await button("Chỉ xem yêu thích (1)").click();
    await page.getByRole("combobox",{name:"Nhạc nền"}).click();
    await page.getByRole("option",{name:"Bình minh"}).waitFor();
    assert.equal(await page.getByRole("option",{name:"Dạo bước"}).count(),0);
    await page.keyboard.press("Escape");
    await button("Hiện tất cả bản nhạc").click();
    assert.equal(await slider("Âm lượng").count(),0);
    await button("Nâng cao").click();
    await slider("Bắt đầu").waitFor();
    await button("Nghe thử").click();
    await page.waitForFunction(()=>document.querySelector("audio").currentTime>.5);
    await page.evaluate(()=>{
      const audio=document.querySelector("audio");
      window.previewPauses=0;
      audio.addEventListener("pause",()=>window.previewPauses++);
    });
    await slider("Âm lượng").press("ArrowRight");
    await page.waitForFunction(()=>document.querySelector("audio").volume===.61);
    await page.getByText("Phát lặp",{exact:true}).click();
    await page.getByText("Phát lặp",{exact:true}).click();
    await slider("Âm lượng").press("ArrowLeft");
    assert.ok(await page.evaluate(()=>{
      const a=document.querySelector("audio");
      return !window.previewPauses && !a.paused && a.currentTime>=.5 && a.volume===.6;
    }));
    await slider("Bắt đầu").press("ArrowRight");
    await page.waitForFunction(()=>document.querySelector("audio").currentTime>=1);
    await slider("Bắt đầu").press("ArrowLeft");
    await page.waitForFunction(()=>document.querySelector("audio").currentTime<.9);
    assert.equal(await page.evaluate(()=>window.previewPauses),0);
    await button("Dừng").click();
    await button("Nghe thử").waitFor();
    await slider("Bắt đầu").press("ArrowRight");
    await slider("Kết thúc").press("Home");
    await slider("Âm lượng").press("ArrowRight");
    await page.getByText("Phát lặp",{exact:true}).click();
    await page.getByText("Vào nhạc nhẹ",{exact:true}).click();
    await page.waitForFunction(()=>{
      const d=JSON.parse(localStorage.getItem("sayhello:nhap-thiep"));
      return d?.musicStart===1 && d.musicOptions?.end===2 && d.musicOptions.volume===61 && !d.musicOptions.loop && !d.musicOptions.fade;
    });
    await button("Nghe thử").click();
    await button("Dừng").waitFor();
    await page.waitForFunction(()=> {
      const a=document.querySelector("audio");
      return a && !a.paused && a.volume===.61 && a.currentTime>=1;
    });
    await button("Nghe thử").waitFor();
    await page.reload();
    await open();
    await button("Nâng cao").click();
    await slider("Kết thúc").waitFor();
    assert.equal(await button("Yêu thích bản nhạc").getAttribute("aria-pressed"),"true");
    assert.equal(await slider("Kết thúc").getAttribute("aria-valuenow"),"2");
    const draft = await page.evaluate(()=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep")));
    await button("Nghe thử thư viện").click();
    await button("Nghe Dạo bước").click();
    await button("Dừng Dạo bước").waitFor();
    await button("Yêu thích Dạo bước").click();
    assert.equal(await button("Yêu thích Dạo bước").getAttribute("aria-pressed"),"true");
    await page.evaluate(()=>{window.previewAudio=document.querySelector("audio");});
    await page.waitForFunction(()=>window.previewAudio.volume===.61);
    await button("Quay lại").click();
    await page.waitForFunction(()=>window.previewAudio.paused);
    await button("Nâng cao").click();
    await slider("Kết thúc").waitFor();
    assert.equal(await slider("Kết thúc").getAttribute("aria-valuenow"),"2");
    const unchanged = await page.evaluate(()=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep")));
    for (const key of ["music","musicStart","musicOptions"]) assert.deepEqual(unchanged[key],draft[key]);
    const response = await fetch(origin+"/api/xem-thu/",{method:"POST",headers:{Origin:origin,"Content-Type":"application/json"},body:JSON.stringify({...draft,studio:true})});
    const html = await response.text();
    const data = JSON.parse(/id="sh-data">(.*?)<\/script>/s.exec(html)[1]);
    assert.equal(data.musicStart,1);
    assert.deepEqual(data.musicOptions,draft.musicOptions);
    assert.doesNotMatch(html,/<audio[^>]+loop/);
    await page.getByRole("combobox",{name:"Nhạc nền"}).click();
    await page.getByRole("option",{name:"Không dùng nhạc"}).click();
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep"))?.music==="off");
    await button("Nghe thử thư viện").click();
    await button("Nghe Bình minh").click();
    await button("Dừng Bình minh").waitFor();
    await button("Nghe Dạo bước").click();
    await button("Dừng Dạo bước").waitFor();
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep")).music),"off");
    await button("Dùng bài Dạo bước").click();
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep")).music!=="off");
    assert.match(await page.getByRole("combobox",{name:"Nhạc nền"}).innerText(),/Dạo bước/);
    const silent = await fetch(origin+"/api/xem-thu/",{method:"POST",headers:{Origin:origin,"Content-Type":"application/json"},
      body:JSON.stringify({...draft,studio:true,music:"off"})});
    assert.ok(silent.ok);
    assert.doesNotMatch(await silent.text(),/<audio id="sh-audio"/);
    if (width === 390) {
      const guest = await fetch(origin+"/api/xem-thu/",{method:"POST",headers:{Origin:origin,"Content-Type":"application/json"},
        body:JSON.stringify({...draft,events:[{title:"Tiệc cưới",date:"2030-01-01T11:00",venue:"Tư gia",address:"Hà Nội"}],main:0,guestPreview:true,musicOptions:{...draft.musicOptions,loop:true,fade:true}})});
      const guestHtml = await guest.text();
      assert.ok(guest.ok,guestHtml.slice(0,120));
      await page.route("**/trial-music/",route=>route.fulfill({contentType:"text/html",body:guestHtml}));
      await page.goto(origin+"/trial-music/",{waitUntil:"domcontentloaded"});
      await page.waitForFunction(()=>window.__sayhello?.music);
      await page.evaluate(()=>{
        const a=document.querySelector("#sh-audio");
        window.returns=0;
        a.addEventListener("seeked",()=>{if(a.currentTime>=.98 && a.currentTime<1.3) window.returns++;});
        document.querySelector("[data-sh=music]").click();
      });
      await page.waitForFunction(()=> {
        const a=document.querySelector("#sh-audio");
        return !a.paused && a.volume>0 && a.volume<.61;
      });
      await page.waitForFunction(()=>window.returns>=2 && document.querySelector("#sh-audio").volume===.61);
      await page.evaluate(()=>document.querySelector("[data-sh=music]").click());
      assert.equal(await page.evaluate(()=>document.querySelector("#sh-audio").paused),true);
    }
    await page.close();
    console.log(width,"PASS");
  }
} finally {await browser.close();}
