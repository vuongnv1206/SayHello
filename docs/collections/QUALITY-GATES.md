# Biên bản nghiệm thu
Đối với mọi hạng, đối chiếu từng phối màu ở bìa, thân và kết. Đọc liền mạch bản có và không có chuyện đôi cưới. Thử album 0/1/nhiều ảnh, bấm và vuốt, phóng to, quay về vị trí cũ, dừng khi tương tác. Quay video chuyển động bình thường và giảm chuyển động. So với bản đang bán trước khi thay.
Ghi mẫu, phiên bản, thiết bị, dữ liệu, ảnh, video, liên kết bản chạy, người đánh giá và lỗi cần kiểm lại. Chưa xem thì để trống.

Chấm mỹ thuật /20, bố cục và chữ /15, bản sắc /15, hợp lễ cưới /10, xuyên suốt /10, thay ảnh /10, chuyển động /10, dễ dùng /5, hiệu năng và tương thích /5. Ngưỡng Standard 85, Premium 90, VIP 95. Lỗi thẩm mỹ nghiêm trọng, sai thông tin, khó dùng hoặc trùng là điểm dừng. Cần đánh giá của người thật cùng bằng chứng trực quan.

Đối chiếu chủ đề, vật liệu, bìa, chữ, thân, ảnh, tương tác, nhịp. Nêu ít nhất ba khác biệt đáng kể, có bố cục, kể chuyện hoặc tương tác. Thử che tên mẫu, đen trắng và bỏ bìa. Gộp biến thể nếu không phân biệt được.

Thử ảnh sáng, tối, ngang, dọc, ít, thiếu, tên Việt và địa chỉ dài, một và nhiều lễ, báo hỷ. Kiểm tra mặt người, tràn ngang, đọc giờ, bản đồ, RSVP và lời cảm ơn ở màn hình nhỏ, Chrome, Safari, Zalo, mạng chậm và giảm chuyển động. Không gửi dữ liệu thử vào thiệp thật.

Với Node 24 và Chromium hoặc CHROMIUM_PATH, chạy từ gốc repo. Dùng thư mục mới cho mỗi lần chụp.

```sh
node tests/theme-review.mjs --capture test-results/collection-v1
node tests/collection-board.mjs test-results/collection-v1
node tests/theme-review.mjs --capture test-results/collection-v2
node tests/collection-board.mjs test-results/collection-v2 test-results/collection-v1
```

Mở index.html trong thư mục mới. Bảng dùng ảnh 390px. Kiểm tra thêm ảnh 320 và 1440 trực tiếp. Tỷ lệ pixel đổi chỉ để tìm vùng cần xem, không suy ra điểm chất lượng.
