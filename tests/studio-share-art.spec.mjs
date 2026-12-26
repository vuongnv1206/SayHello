import assert from "node:assert/strict";
import sharp from "sharp";
import { readFileSync } from "node:fs";
import { STANDARD_DEMOS, getStandardTheme } from "../packages/standard-kit/src/index.js";

const origin = process.env.WEB_URL || "http://localhost:3000";
const themes = Object.keys(STANDARD_DEMOS).map(getStandardTheme);
const registry = readFileSync("apps/web/src/lib/themes.generated.ts","utf8");
const standalone = [];
for (const [,file] of registry.matchAll(/import \w+ from "\.\.\/\.\.\/\.\.\/\.\.\/(packages\/themes\/[^"]+theme.js)"/g)) {
  standalone.push((await import("../"+file)).default);
}
assert.equal(standalone.length+themes.length,[...registry.matchAll(/^  "[a-z0-9-]+": \{$/gm)].length);
let count = 0;
const subset = process.argv[2];
for (const spec of subset==="standalone" ? standalone : subset==="standard" ? themes : [...standalone,...themes]) {
  const theme = spec.id;
  const cases = spec.topics?.length ? spec.topics : spec.palettes?.length ? spec.palettes : [{id:""}];
  for (const {id:palette} of cases) {
    const portrait = count % 2 === 1;
    const payload = JSON.stringify({
      theme,palette,portrait,reserve:true,groom:"Nguyễn Hoàng Minh Quang",bride:"Thanh Trúc",
      events:[{title:"Lễ thành hôn",date:"2030-02-14T18:30",venue:"Nhà hàng Hoa Hồng",address:"Phường An Khánh, TP. Hồ Chí Minh"}]
    });
    const send = () => fetch(origin+"/api/xem-thu/anh/",{
      method:"POST",headers:{origin,"Content-Type":"application/json"},body:payload
    });
    let res = await send();
    if (res.status===429) {
      await new Promise(resolve=>setTimeout(resolve,60500));
      res = await send();
    }
    const key = theme+"/"+palette;
    assert.equal(res.status,200,key);
    assert.equal(res.headers.get("x-share-photo"),"1",key);
    const right = theme==="exhibit" || (theme==="hiyori-b" && ["blue","tea"].includes(palette));
    if (theme==="exhibit" || theme==="hiyori-b") assert.equal(res.headers.get("x-share-side"),right?"right":"left",key);
    const {data,info} = await sharp(Buffer.from(await res.arrayBuffer())).removeAlpha().raw().toBuffer({resolveWithObject:true});
    assert.equal(info.width,portrait?1080:1200,key);
    assert.equal(info.height,portrait?1350:630,key);
    // The reserved rectangle must be completely clear, even with a long name.
    const x = portrait?52:res.headers.get("x-share-side")==="right"?686:26;
    const y = portrait?52:26;
    const w = portrait?976:488, h = portrait?500:578;
    let painted = 0;
    for (let i=0;i<data.length;i+=3) {
      if (data[i]===data[0] && data[i+1]===data[1] && data[i+2]===data[2]) continue;
      const px=(i/3)%info.width, py=Math.floor(i/3/info.width);
      if (px>=x && px<x+w && py>=y && py<y+h) assert.fail(key+" text overlaps the photo");
      painted++;
    }
    assert.ok(painted>4000,key);
    count++;
  }
  console.log("PASS",theme,cases.length);
}
console.log("PASS",count,"cases");
