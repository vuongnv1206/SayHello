# M18 · Sao Rơi Đúng Hẹn

Mã công khai `sao-roi`. Standard tạm thời. [Trao Thiệp TC41](https://traothiep.vn/i/demo/tc41-sao-roi-dung-hen) · [Mã](basic/theme.js) · [Mỹ thuật](basic/theme.css) · `/demo/sao-roi/`.

[nguồn] FallingStarWeddingInvitation. Khổ 480 px. Great Vibes và Cormorant Garamond. Canvas tạo 240 hạt quanh tên, sao rơi từ −6% đến 88% chiều cao trong 1.050 ms theo hàm smoothstep. Bìa mờ từ 62% của 1.700 ms, chữ lùi 26 px và nhòe 7 px. Giữ quỹ đạo ảnh tròn, chân dung nối sao, ngày sáng và album lưới.

Bản Việt dùng tranh sẵn có, nền sao CSS và canvas khi mở. Giới hạn mật độ điểm ảnh ở 2, dừng khi bỏ qua. Khi giảm chuyển động hoặc thiếu canvas vẫn mở được. Chưa thử máy thật, Zalo và gửi hồi âm thật.

Chromium 320, 390, 1440 px, chặn tài nguyên ngoài. Thử mở, bỏ qua, mở thẳng, lite kèm giảm chuyển động và tên khách dài. Kiểm tra 8 ảnh lưới, phóng ảnh, hỏi đáp và thông tin nhanh. Tại 320 × 568, giả lập không có canvas vẫn mở được, một ảnh chiếm trọn 276 px lưới. Sau chỉnh sửa hàng chỉ đường kết thúc ở 501,7 px, nút thông tin bắt đầu ở 506,1 px.

## Đối chiếu chuyển động và phần mở rộng

[Tham chiếu M18](https://traothiep.vn/i/demo/tc41-sao-roi-dung-hen). Sửa vòng quỹ đạo từ 38 thành 46 giây, thêm nhịp quầng sáng 6 giây và bóng quanh ảnh 5 giây. Tự vẽ nhóm sao nối phía trên tên ở lời kết. Giữ lưới xem hết ảnh thay cho ô đếm ảnh còn lại. Xem [phạm vi kiểm tra chung](../../../docs/STATUS.md#rà-28-mẫu).
