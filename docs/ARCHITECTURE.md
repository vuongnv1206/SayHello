# Kiến trúc · SayHello

## 1. Thành phần

| Thành phần | Công nghệ | Vai trò |
|---|---|---|
| `apps/web/` | Next.js `16.4.6`, React `19.3.0`, Tailwind `4.3.3`, TypeScript | Trang bộ sưu tập và các route thiệp mẫu (SSG) |
| `packages/engine/` | JavaScript ES module thuần | `defineTheme` / `composeInvitation`, dựng HTML trên máy chủ, runtime trình duyệt |
| `packages/themes/` | ESM + CSS + ảnh | Mỗi thư mục một mẫu |
| `supabase/` | PostgreSQL 17 | Migration hồi âm và lời chúc; `local.mjs` chạy database thử bằng PGlite |
| `tests/` | Playwright | `smoke.mjs` và `e2e/` (tầng 1–4) |

## 2. Thư mục

```text
├── apps/web/
│   ├── next.config.ts                  # cacheComponents, trailingSlash, transpilePackages
│   ├── scripts/sync-engine.mjs         # packages/* -> public/_e/ + themes.generated.ts
│   ├── src/app/page.tsx                # Trang chủ / (khung điện thoại chạy thiệp thật, thử tên)
│   ├── src/components/showcase.tsx     # Phần tương tác của trang chủ (client)
│   ├── src/app/thu/[theme]/route.ts    # /thu/<mẫu>/?chu=&dau=&ngay= dựng lúc có yêu cầu
│   ├── public/posters/                 # Ảnh bìa từng mẫu (tests/make-posters.mjs)
│   ├── src/app/demo/[theme]/route.ts          # /demo/<mẫu>/ (nhận ?topic=)
│   ├── src/app/demo/[theme]/[topic]/route.ts  # /demo/<mẫu>/<chủ đề>/
│   ├── src/lib/                        # theme-types.ts, themes.ts, themes.generated.ts (tự sinh)
│   └── public/assets/music/            # Nhạc nền
├── packages/
│   ├── engine/src/                     # index.js, define-theme.js, render.js, model.js, blocks.js, tier.js, base.css, client/
│   ├── engine/test/
│   └── themes/<id>/                    # theme.js, theme.css, demo.json, images/, test/
├── assets/anh-minh-hoa/                # Ảnh minh hoạ mặc định
├── prototypes/                         # Bản thử topic chờ duyệt
├── supabase/
├── tests/
└── docs/
```

## 3. Luồng dựng trang

### 3.1 Đồng bộ (`apps/web/scripts/sync-engine.mjs`)
Chạy trước `npm run dev` và `npm run build`:
1. Chép `packages/engine/src/` vào `apps/web/public/_e/engine/`.
2. Quét `packages/themes/*` có `theme.js` và `demo.json`.
3. Chép tệp tĩnh của từng mẫu vào `public/_e/themes/<id>/`.
4. Sinh `public/_e/manifest.json` và `src/lib/themes.generated.ts`. Thêm mẫu mới không cần đăng ký tay.

### 3.2 Dựng HTML (`packages/engine/src/render.js`)
1. Route gọi `renderDocument(theme, demo, { assetBase, topic })`.
2. `defineTheme()` / `composeInvitation()` chuẩn hoá `layoutSpec`, `moment`, `topics`, kiểm tra cảnh `gate` đứng đầu và `motion.lite` đi kèm `motion.cinematic`.
   Thiệp của cặp đôi (`/t/<slug>/`): `parseInvitationInput()` kiểm tra dữ liệu nhập (trường tuỳ chọn: họ tên đầy đủ, `order`, `families`, `events[].lunar`, `voice`, `music`, `texts.rsvpLead`, `texts.thanks`; `content` tối đa 9800 byte UTF-8 vì database chặn `pg_column_size(content) <= 12000`), `buildInviteData()` ghép lên dữ liệu mẫu. `invite.voice` hợp lệ ghi đè `theme.voice` ở cả HTML và `#sh-data`.
3. Chủ đề chọn theo thứ tự `opts.topic` -> `invite.topic` -> `invite.palette` -> `theme.defaultTopic` -> `topics[0]`; kiểm tra tên biến CSS và URL font; gắn `data-layout`, `data-moment`, `data-topic`, import map và `<script id="sh-data">`.
4. Script sớm đọc `?topic=` / `?p=` trước khung hình đầu, chặn prototype pollution.

### 3.3 Trên trình duyệt (`packages/engine/src/client/runtime.js`)
1. `boot(theme)` điền tên khách (`?k=`), lọc nhóm khách (`?n=`), gắn nhạc và biểu mẫu (`services.js`: hồi âm, lời chúc, đếm ngược, `#sh-quick`).
2. Chọn mức chuyển động theo FPS, `?tier=` hoặc `prefers-reduced-motion`.
3. Bìa hiện ngay từ HTML tĩnh; thư viện nặng chỉ nạp qua `ctx.lib()`.
4. Mở bìa: `.sh-gate` được ẩn và phát sự kiện `open`.

### Khối dùng chung

`rsvpForm`, `wishForm`, `wishList`, `countdown`, `calendar` (lịch tháng đánh dấu ngày cưới) và `ambient` (hạt rơi liên tục, tự tắt ở bản nhẹ). Trình duyệt tự xử lý `data-sh="copy"` (chép số tài khoản) và `img[data-sh="qr"]` (ghi tên khách vào mã QR).

### 3.4 Hồi âm và lời chúc

```text
form[data-sh] -> client/backend.js -> POST /api/thiep/<slug>/ -> parseGuestInput() -> rpc submit_rsvp / submit_wish
                                      GET  /api/thiep/<slug>/ -> rpc list_wishes
```

- `client/backend.js` chọn nơi nhận: `apiUrl` (chỉ đường dẫn cùng nguồn), rồi `sheetUrl` (Google Apps Script), không có thì lưu trên máy khách.
- API (`apps/web/src/app/api/thiep/[slug]/route.ts`) chỉ nhận JSON tối đa 4000 ký tự, kiểm tra bằng `packages/engine/src/guest-input.js`, gọi Supabase bằng khoá bí mật (`src/lib/guest-store.ts`). Thiếu cấu hình thì trả 503.
- Database: khách không có quyền nào; chủ thiệp đăng nhập chỉ đọc thiệp của mình và ẩn hoặc xoá lời chúc. Hạn mức mỗi thiệp: 20 lời chúc và 60 khách mới mỗi phút, tối đa 2000 lời chúc và 3000 hồi âm.
- Chủ thiệp đăng nhập ở `/dang-nhap/`; `/quan-ly/` liệt kê và xoá thiệp (`DELETE /api/cua-toi/thiep/<slug>/` kèm `{ confirm: slug }` -> rpc `delete_invitation`, hồi âm và lời chúc xoá theo); `/quan-ly/<slug>/` xem khách, ẩn hoặc xoá vĩnh viễn lời chúc (`set_wish_hidden`, `delete_wish`). Mỗi tài khoản tối đa `MAX_INVITATIONS` thiệp.
- Công khai (`published`) tách khỏi nhận hồi âm (`accepting`): thiệp cặp đôi chỉ nhận khi bật cả hai. `accepting = false` thì thiệp vẫn mở, `rsvpForm` / `wishForm` chỉ còn lời báo đã ngừng nhận (`data.accepting`, class `is-closed`); trang cũ trong cache gặp 403 cũng chuyển sang lời báo đó.

## 4. Định tuyến và CI

- Thiệp báo hỷ: `invite.kind = 'bao-hy'` với mẫu có khai `announce`. Đường dẫn `/demo/<mẫu>/bao-hy/`, `/t/<slug>/bao-hy/`, ảnh xem trước `/t/<slug>/anh/?loai=bao-hy`.
- `/` — bộ sưu tập; `/demo/<mẫu>/` và `/demo/<mẫu>/<chủ đề>/` — thiệp mẫu (`?k=`, `?n=`, `?tier=`, `?topic=`).
- Triển khai Vercel từ thư mục gốc theo `vercel.json`: `npm ci`, `npm run build`, chép `apps/web/public` ra `public/`, đầu ra `apps/web/.next`. `next` khai thêm ở `package.json` gốc để Vercel nhận ra khung Next.js; giữ cùng phiên bản với `apps/web`.
- `.github/workflows/check.yml` (push và pull request vào `main`, Node 22): `npm test`, build, lint, typecheck, smoke test.
