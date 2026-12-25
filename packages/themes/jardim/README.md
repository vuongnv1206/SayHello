# M06 · Jardim · Vườn Nhỏ

## Rà lại bằng Source Inspector

[nguồn] iv-j-breeze và iv-j-part tách ba lớp trước, giữa, sau từ 1,16 / 1,22 / 1,28 giây. Dùng lại nhành SVG của bản Việt, vị trí theo khung màn hình, giữ huy hiệu và độ mờ đầu 8 px trên điện thoại, 10 px trên desktop. [đo] Chrome 320/390/1440 chạy jd-breeze và jd-part. Đã che chữ lộ sau bìa và cho lá vượt khung SVG, xem lại tại 390 px. Họa tiết không trùng nguồn.

Standard tạm thời. Mã công khai `jardim`. [Nguồn](https://amorei.com.br/exemplo-de-convite/jardim) · [Bố cục](basic/theme.js) · [Mỹ thuật](basic/theme.css) · Đường dẫn thử `/demo/jardim/`.

## Cơ chế và mỹ thuật

[nguồn] HTML và CSS của trang Amorei. Khổ 1080 × 1350, ảnh 820 × 600 bo 16 / 344 px xen kẽ. Chu kỳ 3,1 giây, huy hiệu vào 550 ms và tan từ 1,3 giây. Thiệp rõ dần từ 1,45 giây, ảnh 1,6 giây, tên 1,95 giây. Desktop trễ thêm 50 ms.

[bản Việt] Fraunces và Lora. Giữ chữ đầu ở trên thẻ và lặp tên ở phần thông tin, chuyển từ một sang hai cột. Dùng SVG lá vẽ riêng. Thẻ tự hiện sau khi engine khởi tạo, chạm để vào thẳng. Chưa có bướm bay hay ghi nhớ trạng thái mở.

## Kiểm chứng

[đo] Ở 390 px, thẻ nguồn và Việt x=20, y=86, 350 × 438. Ảnh lần lượt 266 × 194 và 266 × 195. Tại 320 px, thẻ 280 × 350. Dòng tên điều chỉnh theo khoảng trống dành cho tiếng Việt.

[đo] Đối chiếu nguồn và bản Việt trong Chromium ở 320 × 568, 390 × 844 và 1440 × 900. Kiểm tra chiều ngang trang, bìa, nội dung mở và tám ảnh album riêng. Ảnh minh họa từ kho dự án chỉ dùng cho demo. Khi không có ảnh đầu, theme giữ tên và thông tin lễ.

[đo] Mở ảnh đầu album tại 390 px, chuyển sang ảnh kế bằng phím mũi tên, thấy bộ đếm 3 / 10 gồm cả ảnh đầu và ảnh kết, đóng bằng Escape. Có hai liên kết chỉ đường ngoài và biểu mẫu hồi âm. Không gửi phản hồi.

Chưa đo sai lệch xuyên suốt từng khung, chưa kiểm lại lưu qua trình tạo, phản hồi tài khoản thật, Safari iOS và Zalo trên thiết bị. Chờ chủ dự án xem, chưa duyệt phát hành.
