# Kiến trúc · SayHello

## 1. Thành phần

| Thành phần | Công nghệ | Vai trò |
|---|---|---|
| `apps/web/` | Next.js `16.4.6`, React `19.3.0`, Tailwind `4.3.3`, TypeScript | Trang bộ sưu tập `/`, thiệp mẫu SSG (`/demo/`), xem thử (`/thu/`), thiệp cặp đôi (`/t/`), ảnh OG (`/t/[slug]/anh/`), cổng cặp đôi (`/dang-nhap/`, `/tao-thiep/`, `/quan-ly/`), quản trị (`/admin/`) và API routes |
| `packages/engine/` | JavaScript ES module thuần | `defineTheme` / `composeInvitation`, `renderDocument`, khối giao diện, hiệu ứng chuyển động & chạm, âm lịch, kiểm tra dữ liệu đầu vào, runtime trình duyệt |
| `packages/themes/` | ESM + CSS + ảnh/art | 11 mẫu gốc; riêng `gio-lanh` có 3 phiên bản (`gio-lanh-standard`, `gio-lanh`, `gio-lanh-vip`) |
| `packages/standard-kit/` | ESM + CSS + asset chung | 4 mẫu Standard (`hong-thiep`, `thu-tay`, `linh-lan`, `tap-chi-cuoi`) dùng chung layout/topic factory |
| `packages/theme-catalog.mjs` | ESM | Nguồn quét danh mục `packages/themes/*` dùng chung cho sync và test |
| `supabase/` | PostgreSQL 17 | 6 migration; `local.mjs` chạy database thử bằng PGlite |
| `tests/` | Node test + Playwright | `smoke.mjs`, `guest-api.mjs`, `couple-flow.mjs`, `media-contacts.mjs`, `db.test.mjs`, `catalog.test.mjs`, `preview-theme.mjs`, `theme-review.mjs`, `e2e/` |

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
│       │   ├── page.tsx                          # Trang chủ / (đọc themeChoices đang mở bán)
│       │   ├── demo/[theme]/route.ts             # /demo/<mẫu>/ (nhận ?topic=)
│       │   ├── demo/[theme]/[topic]/route.ts     # /demo/<mẫu>/<chủ đề>/ và /demo/<mẫu>/bao-hy/
│       │   ├── thu/[theme]/route.ts              # /thu/<mẫu>/?chu=&dau=&ngay=
│       │   ├── t/[slug]/route.ts                 # Thiệp thật của cặp đôi (+ bao-hy/, an-hoi/, cam-on/)
│       │   ├── t/[slug]/anh/route.tsx            # Ảnh xem trước 1200×630 (Zalo/Messenger)
│       │   ├── admin/page.tsx                    # Duyệt đơn qua API kiểm email quản trị
│       │   ├── dang-nhap/                        # Đăng nhập Magic Link & /dang-nhap/xac-nhan/
│       │   ├── tao-thiep/page.tsx                # Trình tạo và sửa thiệp (/tao-thiep/?sua=<slug>)
│       │   ├── quan-ly/                          # Danh sách thiệp & /quan-ly/[slug]/
│       │   └── api/
│       │       ├── dang-nhap/, dang-xuat/        # Magic Link, đặt/xoá cookie phiên httpOnly
│       │       ├── cua-toi/thiep/                # CRUD thiệp, anh/, danh-sach/, khach/, hoi-am/ (CSV), loi-chuc/
│       │       ├── xem-thu/route.ts              # POST dựng HTML xem trước tức thì (không ghi DB)
│       │       └── thiep/[slug]/route.ts         # Nhận hồi âm (POST), lời chúc (GET) và /anh/[id]/
│       ├── components/                           # showcase, gallery, live-preview, couple-ui, couple-styles, login-form, confirm-login, invite-list, invite-editor, guest-view, share-links
│       └── lib/                                  # auth, couple, card-page, guest-data, guest-store, guests, share, api, payment, theme-types, themes, themes.generated (tự sinh)
├── packages/
│   ├── engine/src/                               # index, define-theme, render, model, blocks, date, lunar, voice, tier, ambient, reveal, perform, gesture, hover, touch, foil, light, canh-cuon, handoff, guest-input, invite-input, html, base.css, client/
│   ├── engine/test/                              # Bộ test Node cho engine và mọi mẫu
│   ├── standard-kit/                             # Layout/topic dùng chung cho 4 mẫu Standard
│   ├── themes/<id>/                              # 11 mẫu gốc (theme.js, theme.css, demo.json, images/, art/, test/contract.test.js)
│   └── theme-catalog.mjs                         # Hàm listThemeSources()
├── assets/anh-minh-hoa/                          # 10 bộ ảnh minh hoạ mặc định
├── supabase/migrations/                          # 6 migration SQL + local.mjs (PGlite)
├── tests/                                        # Các bộ kiểm thử và công cụ duyệt mẫu
└── docs/                                         # 8 tệp tài liệu chuẩn
```

## 3. Luồng dựng trang & Đồng bộ

### 3.1 Đồng bộ (`apps/web/scripts/sync-engine.mjs`)
Chạy tự động ở `predev` và `prebuild`:
1. Chép `packages/engine/src/` vào `apps/web/public/_e/engine/` và `packages/standard-kit/{src,assets}` vào `public/_e/standard-kit/`.
2. Gọi `listThemeSources()` để quét `packages/themes/*` (11 mẫu), tự tạo thêm 2 mục phiên bản `gio-lanh-standard` (`basic` -> `gio-lanh/standard.js`) và `gio-lanh-vip` (`signature` -> `gio-lanh/vip.js`) dùng chung ảnh với `gio-lanh`, cùng 4 mẫu từ `STANDARD_CATALOG`.
3. Chặn đồng bộ nếu thiếu `theme.tier` (`basic` | `premium` | `signature`).
4. Sinh `public/_e/manifest.json` và `src/lib/themes.generated.ts`.

### 3.2 Quản lý danh mục mở bán (`apps/web/src/lib/themes.ts`)
- `THEMES` / `THEME_LIST`: chứa toàn bộ **17 ID** (11 gốc + 2 phiên bản Giờ Lành + 4 `standard-kit`) để mọi thiệp cũ vẫn mở bình thường.
- `themeChoices`: sắp xếp và đánh dấu `archived: true` cho các mẫu không nằm trong `activeThemeIds`. Hiện có **10 lựa chọn đang mở bán** (`hong-thiep`, `linh-lan`, `tap-chi-cuoi`, `thu-tay`, `gio-lanh-standard`, `bien-som`, `gio-lanh`, `mam-qua`, `phong-thu`, `gio-lanh-vip`) và **7 mẫu lưu trữ**.

### 3.3 Dựng HTML (`packages/engine/src/render.js`) & Runtime (`client/runtime.js`)
1. Route gọi `renderDocument(theme, data, { assetBase, topic })`; dữ liệu cặp đôi đi qua `parseInvitationInput()` (`content <= 9800` byte UTF-8) và `buildInviteData()`.
2. Chủ đề chọn theo `opts.topic` -> `invite.topic` -> `invite.palette` -> `theme.defaultTopic` -> `topics[0]`.
3. `boot(theme)` điền tên khách (`?k=`), lọc nhóm khách (`?n=`), gắn nhạc, biểu mẫu (`services.js`), nút `✦`, chọn mức chuyển động theo FPS/`?tier=`/`prefers-reduced-motion`, nạp thư viện nặng sau mở bìa qua `ctx.lib()`.

### 3.4 Hồi âm, Ảnh riêng, Danh sách khách & Giá
- **Hồi âm & Lời chúc:** `form[data-sh]` -> `client/backend.js` -> `/api/thiep/<slug>/` -> `parseGuestInput()` -> RPC `submit_rsvp` / `submit_wish` / `list_wishes`.
- **Ảnh riêng (`wedding-photos`):** bucket riêng tư, metadata ở `invitation_photos`; API chủ thiệp `GET/POST/DELETE /api/cua-toi/thiep/[slug]/anh/`, đọc qua `/api/thiep/[slug]/anh/[id]/` (`no-store`). Ảnh bị thay/xoá vào hàng đợi `photo_cleanup` và dọn lại bằng `npm run photos:gc`.
- **Danh sách gửi khách:** lưu bảng `invitation_contacts` (tối đa 100 KB UTF-8), API `GET/PUT /api/cua-toi/thiep/[slug]/danh-sach/`, có `revision` chống ghi đè (`409`).
- **Giá:** nguồn duy nhất là `theme.tier` (`basic` / `premium` / `signature`), cấu hình tiền qua `PRICE_PER_INVITE`, `PRICE_PER_PREMIUM_INVITE`, `PRICE_PER_SIGNATURE_INVITE`; `payment.ts` đọc trực tiếp từ registry.
- **Triển khai & CI:** Vercel build từ thư mục gốc (`vercel.json`); GitHub Actions (`.github/workflows/check.yml`) chạy `npm test`, `npm run build`, `npm run lint`, `npm run typecheck`, `npm run test:api`, `npm run test:couple`, `npm run test:smoke`.
