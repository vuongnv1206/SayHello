# Bộ máy thiệp (`@sayhello/engine`)

JS thuần (ES module), không React, không bước build riêng cho từng mẫu. Cùng một tệp mẫu chạy ở hai nơi:

- **Máy chủ** (`renderDocument`): dựng nguyên trang HTML đầy đủ (kèm biến chủ đề `--sh-*`, `data-layout`, `data-moment`, `data-topic`, import map và script khởi tạo sớm `?topic=` / `?tier=` chống prototype pollution), nên bìa hiện ngay không cần chờ JS.
- **Trình duyệt** (`client/runtime.js`, nạp qua import map): điền tên khách (`?k=`), lọc nhóm khách (`?n=`), áp dụng chủ đề (`?topic=` / `ctx.setTopic()`), đo FPS chọn mức chuyển động (`?tier=`), gắn dịch vụ RSVP/lưu bút/nhạc/hiệu ứng chạm (`services.js`, `backend.js`) và gọi `mount` / `motion` của từng cảnh.

## Viết một mẫu (`packages/themes/<id>/`)

Mỗi mẫu đặt trong `packages/themes/<id>/` gồm `package.json`, `theme.js`, `theme.css`, `demo.json`, thư mục ảnh tự chứa `images/` (và `art/` nếu có đồ hoạ riêng) cùng `test/contract.test.js`.

**Không cần đăng ký thủ công:** `apps/web/scripts/sync-engine.mjs` tự động quét `packages/themes/*` (khi chạy `npm run dev`, `npm run build` hoặc `npm run sync -w @sayhello/web`), sao chép tài nguyên sang `apps/web/public/_e/` (bỏ qua `tools/` và `test/`) và sinh `apps/web/public/_e/manifest.json` cùng `apps/web/src/lib/themes.generated.ts`.

Xem triển khai mẫu tiêu biểu tại `packages/themes/hy-khoi/`, `packages/themes/mam-qua/`, `packages/themes/phong-thu/`, `packages/themes/dam-sen/` và `packages/themes/thiep-noi/`.

```js
import {
  composeInvitation, html, splitText, plain, qrUrl,
  rsvpForm, wishForm, wishList, countdown, calendar, fmt,
  ambient, reveal, perform, dragOpen, parallax,
} from '@sayhello/engine';

export default composeInvitation({
  id: 'ten-mau',
  name: 'Tên mẫu',
  version: '1.0.0',
  tier: 'premium',                 // basic | premium | cinematic
  layout: { id: 'folio' },         // LAYOUTS: scroll | pager | stage | hub | chat | folio | lookbook | deck | split | custom
  voice: 'trang-trong',            // 'trang-trong' hoặc 'than-mat' (invite.voice của cặp đôi ghi đè được)
  gateMs: 600,                     // hạn mức mở bìa <= 900ms (khuyến nghị 450–700ms)
  fonts: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600&display=swap', // bắt buộc có subset vietnamese
  libs: ['scroll'],                // nạp trước không chặn khi khách đang nhìn bìa (scroll | gsap | three | three-post | lenis)
  touch: { shape: 'canh', colors: ['#D9A86C', '#8E1B2C'] }, // hiệu ứng chạm mặc định (hoặc false nếu tự vẽ)
  announce: {                      // cấu hình thiệp báo hỷ (/demo/<id>/bao-hy/, /t/<slug>/bao-hy/)
    texts: { invite: 'Trân trọng báo tin lễ thành hôn...' },
    drop: ['thoi-gian', 'dem-nguoc'],
  },
  moment: {
    id: 'mo-thiep',
    verb: 'open',
    verbLabel: 'Mở thiệp cưới',
    trigger: 'click',
    durationMs: 600,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    reducedFallback: 'instant-fade',
  },
  topics: [
    {
      id: 'chu-de-1',
      name: 'Chủ đề 1',
      swatch: ['#FAF8F4', '#8E1B2C'],
      themeColor: '#FAF8F4',
      vars: {
        '--sh-bg': '#FAF8F4',
        '--sh-surface': '#F1ECE3',
        '--sh-ink': '#1C1917',
        '--sh-accent': '#8E1B2C',
        '--sh-accent-ink': '#FAF8F4',
        '--sh-foil': '#B88D48',
        '--sh-font-display': "'Cormorant Garamond', Georgia, serif",
        '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
      },
    },
  ],
  gate: {
    id: 'bia',
    kind: 'gate',
    render: ctx => html`... ${ctx.guest()} <button type="button" data-open>Mở thiệp</button>`,
    mount(el, ctx) {
      el.querySelector('[data-open]')?.addEventListener('click', () => ctx.open());
      dragOpen(ctx, el, { handle: '[data-open]', direction: 'up' });
      parallax(ctx, el);
    },
  },
  scenes: [
    {
      id: 'noi-dung',
      provides: ['when', 'where', 'rsvp', 'gift', 'guestbook'],
      render: ctx => html`... ${calendar(ctx)} ${rsvpForm(ctx)} ...`,
      mount(el, ctx) {
        reveal(ctx, '.theme-ten-mau .sh-scene .khoi');
        perform(ctx, '.theme-ten-mau');
        ambient(ctx, { shape: 'canh' });
      },
    },
  ],
});
```

*(Có thể dùng trực tiếp `defineTheme(...)` hoặc `composeInvitation(...)` / alias `composeTheme(...)`. `defineTheme` đóng băng `layoutSpec`, `moment`, `topics` và tự đồng bộ `topics` sang `palettes` nếu chưa khai báo riêng.)*

## API chính xuất từ `@sayhello/engine` (`src/index.js`)

- **Khai báo mẫu & hằng số (`define-theme.js`):** `defineTheme`, `composeInvitation`, `composeTheme`, `LAYOUTS`, `TIERS`, `SCENE_KINDS`, `FEATURES`.
- **Dựng HTML an toàn & chữ Việt (`html.js`):** `html`, `raw`, `esc`, `br`, `toStr`, `graphemes`, `splitText`, `plain` (bỏ dấu tiếng Việt cho nội dung chuyển khoản / VietQR).
- **Ngày giờ & Âm lịch (`date.js`, `lunar.js`):** `parts`, `fmt`, `gcalUrl`, `icsUrl` (tải tệp lịch `.ics`), `solarToLunar`, `lunarText`.
- **Dữ liệu & Ngữ cảnh (`model.js`, `voice.js`):** `buildContext`, `merge`, `mapUrl`, `qrUrl` (dựng link VietQR mã hóa `%20`), `announceEvent` (chọn lễ chính cho thiệp báo hỷ), `createVoice`, `VOICES`.
- **Khối giao diện & Dựng trang (`blocks.js`, `render.js`):** `rsvpForm`, `wishForm`, `wishList`, `countdown`, `calendar`, `quickInfo` (`#sh-quick`), `renderDocument`.
- **Chuyển động, Tương tác & Hạt (`ambient.js`, `reveal.js`, `perform.js`, `gesture.js`, `hover.js`, `touch.js`):**
  - `ambient`, `AMBIENT_SHAPES` — hạt/hoa rơi liên tục (tự tắt ở bản nhẹ và khi khách tắt nút ✦).
  - `reveal` — hiệu ứng vào khung hình chạy lại mỗi lần cuộn xuống hoặc cuộn ngược lên.
  - `perform` — lớp diễn thứ hai cho tiêu đề, lịch, đếm ngược, form hồi âm và trạng thái gửi xong.
  - `dragOpen`, `parallax` — kéo tay mở thiệp và hiệu ứng chiều sâu theo con trỏ trên bìa.
  - `hoverFx`, `burst`, `touchFx`, `TOUCH_SHAPES` — hiệu ứng theo chuột và chạm cho mọi thiệp.
  - `noiCanh(bia, nguon, dich, { tre, lau, an })` (`handoff.js`) — cuối nghi thức mở, vật chính trên bìa bay vào đúng chỗ ở màn đầu để hai cảnh liền mạch; trả về hàm huỷ cho nút bỏ qua. Phần tử đích không được gắn `reveal()`.
- **Kiểm tra dữ liệu đầu vào (`guest-input.js`, `invite-input.js`):** `parseGuestInput`, `isInviteSlug`, `parseInvitationInput`, `buildInviteData`, `BANKS`, `MAX_EVENTS`, `MAX_INVITATIONS`, `MUSIC_TRACKS`, `MAX_CONTENT_BYTES`.
- **Mức chuyển động & WebGL (`tier.js`, `client/stage3d.js`):** `pickMotion`, `MOTION`, `measureFps`, `bindContextLoss`. Các cảnh 3D dùng chung hạ tầng tại `@sayhello/engine/client/stage3d.js` (`loadThree`, `createLife`, `makeRenderer`, `createPost`, `createPhotoLoader`, `clonePlate`, `scrollStops`, `fpsGuard`, `barOnly`, `recoverContext`, `startLoop`, `disposeScene`).

## Token CSS nền (`src/base.css`)

Toàn bộ luật mặc định nằm trong `:where()` (độ ưu tiên `0`) để mẫu và `topics[].vars` ghi đè tự do, đồng thời khóa sàn chữ `max(16px, 1rem)` trên `body.sh` và `max(13px, 1em)` trên `small`:

- Màu & bề mặt: `--sh-bg`, `--sh-surface`, `--sh-ink`, `--sh-muted`, `--sh-accent`, `--sh-accent-ink`, `--sh-foil`, `--sh-soft`, `--sh-panel`
- Chữ & chuyển động: `--sh-font-display`, `--sh-font-body`, `--sh-font-mono`, `--sh-radius`, `--sh-ease-tactile`, `--sh-ease`, `--sh-dur-ui`

## Nguyên tắc bắt buộc

- `render(ctx)` chỉ dùng dữ liệu trong `ctx`, tuyệt đối không đọc `window`/`document` vì chạy trên máy chủ. Tên khách đặt qua `ctx.guest()`, ảnh 2.5D dùng `ctx.imgPair(slot, i)`.
- Chèn dữ liệu bằng `` html`...` `` để tự thoát ký tự; `raw()` chỉ dùng cho chuỗi tĩnh tự viết.
- `provides` khai báo cảnh hiển thị tính năng gì (`FEATURES`). Nếu thiếu `when`, `where` hoặc `rsvp`, `defineTheme` ghi vào `fallback` và ngăn kéo **Thông tin nhanh (`#sh-quick`)** tự hiển thị form RSVP.
- **Thiệp báo hỷ (`announce`):** khi `invite.kind === 'bao-hy'`, engine tự bỏ cảnh hồi âm, mừng cưới, `#sh-quick` và lọc theo `announce.drop`; mọi câu mời viết thẳng trong `render` cần rẽ theo `ctx.announce`.
- **Chuyển động và bản tĩnh:** hoa rơi, ánh sáng, vật trang trí chuyển động và hiệu ứng chạm đều được khuyến khích (từ 01/12/2026), nhưng mọi cảnh nặng hoặc WebGL (`motion.cinematic`) bắt buộc có `motion.lite`. Mức `lite` (`?tier=lite` hoặc `prefers-reduced-motion`) không được ghim cảnh, không chạy WebGL, không chạy hoạt ảnh lặp và không che nội dung. Khách bật/tắt hiệu ứng bằng nút ✦; cặp đôi tắt qua `ctx.data.effects === false`.
- Mở bìa hoàn tất trong `<= 900ms` (khuyến nghị `450–700ms`); nghi thức mở dài (`data-ritual`) bắt buộc có nút `data-skip` thấy ngay trên màn đầu, mở trong `<= 900ms`.
- Thư viện nặng (`scroll`, `gsap`, `three`, `three-post`, `lenis`) chỉ nạp sau khi mở bìa qua `ctx.lib()`:
  - `await ctx.lib('three')` → `{ THREE }` (Three.js r170 từ import map)
  - `await ctx.lib('three-post')` → `{ THREE, RoomEnvironment, EffectComposer, RenderPass, UnrealBloomPass, OutputPass }`
  - `await ctx.lib('lenis')` → `{ Lenis }`
  - Nếu nạp lỗi, cảnh phải tự hiện ở dạng tĩnh hoặc gọi `ctx.downgrade('error')`.
- Với cảnh WebGL/Canvas, luôn gắn `bindContextLoss(canvas, () => ctx.downgrade('webglcontextlost'))` (hoặc dùng `stage3d.js`).
- Form dùng sẵn `rsvpForm`, `wishForm`, hoặc markup riêng có `data-sh="rsvp"` / `"wish"` và đúng tên trường (xem `src/blocks.js`).
- Tách chữ để làm hiệu ứng bằng `splitText`, không tách bằng `[...chuoi]`, để không vỡ dấu tiếng Việt.

## Kiểm tra

```bash
npm test -w @sayhello/engine                              # 16 bộ unit test trên Node (hợp đồng, renderDocument, announce, effects, lunar, invite-input, XSS, stage3d...)
node --test packages/themes/<id>/test/contract.test.js    # kiểm tra hợp đồng của từng mẫu
npm run sync -w @sayhello/web                             # đồng bộ engine & 13 mẫu sang apps/web/public/_e/
npm run dev                                               # mở / hoặc /demo/<id>/?k=Tên+khách&topic=<id>&tier=lite
npm run test:smoke                                        # kiểm tra mọi mẫu ở 3 mức chuyển động trong Chromium
```
# Album theo bố cục riêng của mẫu

Trong cảnh cung cấp `album`, mẫu có thể đặt `data-album-layout="editorial"` trên khối chứa ảnh để giữ các ảnh lớn theo bố cục đã dựng, thay vì được thay bằng carousel/dải ảnh nhỏ. `bindPhotos()` vẫn gắn trình xem chung, bàn phím và lối xem ảnh chưa xếp lên trang. Mẫu không đặt thuộc tính này giữ nguyên hành vi cũ. Thuộc tính chỉ định cách trình bày, không đổi dữ liệu ảnh hay API lưu thiệp.
