import assert from "node:assert/strict";
import { test } from "node:test";
import { suggestCover } from "../apps/web/src/components/editor/photos/cover-fit.ts";

const hero = { id:"hero", role:"hero", ratio:2 };
const frame = { id:"hero", ratio:.5 };
const better = { id:"b", ratio:.55, role:"" };
test("only suggest a substantial improvement for the actual cover", () => {
  assert.deepEqual(suggestCover([hero, better], frame), {hero:"hero", index:1});
  assert.equal(suggestCover([hero, better]), undefined);
  assert.equal(suggestCover([hero, better], {...frame, id:"other"}), undefined);
  assert.equal(suggestCover([hero, better], {...frame, ratio:2}), undefined);
  assert.equal(suggestCover([{...hero, ratio:.75}, {...better,ratio:.7}], frame), undefined);
  assert.equal(suggestCover([hero, {...better,ratio:1}], frame), undefined);
});
test("protect deliberate choices and skip missing metadata", () => {
  for (const patch of [{pinned:true},{hidden:true},{frame:{zoom:120}},{ratio:undefined}]) {
    assert.equal(suggestCover([{...hero,...patch},better], frame),undefined);
    assert.equal(suggestCover([hero,{...better,...patch}], frame),undefined);
  }
  for (const role of ["bride","groom","thanks"]) {
    assert.equal(suggestCover([hero,{...better,role}],frame),undefined);
  }
});
