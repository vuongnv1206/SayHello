# Tiến độ SayHello

24/12/2026 · [M13 Stitch](san-xuat/M13.md) đã tích hợp local, kiểm Chrome 320/390/1440. Tiếp tục đối chiếu thân và kết, tên dài, lite, trình tạo và thiết bị thật trước M14. Chưa duyệt, chưa phát hành.

[Bắt đầu giữa các máy](BAN-GIAO.md) · [Sổ giao tiếp kỹ thuật](AGENT-NOTES.md) · [Hướng dẫn tạo mẫu](THEMES.md) · [Việc đang mở](TASKS.md)

## Trạng thái hiện tại

- **Chuẩn hoá kiến trúc & dọn dẹp repo:** hoàn tất kế hoạch chuẩn hoá 4 giai đoạn (tài liệu, dọn code/script thừa, hợp nhất filmstrip/lightbox vào `@sayhello/engine`, chia tách component `apps/web` theo domain).
- **Danh mục mẫu:** 38 lựa chọn mở bán trên 3 hạng Standard / Premium / Signature (VIP), tích hợp sẵn VOWS (`vows`) và Hiyori B (`hiyori-b`).
- **Tài liệu nghiên cứu:** giữ nguyên `docs/san-xuat/` và `docs/thu-vien-thiep/` phục vụ sản xuất các mẫu tiếp theo.

## Mốc gần nhất

- **Chuẩn hoá sản phẩm (2026-12-24):**
  - Gỡ bỏ tính năng `keepsake` (ký tên/triện lời chúc) và `tach-nen` (tách nền AI) khỏi ứng dụng web, engine và test.
  - Gỡ bỏ 12 mã archived và `packages/themes-wip/`, dọn các script review một lần trong `tests/`, tách công cụ dev sang `scripts/tools/`.
  - Hợp nhất `bindFilmstrip` & `lightbox` vào `@sayhello/engine`, loại bỏ code lặp ở 5 mẫu và các file CSS shim 1 dòng ở `standard-kit`.
  - Tổ chức lại `apps/web/src/components/` thành `ui/`, `layout/`, `showcase/`, `editor/`, `manage/`, `auth/`.
- **Tích hợp M01 · VOWS & Hiyori B:** đưa `vows` và `hiyori-b` vào trình tạo và bộ sưu tập web.
Đã rà lại cửa son, kiến trúc, lịch và hồi âm [Heritage](san-xuat/M03.md), đo lại [Trang phục Hiyori B](san-xuat/M02.md). Bản cục bộ qua 266 bài kiểm và typecheck.
Heritage phát triển riêng bộ nét kiến trúc và cửa son, xem [năm cảnh M03](san-xuat/media/M03/heritage-scenes.jpg). Đã đồng bộ bản chạy cục bộ.
Heritage tiếp tục chỉnh vân gỗ, chạm nổi, phản chiếu kiến trúc và nút hồi âm. [Video M03](san-xuat/media/M03/heritage.mp4).
