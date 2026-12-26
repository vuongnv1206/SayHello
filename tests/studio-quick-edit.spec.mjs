import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
try {
  for (const [width, height] of [[320, 568], [390, 844], [430, 932], [1440, 900]]) {
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: width < 768,
      hasTouch: width < 768,
    });
    const button = (name) => page.getByRole("button", { name, exact: true });
    const dock = page.getByRole("navigation", { name: "Công cụ chỉnh thiệp" });
    const quick = page.getByRole("button", { name: /Hoàn thiện nhanh/ });
    const fresh = await browser.newPage({ viewport: { width, height }, isMobile: width < 768, hasTouch: width < 768 });
    const start = fresh.getByRole("group", { name: "Tên hai bạn" });
    await fresh.goto(new URL("/tao-thiep/", process.env.WEB_URL || "http://localhost:3000").href, { waitUntil: "domcontentloaded" });
    await start.getByLabel("Chú rể").fill("Minh Tân");
    await start.getByLabel("Cô dâu").fill("An Nhiên");
    const cover = fresh.locator('iframe[title^="Bản thảo"]').first().contentFrame().locator(".sh-gate");
    await cover.getByText("Minh Tân", { exact: true }).first().waitFor();
    await cover.getByText("An Nhiên", { exact: true }).first().waitFor();
    assert.equal(await fresh.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await fresh.close();
    const partial=await browser.newPage({viewport:{width,height},colorScheme:"dark",hasTouch:width<768,isMobile:width<768});
    partial.setDefaultTimeout(10000);
    await partial.addInitScript(()=>{
      if(window===top) localStorage.setItem("sayhello:nhap-thiep",JSON.stringify({
        theme:"stitch",groom:"Minh",bride:"",main:0,
        events:[{title:"Lễ cưới",date:"2030-10-10T11:00",venue:"Hà Nội",address:""},
          {title:"Tiệc cưới",date:"2030-10-11T18:00",venue:"",address:""}]
      }));
    });
    await partial.goto(new URL("/tao-thiep/",process.env.WEB_URL||"http://localhost:3000").href);
    const partialSend=partial.getByRole("button",{name:/^(Lưu & gửi|Gửi)$/});
    await partialSend.click();
    const sheet=partial.getByRole("dialog",{name:"Lưu & gửi khách"});
    await sheet.getByText("Còn 2 mục cần điền").waitFor();
    assert.equal(await sheet.getByLabel("Chú rể",{exact:true}).count(),0);
    await sheet.getByLabel("Cô dâu",{exact:true}).fill("Ánh Tuyết");
    await sheet.getByText("Còn 1 mục cần điền").waitFor();
    await sheet.getByPlaceholder("Địa điểm",{exact:true}).fill("Nhà hàng Sông Hương");
    await sheet.getByText("Đã đủ thông tin thiệp").waitFor();
    assert.ok(await sheet.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await partial.keyboard.press("Escape");
    await partial.getByRole("button",{name:"Xem thử",exact:true}).click();
    const guest=partial.frameLocator('iframe[aria-hidden="false"][data-guest-preview="true"]');
    await guest.locator("body").waitFor({state:"attached"});
    const content=await guest.locator("body").textContent();
    for (const value of ["Ánh Tuyết","Hà Nội","Nhà hàng Sông Hương"]) assert.ok(content.includes(value),value);
    await partial.close();
    await page.goto(new URL("/tao-thiep/?mau=stitch&chu=Nam", process.env.WEB_URL || "http://localhost:3000").href, { waitUntil: "domcontentloaded" });
    await quick.click();
    assert.equal(await page.getByRole("group", { name: "Tên hai bạn" }).count(), 0);
    const dialog = page.getByRole("dialog", { name: "Hoàn thiện nhanh" });
    assert.equal(await dialog.getByLabel("Chú rể").count(), 0);
    await button("Chọn ngày và giờ").click();
    await button("Âm lịch").click();
    await button("Huỷ").click();
    await button("Chọn ngày và giờ").waitFor();
    const bride = dialog.getByLabel("Cô dâu");
    await bride.fill("Ngọc Anh");
    assert.equal(await bride.inputValue(), "Ngọc Anh");
    await dialog.getByPlaceholder("Địa điểm", { exact: true }).fill("Nhà hàng thử");
    await button("Xong").click();
    await quick.click();
    assert.equal(await dialog.getByLabel("Cô dâu").count(), 0);
    assert.equal(await dialog.getByPlaceholder("Địa điểm", { exact: true }).count(), 0);
    await button("Xong").click();
    await button("Ẩn gợi ý").click();
    await page.reload({ waitUntil: "domcontentloaded" });
    await dock.waitFor();
    assert.equal(await quick.count(), 0);
    assert.deepEqual(await dock.getByRole("button").allInnerTexts(), ["Thiết kế", "Nội dung", "Ảnh", "Thêm"]);
    await button("Nội dung").click();
    assert.equal(await page.getByLabel("Cô dâu", { exact: true }).inputValue(), "Ngọc Anh");
    await button("Đóng").click();
    await button("Thiết kế").click();
    await page.getByPlaceholder("Tìm mẫu thiệp...").waitFor();
    assert.equal(await page.getByRole("link", { name: "Xem mẫu gốc" }).getAttribute("href"), "/demo/stitch/");
    await page.keyboard.press("Escape");
    await button("Xem thử").click();
    await dock.waitFor({ state: "hidden" });
    await button("Quay lại sửa").click();
    await dock.waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    const send = page.getByRole("button",{name:/^(Lưu & gửi|Gửi)$/});
    const publish = page.getByRole("dialog",{name:"Lưu & gửi khách"});
    await send.click();
    assert.equal(await publish.getByLabel("Cô dâu",{exact:true}).count(),0);
    assert.equal(await publish.getByLabel("Chú rể",{exact:true}).count(),0);
    assert.equal(await publish.getByPlaceholder("Địa điểm",{exact:true}).count(),0);
    assert.ok(await button("Lưu & tạo đường dẫn").isDisabled());
    assert.ok(await page.evaluate(()=>!document.activeElement.matches("input,textarea")));
    const title = publish.getByPlaceholder("Tên buổi lễ");
    await title.fill("Lễ đính hôn");
    await button("Chọn ngày và giờ").click();
    await button("Áp dụng").click();
    await publish.getByText("Đã đủ thông tin thiệp").waitFor();
    assert.equal(await title.inputValue(),"Lễ đính hôn");
    assert.ok(await button("Lưu & tạo đường dẫn").isEnabled());
    await title.fill("   ");
    assert.ok(await button("Lưu & tạo đường dẫn").isDisabled());
    await button("Đóng").click();
    await send.click();
    assert.equal(await button("Chọn ngày và giờ").count(),0);
    await title.fill("Lễ đính hôn");
    assert.ok(await publish.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await button("Đóng").click();
    await page.reload({waitUntil:"domcontentloaded"});
    await send.click();
    await publish.getByRole("button",{name:"Ngày & địa điểm"}).waitFor();
    assert.equal(await title.count(),0);
    await button("Đóng").click();
    await button("Nội dung").click();
    assert.equal(await page.getByPlaceholder("Tên buổi lễ").inputValue(),"Lễ đính hôn");
    console.log("PASS quick and inline publish", width, height);
    await page.close();
  }
} finally {
  await browser.close();
}
