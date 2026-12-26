import assert from "node:assert/strict";
import test from "node:test";
import { inlineLimits, suggestionsForField } from "../apps/web/src/components/editor/studio-types.ts";

const families = { bride: "gia đình nhà gái", groom: "gia đình nhà trai", families: "hai gia đình" };
for (const host of ["couple", ...Object.keys(families)]) {
  for (const voice of ["than-mat", "trang-trong"]) {
    test("Gợi ý lời thiệp · " + host + " · " + voice, () => {
      for (const field of ["rsvpLead", "thanks", "letter"]) {
        const groups = suggestionsForField(field, host, voice);
        assert.equal(groups[0].tone, voice === "trang-trong" ? "Trang trọng" : "Thân mật");
        assert.equal(new Set(groups.map(g => g.tone)).size, 3);
        for (const { tone, variants } of groups) {
          assert.ok(variants.length >= 2);
          assert.equal(new Set(variants).size, variants.length);
          for (const text of variants) {
            assert.ok(text.length <= inlineLimits[field]);
            if (host !== "couple") assert.doesNotMatch(text, /chúng mình|tụi mình|hai đứa|chúng tôi/i);
            if (tone !== "Ngắn gọn" && host !== "couple") {
              assert.ok(text.toLowerCase().includes(families[host]), text);
            }
          }
        }
      }
    });
  }
}
