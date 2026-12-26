import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const registry = readFileSync("apps/web/src/lib/themes.generated.ts", "utf8");
const ids = [...registry.matchAll(/^  "([a-z0-9-]+)": \{$/gm)].map(match => match[1]);
assert.ok(ids.length);
const origin = process.env.WEB_URL || "http://localhost:3000";
const complete = { bankCode: "VCB", number: "0012345678", name: "AN MAI", who: "Cô dâu" };
async function preview(theme, accounts, fields = {}, expectedStatus = 200) {
  const response = await fetch(origin + "/api/xem-thu/", {
    method: "POST", headers: { Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify({ theme, studio: true, accounts, groom: "Quang", bride: "Như",
      events: [{ title: "Lễ thành hôn", date: "2031-05-11T17:30", venue: "Nhà riêng" }], ...fields }),
  });
  const html = await response.text();
  assert.equal(response.status, expectedStatus, theme);
  if (!response.ok) return JSON.parse(html);
  const data = JSON.parse(html.match(/id="sh-data">([^<]+)<\/script>/)[1]);
  return { html, accounts: data.accounts };
}
const blank = await preview("phong-thu", [{ bankCode: "", name: "", number: "" }]);
assert.ok(blank.accounts.length);
const example = JSON.parse(readFileSync("packages/themes/phong-thu/demo.json", "utf8"));
const oneFamily = await preview("phong-thu", [], { families: [{ side: "Nhà gái", father: "Lê Mạnh Hùng" }] });
assert.ok(oneFamily.html.includes("Lê Mạnh Hùng"));
for (const family of example.families) {
  assert.ok(!oneFamily.html.includes(family.father) && !oneFamily.html.includes(family.mother));
}
const invalid = await preview("phong-thu", [complete], { events: [{ title: "Lễ cưới", date: "invalid" }] }, 400);
assert.match(invalid.error, /Buổi 1 có ngày giờ không hợp lệ/);
for (const partial of [{ bankCode: "VCB" }, { name: "AN MAI" }, { number: "001" },
  { ...complete, bankCode: "UNKNOWN" }, { ...complete, name: "" }]) {
  const draft = await preview("phong-thu", [partial]);
  assert.deepEqual(draft.accounts, [], JSON.stringify(partial));
  assert.ok(!draft.html.includes("img.vietqr.io/image/"));
}
for (const id of ids) {
  const partial = { ...complete, name: "", who: "Chú rể" };
  const draft = await preview(id, [partial]);
  assert.deepEqual(draft.accounts, [], id);
  assert.ok(!draft.html.includes("img.vietqr.io/image/"), id);
  const mixed = await preview(id, [partial, complete]);
  assert.deepEqual(mixed.accounts.map(a => a.number), id === "tin-hy" ? [] : [complete.number], id);
}
console.log("PASS illustrative, incomplete and mixed gift accounts", ids.length);
