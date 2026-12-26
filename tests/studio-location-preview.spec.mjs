import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const origin = process.env.WEB_URL || "http://localhost:3000";
const registry = readFileSync("apps/web/src/lib/themes.generated.ts", "utf8");
const ids = [...registry.matchAll(/^  "([a-z0-9-]+)": \{$/gm)].map(match => match[1]);
assert.ok(ids.length);
const event = { title: "Tiệc cưới", date: "2031-05-11T17:30" };
const venue = "Nhà hàng Hoa Tháng Năm";
const address = "123 Đường Hoa Mộc Lan";
const mapLink = "https://maps.app.goo.gl/abc123";
async function hints(theme, events, guestPreview = false, exclude = []) {
  const response = await fetch(origin + "/api/xem-thu/", {
    method: "POST", headers: { Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify({ theme, groom: "Quang", bride: "Như", events, studio: !guestPreview, guestPreview }),
  });
  const html = await response.text();
  assert.equal(response.status, 200, theme + " " + html.slice(0, 100));
  for (const sample of exclude) {
    assert.ok(!html.includes(sample) && !html.includes(encodeURIComponent(sample)), theme + " kept " + sample);
  }
  const data = JSON.parse(decodeURIComponent(response.headers.get("X-SH-Preview-Hints")));
  return { venues: data.venues, addresses: data.addresses };
}
for (const id of ids) {
  const events = [{ ...event, venue }];
  // Tin Hỷ is a date-only announcement.
  const actual = { venues: id === "tin-hy" ? [] : [venue], addresses: [] };
  const sample = await hints(id, [{}]);
  const exclude = sample.addresses.filter(a => a.length > 9);
  assert.deepEqual(await hints(id, events, false, exclude), actual, id + " editor");
  assert.deepEqual(await hints(id, events, true, exclude), actual, id + " guest");
}
const sample = await hints("stitch", [{}]);
assert.ok(sample.venues.length);
assert.deepEqual(await hints("stitch", [{ ...event, venue }, { ...event, venue: "Nhà gái", address }]),
  { venues: [venue, "Nhà gái"], addresses: [address] });
for (const fields of [{ address }, { mapLink }, { address, mapLink }]) {
  const result = await hints("stitch", [{ ...event, ...fields }]);
  assert.ok(!result.venues.some(v => sample.venues.includes(v)));
  assert.deepEqual(result.addresses, fields.address ? [address] : []);
}
console.log("PASS personal venue and address separation", ids.length);
