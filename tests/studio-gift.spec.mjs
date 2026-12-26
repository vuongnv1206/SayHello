import assert from "node:assert/strict";
import { chromium } from "playwright";
import qrcode from "qrcode-generator";
import sharp from "sharp";

// Synthetic account. CRC checked separately with binascii.crc_hqx.
const data = "00020101021138540010A00000072701240006970436011000123456780208QRIBFTTA53037045802VN63046FD0";
async function fixture(text) {
  const qr = qrcode(0,"M");
  qr.addData(text);
  qr.make();
  return {name:"test.png",mimeType:"image/png",buffer:await sharp(Buffer.from(qr.createSvgTag(8,32))).png().toBuffer()};
}
const valid = await fixture(data);
const invalid = await fixture(data.replace("12345678","12345679"));
const browser = await chromium.launch();
try {
  for (const width of [320,390,1440]) {
    const page = await browser.newPage({viewport:{width,height:860},isMobile:width<500});
    page.setDefaultTimeout(10000);
    const button = name => page.getByRole("button",{name,exact:true});
    await page.route("https://img.vietqr.io/**",r=>r.abort());
    await page.goto((process.env.WEB_URL || "http://localhost:3000")+"/tao-thiep/?mau=stitch&chu=An&dau=Mai&ngay=2030-01-01");
    await button("Thêm").click();
    await button("Mừng cưới").click();
    const numbers = page.getByPlaceholder("Số tài khoản");
    await numbers.nth(1).fill("77777777");
    const toggle = page.getByText("Dùng một tài khoản chung",{exact:true});
    await toggle.click();
    const pick = page.getByLabel("Đọc QR Tài khoản chung");
    await pick.setInputFiles(invalid);
    await page.getByText(/Chưa nhận ra tài khoản/).waitFor();
    await pick.setInputFiles(valid);
    await page.getByText(/Vietcombank · 0012345678/).waitFor();
    assert.equal(await numbers.inputValue(),"");
    await button("Hủy").click();
    assert.equal(await numbers.inputValue(),"");
    await pick.setInputFiles(valid);
    await button("Dùng tài khoản này").click();
    assert.equal(await numbers.inputValue(),"0012345678");
    const preview = page.waitForResponse(r=>r.url().endsWith("/api/xem-thu/") && r.request().postDataJSON()?.accounts?.[0]?.name==="AN MAI");
    await page.getByPlaceholder("Tên chủ tài khoản").fill("AN MAI");
    const response = await preview;
    assert.equal(response.status(),200);
    assert.deepEqual(response.request().postDataJSON().accounts,[{bankCode:"VCB",number:"0012345678",name:"AN MAI",who:"Tài khoản chung"}]);
    const html = await response.text();
    assert.ok(!html.includes("77777777"));
    assert.equal(response.request().postDataJSON().theme, "stitch");
    assert.ok(html.includes("0012345678"));
    assert.ok(html.includes("Tài khoản chung"));
    await toggle.click();
    assert.equal(await numbers.nth(1).inputValue(),"77777777");
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.goto((process.env.WEB_URL || "http://localhost:3000")+"/tao-thiep/?mau=tin-hy");
    await button("Thêm").click();
    await button("Nhạc & cách xưng hô").waitFor();
    assert.equal(await button("Mừng cưới").count(), 0);
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("sayhello:nhap-thiep"))?.theme === "tin-hy");
    await page.goto((process.env.WEB_URL || "http://localhost:3000")+"/tao-thiep/?mau=stitch");
    await button("Thêm").click();
    await button("Mừng cưới").click();
    assert.equal(await numbers.first().inputValue(), "0012345678");
    assert.equal(await numbers.nth(1).inputValue(), "77777777");
    await page.close();
    console.log("PASS",width);
  }
} finally {await browser.close();}
