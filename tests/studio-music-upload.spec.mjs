import assert from "node:assert/strict";
import { chromium } from "playwright";

const frame = Buffer.alloc(417);
frame.set([255,251,144,0]);
const silence = Buffer.concat(Array(120).fill(frame));
const browser = await chromium.launch();
try {
  const page = await browser.newPage({viewport:{width:390,height:844},isMobile:true});
  page.setDefaultTimeout(9000);
  const button = name => page.getByRole("button",{name,exact:true});
  let slug, id, creates=0, uploads=0, updates=0;
  await page.route("**/quan-ly/**",route => route.fulfill({body:"OK"}));
  await page.route("**/api/cua-toi/**",route => {
    const req = route.request();
    if (req.url().includes("/nhac/")) {
      assert.ok(req.postDataBuffer().equals(silence));
      if (++uploads === 1) {
        id = req.url().split("/").at(-2);
        return route.abort();
      }
      assert.equal(req.url().split("/").at(-2),id);
    } else if (req.method() === "POST") {
      const data = req.postDataJSON();
      assert.equal(data.music,"off");
      assert.equal(data.published,false);
      slug = data.slug;
      creates++;
    } else if (req.method() === "PUT") {
      assert.equal(req.postDataJSON().music,"upload-"+id);
      updates++;
    }
    return route.fulfill({json:{ok:true,slug,item:{slug,published:false}}});
  });
  await page.goto((process.env.WEB_URL || "http://localhost:3000")+"/tao-thiep/?mau=stitch&chu=An&dau=Mai&ngay=2030-01-01");
  await button("Thêm").click();
  await button("Nhạc & cách xưng hô").click();
  const input = page.locator('input[accept*="audio/mpeg"]');
  const choose = buffer => input.setInputFiles({name:"silent.mp3",mimeType:"audio/mpeg",buffer});
  await choose(Buffer.alloc(25));
  await page.getByText(/Chọn tệp MP3 hợp lệ/).waitFor();
  await choose(silence);
  await button("Nâng cao").click();
  await page.getByRole("slider",{name:"Bắt đầu"}).waitFor();
  await page.waitForFunction(() => [...document.querySelectorAll("iframe")].some(f =>
    f.contentDocument?.querySelector("#sh-audio")?.src.startsWith("blob:")));
  await button("Đóng").click();
  await button("Gửi").click();
  await page.getByPlaceholder("Địa điểm", { exact: true }).fill("Nhà hàng thử");
  await button("Lưu & tạo đường dẫn").click();
  await page.getByText(/Kết nối bị gián đoạn/).waitFor();
  assert.equal(updates,0);
  await page.reload();
  await button("Gửi").click();
  await button("Lưu tiếp").click();
  await page.waitForURL("**/quan-ly/");
  assert.deepEqual([creates,uploads,updates],[1,2,1]);
} finally { await browser.close(); }
