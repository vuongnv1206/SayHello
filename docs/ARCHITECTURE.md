# Kiến trúc · SayHello

## 1. Thành phần

| Thành phần | Công nghệ | Vai trò |
|---|---|---|
| `apps/web/` | Next.js `16.4.6`, React `19.3.0`, Tailwind `4.3.3`, TypeScript | Trang bộ sưu tập `/`, thiệp mẫu SSG (`/demo/`), xem thử (`/thu/`), thiệp cặp đôi (`/t/`), ảnh OG (`/t/[slug]/anh/`), cổng cặp đôi (`/dang-nhap/`, `/tao-thiep/`, `/quan-ly/`) và API routes |
| `packages/engine/` | JavaScript ES module thuần | `defineTheme` / `composeInvitation`, dựng HTML trên máy chủ (`renderDocument`), bộ khối giao diện, hiệu ứng chuyển động & chạm, âm lịch, kiểm tra dữ liệu đầu vào, runtime trình duyệt |
| `packages/themes/` | ESM + CSS + ảnh | 22 mẫu Claude đã duyệt; kết hợp ba mẫu trong `themes-standard/` và ba mẫu factory trong `standard-kit/`, tổng 28 mẫu |
| `packages/themes-standard/` | ESM + CSS | Ba mẫu đang hoàn thiện, tách nguồn khỏi bộ Claude |
| `packages/standard-kit/` | ESM + CSS + asset chung | Layout/topic dùng chung cho ba mẫu Lụa Ngà |
| `supabase/` | PostgreSQL 17 | 6 migration (hồi âm & lời chúc, thiệp cặp đôi, xem khách, nhận hồi âm riêng & xoá thiệp, đơn hàng & lượt xem, ảnh riêng & danh sách gửi khách); `local.mjs` chạy database thử bằng PGlite |
| `tests/` | Node test + Playwright | `smoke.mjs`, `guest-api.mjs`, `couple-flow.mjs`, `db.test.mjs`, `preview-theme.mjs` và `e2e/` (tầng 1–4) |

## 2. Thư mục

```text
├── apps/web/
│   ├── next.config.ts                            # cacheComponents, trailingSlash, transpilePackages
│   ├── scripts/sync-engine.mjs                   # packages/* -> public/_e/ + themes.generated.ts
│   ├── assets/fonts/                             # Be Vietnam Pro (OFL) cho ảnh xem trước next/og
│   ├── public/
│   │   ├── assets/music/                         # Nhạc nền (binh-minh, dao-buoc, hop-nhac)
│   │   ├── posters/                              # Ảnh bìa từng mẫu (tests/make-posters.mjs)
│   │   └── _e/                                   # Tự sinh: engine/, themes/, standard-kit/, manifest.json
│   └── src/
│       ├── app/
│       │   ├── page.tsx                          # Trang chủ / (điện thoại chạy thiệp thật, thử tên + lịch cưới)
│       │   ├── demo/[theme]/route.ts             # /demo/<mẫu>/ (nhận ?topic=)
│       │   ├── demo/[theme]/[topic]/route.ts     # /demo/<mẫu>/<chủ đề>/ và /demo/<mẫu>/bao-hy/
│       │   ├── thu/[theme]/route.ts              # /thu/<mẫu>/?chu=&dau=&ngay= dựng theo yêu cầu
│       │   ├── t/[slug]/route.ts                 # /t/<slug>/ thiệp thật của cặp đôi
│       │   ├── t/[slug]/bao-hy/route.ts          # /t/<slug>/bao-hy/ thiệp báo hỷ
│       │   ├── t/[slug]/an-hoi/route.ts          # Thiệp ăn hỏi (cần buổi ăn hỏi/đính hôn)
│       │   ├── t/[slug]/cam-on/route.ts          # Thiệp cảm ơn
│       │   ├── admin/page.tsx                   # Duyệt đơn qua API kiểm email quản trị
│       │   ├── t/[slug]/anh/route.tsx            # /t/<slug>/anh/ ảnh xem trước 1200×630 (Zalo/Messenger)
│       │   ├── dang-nhap/                        # Đăng nhập Magic Link & /dang-nhap/xac-nhan/
│       │   ├── tao-thiep/page.tsx                # Trình tạo và sửa thiệp (/tao-thiep/?sua=<slug>)
│       │   ├── quan-ly/                          # Danh sách thiệp & /quan-ly/[slug]/ (khách, lời chúc, gửi link)
│       │   └── api/
│       │       ├── dang-nhap/, dang-xuat/        # Gửi liên kết email, đặt/xoá cookie phiên httpOnly
│       │       ├── cua-toi/thiep/                # CRUD thiệp của chủ thiệp, khach/, hoi-am/ (CSV), loi-chuc/
│       │       ├── xem-thu/route.ts              # POST dựng HTML xem trước tức thì cho /tao-thiep/ (không ghi DB)
│       │       └── thiep/[slug]/route.ts         # Nhận hồi âm (POST) và đọc lời chúc công khai (GET)
│       ├── components/                           # showcase, gallery, live-preview, couple-ui, couple-styles, login-form, confirm-login, invite-list, invite-editor, guest-view, share-links
│       └── lib/                                  # auth, couple, card-page, guest-data, guest-store, guests, share, api, theme-types, themes, themes.generated (tự sinh)
├── packages/
│   ├── engine/src/                               # index, define-theme, render, model, blocks, date, lunar, voice, tier, ambient, reveal, perform, gesture, hover, touch, guest-input, invite-input, html, base.css, client/
│   ├── engine/test/                              # 16 bộ test Node (hợp đồng, render, announce, effects, gesture, lunar, invite-input, guest-input, stage3d, XSS...)
│   └── themes/<id>/                              # theme.js, theme.css, demo.json, images/, art/, test/contract.test.js
├── assets/anh-minh-hoa/                          # 10 bộ ảnh minh hoạ mặc định
├── prototypes/                                   # Bản thử tĩnh gốc của các mẫu và thử nghiệm mới
├── supabase/migrations/                          # 6 migration SQL + local.mjs (PGlite)
├── tests/                                        # smoke, guest-api, couple-flow, db.test, preview-theme, make-posters, new-theme, e2e/
└── docs/
```

## 3. Luồng dựng trang

### 3.1 Đồng bộ (`apps/web/scripts/sync-engine.mjs`)
Chạy tự động ở `predev` và `prebuild`:
1. Chép `packages/engine/src/` vào `apps/web/public/_e/engine/`.
2. Quét `packages/themes/*` có `theme.js` và `demo.json`.
3. Chép tệp tĩnh của từng mẫu vào `public/_e/themes/<id>/` (bỏ qua `tools/` và `test/`).
4. Sinh `public/_e/manifest.json` và `src/lib/themes.generated.ts`. Thêm mẫu mới không cần đăng ký tay.

### 3.2 Dựng HTML (`packages/engine/src/render.js`)
1. Route gọi `renderDocument(theme, data, { assetBase, topic })`.
2. `defineTheme()` / `composeInvitation()` chuẩn hoá `layoutSpec`, `moment`, `topics`, `announce`, kiểm tra cảnh `gate` đứng đầu và `motion.lite` đi kèm `motion.cinematic`.
   Thiệp của cặp đôi (`/t/<slug>/`): `parseInvitationInput()` kiểm tra dữ liệu nhập (trường tuỳ chọn: họ tên đầy đủ, `order`, `families`, `events[].lunar`, `voice`, `music`, `effects`, `texts.rsvpLead`, `texts.thanks`; `content` tối đa 9800 byte UTF-8 vì database chặn `pg_column_size(content) <= 12000`), `buildInviteData()` ghép lên dữ liệu mẫu. `invite.voice` hợp lệ ghi đè `theme.voice` ở cả HTML và `#sh-data`.
3. Chủ đề chọn theo thứ tự `opts.topic` -> `invite.topic` -> `invite.palette` -> `theme.defaultTopic` -> `topics[0]`; kiểm tra tên biến CSS và URL font; gắn `data-layout`, `data-moment`, `data-topic`, import map và `<script id="sh-data">`.
4. Script sớm đọc `?topic=` / `?p=` trước khung hình đầu, chặn prototype pollution.

### 3.3 Trên trình duyệt (`packages/engine/src/client/runtime.js`)
1. `boot(theme)` điền tên khách (`?k=`), lọc nhóm khách (`?n=`), gắn nhạc và biểu mẫu (`services.js`: hồi âm, lời chúc, đếm ngược, lịch `.ics` / Google Calendar, `#sh-quick`, nút ✦ bật/tắt hiệu ứng).
2. Chọn mức chuyển động theo FPS, `?tier=` hoặc `prefers-reduced-motion`.
3. Bìa hiện ngay từ HTML tĩnh; thư viện nặng (`scroll`, `gsap`, `three`, `three-post`, `lenis`) chỉ nạp sau mở bìa qua `ctx.lib()`.
4. Mở bìa: `.sh-gate` được ẩn và phát sự kiện `open`; hỗ trợ cả nút `data-open` lẫn kéo tay (`dragOpen`).

### 3.4 Khối dùng chung & Hiệu ứng
- **Khối giao diện (`blocks.js`):** `rsvpForm`, `wishForm`, `wishList`, `countdown`, `calendar` (lịch tháng đánh dấu ngày cưới), `quickInfo` (`#sh-quick`). Trình duyệt tự xử lý `data-sh="copy"` (chép số tài khoản) và `img[data-sh="qr"]` (mã VietQR mang tên khách).
- **Lịch & Âm lịch (`date.js`, `lunar.js`):** `parts`, `fmt`, `gcalUrl`, `icsUrl` (tải tệp `.ics`), `solarToLunar`, `lunarText` (tự quy đổi âm lịch trên form `/tao-thiep/`).
- **Chuyển động & Tương tác:**
  - `reveal()`: hiệu ứng vào cảnh chạy lại mỗi lần cuộn xuống hoặc cuộn ngược lên.
  - `perform()`: lớp diễn thứ hai cho tiêu đề, lịch, đếm ngược, form hồi âm và trạng thái gửi xong.
  - `dragOpen()` & `parallax()`: kéo tay mở thiệp và hiệu ứng chiều sâu theo con trỏ trên bìa.
  - `ambient()`: hạt/hoa rơi liên tục; `touchFx()` / `hoverFx()` / `burst()`: hiệu ứng theo chuột và chạm cho mọi thiệp. Khách bật/tắt qua nút ✦; cặp đôi tắt qua `content.effects = false`; tự tắt ở `?tier=lite` và `prefers-reduced-motion`.

### 3.5 Hồi âm, Lời chúc, Cổng cặp đôi & Chia sẻ

```text
form[data-sh] -> client/backend.js -> POST /api/thiep/<slug>/ -> parseGuestInput() -> rpc submit_rsvp / submit_wish
                                      GET  /api/thiep/<slug>/ -> rpc list_wishes
```

- `client/backend.js` chọn nơi nhận: `apiUrl` (chỉ đường dẫn cùng nguồn), rồi `sheetUrl` (Google Apps Script), không có thì lưu trên máy khách.
- API (`apps/web/src/app/api/thiep/[slug]/route.ts`) chỉ nhận JSON tối đa 4000 ký tự, kiểm tra bằng `packages/engine/src/guest-input.js`, gọi Supabase bằng khoá bí mật (`src/lib/guest-store.ts`). Thiếu cấu hình thì trả 503.
- Database (`supabase/migrations/`): khách không có quyền đọc/ghi trực tiếp vào bảng; chủ thiệp đăng nhập chỉ thao tác thiệp của mình qua RPC. Hạn mức mỗi thiệp: 20 lời chúc và 60 khách mới mỗi phút, tối đa 2000 lời chúc và 3000 hồi âm.
- Cổng cặp đôi:
  - `/dang-nhap/` gửi liên kết đăng nhập 1 lần; `/dang-nhap/xac-nhan/` đổi token sang cookie `httpOnly` qua `/api/dang-nhap/phien/`.
  - `/quan-ly/` liệt kê và xoá thiệp (`DELETE /api/cua-toi/thiep/<slug>/` kèm `{ confirm: slug }` -> rpc `delete_invitation`, hồi âm và lời chúc xoá theo). Mỗi tài khoản tối đa `MAX_INVITATIONS` (5) thiệp.
  - `/quan-ly/<slug>/` xem thống kê, tìm/lọc hồi âm, tải CSV (`hoi-am/`), ẩn hoặc xoá vĩnh viễn lời chúc (`set_wish_hidden`, `delete_wish`), và mục **Gửi thiệp cho khách** (`share-links.tsx`): tạo link riêng theo tên (`?k=`), link báo hỷ, mã QR tải về (`qrcode-generator`), in tờ mã QR, chép lời mời, đánh dấu khách đã hồi âm (ghép theo tên) và lọc khách chưa hồi âm kèm nút chép lời nhắc (danh sách tên lưu trên `localStorage`).
- Công khai (`published`) tách khỏi nhận hồi âm (`accepting`): thiệp cặp đôi chỉ nhận khi bật cả hai. `accepting = false` thì thiệp vẫn mở, `rsvpForm` / `wishForm` chỉ còn lời báo đã ngừng nhận (`data.accepting`, class `is-closed`); trang cũ trong cache gặp 403 cũng chuyển sang lời báo đó.
- Ảnh xem trước chia sẻ (`/t/<slug>/anh/`): dựng bằng `next/og` cỡ `1200×630` với phông Be Vietnam Pro nội bộ (`apps/web/assets/fonts/`), chỉ phục vụ cho thiệp đã `published`, hỗ trợ `?loai=bao-hy|an-hoi|cam-on`.

## 4. Định tuyến và CI

| Đường dẫn | Mục đích |
|---|---|
| `/` | Trang giới thiệu bộ sưu tập 46 mẫu, điện thoại chạy thiệp thật, thanh thử tên & ngày cưới |
| `/demo/<mẫu>/` | Thiệp mẫu mặc định (nhận `?k=`, `?n=`, `?tier=`, `?topic=`) |
| `/demo/<mẫu>/<chủ đề>/` | Thiệp mẫu theo bảng màu/chủ đề (SSG) |
| `/demo/<mẫu>/bao-hy/` | Thiệp báo hỷ mẫu (`invite.kind = 'bao-hy'`, SSG) |
| `/thu/<mẫu>/` | Xem thử thiệp cá nhân hoá theo `?chu=&dau=&ngay=` |
| `/t/<slug>/` · `/t/<slug>/bao-hy/` | Thiệp thật & thiệp báo hỷ của cặp đôi |
| `/t/<slug>/an-hoi/` · `/t/<slug>/cam-on/` | Thiệp ăn hỏi (cần buổi lễ phù hợp) và thiệp cảm ơn |
| `/admin/` | Duyệt đơn; API yêu cầu email đã xác minh thuộc `ADMIN_EMAILS` |
| `/t/<slug>/anh/` | Ảnh `og:image` `1200×630` cho Zalo/Messenger (thêm `?loai=bao-hy` cho báo hỷ) |
| `/dang-nhap/` · `/dang-nhap/xac-nhan/` | Đăng nhập Magic Link không mật khẩu |
| `/tao-thiep/` · `/tao-thiep/?sua=<slug>` | Tạo mới và chỉnh sửa thiệp của cặp đôi |
| `/quan-ly/` · `/quan-ly/<slug>/` | Quản lý danh sách thiệp, hồi âm, lời chúc và công cụ gửi khách |

- **Triển khai Vercel** từ thư mục gốc theo `vercel.json`: `npm ci`, `npm run build`, chép `apps/web/public` ra `public/`, đầu ra `apps/web/.next`. `next` khai thêm ở `package.json` gốc để Vercel nhận ra khung Next.js; giữ cùng phiên bản với `apps/web`.
- **CI (`.github/workflows/check.yml`):** chạy trên push và pull request vào `main` (Node 22): `npm test` → `npm run build` → `npm run lint && npm run typecheck` → `npm run test:api && npm run test:couple` → `npm run test:smoke`.

## Ảnh riêng, danh sách gửi khách và giá (07/12/2026)

- Sau khi tạo thiệp, chọn Sửa thiệp → Ảnh cưới của hai bạn. Có ảnh đôi, cô dâu, chú rể, 8 ảnh album và 3 ảnh tách nền tuỳ chọn. Mỗi ảnh JPEG/PNG/WebP tối đa 4 MB, 40 megapixel; máy chủ kiểm định dạng thực, xoay đúng chiều, bỏ metadata và nén WebP tối đa 2400 px. Ảnh lưu ngay, độc lập nút Lưu thay đổi. Người dùng chuẩn bị PNG trong suốt nếu cần tách nền; chưa tự động tách nền.
- Bucket `wedding-photos` riêng tư; metadata trong `invitation_photos`. API chủ thiệp GET/POST/DELETE `/api/cua-toi/thiep/[slug]/anh/`; đọc file qua `/api/thiep/[slug]/anh/[id]/` sau khi kiểm thiệp công khai hoặc phiên chủ. Trả no-store để không lộ ảnh sau khi ngừng công khai. Thiệp thật và xem trước ghép `withPhotos()` trước `buildInviteData()`. Khi có ảnh riêng, mọi khung dùng ảnh riêng. Nhân bản thiệp chỉ sao chép nội dung, không sao chép ảnh.
- Danh sách tên/nhóm tại `/quan-ly/[slug]/` lưu DB sau khi bấm **Lưu danh sách**, dùng tiếp trên thiết bị khác. Bảng `invitation_contacts`, tối đa 100 KB UTF-8; GET/PUT `/api/cua-toi/thiep/[slug]/danh-sach/`, có revision chống ghi đè giữa hai thiết bị (409). Danh sách localStorage cũ được khôi phục khi DB chưa từng lưu, người dùng bấm lưu để đồng bộ.
- Giá dùng nguồn duy nhất `theme.tier`: **15 basic / 31 premium**; `payment.ts` đọc registry, không có danh sách ID viết tay. Sync/build chặn mẫu thiếu tier. Giá tiền vẫn từ `PRICE_PER_INVITE` và `PRICE_PER_PREMIUM_INVITE`.
- Migration thứ 6 tạo các bảng trên và bucket khi có schema Storage. Bảng mới bật RLS, thu quyền anon/authenticated; RPC chỉ service_role, SECURITY INVOKER và search_path rỗng. **Áp migration trước khi triển khai mã mới.** Chưa xác nhận triển khai Supabase/Vercel thật trong lần sửa này.
- Ảnh thay thế, gỡ hoặc xoá cùng thiệp được đưa vào `photo_cleanup` bằng trigger. API thử dọn ngay; chạy `npm run photos:gc` định kỳ để thử lại khi Storage gián đoạn. Upload gián đoạn được ghi hàng đợi trước khi gửi file và có thể dọn sau một giờ. Gateway PGlite giả lập Storage bằng bytea cho kiểm thử cục bộ.
