# SayHello — Chỉ dẫn phát triển dự án

Monorepo thiệp cưới online. **Một bộ mã duy nhất, chỉ làm trên nhánh `main`, không chia phiên bản.**

## Đọc trước khi sửa code
- `docs/PRD.md` — Sản phẩm đang xây dựng, đối tượng sử dụng và phạm vi tính năng.
- `docs/TASKS.md` — Việc đang mở, thứ tự ưu tiên và tiêu chí hoàn thành.
- `docs/PROGRESS.md` — Hiện trạng, kết quả kiểm thử mới nhất và các điểm cần lưu ý.
- `docs/RULES.md` — Quy trình git, ràng buộc mã nguồn, bảo mật.
- `docs/ARCHITECTURE.md` — Cấu trúc, luồng `sync-engine.mjs` -> `renderDocument()` -> `runtime.js`, API và cổng cặp đôi.
- `docs/DESIGN.md` — Card-as-Centerpiece, token `--sh-*`, Anti-Cringe, Quality Gates và giao diện web cặp đôi.
- `docs/TEMPLATES-AND-TOPICS.md` — Danh mục 15 mẫu nguồn (10 lựa chọn bán + 7 mã lưu trữ).
- `docs/TAO-MAU-MOI.md` — Viết mẫu mới, chuyển động, thiệp báo hỷ và chủ đề mới.
- `packages/engine/README.md` — Tham chiếu API xuất từ `@sayhello/engine`.
- `apps/web/AGENTS.md` — Next.js 16: đọc `node_modules/next/dist/docs/` trước khi sửa `apps/web/`.

## Cấu trúc
- `apps/web/` — Next.js `16.4.6` + React `19.3.0` + Tailwind `4.3.3`. Các route: `/`, `/demo/[theme]/`, `/demo/[theme]/[topic]/` (gồm `bao-hy`), `/thu/[theme]/`, `/t/[slug]/`, `/t/[slug]/bao-hy/`, `/t/[slug]/an-hoi/`, `/t/[slug]/cam-on/`, `/t/[slug]/anh/` (ảnh OG), `/dang-nhap/`, `/tao-thiep/`, `/quan-ly/`, `/quan-ly/[slug]/`, `/admin/` và `/api/`. `predev`/`prebuild` chạy `scripts/sync-engine.mjs` sinh `src/lib/themes.generated.ts` và `public/_e/`.
- `packages/engine/` — Bộ máy thiệp JS thuần (**không React**): `defineTheme`, `composeInvitation`, `renderDocument`, `blocks` (`rsvpForm`, `wishForm`, `wishList`, `countdown`, `calendar`, `quickInfo`), `reveal`, `perform`, `ambient`, `dragOpen`, `parallax`, `touchFx`, `lunarText`, `qrUrl`, `parseInvitationInput`, `parseGuestInput`, `base.css`.
- `packages/themes/` — 11 mẫu gốc (`bien-som`, `cua-dong-duong`, `dam-sen`, `gio-lanh`, `hop-nhan`, `khan-voan`, `mam-qua`, `phong-thu`, `son-mai`, `thap-ly`, `trau-cau`). Riêng `gio-lanh` xuất thêm `gio-lanh-standard` (`basic`) và `gio-lanh-vip` (`signature`).
- `packages/standard-kit/` — 4 mẫu Standard (`basic`) dùng chung khung bố cục: `hong-thiep`, `thu-tay`, `linh-lan`, `tap-chi-cuoi`.
- `packages/themes-wip/` — Thư mục làm việc cục bộ (git bỏ qua, không quét vào danh mục).
- `packages/theme-catalog.mjs` — Nguồn quét danh mục `packages/themes/*`.
- Tranh demo dùng chung theo docs/TAO-MAU-MOI.md. Không sao chép ảnh vào từng mẫu.
- `supabase/` — 6 migration PostgreSQL; `local.mjs` là database thử trên máy (PGlite).
- `tests/` — `smoke.mjs`, `guest-api.mjs`, `couple-flow.mjs`, `media-contacts.mjs`, `db.test.mjs`, `catalog.test.mjs`, `preview-theme.mjs`, `theme-review.mjs`, `e2e/run.mjs`.

## Lệnh
- `npm run dev` · `npm run build` · `npm run lint` · `npm run typecheck`
- `npm test` — unit test engine + hợp đồng 15 mẫu nguồn + database & catalog test.
- `npm run test:smoke` — cần server ở `:3000`.
- `npm run test:e2e` — Playwright đầy đủ.
- `npm run db:local` · `npm run test:api` · `npm run test:couple` · `npm run test:media` — database thử, đường hồi âm, luồng cặp đôi và ảnh riêng (không cần Docker).

## Ràng buộc
1. **Không React trong trang thiệp** (`packages/engine/`, `packages/themes/`, `packages/standard-kit/`). Thư viện nặng chỉ nạp qua `ctx.lib()`; bìa mở trong `<= 900ms` (chuẩn `450ms`); nghi thức mở dài (`data-ritual`) phải có nút `data-skip` mở trong `<= 900ms`.
2. **Chuyển động được khuyến khích:** hoa rơi liên tục, ánh sáng, vật trang trí chuyển động và hiệu ứng chạm đều dùng được. Phải có bản đứng yên cho `?tier=lite` và `prefers-reduced-motion`, có nút `✦` bật/tắt hiệu ứng, gắn `bindContextLoss` khi dùng WebGL.
3. **Tiếng Việt và an toàn:** HTML escape qua `` html`...` ``; font có subset `vietnamese`; nhãn `>= 13px`, thân bài `>= 16px`; tách chữ qua `splitText()`; kiểm tra ở `320×568`, `390×844`, `1440×900`.
4. **Vệ sinh:** không commit `.env`, khoá `service_role`, `debug.log`, `test-results/` hay dữ liệu thật của cặp đôi.
5. **Ảnh và lời:** mỗi ảnh một chỗ (không lưới ảnh); tiêu đề và nút là lời thiệp cưới thông thường (`docs/RULES.md` luật 7, 8).

## Danh mục bán, ảnh riêng và giá
- `apps/web/src/lib/themes.ts` (`themeChoices`) quyết định **10 lựa chọn mở bán mới** (`hong-thiep`, `linh-lan`, `tap-chi-cuoi`, `thu-tay`, `gio-lanh-standard`, `bien-som`, `gio-lanh`, `mam-qua`, `phong-thu`, `gio-lanh-vip`). **7 mẫu còn lại** được đánh dấu `archived: true` để vẫn mở được thiệp cũ.
- Giá dùng nguồn duy nhất `theme.tier` (`basic` / `premium` / `signature`); `payment.ts` đọc registry, không viết tay danh sách ID. Sync/build chặn mẫu thiếu `tier`.
- Bucket `wedding-photos` riêng tư; metadata trong `invitation_photos`; danh sách khách lưu `invitation_contacts` có `revision` chống ghi đè (`409`). Migration thứ 6 tạo các bảng trên và bucket khi có schema Storage; dọn ảnh mồ côi bằng `npm run photos:gc`.
