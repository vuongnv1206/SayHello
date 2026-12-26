# M19 · Mộc Bản Trao Duyên

Mã công khai `moc-ban`. Standard tạm thời. [Trao Thiệp TC26](https://traothiep.vn/i/demo/tc26-moc-ban-trao-duyen) · [Mã](basic/theme.js) · [Mỹ thuật](basic/theme.css) · `/demo/moc-ban/`.

[nguồn] WoodblockWeddingInvitation. Khổ 480 px, Phudu, Lora, Charm và EB Garamond. Ván 96 × 94 px nghiêng −6°, bản in 86 × 84 px nghiêng 5°. Ván nâng 5 px theo nhịp 3,4 giây. Khi mở, ván trượt 48 × 20 px và co còn 92% trong 550 ms, bản in nở 112% sau 300 ms. Nội dung nâng 34 px, bìa mờ từ 620 ms, kết thúc sau một giây.

Bản Việt dựng lại vân gỗ và giấy bằng CSS, đôi chim SVG, nét Hỷ dùng chung với Bút Nghiên. Tranh demo sẵn có. Nhãn lớn hơn nguồn, ẩn dòng phụ ở màn thấp, giữ lối tắt và hồi âm. Chưa thử máy thật, Zalo và gửi phản hồi thật.

Đã thử Chromium 320, 390, 1440 px, mở thường, mở thẳng, bỏ qua ở lite kèm giảm chuyển động, khách tên dài và chặn tài nguyên ngoài. Tại 390 px đã thử lối tắt, hỏi đáp và phóng ảnh. Sau 600 ms, ma trận của ván có tỉ lệ 0,92 và độ dịch (48,20). Đã kiểm hồi quy nét Hỷ ở M12.

## I02

[nguồn] WeddingAlbum, kiểu stack của TC26. Tối đa 9 ảnh, bước ngang 42 px và bước dọc 9 px theo khoảng cách tới tâm. Giữ góc xoay riêng từng tấm, độ mờ, tỉ lệ, bóng và nhịp nâng 220 ms. Ở màn hình đến 560 px, ảnh rộng tối đa 210 px. Ảnh đơn trình bày phẳng. Dải chọn ảnh khuất và đồng bộ khi đóng trình xem dùng cơ chế của engine, độc lập với dải ảnh Giờ Lành.

[đo] 320, 390, 1440 px đều mở đúng tấm 2, 5, 7. Tại 320 px chọn tấm 8, rồi tấm 1, vuốt sang 2, mở và chuyển tới 3, đóng vẫn chọn 3. Thử 0, 1, 2, 15 ảnh. Với 15 ảnh có 9 tấm trong quạt, 15 nút thật và chọn được tấm cuối.

## Đối chiếu chuyển động và phần mở rộng

[Tham chiếu M19](https://traothiep.vn/i/demo/tc26-moc-ban-trao-duyen). So mộc bản nổi 3,4 giây, nâng 700 ms, ép dấu 550 ms. Thêm thứ tự buổi kiểu dấu khắc, viền dọc cho lịch và phiếu. Giữ quạt ảnh I02 thay cho dải ảnh chung. Xem [phạm vi kiểm tra chung](../../../docs/STATUS.md#rà-28-mẫu).
