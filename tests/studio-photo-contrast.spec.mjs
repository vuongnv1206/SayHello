import assert from "node:assert/strict";
import { chromium } from "playwright";
import sharp from "sharp";

const origin = process.env.WEB_URL || "http://localhost:3000";
const browser = await chromium.launch();
function luminance(rgb) {
  const [r,g,b] = rgb.map(v => v/255 <= .04045 ? v/3294.6 : ((v/255+.055)/1.055)**2.4);
  return .2126*r+.7152*g+.0722*b;
}
try {
  for (const theme of ["a-good-day","everafter"]) {
    const paper = theme === "a-good-day";
    const demo = await fetch(origin+"/demo/"+theme+"/");
    assert.ok(!(await demo.text()).includes('data-contrast-photo="personal"'));
    const response = await fetch(origin+"/api/xem-thu/", {
      method:"POST",headers:{Origin:origin,"Content-Type":"application/json"},
      body:JSON.stringify({theme,studio:true,groom:"An",bride:"Mai",events:[{date:"2030-01-01T11:00"}],draftRoles:"h",hasDraftPhotos:true})
    });
    assert.ok(response.ok);
    const html = await response.text();
    assert.ok(html.includes('data-contrast-photo="personal"'), theme);
    const page = await browser.newPage();
    page.setDefaultTimeout(6000);
    await page.route("**/contrast-test/", route => route.fulfill({body:html,contentType:"text/html"}));
    await page.route("**/anh/draft-0/", route => route.fulfill({contentType:"image/svg+xml",body:'<svg xmlns="http://www.w3.org/2000/svg" width="640" height="640"><rect width="640" height="640" fill="black"/></svg>'}));
    await page.goto(origin+"/contrast-test/",{waitUntil:"domcontentloaded"});
    await page.addStyleTag({content: `
      .sh-gate,.ea-bar,.ea-nav{display:none!important}
      #doi-uyen-uong, #doi-uyen-uong *{animation:none!important;transition:none!important;opacity:1!important;visibility:visible!important}
      .ag-title,.ag-names,.ea-panel,.ea-panel *{color:transparent!important;text-shadow:none!important}
    `});
    const hero = page.locator('#doi-uyen-uong');
    await page.waitForFunction(key => document.querySelector('#doi-uyen-uong')?.style.getPropertyValue("--photo-"+key), paper ? "top":"panel");
    for (const width of [320,390,1440]) {
      await page.setViewportSize({width,height:844});
      for (const kind of (paper ? ["white","black","split","magenta"] : ["white","black","split"])) {
        const alpha = await hero.evaluate(async (el,kind) => {
          const canvas = document.createElement("canvas");
          canvas.width=640; canvas.height=640;
          const ctx=canvas.getContext("2d");
          ctx.fillStyle=kind==="magenta"?"#ff00e6":kind==="white"?"white":"black";
          ctx.fillRect(0,0,640,640);
          if(kind==="split"){ctx.fillStyle="white";ctx.fillRect(0,320,640,320);}
          const img=el.querySelector("[data-contrast-photo]");
          img.src=canvas.toDataURL();
          await img.decode();
          await new Promise(r => requestAnimationFrame(()=>requestAnimationFrame(r)));
          return ["top","bottom","panel"].map(key => Number(el.style.getPropertyValue("--photo-"+key)));
        },kind);
        if (paper) {
          assert.equal(alpha[0]>0,kind!=="white",width+" "+kind+" top "+alpha);
          assert.equal(alpha[1]>0,kind==="black"||kind==="magenta",width+" "+kind+" bottom "+alpha);
        } else if (kind!=="split") assert.equal(alpha[2]>0,kind==="white",width+" "+kind+" panel "+alpha);
        if (kind !== (paper?"black":"white") && kind!=="magenta") continue;
        const zones = await hero.evaluate(el => {
          const box=el.getBoundingClientRect();
          return [...el.querySelectorAll(".ag-title,.ag-names,.ea-panel h1,.ea-date,.ea-panel .u")].map(node=>{
            const r=node.getBoundingClientRect();
            return [Math.round(r.left+r.width/2-box.left),Math.round(r.top+r.height/2-box.top)];
          });
        });
        assert.ok(zones.length>=2);
        const {data,info} = await sharp(await hero.screenshot({animations:"disabled"})).removeAlpha().raw().toBuffer({resolveWithObject:true});
        const ratios=zones.map(([x,y])=>{
          const offset=(y*info.width+x)*3;
          const bg=luminance([...data.subarray(offset,offset+3)]);
          return paper ? (bg+.05)/(luminance([57,52,47])+.05) : 1.05/(bg+.05);
        });
        console.log(theme,width,ratios.map(v=>v.toFixed(2)));
        assert.ok(Math.min(...ratios)>=4.5);
      }
    }
    // A very tall original shows opposite ends as the couple adjusts focus.
    if (paper) {
      const result = await hero.evaluate(async el => {
        const img = el.querySelector("[data-contrast-photo]");
        const canvas = document.createElement("canvas");
        canvas.width=360; canvas.height=1800;
        const ctx=canvas.getContext("2d");
        ctx.fillStyle="black";ctx.fillRect(0,0,360,900);
        ctx.fillStyle="white";ctx.fillRect(0,900,360,900);
        const values=[];
        for (const y of [20,80]) {
          img.style.objectPosition="50% "+y+"%";
          ctx.fillRect(0,1799,y,1);
          img.src=canvas.toDataURL()+"#"+y;
          await img.decode();
          await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
          values.push(Number(el.style.getPropertyValue("--photo-top")));
        }
        return values;
      });
      assert.ok(result[0]>0 && result[1]===0, "object-position " + result);
    }
    await page.close();
  }
} finally { await browser.close(); }
