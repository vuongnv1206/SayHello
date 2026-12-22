# Giờ Lành VIP · Nhật Quang

Bản thử độc lập trong packages/themes/gio-lanh/nhat-quang. Tên làm việc. Chủ đề dẫn bằng buổi lễ khách chọn. Bản Premium vẫn ưu tiên đọc lời mời trước khi chọn giờ. Nhật Quang cho khách xem giờ và địa điểm ngay sau một chạm.

| Cảnh | Trải nghiệm | Khi giảm chuyển động |
|---|---|---|
| Bìa | Ảnh đôi tròn, ngày mời của khách và đốm nắng trên quỹ đạo | Giữ chân dung và ngày |
| Mở | Chân dung thu về đúng điểm mặt trời của giờ mời trong 1,32 giây, để lộ lịch bên dưới | Vào lịch trực tiếp |
| Giờ và nơi | Chọn buổi để dịch mặt trời, thay sắc trời, giờ, chỉ đường, lịch và lời hẹn | Hiện đúng thông tin tức thời |
| Hai họ | Lời mời đích danh, chân dung mở từ vòm theo chiều cuộn | Giữ ảnh tĩnh và đủ tên |
| Album | Dải ngang tự bắt vị trí, ảnh nhỏ, mốc sáng theo vị trí cuộn, mở ảnh lớn | Cuộn thủ công, chọn thẳng |
| Hồi âm | Nhắc lại buổi đang xem. Quyền xác nhận một hay nhiều buổi vẫn thuộc về khách | Không đổi trạng thái nhập |
| Kết | Lời chúc lật trang, ảnh cuối và vị trí mặt trời gắn với giờ đã chọn | Lật tức thời, giữ lời hẹn |

Sắc trời là cách diễn giải buổi lễ, không tính giờ mặt trời thật. Khi chuyển buổi chỉ đổi phần xem trước. Lịch tháng và đếm ngược dùng ngày cưới chính. Nếu các buổi ở hai ngày khác nhau, cần đánh giá lại cách ghi nhãn. Chưa duyệt đưa vào danh mục.

## Kiểm tra cục bộ

PowerShell với Node 24, đặt CHROMIUM_PATH nếu cần.

~~~powershell
node apps/web/scripts/sync-engine.mjs
$env:REVIEW_PORT = 46048
node tests/theme-review.mjs --serve gio-lanh gio-lanh-vip gio-lanh-nhat-quang
~~~

Chạy node tests/solar-review.mjs ở cửa sổ khác. Dùng đường dẫn /demo/gio-lanh-nhat-quang/ và thử thêm ?n=nha-gai, ?fixture=common, ?fixture=empty, ?fixture=long.

Đã xem bản Chromium 320, 390, 1440 px, gồm dữ liệu trống và tên dài. Kiểm tra thay ba buổi, bộ lọc họ nhà gái, giữ nguyên các ô xác nhận, nhảy đến ảnh cuối, mở ảnh lớn, mở khung QR, gửi phản hồi và lời chúc demo. Không xác thực giao dịch, chưa đo hiệu năng thiết bị thật.
