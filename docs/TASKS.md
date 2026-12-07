# TASKS · SayHello

> **Mục đích tài liệu:** Danh sách các việc đang mở, thứ tự ưu tiên, phụ thuộc và tiêu chí hoàn thành ("xong khi").

---

## 1. Việc đang mở (Ưu tiên cao — trước khi release / push `main`)

| # | Việc | Phụ trách | Phụ thuộc | Tiêu chí hoàn thành ("xong khi") |
|---|---|---|---|---|
| 1 | Sửa 2 điểm biên API ảnh & danh sách (`DELETE /api/cua-toi/thiep/[slug]/anh/` giới hạn `readJson` 200B vs `{ slot, id, url }`; `PUT /api/cua-toi/thiep/[slug]/danh-sach/` giới hạn `readJson` 100100B vs JSON escaping) | Codex | Đã thống nhất | Không lỗi `413` với slug dài hoặc danh sách ~100 KB UTF-8 nhiều `\n`/`"`; có test hồi quy |
| 2 | Xử lý cảnh báo build `three/addons/environments/RoomEnvironment.js` trong `packages/themes/hop-nhan/ban-tho.js` | Codex | Không | `npm run build` sạch cảnh báo module |
| 3 | Chuẩn hoá bộ 6 tài liệu `docs/` (`PRD.md`, `ARCHITECTURE.md`, `DESIGN.md`, `RULES.md`, `TASKS.md`, `PROGRESS.md`) và cập nhật liên kết chỉ dẫn | Antigravity | Đã thống nhất | Đủ 6 file chuẩn; `CLAUDE.md`, `CLAUDE-HANDOFF.md`, `README.md`, `CHI-DAO.md` trỏ đúng |
| 4 | Sửa lỗi smoke test mẫu `ao-dai` (cỡ chữ `< 13px` và ngày cưới chưa hiện đủ sớm ở `320px`) và `bao-chi` (cỡ chữ `< 13px`) | Antigravity | Không | `ao-dai` và `bao-chi` đạt smoke test ở `320×568`, `390×844`, `1440×900` |
| 5 | Chạy kiểm tra tích hợp đầy đủ trên cả 46 mẫu (`npm test`, `build`, `lint`, `typecheck`, `test:api`, `test:couple`, `test:media`, `test:smoke`) | Codex + Antigravity | Việc 1–4 | Tất cả đạt, không lỗi phát sinh trên cả 46 mẫu |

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
