# Kiến trúc · SayHello

## 1. Thành phần Monorepo

| Thành phần | Công nghệ | Vai trò |
|---|---|---|
| `apps/web/` | Next.js `16.4.6`, React `19.3.0`, Tailwind `4.3.3`, TypeScript | Trang bộ sưu tập `/`, thiệp mẫu (`/demo/`), xem thử (`/thu/`), thiệp cặp đôi (`/t/`), ảnh OG (`/t/[slug]/anh/`), cổng cặp đôi (`/dang-nhap/`, `/tao-thiep/`, `/quan-ly/`), quản trị (`/admin/`) và API routes |
| `packages/engine/` | JavaScript ES module thuần | `defineTheme`, `composeInvitation`, `renderDocument`, khối giao diện, hiệu ứng chuyển động & chạm, âm lịch, kiểm tra đầu vào, runtime trình duyệt (`filmstrip.js`, `lightbox.js`, `photos.js`, `services.js`) |
| `packages/themes/` | ESM, CSS và mỹ thuật | Thư mục theo tên chủ đề, chia hạng ngay từ phiên bản đầu |
| `packages/standard-kit/` | ESM, CSS và tài sản chung | Khung bố cục và các mẫu trên cả ba hạng |
| `packages/theme-catalog.mjs` | ESM | Nguồn quét danh mục `packages/themes/*` dùng chung cho sync và test |
| `supabase/` | PostgreSQL 17 | 8 migration; `local.mjs` chạy database thử bằng PGlite |
| `tests/` | Node test + Playwright | Automated tests (`catalog.test.mjs`, `db.test.mjs`, `editions.test.mjs`, `guest-api.mjs`, `couple-flow.mjs`, `media-contacts.mjs`, `smoke.mjs`, `e2e/`) |
| `scripts/tools/` | Node + Playwright | Công cụ dev cục bộ (`preview-theme.mjs`, `theme-review.mjs`, `make-posters.mjs`, `new-theme.mjs`) |

## 2. Cấu trúc thư mục chính

```text
├── apps/web/
│   ├── scripts/sync-engine.mjs                   # packages/* -> public/_e/ + themes.generated.ts
│   ├── public/
│   │   ├── assets/music/                         # Nhạc nền
│   │   ├── posters/                              # Ảnh bìa từng mẫu (scripts/tools/make-posters.mjs)
│   │   └── _e/                                   # Tự sinh: engine/, themes/, standard-kit/, manifest.json
│   └── src/
│       ├── app/                                  # App Router pages & API routes
│       ├── components/
│       │   ├── ui/                               # date-picker, form-controls, theme-toggle, couple-ui
│       │   ├── layout/                           # site-header
│       │   ├── showcase/                         # gallery, gallery-filters, theme-card, compare-dialog, try-names, phone-preview, effects-showcase
│       │   ├── editor/                           # invite-editor, use-invite-draft, live-preview, sections/*, photos/*
│       │   ├── manage/                           # invite-list, invite-card, guest-view, rsvp-summary, wish-moderation, share-links, card-kinds-links, admin-orders
│       │   └── auth/                             # login-form, confirm-login
│       └── lib/                                  # auth, couple, card-page, guest-data, guest-store, guests, share, api, payment, photos, theme-types, themes, themes.generated
├── packages/
│   ├── engine/src/                               # Core + client/ (runtime, photos, filmstrip, lightbox, services, backend, stage3d, lib, loi-noi)
│   ├── standard-kit/src/                         # layouts/, editions/, relief/, catalog.js, collection.js, index.js
│   └── themes/                                   # <chủ đề>/<hạng>, README và tư liệu
├── supabase/migrations/                          # 8 migration SQL + local.mjs (PGlite)
├── tests/                                        # Automated tests
├── scripts/tools/                                # Công cụ dev & chụp review
└── docs/                                         # Tài liệu chuẩn & thư mục nghiên cứu
```

## 3. Luồng dựng trang & Đồng bộ

### 3.1 Đồng bộ (`apps/web/scripts/sync-engine.mjs`)
Chạy tự động ở `predev` và `prebuild`:
1. Chép `packages/engine/src/` vào `apps/web/public/_e/engine/` và `packages/standard-kit/{src,assets}` vào `public/_e/standard-kit/`.
2. Dùng [ánh xạ tệp](../packages/theme-files.json) để giữ URL JS và CSS cũ. [Bộ chuyển đường dẫn](../packages/theme-paths.mjs) giải quyết import tương đối cho trình duyệt. Chỉ xuất tệp theo hạng được khai báo. Quét `packages/themes/*`, nạp các phiên bản mở bán và danh mục `STANDARD_CATALOG`.
3. Chặn đồng bộ nếu mẫu thiếu `theme.tier` (`basic` | `premium` | `signature`).
4. Sinh `public/_e/manifest.json` và `src/lib/themes.generated.ts`.

### 3.2 Dựng HTML (`packages/engine/src/render.js`) & Runtime (`client/runtime.js`)
1. Route gọi `renderDocument(theme, data, { assetBase, topic })`; dữ liệu cặp đôi đi qua `parseInvitationInput()` (`content <= 9800` byte UTF-8) và `buildInviteData()`.
2. Chủ đề chọn theo `opts.topic` -> `invite.topic` -> `invite.palette` -> `theme.defaultTopic` -> `topics[0]`.
3. `boot(theme)` điền tên khách (`?k=`), lọc nhóm khách (`?n=`), gắn nhạc, biểu mẫu (`services.js`), nút `✦`, album (`photos.js` -> `filmstrip.js` + `lightbox.js`), chọn mức chuyển động theo FPS/`?tier=`/`prefers-reduced-motion`.

### 3.3 Hồi âm, Ảnh riêng, Danh sách khách & Giá
- **Hồi âm & Lời chúc:** `form[data-sh]` -> `client/backend.js` -> `/api/thiep/<slug>/` -> `parseGuestInput()` -> RPC `submit_rsvp` / `submit_wish` / `list_wishes`.
- **Ảnh riêng (`wedding-photos`):** bucket riêng tư, metadata ở `invitation_photos`; API chủ thiệp `GET/POST/DELETE /api/cua-toi/thiep/[slug]/anh/`, đọc qua `/api/thiep/[slug]/anh/[id]/` (`no-store`). Ảnh bị thay/xoá vào hàng đợi `photo_cleanup` và dọn lại bằng `npm run photos:gc`.
- **Danh sách gửi khách:** lưu bảng `invitation_contacts` (tối đa 100 KB UTF-8), API `GET/PUT /api/cua-toi/thiep/[slug]/danh-sach/`, có `revision` chống ghi đè (`409`).
- **Giá:** nguồn duy nhất là `theme.tier` (`basic` / `premium` / `signature`), cấu hình tiền qua `PRICE_PER_INVITE`, `PRICE_PER_PREMIUM_INVITE`, `PRICE_PER_SIGNATURE_INVITE`; `payment.ts` đọc trực tiếp từ registry.
- **Triển khai & CI:** Vercel build từ thư mục gốc (`vercel.json`); GitHub Actions (`.github/workflows/check.yml`) chạy `npm test`, `npm run build`, `npm run lint`, `npm run typecheck`, `npm run test:api`, `npm run test:couple`, `npm run test:smoke`.
