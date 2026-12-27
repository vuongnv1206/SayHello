import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch();
const origin = process.env.WEB_URL || "http://localhost:3000";
try {
  for (const width of [320,390,430,1440]) {
    const page = await browser.newPage({ viewport: { width, height: width===320?568:width===1440?900:width===430?932:844 }, isMobile: width < 768, hasTouch: width < 768 });
    page.setDefaultTimeout(20000);
    const button = (name, root = page) => root.getByRole("button", { name, exact: true });
    const search = page.getByLabel("Tìm mẫu thiệp", { exact: true });
    const requests = [];
    page.on("request", r => { if (r.method() === "POST") requests.push(r); });
    await page.goto(origin + "/#mau", { waitUntil: "domcontentloaded" });
    await search.fill("Hiyori B");
    const card = page.locator("article").filter({ has: page.getByRole("heading", { name: "Hiyori B", exact: true }) });
    await button("Thử với ảnh của tôi").click();
    await page.getByLabel("Chọn ảnh thử thiệp").setInputFiles({
      name: "broken.png", mimeType: "image/png", buffer: Buffer.from("broken"),
    });
    await page.getByRole("alert").filter({hasText:"broken.png"}).waitFor();
    const data = await page.evaluate(() => {
      const put=IDBObjectStore.prototype.put;
      window.photoWrites=0;
      IDBObjectStore.prototype.put=function(record,...args){
        if(this.name==="photos" && ++window.photoWrites===3) throw new DOMException("Full","QuotaExceededError");
        return put.call(this,record,...args);
      };
      const canvas = document.createElement("canvas");
      canvas.getContext("2d").fillRect(0, 0, 100, 100);
      return canvas.toDataURL().split(",")[1];
    });
    await page.getByLabel("Chọn ảnh thử thiệp").setInputFiles(Array.from({ length: 8 }, (_, i) => ({
      name: "local-test-" + i + ".png", mimeType: "image/png", buffer: Buffer.from(data, "base64"),
    })));
    await page.getByRole("alert").filter({hasText:"local-test-2.png"}).waitFor();
    assert.equal(await page.evaluate(()=>window.photoWrites),8);
    await button("Thử lại 2 ảnh lỗi").waitFor();
    await button("Trở về mẫu gốc").click();
    assert.equal(await page.getByRole("alert").filter({hasText:"broken.png"}).count(),0);
    await button("Thử với ảnh của tôi").click();
    await button("Thử lại 2 ảnh lỗi").click();
    await button("Thử lại 1 ảnh lỗi").waitFor();
    await page.getByRole("alert").filter({hasText:"broken.png"}).waitFor();
    await button("Bỏ qua ảnh lỗi").click();
    assert.equal(await page.getByRole("alert").filter({hasText:"broken.png"}).count(),0);
    await page.getByRole("alert").filter({hasText:"local-test-2.png"}).waitFor({state:"detached"});
    await button("Trở về mẫu gốc").waitFor();
    assert.equal(await page.evaluate(()=>window.photoWrites),9);
    const readLibrary=()=>page.evaluate(()=>new Promise((resolve,reject)=>{
      const request=indexedDB.open("sayhello-draft-photos");
      request.onerror=()=>reject(request.error);
      request.onsuccess=()=>{
        const db=request.result;
        const rows=db.transaction("photos").objectStore("photos").getAll();
        rows.onerror=()=>reject(rows.error);
        rows.onsuccess=()=>resolve(rows.result.map(({id,name,order,role})=>({id,name,order,role})));
        db.close();
      };
    }));
    const library=await readLibrary();
    assert.equal(library.length,8);
    assert.equal(library.filter(photo=>photo.role==="hero").length,1);
    assert.equal(new Set(library.map(photo=>photo.name)).size,8);
    await button("Thử ảnh", card).waitFor();
    assert.equal(requests.filter(r => r.url().includes("xem-thu")).length, 0);
    await button("Xanh xô thơm", card).click();
    await page.route("**/api/xem-thu/", route => route.fulfill({ status: 503 }), { times: 1 });
    await button("Thử ảnh", card).click();
    const dialog = page.getByRole("dialog");
    const ready = async n => page.waitForFunction(n => {
      const frames = [...document.querySelectorAll("dialog[open] iframe")];
      return frames.length === n && frames.every(f => {
        const doc = f.contentDocument;
        return doc?.documentElement?.classList.contains("sh-ready") &&
          [...doc.images].some(img => img.src.startsWith("blob:") && img.naturalWidth > 0);
      });
    }, n);
    if (width === 390) {
      // Model a case that reuses just the last photo in all its frames.
      await page.route("**/api/xem-thu/", async route => {
        const response = await route.fetch();
        const body = (await response.text()).replace(/\/api\/thiep\/xem-thu\/anh\/draft-\d+\//g,
          "/api/thiep/xem-thu/anh/draft-7/");
        await route.fulfill({ response, body });
      }, { times: 1 });
      await page.evaluate(() => {
        const create = URL.createObjectURL;
        window.trialUrls = [];
        URL.createObjectURL = blob => {
          const url = create.call(URL, blob);
          if (blob.type.startsWith("image/")) window.trialUrls.push(url);
          return url;
        };
      });
    }
    await button("Thử lại", dialog).click();
    await ready(1);
    if (width === 390) {
      const urls = await page.evaluate(() => window.trialUrls);
      assert.equal(urls.length, 1);
      assert.equal(await dialog.locator("iframe").contentFrame().locator('img[src^="blob:"]').first().getAttribute("src"), urls[0]);
    }
    assert.equal(await button("Thử lại", dialog).count(), 0);
    assert.equal(requests.filter(r=>r.url().includes("/api/xem-thu/")).at(-1).postDataJSON().draftRoles.length,8);
    assert.ok(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
    const link = dialog.getByRole("link", { name: "Dùng mẫu này" });
    assert.match(await link.getAttribute("href"), /mau-sac=sage/);
    await button("Đóng", dialog).click();
    await button("+ So sánh", card).click();
    await button("Lam khói", card).click();
    await button("+ So sánh", card).click();
    if (width === 1440) await page.route("**/api/xem-thu/", route => route.fulfill({ status: 503 }), { times: 1 });
    await button("So sánh ngay").click();
    if (width === 1440) {
      await ready(1);
      const other = await dialog.locator("iframe").elementHandle();
      await button("Thử lại", dialog).click();
      await ready(2);
      assert.ok(await other.evaluate(node => node.isConnected));
    } else await ready(2);
    await button("Album", dialog).click();
    await page.waitForFunction(() => [...document.querySelectorAll("dialog[open] iframe")].every(f =>
      f.contentDocument.querySelector('#album img[src^="blob:"]')));
    await button("Đóng", dialog).click();
    await button("Trở về mẫu gốc").click();
    await card.getByRole("link", { name: "Xem mẫu", exact:true }).waitFor();
    await page.reload({ waitUntil: "domcontentloaded" });
    await button("Thử với ảnh của tôi").click();
    await search.fill("Hiyori B");
    await page.getByLabel("Tên chú rể",{exact:true}).fill("Khánh Minh");
    await page.getByLabel("Tên cô dâu",{exact:true}).fill("Ngọc Hà");
    await button("Ngày cưới").click();
    await page.waitForFunction(()=>{
      const calendar=document.querySelector('[aria-label="Chọn ngày cưới"]');
      const box=calendar?.getBoundingClientRect();
      return box && box.top>=0 && box.bottom<=innerHeight && calendar.scrollWidth<=calendar.clientWidth;
    });
    if(width===320){
      const calendar=page.getByRole("dialog",{name:"Chọn ngày cưới"});
      for(let i=0;i<12;i++){
        await button("Tháng sau",calendar).click();
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
        assert.ok(await calendar.evaluate(el=>{
          const box=el.getBoundingClientRect();
          return box.top>=0 && box.bottom<=innerHeight && el.scrollWidth<=el.clientWidth;
        }),"calendar overflow after advancing "+(i+1)+" months");
      }
      await button("Năm trước",calendar).click();
    }
    await button("Năm sau").click();
    await button("15",page.getByRole("dialog",{name:"Chọn ngày cưới"})).click();
    await button("Thử ảnh", card).click();
    await ready(1);
    const selected=new URL(await link.getAttribute("href"),origin).searchParams;
    assert.match(selected.get("ngay"),/^\d{4}-\d\d-15$/);
    await button("Album", dialog).click();
    await page.waitForFunction(() => {
      const frame = document.querySelector("dialog[open] iframe");
      const rect = frame?.contentDocument?.getElementById("album")?.getBoundingClientRect();
      return rect && rect.top < 100 && rect.bottom > 0;
    });
    await link.click();
    await page.waitForFunction(() => {
      const doc = document.querySelector("iframe.pointer-events-auto")?.contentDocument;
      const rect = doc?.getElementById("album")?.getBoundingClientRect();
      return doc?.documentElement?.classList.contains("sh-open") && rect && rect.top < 100 && rect.bottom > 0;
    });
    await page.locator("iframe.pointer-events-auto").contentFrame().locator('img[src^="blob:"]').first().waitFor({state: "attached"});
    await page.waitForFunction(()=>localStorage.getItem("sayhello:nhap-thiep"));
    const draft=await page.evaluate(()=>JSON.parse(localStorage.getItem("sayhello:nhap-thiep")));
    assert.deepEqual([draft.theme,draft.groom,draft.bride,draft.events[draft.main].date.slice(0,10)],
      ["hiyori-b","Khánh Minh","Ngọc Hà",selected.get("ngay")]);
    assert.deepEqual(await readLibrary(),library);
    await page.reload({waitUntil:"domcontentloaded"});
    await page.locator("iframe.pointer-events-auto").contentFrame().locator('img[src^="blob:"]').first().waitFor({state:"attached"});
    assert.deepEqual(await readLibrary(),library);
    for (const r of requests) {
      assert.ok(!r.url().includes("/anh/"));
      assert.doesNotMatch(r.postData() || "", /local-test-|data:image|blob:|multipart\/form-data/);
    }
    console.log("PASS", width, "gallery photos, compare, restore, handoff");
    await page.close();
  }
} finally { await browser.close(); }
