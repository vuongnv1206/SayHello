# Hai phiên bản VIP trong trình tạo thiệp

Hai mã mới thay hai lựa chọn VIP cùng chủ đề khi tạo mới. Mã đã lưu và bảng giá giữ nguyên. Bản nháp trình duyệt và đường dẫn chọn mẫu cũ chuyển sang lựa chọn mới. Bộ sưu tập có 28 lựa chọn từ 23 chủ đề, 12 mã lưu trữ.

| Cảnh | Thiệp Nổi · Ảnh đôi | Giờ Lành · Nhật Quang |
|---|---|---|
| Nhận thiệp | Chân dung trên lớp giấy có hai cánh, dùng chữ cái khi không có ảnh | Ảnh tròn nằm trên quỹ đạo, ngày theo nhóm khách |
| Mở | Hai cánh mở, ảnh dựng lên trên bản lề dưới và hạ vào đúng khung lời mời trong 1,58 giây | Chân dung thu về vị trí mặt trời trên cung giờ trong 1,32 giây |
| Lời mời và gia đình | Hai chân dung mở theo hai phía nếp gấp | Lời mời, chân dung xen kẽ, ảnh chung theo chiều cuộn |
| Album | Kéo ngang trên ảnh, cuộn trackpad hoặc chọn ảnh nhỏ. Chạm để phóng lớn | Vuốt ảnh màu, dải ảnh nhỏ theo vị trí, chỉ số và chú thích. Bỏ dải khi chỉ có một ảnh |
| Lịch và hồi âm | Thời gian và nơi mời trên phiếu giấy ngay trước form | Chọn buổi lễ cập nhật ánh sáng, địa điểm, lịch, đếm ngược và lời hẹn. Không thay lựa chọn RSVP |
| Cuối thiệp | Sổ lời chúc, trang đôi mở theo cuộn khi có ít nhất bốn ảnh album, ảnh kết | Giờ đang chọn ở sổ chúc, cảnh chiều và lời cảm ơn |

Dùng ?open=1 để bỏ qua bìa. Giảm chuyển động giữ nội dung tĩnh. Thiệp Nổi phù hợp bộ ảnh có nhiều khung hình, Giờ Lành phù hợp khách có nhiều buổi lễ. Với một lễ hoặc ít ảnh, giá trị của tương tác giảm. Cần đối chiếu ảnh thật, iOS và Zalo, nhất là ảnh ngang ở bìa tròn và cử chỉ kéo trên màn hình nhỏ.

## Kiểm tra lại

Đồng bộ bằng node apps/web/scripts/sync-engine.mjs rồi build Next production. Chạy trong PowerShell tại gốc repo, với Chrome và Node 24.

~~~powershell
$env:VIP_ONLY='1'
node tests/edition-save.mjs
$env:REVIEW_PORT=46109
node tests/theme-review.mjs --serve thiep-noi-anh-vip gio-lanh-nhat-quang
~~~

Cửa sổ khác đặt REVIEW_URL thành http://127.0.0.1:46109 rồi chạy node tests/relief-review.mjs và node tests/solar-review.mjs.

Đã tạo, lưu và mở lại hai thiệp trên Postgres tạm, đăng nhập giả lập, khách dùng phiên riêng. Hai lễ ngày 24/10 và 06/11. Đã kiểm tra đổi lịch, đích đếm ngược, nơi đón khách và trạng thái hai ô hồi âm. Đã xem toàn trang, video ghép từ khung hình, thử 320 px tên dài hoặc thiếu ảnh, 390 px và 1440 px hai ảnh trên Chromium. Đã giảm nhiễu lớp giấy trên phiếu hồi âm sau lượt xem đầu. Bằng chứng cục bộ trong test-results gồm VIP.mp4, saved-thiep-noi-anh-vip.png và saved-gio-lanh-nhat-quang.png. Chưa thử thanh toán thật hay triển khai production.
