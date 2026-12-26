import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";

const origin = process.env.WEB_URL || "http://localhost:3000";
const registry = readFileSync("apps/web/src/lib/themes.generated.ts", "utf8");
const ids = [...registry.matchAll(/^  "([a-z0-9-]+)": \{$/gm)].map(match => match[1]);
assert.ok(ids.length);
const draft = {
  theme: "hiyori-b", groom: "Quang", bride: "Như", accepting: false,
  events: [{ title: "Tiệc cưới", date: "2030-02-14T18:30", venue: "Nhà riêng", address: "", lunar: "" }],
};
const preview = (fields = {}) => fetch(origin + "/api/xem-thu/", {
  method: "POST", headers: { Origin: origin, "Content-Type": "application/json" },
  body: JSON.stringify({ ...draft, guestPreview: true, ...fields }),
});

const failures = [];
for (const theme of ids) {
  const enabled = await (await preview({theme,guestbook:true})).text();
  const disabled = await (await preview({theme})).text();
  assert.ok(enabled.includes('data-sh="wishes"'),theme);
  if (theme !== "tin-hy") {
    assert.match(enabled,/name="attend" value="Có" required/,theme);
    assert.doesNotMatch(enabled,/name="attend"[^>]*checked|name="wish"/,theme);
  }
  if (!enabled.includes('name="consent"') || disabled.includes('name="consent"')) failures.push(theme);
}
assert.deepEqual(failures,[]);
console.log("PASS guest consent",ids.length);
const browser = await chromium.launch();
try {
  for (const width of [320,390,1440]) {
    const page = await browser.newPage({viewport:{width,height:850}});
    page.setDefaultTimeout(8000);
    const open = async () => page.getByRole("button",{name:width>=640 ? "Lưu & gửi" : "Gửi",exact:true}).click();
    await page.goto(origin+"/tao-thiep/?mau=phong-thu&chu=An&dau=Mai&ngay=2030-01-01");
    await open();
    const toggle = page.getByText("Sổ lưu bút công khai",{exact:true});
    const preview = page.waitForResponse(r=>r.url().endsWith("/api/xem-thu/") && r.request().postDataJSON()?.guestbook===true);
    await toggle.click();
    assert.ok((await (await preview).text()).includes('name="consent"'));
    const effect = page.getByRole('combobox',{name:'Hiệu ứng lời chúc'});
    await effect.click();
    assert.equal(await page.getByRole('option',{name:'Bong bóng'}).count(),0);
    await page.getByRole('option',{name:'Bay ngang'}).click();
    await page.waitForFunction(()=>Object.keys(localStorage).some(key=>localStorage[key].includes('"fly"') && localStorage[key].includes('"guestbook":true')));
    await page.reload();
    await open();
    assert.ok((await effect.innerText()).includes('Bay ngang'));
    const off = page.waitForResponse(r=>r.url().endsWith("/api/xem-thu/") && r.request().postDataJSON()?.guestbook===false);
    await toggle.click();
    assert.ok(!(await (await off).text()).includes('name="consent"'));
    await page.close();
    console.log("PASS",width);
  }
} finally {await browser.close();}
