# M04 · Hiyori A · Vòm Hoa

Standard tạm thời. Mã công khai `hiyori-a`. [Nguồn](https://wedding.knittinghiyori.com/a/?photo) · [Bố cục](basic/theme.js) · [Mỹ thuật](basic/theme.css) · Đường dẫn thử `/demo/hiyori-a/`.

## Cơ chế và mỹ thuật

[nguồn] HTML, CSS và JS nội tuyến. Phong bì rộng min(320px, 84vw), lơ lửng 3,2 giây. Dấu thu trong 450 ms. Nắp trước co trục Y ở 250 ms, mặt sau mở ở 630 ms, mỗi mặt 380 ms. Thư lên 96 px từ 750 ms trong một giây. Bìa tan từ 1650 ms, gỡ ở 3000 ms. Khung ảnh nguồn 200 × 394.

[bản Việt] Caveat cho lời chào và chữ Anh, LXGW WenKai TC với Season dự phòng. Giữ vùng tên cao 48–66 px, giảm cỡ theo độ dài tên Việt. Ảnh dọc trong vòm 200 × 394 trên hệ 400 × 512, ảnh ngang dùng contain. Hoa SVG riêng, mây và cánh hoa CSS trong vùng đầu. Chưa có bộ đổi màu và chuyển động canvas toàn trang của nguồn.

## Kiểm chứng

[đo] Chạm phong bì tại t=0, so thêm ở 1100, 2300 và 4800 ms. Bắt đầu vẽ vòm từ 1850 ms cộng trễ từng nét, tên bật cách nhau 80 ms. 390 px, hàng tên bắt đầu y=104 ở cả hai, cao 60 px nguồn và 59 px bản Việt. Ảnh Việt x=98, y=254, 195 × 384. 1440 px, hàng tên y=144/145, cao 66 px. Khác nét vẽ và độ đậm màu chữ.

[đo] Đối chiếu nguồn và bản Việt trong Chromium ở 320 × 568, 390 × 844 và 1440 × 900. Kiểm tra chiều ngang trang, bìa, nội dung mở và tám ảnh album riêng. Ảnh minh họa từ kho dự án chỉ dùng cho demo. Khi không có ảnh đầu, theme giữ tên và thông tin lễ.

[đo] Mở ảnh đầu album tại 390 px, chuyển sang ảnh kế bằng phím mũi tên, thấy bộ đếm 3 / 10 gồm cả ảnh đầu và ảnh kết, đóng bằng Escape. Có hai liên kết chỉ đường ngoài và biểu mẫu hồi âm. Không gửi phản hồi.

Chưa đo sai lệch xuyên suốt từng khung, chưa kiểm lại lưu qua trình tạo, phản hồi tài khoản thật, Safari iOS và Zalo trên thiết bị. Chờ chủ dự án xem, chưa duyệt phát hành.
