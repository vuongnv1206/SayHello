# M05 · Lanna · Nâu Trầm

Standard tạm thời. Mã công khai `lanna`. [Nguồn](https://ecard.in.th/lanna) · [Bố cục](basic/theme.js) · [Mỹ thuật](basic/theme.css) · Đường dẫn thử `/demo/lanna/`.

## Cơ chế và mỹ thuật

[nguồn] HTML và assets/css/theme-lanna.css. Ảnh mở 100svh, vị trí tâm 42%, bóng ngang 88% → 62% → 12% và bóng chân 55%. Nội dung trượt 24 px và rõ dần trong 800 ms. Nguồn dùng LightGallery và thanh điều hướng.

[bản Việt] Mở trực tiếp. Thanh trên dẫn tới lời mời, lịch và hồi âm. Lối sau album trở lại mục lễ bằng liên kết nội trang. Dùng album chung của engine. Trên điện thoại tăng khoảng dưới nút hồi âm để tránh nút nhanh. Giữ nguyên độ đậm của chữ và chỉ trượt theo chiều dọc. Giữ địa điểm tĩnh. Màn ngang từ 4/3 nâng điểm ảnh lên 22% để phần đầu không bị cắt. Khác nguồn ở thanh dưới, họa tiết dệt và kiểu chữ Việt.

## Kiểm chứng

[đo] Đối chiếu nguồn và bản Việt trong Chromium ở 320 × 568, 390 × 844 và 1440 × 900. Kiểm tra chiều ngang trang, bìa, nội dung mở và tám ảnh album riêng. Ghi video bản Việt 390 px. Ảnh minh họa từ kho dự án chỉ dùng cho demo. Khi không có ảnh đầu, theme giữ tên và thông tin lễ.

[đo] Mở ảnh đầu album tại 390 px, chuyển sang ảnh kế bằng phím mũi tên, thấy bộ đếm 3 / 10 gồm cả ảnh đầu và ảnh kết, đóng bằng Escape. Có hai liên kết chỉ đường ngoài và biểu mẫu hồi âm. Không gửi phản hồi.

Chưa đo sai lệch từng khung, chưa kiểm lại lưu qua trình tạo, phản hồi tài khoản thật, Safari iOS và Zalo trên thiết bị. Chờ chủ dự án xem, chưa duyệt phát hành.
