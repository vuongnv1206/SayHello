import assert from "node:assert/strict";
import { buildInviteData, parseInvitationInput, renderDocument } from "@sayhello/engine";
import { STANDARD_DEMOS, getStandardTheme } from "../packages/standard-kit/src/index.js";
import { arrangeScenes } from "../packages/engine/src/section-layout.js";
import { editorialScenes } from "../apps/web/src/lib/studio-sections.ts";

const ids = Object.keys(STANDARD_DEMOS).filter(id => editorialScenes(id) || id === "tin-hy");
assert.equal(ids.length, 29);
const order = html => [...html.matchAll(/ data-scene="([^"]+)"/g)].map(m => m[1]);
let swaps = 0, hides = 0;
for (const id of ids) {
  const theme = getStandardTheme(id);
  const demo = { ...STANDARD_DEMOS[id], privateNote: "Hẹn nhau ngày cưới",
    tips: "Đón khách|Sảnh chính", dressCode: "Xanh lá", program: "17:30|Khai tiệc|Sảnh chính",
    story: [{ title: "Ngày đầu", text: "Trên đồi hoa" }] };
  const rules = arrangeScenes(theme, []);
  const optional = rules.filter(r => r.optional).map(r => r.scene.id);
  assert.ok(optional.includes("album"), id);
  for (const fixed of ["bia","loi-moi","su-kien","lich","lich-le","dia-diem","rsvp","mung-cuoi","luu-but","cam-on"]) {
    assert.ok(!optional.includes(fixed), id + " " + fixed);
  }
  const full = renderDocument(theme, demo);
  const initial = order(full);
  for (const scene of optional) {
    const html = renderDocument(theme, { ...demo, sectionLayout: ["hide:" + scene] });
    assert.deepEqual(order(html), initial.filter(item => item !== scene), id + " " + scene);
    assert.ok(!html.includes('href="#' + scene + '"') && !html.includes('data-go="' + scene + '"'), id + " orphan " + scene);
    if (initial.includes(scene)) hides++;
  }
  if (id !== "tin-hy") {
    const pair = rules.filter(r => r.swap);
    assert.equal(pair.length, 2, id);
    const [a,b] = pair.map(p => p.scene.id);
    const changed = renderDocument(theme, { ...demo, sectionLayout: [pair[0].swap] });
    assert.ok(initial.includes(a) && initial.includes(b), id + " " + a + " " + b);
    assert.deepEqual(order(changed), initial.map(item => item === a ? b : item === b ? a : item), id);
    swaps++;
  }
  const body = { theme:id, slug:"minh-an", groom:"Minh", bride:"An",
    events:[{title:"Tiệc cưới", date:"2030-01-01T11:00", venue:"Tư gia"}],
    sectionLayout:["hide:album","hide:su-kien","hide:rsvp","hide:bia"] };
  const parsed = parseInvitationInput(body);
  assert.ok(parsed.ok,id);
  assert.deepEqual(parsed.value.content.sectionLayout, ["hide:album"], id);
  const published = renderDocument(theme, buildInviteData(demo, parsed.value.content, body.slug));
  assert.ok(!order(published).includes("album"), id);
}
console.log("PASS layout rules", ids.length, "themes", hides, "visible sections hidden", swaps, "visible pairs swapped");
