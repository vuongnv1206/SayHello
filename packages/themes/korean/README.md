# M16 · Korean · Dấu Sáp

## Rà lại bằng Source Inspector

[nguồn] wk-grain trên body::after dùng fractalNoise, ô 280 px và 8 vị trí mỗi 840 ms. Đã bổ sung lớp hạt không bắt chạm. [đo] Chrome 320/390/1440 nhận kr-grain và dừng khi tắt ✦. Đã thử lại mở và cuộn desktop sau lần đầu chờ quá hạn. Chưa kiểm chi phí trên máy thật.

Standard tạm thời. Mã công khai `korean`. [Nguồn](https://xitie.co/demo/korean/?to=An&case=7) · [Bố cục](basic/theme.js) · [Mỹ thuật](basic/theme.css) · Đường dẫn thử `/demo/korean/`.

## Cơ chế và mỹ thuật

[nguồn] Đọc HTML, templates/wedding-korean/style.css và render.js. Nhánh CSS có phong bì 76vw hoặc 46svh, cao 1,25 lần chiều rộng. Khổ ngang desktop cao 0,67. Nắp xoay 180° trong 980 ms từ 140 ms, hạ lớp tại 480 ms. Rút thư từ 600 ms trong 2,2 giây. Giữ dấu 900 ms.

[bản Việt] Chốt case=7, data-cover=edge. Ảnh viền thẳng trên giấy, tháng trước ngày. Desktop chia đôi, ảnh bên phải. Dùng Cormorant Garamond trong kho (Book) và Season cho tiếng Việt. Nắp gập và bóng cửa sổ bằng CSS, kéo bằng bindCoverPull. Chưa có mô phỏng giấy WebGL, chữ Xitie Serif và dòng phiên âm của nguồn. Giữ dấu cuối thiệp 900 ms chỉ phản hồi tại chỗ.

## Kiểm chứng

[đo] Ảnh ở 320 px rộng 272, cao 320. 390 px ảnh 342 × 572, y=112 nguồn và 113 bản Việt. 1440 px cùng x=756, y=72 và 540 × 756. Hàng tên y=682/683.

[đo] Đối chiếu nguồn và bản Việt trong Chromium ở 320 × 568, 390 × 844 và 1440 × 900. Kiểm tra chiều ngang trang, bìa, nội dung mở và tám ảnh album riêng. Ảnh minh họa từ kho dự án chỉ dùng cho demo. Khi không có ảnh đầu, theme giữ tên và thông tin lễ.

[đo] Mở ảnh đầu album tại 390 px, chuyển sang ảnh kế bằng phím mũi tên, thấy bộ đếm 3 / 10 gồm cả ảnh đầu và ảnh kết, đóng bằng Escape. Có hai liên kết chỉ đường ngoài và biểu mẫu hồi âm. Không gửi phản hồi.

Chưa đo sai lệch xuyên suốt từng khung, chưa kiểm lại lưu qua trình tạo, phản hồi tài khoản thật, Safari iOS và Zalo trên thiết bị. Chờ chủ dự án xem, chưa duyệt phát hành.
