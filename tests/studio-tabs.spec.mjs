import assert from "node:assert/strict";
import { chromium } from "playwright";

const origin = process.env.WEB_URL || "http://localhost:3000";
const browser = await chromium.launch();
try {
  for (const width of [320, 390, 1440]) {
    const context = await browser.newContext({viewport:{width,height:800}, isMobile:width<500});
    context.setDefaultTimeout(12000);
    const a = await context.newPage(), b = await context.newPage();
    const button = (page, name) => page.getByRole("button", { name, exact:true });
    const input = page => page.getByLabel("Chú rể", {exact:true});
    const edit = async (page, name) => {
      await button(page, "Nội dung").click();
      await input(page).fill(name);
      await button(page, "Đóng").click();
    };
    const saved = page => page.getByText("Đã lưu trên thiết bị", {exact:true}).waitFor({state:"attached"});
    const waitName = name => a.waitForFunction(name => JSON.parse(localStorage.getItem("sayhello:nhap-thiep"))?.groom === name, name);
    const shared = () => a.evaluate(() => JSON.parse(localStorage.getItem("sayhello:nhap-thiep")));
    const replace = button(a, "Thay nháp trên thiết bị bằng bản này");
    await a.goto(origin + "/tao-thiep/?mau=stitch&chu=An&dau=Mai&ngay=2030-01-01");
    await waitName("An");
    await button(a, "Nội dung").click();
    await a.getByPlaceholder("Địa điểm", {exact:true}).fill("Tư gia");
    await button(a, "Đóng").click();
    await a.waitForFunction(() => JSON.parse(localStorage.getItem("sayhello:nhap-thiep")).events[0].venue === "Tư gia");
    await button(a, "Ảnh").click();
    const bytes = await a.evaluate(() => document.createElement("canvas").toDataURL().split(",")[1]);
    await a.getByLabel("Tải ảnh cưới nháp").setInputFiles([1,2].map(i => ({
      name: i + ".png", mimeType: "image/png", buffer: Buffer.from(bytes, "base64"),
    })));
    await button(a, "Ghim ảnh 2").waitFor();
    await button(a, "Ghim ảnh 1").click();
    await button(a, "Đóng").click();
    await a.waitForFunction(() => JSON.parse(localStorage.getItem("sayhello:nhap-thiep")).placements?.length === 2);
    await b.goto(origin + "/tao-thiep/");
    await saved(b);
    await button(a, "Ảnh").click();
    await button(a, "Ghim ảnh 2").click();
    await button(a, "Đóng").click();
    await edit(a, "Quang");
    await waitName("Quang");
    await edit(b, "Tùng");
    await button(b, "Thay nháp trên thiết bị bằng bản này").waitFor();
    assert.equal((await shared()).groom, "Quang");
    const layout = (await shared()).placements;
    assert.ok(layout[1].pinned);
    await b.reload();
    await button(b, "Thay nháp trên thiết bị bằng bản này").waitFor();
    await button(b,"Nội dung").click();
    assert.equal(await input(b).inputValue(), "Tùng");
    await button(b,"Đóng").click();
    await button(b,"Thay nháp trên thiết bị bằng bản này").click();
    await waitName("Tùng");
    let posts = 0;
    await a.route("**/api/cua-toi/**", route => {
      if (route.request().method() === "POST") posts++;
      return route.fulfill({ status:503, json:{} });
    });
    await button(a,width < 640 ? "Gửi" : "Lưu & gửi").click();
    await button(a,"Lưu & tạo đường dẫn").click();
    await a.getByText(/Tab khác đã sửa nháp/).first().waitFor();
    assert.equal(posts,0);
    await button(a,"Đóng").click();
    await replace.waitFor();
    assert.equal((await shared()).groom,"Tùng");
    await replace.click();
    await waitName("Quang");
    assert.deepEqual((await shared()).placements, layout);
    await edit(b, "Nam");
    await button(b, "Bỏ bản trong tab này").click();
    await saved(b);
    await button(b, "Nội dung").click();
    assert.equal(await input(b).inputValue(), "Quang");
    assert.deepEqual((await shared()).placements, layout);
    await context.close();
    console.log("PASS concurrent drafts, reload, submit guard and replacement",width);
  }
} finally { await browser.close(); }
