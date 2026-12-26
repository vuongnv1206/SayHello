import assert from "node:assert/strict";
import { chromium } from "playwright";

// Simulate a dropped response after a successful upload, then a failed layout.
// Every write is intercepted. No real invitation, account or network upload.
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true });
  const origin = process.env.WEB_URL || "http://localhost:3000";
  const button = name => page.getByRole("button", { name, exact: true });
  const photos = [], creates = [], updates = [], layouts = [], removed = [];
  let slug, preview;
  await page.route("**/quan-ly/**", route => route.fulfill({ body: "OK", contentType: "text/html" }));
  await page.route("**/api/cua-toi/**", route => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    const method = request.method();
    if (path.endsWith("/anh/")) {
      if (method === "GET") return route.fulfill({ json: { photos, layout: null } });
      if (method === "POST") {
        const id = String(photos.length + 1);
        const photo = { id, slot: "library-" + request.headers()["x-studio-upload"] };
        if (!photos.length) assert.ok(request.postDataBuffer().equals(preview));
        photos.push(photo);
        if (photos.length === 1) return route.abort("connectionreset");
        return route.fulfill({ json: { photo } });
      }
      if (method === "PATCH") {
        layouts.push(request.postDataJSON());
        return route.fulfill({ status: layouts.length === 1 ? 503 : 200, json: {} });
      }
      if (method === "DELETE") {
        removed.push(request.postDataJSON());
        return route.fulfill({ json: { ok: true } });
      }
    }
    if (method === "POST") {
      creates.push(request.postDataJSON());
      slug = creates[0].slug;
      return route.fulfill({ status: 201, json: { ok: true, slug } });
    }
    if (method === "GET") return route.fulfill({ json: { item: { slug, published: false } } });
    if (method === "PUT") {
      updates.push(request.postDataJSON());
      return route.fulfill({ json: { ok: true, slug } });
    }
    return route.abort();
  });
  await page.goto(origin + "/tao-thiep/?mau=stitch&chu=An&dau=Mai&ngay=2030-01-01", { waitUntil: "domcontentloaded" });
  await button("Ảnh").click();
  const bytes = await page.evaluate(() => document.createElement("canvas").toDataURL().split(",")[1]);
  await page.getByLabel("Tải ảnh cưới nháp").setInputFiles([1, 2].map(i => ({
    name: i + ".png", mimeType: "image/png", buffer: Buffer.from(bytes, "base64"),
  })));
  await button("Ghim ảnh 2").waitFor();
  await button("Tùy chọn ảnh 1").click();
  await page.getByRole("menuitem", { name: "Căn ảnh" }).click();
  await page.getByRole("slider", { name: "Thu phóng ảnh" }).press("End");
  await button("Áp dụng").click();
  await page.waitForFunction(() => document.querySelector('img[alt="Ảnh nháp 1"]')?.naturalWidth === 100);
  preview = Buffer.from(await page.getByAltText("Ảnh nháp 1").evaluate(async img =>
    Array.from(new Uint8Array(await (await fetch(img.src)).arrayBuffer()))));
  await button("Đóng").click();
  await button("Gửi").click();
  await page.context().setOffline(true);
  await button("Lưu & tạo đường dẫn").click();
  await page.getByText(/Đang mất kết nối/).waitFor();
  assert.equal(creates.length, 0);
  await page.context().setOffline(false);
  await button("Lưu & tạo đường dẫn").click();
  await button("Lưu tiếp").waitFor();
  assert.equal(creates[0].published, false);
  assert.equal(photos.length, 1);
  assert.equal(updates.length, 0);
  await page.reload({ waitUntil: "domcontentloaded" });
  await button("Gửi").click();
  await button("Lưu tiếp").click();
  await page.getByText(/Chưa lưu được bố cục/).waitFor();
  assert.equal(updates.length, 0);
  assert.equal(photos.length, 2);
  await button("Đóng").click();
  await button("Ảnh").click();
  await button("Ẩn ảnh 1").click();
  await button("Tùy chọn ảnh 2").click();
  await page.getByRole("menuitem", { name: "Căn ảnh" }).click();
  await page.getByRole("slider", { name: "Thu phóng ảnh" }).press("End");
  await button("Áp dụng").click();
  await page.waitForFunction(() => document.querySelector('img[alt="Ảnh nháp 2"]')?.naturalWidth === 100);
  await button("Đóng").click();
  await button("Gửi").click();
  await button("Lưu tiếp").click();
  await page.waitForURL("**/quan-ly/");
  assert.equal(creates.length, 1);
  assert.equal(photos.length, 3);
  assert.notEqual(photos[1].slot, photos[2].slot);
  assert.equal(layouts.length, 2);
  assert.deepEqual(layouts[0].data.order, ["1", "2"]);
  assert.deepEqual(removed, [photos[0], photos[1]]);
  assert.deepEqual(layouts[1].data.order, ["3"]);
  assert.deepEqual(updates.map(item => item.published), [true]);
  assert.equal(await page.evaluate(() => localStorage.getItem("sayhello:nhap-thiep")), null);
  console.log("PASS private creation, interrupted upload, reload, layout retry and final publication");
} finally {
  await browser.close();
}
