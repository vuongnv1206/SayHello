# M16 · Korean · Dấu Sáp

Standard tạm thời. Mã công khai `korean`. [Nguồn](https://xitie.co/demo/korean/?to=%E6%B7%91%E8%8A%AC%E9%98%BF%E5%A7%A8) · [Bố cục](basic/theme.js) · [Mỹ thuật](basic/theme.css) · Đường dẫn thử `/demo/korean/`.

## Cơ chế và mỹ thuật

[nguồn] Đọc HTML, templates/wedding-korean/style.css và render.js. Nhánh CSS có phong bì 76vw hoặc 46svh, cao 1,25 lần chiều rộng. Khổ ngang desktop cao 0,67. Nắp xoay 180° trong 980 ms từ 140 ms, hạ lớp tại 480 ms. Rút thư từ 600 ms trong 2,2 giây. Giữ dấu 900 ms.

[bản Việt] Chạm hoặc kéo lên bằng bindCoverPull. Sáp và bóng cửa sổ dựng CSS thay cho bộ ảnh nguồn. Dùng nhánh CSS, chưa dựng nhánh WebGL, độ cong và kết cấu giấy khác mẫu gốc. Lịch tháng và danh sách lễ theo chiều dọc. Giữ dấu cuối thư bằng bindHoldAction, chỉ phản hồi tại chỗ, không gửi RSVP hoặc ghi dữ liệu.

## Kiểm chứng

[đo] Đối chiếu nguồn và bản Việt trong Chromium ở 320 × 568, 390 × 844 và 1440 × 900. Kiểm tra chiều ngang trang, bìa, nội dung mở và tám ảnh album riêng. Ghi video bản Việt 390 px. Ảnh minh họa từ kho dự án chỉ dùng cho demo. Khi không có ảnh đầu, theme giữ tên và thông tin lễ.

[đo] Mở ảnh đầu album tại 390 px, chuyển sang ảnh kế bằng phím mũi tên, thấy bộ đếm 3 / 10 gồm cả ảnh đầu và ảnh kết, đóng bằng Escape. Có hai liên kết chỉ đường ngoài và biểu mẫu hồi âm. Không gửi phản hồi.

Chưa đo sai lệch từng khung, chưa kiểm lại lưu qua trình tạo, phản hồi tài khoản thật, Safari iOS và Zalo trên thiết bị. Chờ chủ dự án xem, chưa duyệt phát hành.
