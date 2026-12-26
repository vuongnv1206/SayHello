import assert from "node:assert/strict";
import { chromium } from "playwright";

const origin = process.env.WEB_URL || "http://localhost:3000";
const browser = await chromium.launch();
try {
  for (const width of [320, 390, 1440]) {
    const mobile = width < 768;
    const page = await browser.newPage({ viewport: { width, height: width === 320 ? 568 : 900 }, isMobile: mobile, hasTouch: mobile });
    page.setDefaultTimeout(18000);
    await page.goto(origin + "/#mau", { waitUntil: "domcontentloaded" });
    const search = page.getByLabel("Tìm mẫu thiệp", { exact: true });
    const button = (root, name) => root.getByRole("button", { name, exact: true });
    async function pick(name, variant) {
      await search.fill(name);
      const card = page.locator("article").filter({ has: page.getByRole("heading", { name, exact: true }) });
      if (variant) await button(card, variant).click();
      await button(card, "+ So sánh").click();
    }
    await pick("Hiyori B", "Xanh xô thơm");
    const same = width !== 390;
    await pick(same ? "Hiyori B" : "Stitch", same ? "Lam khói" : "Chỉ son");
    await button(page, "So sánh ngay").click();
    const dialog = page.getByRole("dialog", { name: "So sánh trực tiếp" });
    await dialog.waitFor();
    const frames = dialog.locator("iframe");
    assert.equal(await frames.count(), 2);
    assert.match(await frames.first().getAttribute("src"), /hiyori-b\/sage/);
    assert.match(await frames.last().getAttribute("src"), same ? /hiyori-b\/blue/ : /stitch\/linen/);
    assert.ok(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
    const positions = async ids => page.waitForFunction(ids => [...document.querySelectorAll("dialog iframe")].every((frame, i) => {
      const doc = frame.contentDocument;
      const rect = doc?.getElementById(ids[i])?.getBoundingClientRect();
      return doc?.documentElement?.classList.contains("sh-open") && rect && rect.top < 100 && rect.bottom > 0;
    }), ids);
    const session = mobile ? await page.context().newCDPSession(page) : null;
    const swipe = async (locator, direction, dy = 0) => {
      const { x, y, width, height } = await locator.boundingBox();
      for (let step = 0; step <= 6; step++) {
        await session.send("Input.dispatchTouchEvent", {
          type: step ? "touchMove" : "touchStart",
          touchPoints: [{ x: x + width * (0.5 + direction * (step - 3) / 10), y: y + height / 2 + step * dy }],
        });
      }
      await session.send("Input.dispatchTouchEvent", {type:"touchEnd",touchPoints:[]});
    };
    await button(dialog, "Album").click();
    await positions(["album", "album"]);
    if (mobile) {
      assert.equal(await frames.first().isVisible(), true);
      const album = frames.first().contentFrame().locator("#album");
      await album.evaluate(el => {
        const win = el.ownerDocument.defaultView;
        for (const [type, x] of [["touchstart", 260], ["touchend", 50]]) {
          const touch = new win.Touch({ identifier: 1, target: el, clientX: x, clientY: 100 });
          el.dispatchEvent(new win.TouchEvent(type, {
            touches: type === "touchstart" ? [touch] : [], changedTouches: [touch], bubbles: true,
          }));
        }
      });
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      assert.ok(await frames.first().isVisible(), "album gestures must stay in the active invitation");
      const tabs = dialog.getByRole("group",{name:/Vuốt/});
      await swipe(tabs, -1);
      await frames.first().waitFor({state: "hidden"});
      assert.equal(await frames.last().isVisible(), true);
      await positions(["album", "album"]);
      await swipe(tabs, 1);
      await frames.first().waitFor({state:"visible"});
      await dialog.getByRole("button", {name: /^B ·/}).click();
      await frames.last().waitFor({state:"visible"});
    } else assert.ok(await frames.evaluateAll(fs => fs[0].getBoundingClientRect().right <= fs[1].getBoundingClientRect().left));
    await button(dialog, "Địa điểm").click();
    await positions(["dia-diem", same ? "dia-diem" : "lich"]);
    for (const [label, id] of [["Lịch lễ", "lich"], ["Câu chuyện", "chuyen"], ["Hồi âm", "rsvp"]]) {
      await button(dialog, label).click();
      await positions([id, id]);
    }
    if (mobile) {
      await button(dialog, "Câu chuyện").click();
      await positions(["chuyen","chuyen"]);
      await swipe(frames.last(), 1);
      await frames.first().waitFor({state:"visible"});
      await positions(["chuyen","chuyen"]);
      await swipe(frames.first(), 0, -12);
      assert.ok(await frames.first().isVisible());
      await dialog.getByRole("button", {name: /^B ·/}).click();
    }
    await button(dialog, "Bìa").click();
    await page.waitForFunction(() => [...document.querySelectorAll("dialog iframe")].every(frame => frame.contentDocument?.documentElement?.classList.contains("sh-locked")));
    const href = await dialog.getByRole("link", {name:"Dùng mẫu này"}).last().getAttribute("href");
    assert.match(href, same ? /mau-sac=blue/ : /mau-sac=linen/);
    await button(dialog, "Đóng").click();
    await page.locator("dialog iframe").first().waitFor({state: "detached"});
    if (!mobile) {
      await pick("Tin Hỷ");
      await button(page, "So sánh ngay").click();
      await button(dialog, "Câu chuyện").click();
      await dialog.getByRole("status").filter({hasText: "không có phần Câu chuyện"}).waitFor();
      await button(dialog, "Album").click();
      await positions(["album", "album"]);
      await dialog.getByRole("status").waitFor({ state: "hidden" });
    }
    if (mobile) {
      await button(page, "So sánh ngay").click();
      await button(dialog, "Album").click();
      await positions(["album","album"]);
      await dialog.getByRole("button", {name:/^B ·/}).click();
    }
    const chosen = mobile ? frames.last() : frames.first();
    const offset = await chosen.evaluate(frame => {
      const album = frame.contentDocument.getElementById("album");
      frame.contentWindow.scrollBy({top: 64, behavior:"instant"});
      return album.getBoundingClientRect().top;
    });
    const links = dialog.getByRole("link", {name:"Dùng mẫu này"});
    await links.first().click();
    await page.waitForFunction(expected => {
      const doc = document.querySelector("iframe.pointer-events-auto")?.contentDocument;
      const rect = doc?.getElementById("album")?.getBoundingClientRect();
      return doc?.documentElement?.classList.contains("sh-open") && rect && Math.abs(rect.top - expected) < 5;
    }, offset);
    await page.waitForFunction(() => localStorage.getItem("sayhello:nhap-thiep"));
    const draft = await page.evaluate(() => JSON.parse(localStorage.getItem("sayhello:nhap-thiep")));
    assert.equal(draft.theme, same ? "hiyori-b" : "stitch");
    assert.equal(draft.palette, same ? "blue" : "linen");
    await page.goBack({waitUntil:"domcontentloaded"});
    await dialog.waitFor();
    await positions(["album", "album"]);
    assert.equal(await button(dialog,"Album").getAttribute("aria-pressed"), "true");
    if (mobile) {
      assert.equal(await dialog.getByRole("button",{name:/^B ·/}).getAttribute("aria-pressed"),"true");
      assert.ok(await frames.last().isVisible());
    }
    await button(dialog,"Đóng").click();
    await dialog.waitFor({state:"detached"});
    await page.reload({waitUntil:"domcontentloaded"});
    await button(page,"So sánh ngay").waitFor();
    assert.equal(await dialog.count(),0);
    console.log("PASS", width, same ? "two cases" : "two themes", "six sections, scrolled handoff, Back and explicit close");
    await page.close();
  }
} finally { await browser.close(); }
