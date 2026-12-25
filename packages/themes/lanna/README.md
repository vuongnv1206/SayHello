# M05 · Lanna · Nâu Trầm

Standard tạm thời. Mã công khai `lanna`. [Nguồn](https://ecard.in.th/lanna) · [Bố cục](basic/theme.js) · [Mỹ thuật](basic/theme.css) · Đường dẫn thử `/demo/lanna/`.

## Cơ chế và mỹ thuật

[nguồn] HTML và assets/css/theme-lanna.css. Ảnh mở 100svh, vị trí tâm 42%, bóng ngang 88% → 62% → 12% và bóng chân 55%. Nội dung trượt 24 px và rõ dần trong 800 ms. Nguồn dùng LightGallery và thanh điều hướng.

[bản Việt] Lobster cho tên, Charmonman cho dấu & và lời hẹn, Sarabun cho thân bài, Bai Jamjuree cho điều hướng. Dùng nền ảnh phủ tối và hai dòng tên. Thanh nhỏ giữ liên kết lễ và hồi âm. Không có menu đầy đủ hay thanh năm mục như nguồn.

## Kiểm chứng

[đo] Tại 390 px, nguồn dùng tên 50,7 px, khối cao 116 px. Tại 1440 px, cỡ 99,2 px và khối cao 228 px. Bản Việt đo cùng hai chiều cao. Ảnh demo có bố cục khác, không thể lấy cùng điểm nhấn gương mặt.

[đo] Đối chiếu nguồn và bản Việt trong Chromium ở 320 × 568, 390 × 844 và 1440 × 900. Kiểm tra chiều ngang trang, bìa, nội dung mở và tám ảnh album riêng. Ảnh minh họa từ kho dự án chỉ dùng cho demo. Khi không có ảnh đầu, theme giữ tên và thông tin lễ.

[đo] Mở ảnh đầu album tại 390 px, chuyển sang ảnh kế bằng phím mũi tên, thấy bộ đếm 3 / 10 gồm cả ảnh đầu và ảnh kết, đóng bằng Escape. Có hai liên kết chỉ đường ngoài và biểu mẫu hồi âm. Không gửi phản hồi.

Chưa đo sai lệch xuyên suốt từng khung, chưa kiểm lại lưu qua trình tạo, phản hồi tài khoản thật, Safari iOS và Zalo trên thiết bị. Chờ chủ dự án xem, chưa duyệt phát hành.
