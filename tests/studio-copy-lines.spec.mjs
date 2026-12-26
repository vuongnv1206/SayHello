import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const origin = process.env.WEB_URL || "http://localhost:3000";
const registry = readFileSync("apps/web/src/lib/themes.generated.ts", "utf8");
const ids = [...registry.matchAll(/^  "([a-z0-9-]+)": \{$/gm)].map(match => match[1]);
assert.ok(ids.length);
const failures = [];
for (const theme of ids) {
  const response = await fetch(origin + "/api/xem-thu/", {
    method: "POST", headers: { Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify({ theme, guestPreview: true, groom: "An", bride: "Mai",
      thanks: "Cảm ơn\n<b>thật nhiều</b>", rsvpLead: "Hẹn gặp\nAn & Mai",
      events: [{title:"Tiệc cưới",date:"2030-01-01T11:00",venue:"Tư gia",address:"Hà Nội"}],main:0 }),
  });
  const html = await response.text();
  assert.ok(response.ok,theme);
  assert.ok(!html.includes("<b>thật nhiều</b>"),theme);
  if (theme === "tin-hy") {
    // Báo hỷ has its own copy and must never reuse invitation messages.
    assert.doesNotMatch(html, /thật nhiều|Hẹn gặp<br>|id="rsvp"/);
    continue;
  }
  if (!html.includes("Cảm ơn<br>&lt;b&gt;thật nhiều&lt;/b&gt;")) failures.push(theme+" thanks");
  if (!html.includes("Hẹn gặp<br>An &amp; Mai")) failures.push(theme+" rsvp");
}
assert.deepEqual(failures,[]);
console.log("PASS multiline copy",ids.length);
