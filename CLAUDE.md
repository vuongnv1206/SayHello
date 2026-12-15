# SayHello — Chỉ dẫn phát triển dự án

Monorepo thiệp cưới online. **Một bộ mã duy nhất, chỉ làm trên nhánh `main`, không chia phiên bản.**

## Vai trò
- Claude code chính; agy chỉ đạo qua `docs/CHI-DAO.md` (đọc trước mỗi việc). Khi trái nhau, lời chủ dự án thắng.

## Đọc trước khi sửa code
- [Kế hoạch remake 20 mẫu v4](docs/de-xuat/remake-20-mau-v4.md) — 15/12/2026, thay các bản trước; chờ chủ dự án duyệt trước khi thực hiện
- `docs/PRD.md` — Sản phẩm đang xây dựng, đối tượng sử dụng và phạm vi tính năng.
- `docs/TASKS.md` — Việc đang mở, thứ tự ưu tiên và tiêu chí hoàn thành.
- `docs/PROGRESS.md` — Hiện trạng, kết quả kiểm thử mới nhất và các lỗi đã biết.
- `docs/RULES.md` — Quy trình git, ràng buộc mã nguồn, bảo mật.
- `docs/ARCHITECTURE.md` — Cấu trúc, luồng `sync-engine.mjs` -> `renderDocument()` -> `runtime.js`, API và cổng cặp đôi.
- `docs/DESIGN.md` — Card-as-Centerpiece, token `--sh-*`, giao diện web cặp đôi.
- `docs/TEMPLATES-AND-TOPICS.md` — Danh mục 11 mẫu hiện hành, chống sến, rubric 4 tiêu chí.
- `docs/TAO-MAU-MOI.md` — Viết mẫu mới, chuyển động, thiệp báo hỷ và chủ đề mới.
- `packages/engine/README.md` — Tham chiếu API xuất từ `@sayhello/engine`.
- `apps/web/AGENTS.md` — Next.js 16: đọc `node_modules/next/dist/docs/` trước khi sửa `apps/web/`.

## Cấu trúc
- `apps/web/` — Next.js `16.4.6` + React `19.3.0` + Tailwind `4.3.3`. Các route: `/`, `/demo/[theme]/`, `/demo/[theme]/[topic]/` (gồm `bao-hy`), `/thu/[theme]/`, `/t/[slug]/`, `/t/[slug]/bao-hy/`, `/t/[slug]/an-hoi/`, `/t/[slug]/cam-on/`, `/t/[slug]/anh/` (ảnh OG), `/dang-nhap/`, `/tao-thiep/`, `/quan-ly/`, `/quan-ly/[slug]/` `/admin/` và `/api/`. `predev`/`prebuild` chạy `scripts/sync-engine.mjs` sinh `src/lib/themes.generated.ts` và `public/_e/`.
- `packages/engine/` — Bộ máy thiệp JS thuần (**không React**): `defineTheme`, `composeInvitation`, `renderDocument`, `blocks` (`rsvpForm`, `wishForm`, `wishList`, `countdown`, `calendar`, `quickInfo`), `reveal`, `perform`, `ambient`, `dragOpen`, `parallax`, `touchFx`, `lunarText`, `qrUrl`, `parseInvitationInput`, `parseGuestInput`, `base.css`.
- `packages/themes/` — 11 mẫu Claude giữ lại (lọc từ 22 ngày 15/12/2026); `packages/themes-standard/` đã xoá; `packages/standard-kit/` — chỉ còn khung bố cục, catalog trống. Còn 18 mẫu WIP chưa tích hợp. Giá theo chất lượng từng mẫu (`theme.tier`), không theo thư mục.
- `assets/anh-minh-hoa/` — Ảnh minh hoạ mặc định (10 bộ).
- `prototypes/` — Bản thử tĩnh gốc của các mẫu và thử nghiệm mới.
- `supabase/` — 6 migration (hồi âm & lời chúc, thiệp cặp đôi, xem khách, nhận hồi âm riêng & xoá thiệp, đơn hàng & lượt xem, ảnh riêng & danh sách gửi khách); `local.mjs` là database thử trên máy (PGlite).
- `tests/` — `smoke.mjs`, `guest-api.mjs`, `couple-flow.mjs`, `db.test.mjs`, `preview-theme.mjs`, `e2e/run.mjs`.

## Lệnh
- `npm run dev` · `npm run build` · `npm run lint` · `npm run typecheck`
- `npm test` — unit test engine + hợp đồng 11 mẫu + test database.
- `npm run test:smoke` — cần server ở `:3000`.
- `npm run test:e2e` — Playwright đầy đủ (tự dò hoặc khởi chạy server).
- `npm run db:local` · `npm run test:api` · `npm run test:couple` — database thử, đường hồi âm và luồng cặp đôi đầy đủ (không cần Docker).

## Ràng buộc
1. **Không React trong trang thiệp** (`packages/engine/`, `packages/themes/`). Thư viện nặng chỉ nạp qua `ctx.lib()`; bìa mở trong `<= 900ms` (chuẩn `450ms`); nghi thức mở dài (`data-ritual`) phải có nút `data-skip` mở trong `<= 900ms`.
2. **Chuyển động được khuyến khích** (chủ dự án, 01/12/2026): hoa rơi liên tục, ánh sáng, vật trang trí chuyển động và hiệu ứng chạm đều dùng được. Vẫn phải có bản đứng yên cho `?tier=lite` và `prefers-reduced-motion`, có nút ✦ bật/tắt hiệu ứng, gắn `bindContextLoss` khi dùng WebGL.
3. **Tiếng Việt và an toàn:** HTML escape qua `` html`...` ``; font có subset `vietnamese`; nhãn `>= 13px`, thân bài `>= 16px`; tách chữ qua `splitText()`; kiểm tra ở `320×568`, `390×844`, `1440×900`.
4. **Vệ sinh:** không commit `.env`, khoá `service_role`, hay dữ liệu thật của cặp đôi.
5. **Ảnh và lời:** mỗi ảnh một chỗ (không lưới ảnh); tiêu đề và nút là lời thiệp cưới thông thường (`docs/RULES.md` luật 7, 8).

## Prototype remake

Nguồn chính: 11 mẫu Claude tại `packages/themes/` (premium/signature); hạng basic đã xoá. Duyệt bằng `node tests/preview-theme.mjs <thư-mục-mẫu>`. Không giữ bản prototype/remake/WIP trùng khi đã có bản chính. `packages/theme-catalog.mjs` là nguồn quét danh mục chung; build chặn thiếu tier; tier được duyệt theo chất lượng, không suy từ thư mục.

## Ảnh riêng, danh sách gửi khách và giá (07/12/2026)

- Sau khi tạo thiệp, chọn Sửa thiệp → Ảnh cưới của hai bạn. Có ảnh đôi, cô dâu, chú rể, 8 ảnh album và 3 ảnh tách nền tuỳ chọn. Mỗi ảnh JPEG/PNG/WebP tối đa 4 MB, 40 megapixel; máy chủ kiểm định dạng thực, xoay đúng chiều, bỏ metadata và nén WebP tối đa 2400 px. Ảnh lưu ngay, độc lập nút Lưu thay đổi. Người dùng chuẩn bị PNG trong suốt nếu cần tách nền; chưa tự động tách nền.
- Bucket `wedding-photos` riêng tư; metadata trong `invitation_photos`. API chủ thiệp GET/POST/DELETE `/api/cua-toi/thiep/[slug]/anh/`; đọc file qua `/api/thiep/[slug]/anh/[id]/` sau khi kiểm thiệp công khai hoặc phiên chủ. Trả no-store để không lộ ảnh sau khi ngừng công khai. Thiệp thật và xem trước ghép `withPhotos()` trước `buildInviteData()`. Khi có ảnh riêng, mọi khung dùng ảnh riêng. Nhân bản thiệp chỉ sao chép nội dung, không sao chép ảnh.
- Danh sách tên/nhóm tại `/quan-ly/[slug]/` lưu DB sau khi bấm **Lưu danh sách**, dùng tiếp trên thiết bị khác. Bảng `invitation_contacts`, tối đa 100 KB UTF-8; GET/PUT `/api/cua-toi/thiep/[slug]/danh-sach/`, có revision chống ghi đè giữa hai thiết bị (409). Danh sách localStorage cũ được khôi phục khi DB chưa từng lưu, người dùng bấm lưu để đồng bộ.
- Giá dùng nguồn duy nhất `theme.tier`: **11 premium/signature, không còn basic** (11 mẫu hiện hành; chủ dự án bỏ hạng basic 15/12/2026); `payment.ts` đọc registry, không có danh sách ID viết tay. Sync/build chặn mẫu thiếu tier. Giá tiền vẫn từ `PRICE_PER_INVITE` và `PRICE_PER_PREMIUM_INVITE`.
- Migration thứ 6 tạo các bảng trên và bucket khi có schema Storage. Bảng mới bật RLS, thu quyền anon/authenticated; RPC chỉ service_role, SECURITY INVOKER và search_path rỗng. **Áp migration trước khi triển khai mã mới.** Chưa xác nhận triển khai Supabase/Vercel thật trong lần sửa này.
- Ảnh thay thế, gỡ hoặc xoá cùng thiệp được đưa vào `photo_cleanup` bằng trigger. API thử dọn ngay; chạy `npm run photos:gc` định kỳ để thử lại khi Storage gián đoạn. Upload gián đoạn được ghi hàng đợi trước khi gửi file và có thể dọn sau một giờ. Gateway PGlite giả lập Storage bằng bytea cho kiểm thử cục bộ.
