# SayHello — Chỉ dẫn phát triển dự án

Monorepo thiệp cưới online. **Một bộ mã duy nhất, chỉ làm trên nhánh `main`, không chia phiên bản.**

## Vai trò
- Claude code chính; agy chỉ đạo qua `docs/CHI-DAO.md` (đọc trước mỗi việc). Khi trái nhau, lời chủ dự án thắng.

## Đọc trước khi sửa code
- `docs/CHI-DAO.md` — Việc được giao, điều chủ dự án đã chốt, hiện trạng.
- `docs/RULES.md` — Quy trình git, ràng buộc mã nguồn, bảo mật.
- `docs/ARCHITECTURE.md` — Cấu trúc, luồng `sync-engine.mjs` -> `renderDocument()` -> `runtime.js`, API và cổng cặp đôi.
- `docs/DESIGN.md` — Card-as-Centerpiece, token `--sh-*`, giao diện web cặp đôi.
- `docs/TEMPLATES-AND-TOPICS.md` — Danh mục 24 mẫu hiện hành, chống sến, rubric 4 tiêu chí.
- `docs/TAO-MAU-MOI.md` — Viết mẫu mới, chuyển động, thiệp báo hỷ và chủ đề mới.
- `packages/engine/README.md` — Tham chiếu API xuất từ `@sayhello/engine`.
- `apps/web/AGENTS.md` — Next.js 16: đọc `node_modules/next/dist/docs/` trước khi sửa `apps/web/`.

## Cấu trúc
- `apps/web/` — Next.js `16.4.6` + React `19.3.0` + Tailwind `4.3.3`. Các route: `/`, `/demo/[theme]/`, `/demo/[theme]/[topic]/` (gồm `bao-hy`), `/thu/[theme]/`, `/t/[slug]/`, `/t/[slug]/bao-hy/`, `/t/[slug]/anh/` (ảnh OG), `/dang-nhap/`, `/tao-thiep/`, `/quan-ly/`, `/quan-ly/[slug]/` và `/api/`. `predev`/`prebuild` chạy `scripts/sync-engine.mjs` sinh `src/lib/themes.generated.ts` và `public/_e/`.
- `packages/engine/` — Bộ máy thiệp JS thuần (**không React**): `defineTheme`, `composeInvitation`, `renderDocument`, `blocks` (`rsvpForm`, `wishForm`, `wishList`, `countdown`, `calendar`, `quickInfo`), `reveal`, `perform`, `ambient`, `dragOpen`, `parallax`, `touchFx`, `lunarText`, `qrUrl`, `parseInvitationInput`, `parseGuestInput`, `base.css`.
- `packages/themes/` — Mỗi thư mục là một mẫu (hiện 24 mẫu, tất cả hỗ trợ thiệp báo hỷ).
- `assets/anh-minh-hoa/` — Ảnh minh hoạ mặc định (10 bộ).
- `prototypes/` — Bản thử tĩnh gốc của các mẫu và thử nghiệm mới.
- `supabase/` — 5 migration (hồi âm & lời chúc, thiệp cặp đôi, xem khách, nhận hồi âm riêng & xoá thiệp, đơn hàng & lượt xem); `local.mjs` là database thử trên máy (PGlite).
- `tests/` — `smoke.mjs`, `guest-api.mjs`, `couple-flow.mjs`, `db.test.mjs`, `preview-theme.mjs`, `e2e/run.mjs`.

## Lệnh
- `npm run dev` · `npm run build` · `npm run lint` · `npm run typecheck`
- `npm test` — unit test engine + hợp đồng 24 mẫu + test database.
- `npm run test:smoke` — cần server ở `:3000`.
- `npm run test:e2e` — Playwright đầy đủ (tự dò hoặc khởi chạy server).
- `npm run db:local` · `npm run test:api` · `npm run test:couple` — database thử, đường hồi âm và luồng cặp đôi đầy đủ (không cần Docker).

## Ràng buộc
1. **Không React trong trang thiệp** (`packages/engine/`, `packages/themes/`). Thư viện nặng chỉ nạp qua `ctx.lib()`; bìa mở trong `<= 900ms` (chuẩn `450ms`); nghi thức mở dài (`data-ritual`) phải có nút `data-skip` mở trong `<= 900ms`.
2. **Chuyển động được khuyến khích** (chủ dự án, 01/12/2026): hoa rơi liên tục, ánh sáng, vật trang trí chuyển động và hiệu ứng chạm đều dùng được. Vẫn phải có bản đứng yên cho `?tier=lite` và `prefers-reduced-motion`, có nút ✦ bật/tắt hiệu ứng, gắn `bindContextLoss` khi dùng WebGL.
3. **Tiếng Việt và an toàn:** HTML escape qua `` html`...` ``; font có subset `vietnamese`; nhãn `>= 13px`, thân bài `>= 16px`; tách chữ qua `splitText()`; kiểm tra ở `320×568`, `390×844`, `1440×900`.
4. **Vệ sinh:** không commit `.env`, khoá `service_role`, hay dữ liệu thật của cặp đôi.
5. **Ảnh và lời:** mỗi ảnh một chỗ (không lưới ảnh); tiêu đề và nút là lời thiệp cưới thông thường (`docs/RULES.md` luật 7, 8).
