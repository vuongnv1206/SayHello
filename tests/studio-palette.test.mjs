import assert from "node:assert/strict";
import { test } from "node:test";
import { photoTone, suggestPalette } from "../apps/web/src/components/editor/photos/photo-palette.ts";

const solid = rgba => new Uint8ClampedArray(Array.from({length:64}, () => rgba).flat());
const green = [110,160,80,255];
const theme = (id, color) => ({id, topics:[{id: id + "-case", swatch:["#ffffff",color]}]});

test("skip empty, neutral, transparent and opposing colors", () => {
  assert.equal(photoTone(), undefined);
  assert.equal(photoTone(solid([100,102,103,255])), undefined);
  assert.equal(photoTone(solid([100,210,40,20])), undefined);
  const sample = solid([255,0,0,255]);
  sample.set(solid([0,255,255,255]).slice(0,128));
  assert.equal(photoTone(sample), undefined);
  const top = photoTone(sample, { zoom:200, x:50, y:0 });
  const bottom = photoTone(sample, { zoom:200, x:50, y:100 });
  assert.equal(suggestPalette(top, theme("a","#ff0000"), [theme("b","#00ffff")]).topic.id, "b-case");
  assert.equal(suggestPalette(bottom, theme("a","#ff0000"), []).topic.id, "a-case");
});

test("prioritize current theme, offer only curated swatches and skip archives", () => {
  const tone = photoTone(solid(green));
  const other = theme("other","#6ea050");
  assert.equal(suggestPalette(tone, theme("active","#b6c0aa"), [other]).theme.id, "active");
  assert.equal(suggestPalette(tone, theme("active","#111167"), [other]).theme.id, "other");
  assert.equal(suggestPalette(tone, theme("active","invalid"), [{...other, archived:true}]), undefined);
});
