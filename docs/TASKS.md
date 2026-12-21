# TASKS · SayHello

> **Mục đích tài liệu:** Chỉ giữ các đầu việc đang mở và tiêu chí hoàn thành rõ ràng.

---

## 1. Ưu tiên hiện tại

| # | Việc | Trạng thái | Tiêu chí hoàn thành |
|---|---|---|---|
| 1 | Hoàn thiện & duyệt các chỉnh sửa đang làm dở ở `packages/themes/gio-lanh/{standard.js,theme.css,theme.js,vip.js}` và `tests/theme-review.mjs` | Đang làm | Chạy đạt `preview-theme.mjs`, `npm test`, soi ảnh 320/390/1440px cho cả 3 hạng Giờ Lành |
| 2 | Kiểm thử thực tế 10 lựa chọn đang mở bán trên thiết bị thật (Safari iOS, Zalo WebView) với ảnh cưới thật, tên dài và địa chỉ dài | Mở | Không tràn ngang, mở bìa mượt, không che mặt người, lịch/bản đồ/RSVP rõ ràng |
| 3 | Xác nhận triển khai migration thứ 6 (`wedding-photos`, `invitation_contacts`, `photo_cleanup`) lên Supabase production | Mở | Chạy thử upload/xoá ảnh, lưu danh sách đa thiết bị và `npm run photos:gc` trên môi trường thật |
| 4 | Đánh giá lại 7 mẫu đang lưu trữ (`cua-dong-duong`, `dam-sen`, `hop-nhan`, `khan-voan`, `son-mai`, `thap-ly`, `trau-cau`) theo chuẩn [DESIGN.md](DESIGN.md) nếu muốn đưa trở lại mở bán | Chờ quyết định | Đạt ngưỡng điểm hạng tương ứng (`85` / `90` / `95`) và được chủ dự án duyệt |

---

## 2. Backlog giai đoạn sau

- **Thanh toán VietQR tự động qua Webhook** (SePay / PayOS) thay cho duyệt đơn thủ công ở `/admin/`.
- **Nâng cấp trải nghiệm trình tạo thiệp (`/tao-thiep/`):** nối dữ liệu từ `TryNames` ở trang chủ sang `/tao-thiep/`.
- **Hệ thống đối tác / cộng tác viên** (Studio ảnh cưới, Wedding Planner).
- **Mở rộng thêm mẫu mới** theo quy trình [TAO-MAU-MOI.md](TAO-MAU-MOI.md) sau khi 10 lựa chọn hiện tại đã nghiệm thu hoàn chỉnh.
