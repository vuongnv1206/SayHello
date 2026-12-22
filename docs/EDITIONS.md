# Tám bản thử từ Lễ Đường đến Đầm Sen

## Quyết định sau khi so toàn trang

| Bản | Quyết định và lý do |
|---|---|
| Sắc Ảnh | Standard phổ biến. Ảnh màu, bốn nền sáng, album vuốt ngang, chú thích có sẵn của khách. Mã nội bộ den-trang-bac. |
| Cuộn Phim · Bản in | Thay bản Cuộn Phim khi tạo mới. Người xem chọn ảnh kết trong lần xem của mình. |
| Dưới Tán Cây · Chạng vạng | Thay bản sân vườn khi tạo mới. Nhịp sáng thay đổi từ ảnh đôi đến hồi âm và lời kết. |
| Tạp Chí Cưới · Ấn phẩm | Thêm Premium bên cạnh Standard. Mục lục dẫn tới từng phần, dàn ảnh theo trang, hỗ trợ chú thích. |
| Lễ Đường · Chương trình lễ | Giữ thử nghiệm. Lịch đánh số hữu ích khi có nhiều lễ, với một lễ thì giá trị thêm còn ít. |
| Hồng Thiệp · Song Hỷ | Giữ thử nghiệm. Thân thiệp sau khi bỏ bìa vẫn gần Standard. |
| Dạ Yến · Ánh nến | Giữ thử nghiệm. Cụm phiếu hẹn, hồi âm và nến dày ở màn hình thấp. Cần tiết chế trang trí. |
| Đầm Sen · Mặt hồ | Giữ thử nghiệm. Chưa đo chi phí vẽ phản chiếu trên máy thật và sức hấp dẫn khi tắt chuyển động. |

Ba mã cũ vẫn phục vụ thiệp đã lưu. Không đổi bảng giá. Bốn màu của Sắc Ảnh là Ngọc Trai, Hồng Phấn, Lá Ổi và Sứ Xanh. Ảnh giữ màu gốc, không có thanh kéo so màu.

Chạy đồng bộ, build Next production rồi chạy `node tests/edition-save.mjs` để dùng Postgres tạm và email mô phỏng. Chạy `node tests/edition-editor.mjs` với WEB_URL trỏ tới Next đang chạy để thử tìm kiếm, màu, xem trước và bản nháp cũ. Các bài này không ghi vào hệ thống thật.

## Phạm vi bản đối chiếu

 Các hình minh họa chỉ để so sánh trong nhóm.

| Thứ tự | Bản thử | Hành trình và điểm cần duyệt |
|---|---|---|
| 3 | le-duong-nghi-le | Lễ Đường Premium giữ cổng nhà lễ, đánh số từng lễ, mở album, nhắc lại giờ trước hồi âm rồi khép bằng vòm ảnh. Thử khách chỉ dự một lễ. |
| 4 | cuon-phim-am-ban | Cuộn Phim mở qua khung phim, lướt dải ảnh và chọn khung kết. Lựa chọn chỉ có hiệu lực trong lần xem. Thử bộ ảnh ngang lẫn dọc. |
| 5 | tan-cay-chang-vang | Tiệc Dưới Tán Cây đi từ vòm lá ban ngày tới ánh đèn trên album và bàn tiệc. Đã bỏ hàng giờ bị lặp. Kiểm tra độ tương phản khi dùng ảnh tối. |
| 6 | da-yen-anh-nen | Dạ Yến mở bằng nến, xem dải ảnh rồi nhận phiếu ghi khách và buổi tiệc ngay bên lời hồi âm. Thử tên dài trên máy thấp. |
| 7 | hong-thiep-song-hy | Hồng Thiệp Premium mở hai cánh, nối hai họ với lời mời, phiếu dự lễ và gấp lại ở lời cảm ơn. Cần đối chiếu với bản phổ thông khi che bìa. |
| 8 | tap-chi-an-pham | Tạp Chí Cưới Premium dẫn từ mục lục tới chân dung, phóng sự ảnh đánh số, lịch và hồi âm. Dùng bộ ảnh minh họa chung để tránh đưa ảnh trang phục vào vị trí chân dung. |
| 9 | den-trang-bac | Sắc Ảnh dùng giấy sáng. Khách vuốt, chọn ảnh nhỏ và mở ảnh lớn. Không đổi màu ảnh. |
| 10 | dam-sen-mat-ho | Đầm Sen VIP chuyển từ bình minh tới đêm. Chạm mặt nước dưới ảnh để tạo gợn. Phản chiếu vẽ riêng, dừng khi ra khỏi màn hình. Cần đo trên iPhone cấu hình thấp. |

## Xem lại bằng Node 24

~~~powershell
node apps/web/scripts/sync-engine.mjs
$env:REVIEW_PORT=46054
node tests/theme-review.mjs --serve le-duong-nghi-le cuon-phim-am-ban tan-cay-chang-vang da-yen-anh-nen hong-thiep-song-hy tap-chi-an-pham den-trang-bac dam-sen-mat-ho
~~~

Mở cửa sổ khác chạy `node tests/editions-review.mjs`. Mở test-results/collection-review.html, cuộn ngang để đối chiếu, bấm tên để mở từng thiệp. Có thể thêm ?fixture=common để xem cùng bộ ảnh. Chạy `node --test tests/editions.test.mjs` để kiểm tra kết xuất với bốn bộ dữ liệu đầu vào theo loại thiệp. Các mẫu thiếu dữ liệu nghi lễ dùng quy tắc dự phòng của engine.

Đã xem trang dài, khung hình mở và video cuộn đồng thời hai nhóm bốn thiệp trên Chromium. Video ghép từ ảnh chụp để so bố cục, được ghi trước khi thêm thanh kéo Đen Trắng. Dùng bản chạy để đánh giá tốc độ. Kiểm tra tự động gồm mở, album hoặc mục lục, gửi RSVP và lời chúc demo, giảm chuyển động ở 390 px, tên dài và dữ liệu trống ở 320 px, hai ảnh ở 1440 px.

Ưu tiên thử cùng cặp đôi ở Cuộn Phim và Sắc Ảnh. So phần hồi âm và sổ chúc của Hồng Thiệp với bản gốc vì còn dùng chung cấu trúc. Đối chiếu Đầm Sen với v2 khi tắt chuyển động. Chưa nghiệm thu khách hàng, thiết bị thật, Zalo hoặc ghi dữ liệu production. Các bản còn thử nghiệm cần duyệt ảnh, hạng và luồng tạo thiệp.

### Điều chỉnh ảnh và độ dài

Tám bản 3–10 có thêm hai vị trí dàn ảnh, dùng chú thích và dữ liệu story nếu có. Mỗi trang ảnh chỉ hiện khi có đủ ảnh riêng. Trang kỷ niệm có thể chỉ có nội dung khách viết. Tạp Chí Cưới dùng bộ sunrise và tranh tĩnh vật thay cho bộ giay-nga. Sắc Ảnh dùng ảnh màu trên giấy sáng. Đã bỏ cách đặt tiêu đề theo chủ đề trong nội dung mời. Xem AGENTS.md. Đợt tiếp theo cần thử ảnh khách theo từng tỷ lệ và kiểm tra các trang ít ảnh trên điện thoại thật.

### Kiểm tra tích hợp

Build Next production thành công. 311 kiểm thử engine, mẫu, danh mục và phiên bản đạt. Trên Chromium 390 px, đã tìm Sứ Xanh từ danh mục, chọn bảng màu, chuyển qua trình tạo và kiểm tra dữ liệu xem trước của bốn mẫu. Đã kiểm tra URL tạo từ mã cũ và khôi phục nháp. Với cơ sở dữ liệu tạm, đã tạo bốn thiệp bằng biểu mẫu, kiểm tra mã mẫu và màu lưu trong bảng invitations, xem từng liên kết dưới phiên khách rồi mở lại trong trình chỉnh sửa. Đã sửa lỗi bấm ảnh nhỏ không đổi ảnh chính bằng cách lấy chú thích từ ảnh đã kết xuất. Đã thử chọn ảnh cuối và mở trình xem lớn. Bài kiểm thử một ảnh xác nhận không có hàng ảnh nhỏ.

Không gửi email ra ngoài, không tạo đơn hàng, không thử thanh toán thật, không triển khai hạ tầng. Chưa thử Zalo hoặc iPhone thật.
