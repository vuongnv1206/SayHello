import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildInviteData, parseInvitationInput, renderDocument } from "@sayhello/engine";
import { STANDARD_DEMOS, getStandardTheme } from "../packages/standard-kit/src/index.js";
import { editorialScenes, personalSceneFields } from "../apps/web/src/lib/studio-sections.ts";

const origin = process.env.WEB_URL || "http://localhost:3000";
const fields = {
  story: [{ title: "Ngày hẹn đầu", text: "Trên đồi cỏ xanh" }],
  dressCode: "Xanh bạc hà",
  privateNote: "Hẹn nhau bên hồ",
  tips: "Gửi xe|Tầng hầm phía Tây",
  program: "17:43|Tiệc trà|Bên giàn hoa",
};
const expected = {
  story: ["Ngày hẹn đầu", "Trên đồi cỏ xanh"],
  dressCode: [fields.dressCode],
  privateNote: [fields.privateNote],
  tips: ["Gửi xe", "Tầng hầm phía Tây"],
  program: ["17:43", "Tiệc trà", "Bên giàn hoa"],
};
const registry = readFileSync("apps/web/src/components/editor/sections/vows-fields.tsx", "utf8");
const themes = [...registry.matchAll(/^  \["([a-z-]+)", "/gm)].map(m => m[1]);
assert.ok(themes.length >= 28);
assert.equal(editorialScenes("phong-thu"), undefined);
let total = 0;
for (const theme of themes) {
  const scenes = editorialScenes(theme);
  assert.ok(scenes, theme);
  const draft = { theme, slug: "minh-an", groom: "Minh", bride: "An",
    events: [{ title: "Tiệc cưới", date: "2027-10-24T17:30", venue: "Hà Nội" }] };
  const demo = { ...STANDARD_DEMOS[theme], images: { personal: true, album: [] } };
  for (const [key, scene] of Object.entries(scenes)) {
    if (!scene) continue;
    const body = { ...draft, vows: { [key]: fields[key] } };
    const parsed = parseInvitationInput(body);
    assert.ok(parsed.ok, theme);
    const published = renderDocument(getStandardTheme(theme), buildInviteData(demo, parsed.value.content, draft.slug));
    const res = await fetch(origin + "/api/xem-thu/", {
      method: "POST", headers: { Origin: origin, "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, studio: true }),
    });
    assert.equal(res.status, 200, theme);
    const preview = (await res.text()).split('id="sh-editor-targets"')[0];
    for (const [mode, html] of [["Studio", preview], ["published", published]]) {
      const section = html.split('data-scene="' + scene + '"')[1]?.split('data-scene="')[0] || "";
      for (const text of expected[key]) assert.ok(section.includes(text), [theme, key, mode, scene, text].join(" / "));
    }
    const skip = personalSceneFields(theme, body.vows);
    for (const [other, id] of Object.entries(scenes)) assert.equal(skip.has(other), id === scene);
    total++;
  }
}
console.log("PASS", themes.length, "themes,", total, "individual fields in Studio and rendered invitations");
