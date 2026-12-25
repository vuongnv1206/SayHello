# M01 · VOWS

## Rà chuyển động từng đoạn · 25/12/2026

Xitie case 2. Bìa gốc hé góc dưới bên phải trong lúc vuốt, chữ tên báo di chuyển riêng khỏi giấy. Trước đây bản Việt chỉ lật khi thả. [Kéo dở](review/motion-drag.webp) để kiểm góc giấy, thả ngắn để khép. Đã tách chữ VOWS khỏi mười dải giấy, đo điểm đích trước khi bay và chỉnh tốc độ lật. Các dòng bìa hiện lệch nhịp, ảnh tiến gần nhẹ trong 14 giây. Khi cuộn, đầu mục, ảnh, lịch, địa điểm và phiếu hồi âm hiện theo vùng nhìn. Thử chuyển mốc năm, mở thư, chọn họa tiết và đóng dấu bằng Enter. Vẫn dùng mã vạch riêng, khung ảnh và độ cong giấy xấp xỉ. Địa chỉ dẫn ra bản đồ ngoài.

Chrome 390 × 844 · [Trong lúc mở](review/motion-open.webp) · [Sau mở](review/motion-hero.webp) · [Album](review/motion-album.webp) · [Hồi âm](review/motion-rsvp.webp) · [Cảm ơn](review/motion-cam-on.webp). Ảnh chụp bản Việt. [Phạm vi kiểm tra và giới hạn](../../../docs/STATUS.md). Các ghi chú dưới đây thuộc lần dựng trước.


[Demo tiếng Việt](http://127.0.0.1:3000/demo/vows/?k=An) · [Tạo thiệp](http://127.0.0.1:3000/tao-thiep/?mau=vows) · [Xitie](https://xitie.co/demo/?to=An) · [Case 2](https://xitie.co/demo/?to=An&case=2) · [Kho](../../../docs/san-xuat/KHO.md)

Đã đối chiếu lại ngày 24/12/2026 ở Chrome desktop và mô phỏng điện thoại. Mã công khai `vows`. Hạng `basic`, chủ dự án đã chốt bản chạy. [Mã nguồn](basic/theme.js) · [Bố cục và chuyển động](basic/theme.css) · [Dữ liệu demo](basic/demo.js) · [Kiểm thử](test/contract.test.js). Các ảnh trong thư mục review ghi lại vòng cũ trước khi làm lại desktop.

## Quan sát và lựa chọn

Trang nguồn chọn nội dung khác nhau giữa các lượt. Dùng case 2 để so cùng bố cục ở 390 × 844 và 1440 × 900, từ thao tác lật giấy, khung phóng ảnh đến dấu độc giả. Bản Việt giữ một bộ dữ liệu mẫu, tranh từ kho dự án, chữ Việt và SVG tự dựng. Không nhập ảnh hay mã của Xitie. Cùng một mặt bìa có ba cách đặt nội dung theo dữ liệu, gồm ảnh phủ trang, tách ảnh khỏi tên dài và nền ô liu khi thiếu ảnh.

| Phần | Bản Việt và cách thử |
|---|---|
| Bìa ngoài | Chạm, vuốt lên hoặc lăn chuột. Dải giấy nối theo góc xoay với bóng gáy. Kiểm chữ giữa trang, mã vạch góc phải và nút bỏ qua. Thời gian 820 ms. |
| Bìa ảnh | Tên báo ở giữa phía trên. Tên đôi cưới nằm dưới bên trái trên web, giữa màn hình trên điện thoại. Thông tin nhanh giữ đường tới lịch, chỉ đường và hồi âm. |
| Câu chuyện | Từ 760 px, tiêu đề bám bên trái. Thước năm bám đầu cột phải, đổi khi cuộn và cho chọn năm. Mốc cuối dùng chữ số lớn. Có thể nhập số ảnh cho từng mốc, tính từ 1. Ảnh bìa và kết ưu tiên, sau đó đến mốc đầu chọn ảnh ấy. Kiểm lại khi đổi thứ tự album. |
| Album | Khung đầu, khung lệch bên, ảnh giữa và ảnh tràn trang. Ở desktop đo được chiều rộng 572/398/657/1440 px so với nguồn 571/397/659/1440. Ở 390 px tương ứng 350/228/228/390, hai ảnh giữa chồng mép. Ảnh trượt nhẹ trong cửa sổ khi trình duyệt hỗ trợ. Chạm xem nguyên ảnh bằng engine. Demo có 8 ảnh trong chương và 3 ảnh ở các mốc. |
| Ngày cưới | Gom sự kiện cùng ngày vào một lịch có tim, giữ lọc nhóm khách. Google Calendar, tệp .ics, lịch trình bổ sung và hai gia đình theo dữ liệu. |
| Địa điểm và phụ lục | Mở chỉ đường ngoài trang. Lưu ý cho khách và giấy cào đóng sáp có nút mở ngay. Lời nhắn nằm trong HTML, ai có liên kết đều đọc được. Mẫu cũ có trường trang phục, vẫn đọc được dữ liệu cũ và ẩn phần đó trong demo. |
| Hồi âm | Nền ô liu, mép phiếu đục lỗ, hạn trả lời và câu hỏi thiệp giấy tùy chọn. Dùng chung cách ghi lựa chọn vào ghi chú của Exhibit. Không tự gửi khi khách chỉ chọn câu trả lời. |
| Kết | Lời chúc, cảm ơn, bó hoa, thông tin số báo, chọn một trong năm hình và giữ 650 ms để đóng dấu. Dùng bàn phím hoặc chế độ tĩnh có thể kích hoạt ngay. Liên hệ cuối trang chỉ xuất hiện khi chủ thiệp cung cấp. |

## Kiểm chứng

- Màn hình 320 × 568, 390 × 844 và 1440 × 900. Kiểm tra khung ảnh không tràn ngang, tên dài không ảnh, thước sáu năm, mở ảnh, mở thư và đóng dấu.
- Đã thử lite, giảm chuyển động và công tắc hiệu ứng. Bìa mở trực tiếp khi tắt hiệu ứng. Các mục vẫn đọc được khi không có chuyển động.
- Đã kiểm tra API xem thử và FormData thiệp giấy không gửi thật. Thử 0/1/3/8/15 ảnh trong kiểm thử hợp đồng. Cần kiểm tra tài khoản lưu thật, ảnh khách có chủ thể sát mép, Safari, Zalo và máy yếu trước phát hành.
