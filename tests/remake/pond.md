# Đầm Sen · Từ bình minh đến trăng lên

Chúng mình muốn mời người thân đi cùng hai đứa từ lễ sáng đến tiệc chiều. Khách có thể chọn đúng buổi và xem đường đi mà không chờ hoạt cảnh.

## Sàng lọc

Ảnh test-results/review5.jpg theo thứ tự Đầm Sen, Hộp Nhẫn, Khăn Voan, Tháp Ly và Trầu Cau. Giữ Đầm Sen vì có thể dùng thời điểm trong ngày để kể chuyện. Gác Hộp Nhẫn và Khăn Voan vì thân thiệp xoay quanh đồ trang sức, Tháp Ly vì nhấn mạnh tiệc tối hơn nghi lễ hai nhà, Trầu Cau vì trùng hướng gia tiên của Mâm Quả. Các mã cũ vẫn phục vụ thiệp đã lưu.

| Trục | Đầm Sen | Sơn Mài VIP |
|---|---|---|
| Vật liệu | Màu nước | Thếp vàng |
| Nguồn sáng | Bình minh đến trăng | Trăng vàng |
| Chân dung | Hai người trên thuyền | Cận cảnh |
| Bìa | Gợn nước | Nền son |
| Ngày | Mặt trời trên hồ | Lịch tuần |
| Album | Chuyển từ nắng sang đêm | Viền kim loại |
| Hồi âm | Vệt trăng và dấu chọn | Song ngư |
| Kết | Hồ tĩnh | Đôi người bên hồ |

[Tranh mới](../../packages/themes/dam-sen/dam-sen.webp) tạo qua ImageGen riêng cho bản thử, dùng cảnh trên cho bìa, giữ trăng ở đoạn kết. [Album](../../packages/standard-kit/assets/) và [sen](../../packages/themes/dam-sen/art/) dùng lại từ dự án, chưa xác minh giấy phép phát hành ngoài kho. Bìa tràn giữ được thuyền và hoa, phương án lụa tròn thu nhỏ người, vòm xanh làm cảnh sáng tối đột ngột. So test-results/pond-options.jpg.

## Sáu khung

1. Tên và ngày trên bình minh, gợn nhẹ 4 giây.
2. Chạm mở, mặt nước lan 980 ms. Xem ngay hoặc chạm lần hai để bỏ qua.
3. Nét sen và hai họ hiện theo cuộn, có đường tắt tới giờ lễ.
4. Ngày như mặt trời lên, ba buổi trên cùng trục giờ.
5. Album chuyển ánh sáng, phản chiếu trăng dẫn tới hồi âm.
6. Lời chúc giấy sáng rồi trăng đầy trên hồ. Giảm chuyển động giữ mọi thông tin tĩnh.

## Kiểm định

Sau khi sync engine, chạy node tests/theme-review.mjs --serve dam-sen-v2 và xem /demo/dam-sen-v2/. Các bìa thử chỉ còn trong ảnh so sánh.
Chromium 320 và 390 px với nội dung mặc định, dài, trống, ảnh lặp và nhà gái trước. Không tràn trang. Vòng nước trang trí vượt khung số ngày 10px. Chạm đúp khi tải tranh trễ 850ms mở được thiệp. Tên nhập giữ lại sau khi đóng tab bản đồ mô phỏng. So thân bỏ màu trong test-results/ds-compare.jpg, bản cũ và hai chiều rộng đã chuẩn hóa chiều cao. Cảnh trăng lặp đã sửa bằng cách chỉ lấy mặt nước cho hồi âm. Cần kiểm chứng thêm với ảnh khách, Safari, Zalo, lưu thật. Đã tích hợp bản V2 riêng cho hạng Premium.

## Lần duyệt 2

Giữ nguyên tranh. Thêm dải tuần bắt đầu thứ Hai khi các lễ cùng ngày và cùng dòng âm lịch. Ngày khác nhau hiện bên từng mốc. Đã kiểm tra ngày 24/10/2027, lịch hai ngày, năm nhuận 29/02/2028 và tuần chuyển tháng. Giờ chiều dùng mực xanh, giờ sáng dùng mực son.

Từng đèn sen có thể mở bằng bàn phím hoặc chạm để xem đúng tài khoản. Kiểm tra hai mã QR nằm trọn vùng nhìn ở 320×568 và 390×844 với chế độ giảm chuyển động. Dữ liệu tài khoản là dữ liệu demo. Chưa thử chuyển khoản.

Gợn nước khi chạm mở, vệt nắng, nét hoa và chuyển động của album theo cuộn. Các cánh sen mở trên nền đêm, kết bằng ánh trăng thay đổi nhẹ. Ảnh ghép tắt chuyển động và ẩn điều khiển nổi. Video Chromium không tiếng, không gửi biểu mẫu.
