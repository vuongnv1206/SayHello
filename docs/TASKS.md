# TASKS · SayHello

> **Mục đích tài liệu:** Danh sách các việc đang mở, thứ tự ưu tiên, phụ thuộc và tiêu chí hoàn thành ("xong khi").

---

## 1. Việc đang mở (Ưu tiên cao — trước khi release / push `main`)

| # | Việc | Phụ trách | Phụ thuộc | Tiêu chí hoàn thành ("xong khi") |
|---|---|---|---|---|
| 1 | Sửa 2 điểm biên API ảnh & danh sách (`DELETE /api/cua-toi/thiep/[slug]/anh/` giới hạn `readJson` 200B vs `{ slot, id, url }`; `PUT /api/cua-toi/thiep/[slug]/danh-sach/` giới hạn `readJson` 100100B vs JSON escaping) | Codex | Đã thống nhất | Không lỗi `413` với slug dài hoặc danh sách ~100 KB UTF-8 nhiều `\n`/`"`; có test hồi quy |
| 2 | Xử lý cảnh báo build `three/addons/environments/RoomEnvironment.js` trong `packages/themes/hop-nhan/ban-tho.js` | Codex | Không | `npm run build` sạch cảnh báo module |
| 3 | Chuẩn hoá bộ 6 tài liệu `docs/` (`PRD.md`, `ARCHITECTURE.md`, `DESIGN.md`, `RULES.md`, `TASKS.md`, `PROGRESS.md`) và cập nhật liên kết chỉ dẫn | Antigravity | Đã thống nhất | Đủ 6 file chuẩn; `CLAUDE.md`, `CLAUDE-HANDOFF.md`, `README.md`, `CHI-DAO.md` trỏ đúng |
| 4 | Chuyển 24 mẫu (#23–#46: `am-tra`..`xanh-da`) sang `packages/themes-wip/` để trang chủ giữ 22 mẫu chuẩn | Antigravity | Đã duyệt | Đã chuyển 24 mẫu; đồng bộ lockfile, tests và tài liệu về 22 mẫu |
| 5 | Làm lại từng mẫu trong `packages/themes-wip/` theo chuẩn `HOC-THIET-KE.md` & `frontend-design` (ưu tiên `am-tra`, `bao-chi`, `cuon-phim`, `dia-than`, `phin-ca-phe`, `ao-dai`...) | Antigravity | Việc 4 | Có `art/` vẽ tay, bố cục riêng, ảnh khớp chủ đề, đạt tự soi ảnh chụp 390/1440px mới chuyển lại vào `packages/themes/` |
| 6 | Chạy kiểm tra tích hợp đầy đủ trên 22 mẫu hiện hành (`npm test`, `build`, `lint`, `typecheck`, `test:api`, `test:couple`, `test:media`, `test:smoke`) | Antigravity | Việc 1–4 | Tất cả đạt trên 22 mẫu hiện hành |

---

## 2. Việc chờ chủ dự án & Triển khai thật

| # | Việc | Trạng thái | Ghi chú |
|---|---|---|---|
| 1 | Áp migration thứ 6 (`supabase/migrations/20261207033705_anh_cuoi_va_danh_sach_gui_khach.sql`) lên Supabase thật trước khi triển khai mã mới | Chờ triển khai | Workspace không lưu cấu hình Supabase thật |
| 2 | Cấu hình cron/lịch chạy `npm run photos:gc` (`apps/web/scripts/cleanup-photos.mjs`) trên môi trường thật | Chờ triển khai | Dọn file Storage mồ côi khi Storage gián đoạn lúc upload/xoá |
| 3 | Xác nhận con số giá (`499.000đ` basic / `799.000đ` premium), tài khoản nhận tiền, biến môi trường Vercel và áp migration đơn hàng | Chờ chủ dự án | Đã sẵn sàng trong mã (`theme.tier`) |
| 4 | Nghiệm thu thực tế trên điện thoại thật các mẫu mới, biến thể ăn hỏi / cảm ơn và luồng tải ảnh cưới riêng | Chờ chủ dự án | — |

---

## 3. Quy ước phối hợp khi nhiều tác tử làm song song

- Viết mẫu mới trong `packages/themes-wip/<id>/`, chạy đạt `tests/preview-theme.mjs` và `contract.test.js` rồi mới đưa vào `packages/themes/` (chi tiết ở `docs/TAO-MAU-MOI.md`).
- Trước khi chạm phần dùng chung (`packages/engine/`, `apps/web/`, `supabase/`), hai bên thống nhất phạm vi file để tránh ghi đè lên nhau.
- Mỗi bên tự kiểm thử và commit riêng theo mục tiêu trên nhánh `main` (chỉ push khi đạt đầy đủ bộ kiểm thử theo `docs/RULES.md`).
