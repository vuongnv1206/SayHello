# TASKS · SayHello

24/12/2026 · [M13 Stitch](san-xuat/M13.md) đã tích hợp local, kiểm Chrome 320/390/1440. Tiếp tục đối chiếu thân và kết, tên dài, lite, trình tạo và thiết bị thật trước M14. Chưa duyệt, chưa phát hành.

> **Mục đích tài liệu:** Chỉ giữ các đầu việc đang mở và tiêu chí hoàn thành rõ ràng.

---

## 1. Ưu tiên hiện tại

| # | Việc | Trạng thái | Tiêu chí hoàn thành |
|---|---|---|---|
| 1 | Kiểm thử thực tế bộ mẫu đang mở bán trên thiết bị thật (Safari iOS, Zalo WebView) với ảnh cưới thật, tên dài và địa chỉ dài | Mở | Không tràn ngang, mở bìa mượt, không che mặt người, lịch/bản đồ/RSVP rõ ràng |
| 2 | Xác nhận triển khai toàn bộ migration (`supabase/migrations/`) lên Supabase production | Mở | Chạy thử upload/xoá ảnh, lưu danh sách đa thiết bị và `npm run photos:gc` trên môi trường thật |
| 3 | Tiếp tục sản xuất bộ mẫu tham khảo theo [docs/san-xuat/README.md](san-xuat/README.md) và [docs/thu-vien-thiep/MAU-DA-UNG.md](thu-vien-thiep/MAU-DA-UNG.md) | Mở | Mỗi mẫu đạt đủ quality gates trong [DESIGN.md](DESIGN.md) và pass `npm test` |

---

## 2. Backlog giai đoạn sau

- **Thanh toán VietQR tự động qua Webhook** (SePay / PayOS) thay cho duyệt đơn thủ công ở `/admin/`.
- **Nâng cấp trải nghiệm trình tạo thiệp (`/tao-thiep/`):** nối dữ liệu từ `TryNames` ở trang chủ sang `/tao-thiep/`.
- **Hệ thống đối tác / cộng tác viên** (Studio ảnh cưới, Wedding Planner).
