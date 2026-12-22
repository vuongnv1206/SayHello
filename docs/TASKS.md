# TASKS · SayHello

> **Mục đích tài liệu:** Chỉ giữ các đầu việc đang mở và tiêu chí hoàn thành rõ ràng.

---

## 1. Ưu tiên hiện tại

| # | Việc | Trạng thái | Tiêu chí hoàn thành |
|---|---|---|---|
| 1 | Hoàn thiện & duyệt các chỉnh sửa đang làm dở ở `packages/themes/gio-lanh/{standard.js,theme.css,theme.js,vip.js}` và `tests/theme-review.mjs` | Đang làm | Chạy đạt `preview-theme.mjs`, `npm test`, soi ảnh 320/390/1440px cho cả 3 hạng Giờ Lành |
| 2 | Kiểm thử thực tế 17 lựa chọn cho thiệp mới trên thiết bị thật (Safari iOS, Zalo WebView) với ảnh cưới thật, tên dài và địa chỉ dài | Mở | Không tràn ngang, mở bìa mượt, không che mặt người, lịch/bản đồ/RSVP rõ ràng |
| 3 | Xác nhận triển khai migration thứ 6 (`wedding-photos`, `invitation_contacts`, `photo_cleanup`) lên Supabase production | Mở | Chạy thử upload/xoá ảnh, lưu danh sách đa thiết bị và `npm run photos:gc` trên môi trường thật |
| 4 | Đánh giá lại 7 mẫu đang lưu trữ (`cua-dong-duong`, `dam-sen`, `hop-nhan`, `khan-voan`, `son-mai`, `thap-ly`, `trau-cau`) theo chuẩn [DESIGN.md](DESIGN.md) nếu muốn đưa trở lại mở bán | Chờ quyết định | Đạt ngưỡng điểm hạng tương ứng (`85` / `90` / `95`) và được chủ dự án duyệt |

---

## 2. Backlog giai đoạn sau

- **Thanh toán VietQR tự động qua Webhook** (SePay / PayOS) thay cho duyệt đơn thủ công ở `/admin/`.
- **Nâng cấp trải nghiệm trình tạo thiệp (`/tao-thiep/`):** nối dữ liệu từ `TryNames` ở trang chủ sang `/tao-thiep/`.
- **Hệ thống đối tác / cộng tác viên** (Studio ảnh cưới, Wedding Planner).
- **Mở rộng thêm mẫu mới** theo quy trình [TAO-MAU-MOI.md](TAO-MAU-MOI.md) theo các đợt dưới đây. Kiểm thử thiết bị thật và nghiệm thu từng mẫu trước khi tính vào mốc phát hành.

## Lộ trình đề xuất lên 30

Sau đợt ba mẫu tiếp theo Biển Sớm. Đối chiếu activeThemeIds ở apps/web/src/lib/themes.ts với themes.generated.ts và tests/couple-flow.mjs. Có 24 ID, 7 lưu trữ và 17 lựa chọn tạo mới (7 Standard, 7 Premium, 3 VIP). Gộp ba hạng Giờ Lành còn 15 chủ đề. Đây là số trong mã nguồn, chưa xác nhận triển khai hoặc nghiệm thu toàn bộ.

Ưu tiên 30 chủ đề độc lập. Còn 15 hướng nếu giữ 15 chủ đề hiện có. Đổi màu, ảnh hoặc thêm hạng không tăng số chủ đề. Danh sách dưới đây để sàng lọc, phân hạng sau khi xem thiết kế. Nếu hướng yếu, thay trước khi sản xuất.

| Mốc chủ đề | Ứng viên | Câu hỏi để duyệt |
|---|---|---|
| 12 → 15 | Trắng Ngà, Cuộn Phim, Tiệc Dưới Tán Cây | Thiệp ít ảnh, bộ ảnh phóng sự và tiệc sân vườn có ba cách đọc riêng không? |
| 15 → 20 | Áo Dài, Bưu Thiếp Quê Nhà, Hồng Trắng, Đen Trắng, Lễ Đường | Che bìa và bỏ màu, có còn khác Mâm Quả, Phong Thư, Linh Lan, Tạp Chí Cưới và Dạ Yến không? |
| 20 → 25 | Vườn Cam, Thêu Tay, Gốm Men Lam, Rừng Thông, Sổ Lưu Niệm | Chất liệu, không gian và lời khách gửi có định hình phần thân không? Thêu Tay chỉ thử lại từ đầu. |
| 25 → 30 | Thiệp Nổi, Bản Đồ Hẹn Ước, Sân Nhà, Voan Lụa, Kính Màu | Dùng dữ liệu chọn mẫu và tạo thiệp để thay các hướng trùng hoặc thiếu nhu cầu. |

Duyệt ba mẫu mới bằng ảnh của các đôi khác nhau. Hỏi đôi cưới xem thiệp có đúng lễ của họ, ảnh có đẹp và họ có tự hào khi gửi cho gia đình không. Trắng Ngà cần đứng vững khi thiếu ảnh. Cuộn Phim giữ nền sáng, khung tối chỉ dùng để tôn ảnh. Tiệc Dưới Tán Cây đi từ đón khách ban ngày đến lời cảm ơn dưới đèn tối.

Đã tinh chỉnh hồi âm và lời chúc cho ba mẫu. Trắng Ngà dùng khung giấy đôi và dòng viết thư, Cuộn Phim dùng số mục cùng đường mực, Tiệc Dưới Tán Cây dùng nền xanh nhạt và khoảng viết rộng. Đã xem ảnh toàn trang Chromium, kiểm tra không tràn ngang ở 390px và 7 kiểm thử liên quan đạt. Chưa nghiệm thu Safari iOS và Zalo trên thiết bị thật.
Đợt Áo Dài, Hồng Trắng, Lễ Đường đang chờ duyệt trực quan. Có 20 lựa chọn tạo mới thuộc 18 chủ đề, 7 mã lưu trữ. Tạm phân Áo Dài và Lễ Đường Premium, Hồng Trắng Standard. Tái sử dụng ảnh theo yêu cầu. Tag bảng màu có tên hiện trên thẻ mẫu và tham gia tìm kiếm. Hiểu Anh Đào là Đào Xuân trong mã hiện tại, giảm hoa rơi từ 10 xuống 5 và nhánh che bìa trên điện thoại. Màu tím tối dành cho tiệc tối nếu phù hợp ảnh. Ba mẫu mới ưu tiên nền sáng.

Hoàn thiện đợt Áo Dài, Hồng Trắng, Lễ Đường. Lễ Đường dùng hai cánh mở trước ảnh, trục dọc nối nghi lễ, lịch đánh số, album vòm và phần kết cùng trục. Không thêm biểu tượng tôn giáo hoặc nội dung nghi lễ tự bịa. Áo Dài thêm phần lời chúc theo giấy in và chuyển động thông tin mừng cưới. Hồng Trắng giữ nét hoa và chuyển động mềm. Đã xem toàn trang Chromium 320/390/1440, kiểm thử liên quan đạt. Chưa nghiệm thu Safari iOS và Zalo thiết bị thật. Phân khúc vẫn là đề xuất trước khi khách duyệt.

Đợt tiếp theo đã dựng Bưu Thiếp Quê Nhà và Đen Trắng, xem hồ sơ REVIEW-POSTCARD-MONO.md. Tổng 22 lựa chọn từ 20 chủ đề trong mã, còn 10 hướng để đạt 30 chủ đề. Quyết định mới nhất thay các hạng thử nghiệm ở trên. Năm bản gần nhất đều Standard. Tổng 12 Standard, 7 Premium và 3 VIP. Xem AGENTS.md trước đợt tiếp theo.
