# Tám bản thử từ Lễ Đường đến Đầm Sen

Đây là các phiên bản xem nội bộ, tách khỏi mã thiệp đã gửi. Không cộng vào số mẫu bán được. Không đổi giá hoặc hạng bản gốc. Các hình minh họa chỉ để so sánh trong nhóm.

| Thứ tự | Bản thử | Hành trình và điểm cần duyệt |
|---|---|---|
| 3 | le-duong-nghi-le | Lễ Đường Premium giữ cổng nhà lễ, đánh số từng lễ, mở album, nhắc lại giờ trước hồi âm rồi khép bằng vòm ảnh. Thử khách chỉ dự một lễ. |
| 4 | cuon-phim-am-ban | Cuộn Phim mở qua khung phim, lướt dải ảnh và chọn khung kết. Lựa chọn chỉ có hiệu lực trong lần xem. Thử bộ ảnh ngang lẫn dọc. |
| 5 | tan-cay-chang-vang | Tiệc Dưới Tán Cây đi từ vòm lá ban ngày tới ánh đèn trên album và bàn tiệc. Đã bỏ hàng giờ bị lặp. Kiểm tra độ tương phản khi dùng ảnh tối. |
| 6 | da-yen-anh-nen | Dạ Yến mở bằng nến, xem dải ảnh rồi nhận phiếu ghi khách và buổi tiệc ngay bên lời hồi âm. Thử tên dài trên máy thấp. |
| 7 | hong-thiep-song-hy | Hồng Thiệp Premium mở hai cánh, nối hai họ với lời mời, phiếu dự lễ và gấp lại ở lời cảm ơn. Cần đối chiếu với bản phổ thông khi che bìa. |
| 8 | tap-chi-an-pham | Tạp Chí Cưới Premium dẫn từ mục lục tới chân dung, phóng sự ảnh đánh số, lịch và hồi âm. Dùng bộ ảnh minh họa chung để tránh đưa ảnh trang phục vào vị trí chân dung. |
| 9 | den-trang-bac | Đen Trắng Premium chuyển sáng khi mở, album cho kéo để đối chiếu màu gốc với bản bạc trên cùng khung ảnh. Không chỉnh tệp của khách. |
| 10 | dam-sen-mat-ho | Đầm Sen VIP chuyển từ bình minh tới đêm. Chạm mặt nước dưới ảnh để tạo gợn. Phản chiếu vẽ riêng, dừng khi ra khỏi màn hình. Cần đo trên iPhone cấu hình thấp. |

## Xem lại bằng Node 24

~~~powershell
node apps/web/scripts/sync-engine.mjs
$env:REVIEW_PORT=46054
node tests/theme-review.mjs --serve le-duong-nghi-le cuon-phim-am-ban tan-cay-chang-vang da-yen-anh-nen hong-thiep-song-hy tap-chi-an-pham den-trang-bac dam-sen-mat-ho
~~~

Mở cửa sổ khác chạy `node tests/editions-review.mjs`. Mở test-results/collection-review.html, cuộn ngang để đối chiếu, bấm tên để mở từng thiệp. Có thể thêm ?fixture=common để xem cùng bộ ảnh. Chạy `node --test tests/editions.test.mjs` để kiểm tra kết xuất với bốn bộ dữ liệu đầu vào theo loại thiệp. Các mẫu thiếu dữ liệu nghi lễ dùng quy tắc dự phòng của engine.

Đã xem trang dài, khung hình mở và video cuộn đồng thời hai nhóm bốn thiệp trên Chromium. Video ghép từ ảnh chụp để so bố cục, được ghi trước khi thêm thanh kéo Đen Trắng. Dùng bản chạy để đánh giá tốc độ. Kiểm tra tự động gồm mở, album hoặc mục lục, gửi RSVP và lời chúc demo, giảm chuyển động ở 390 px, tên dài và dữ liệu trống ở 320 px, hai ảnh ở 1440 px.

Ưu tiên thử cùng cặp đôi ở Cuộn Phim và Đen Trắng. So phần hồi âm và sổ chúc của Hồng Thiệp với bản gốc vì còn dùng chung cấu trúc. Đối chiếu Đầm Sen với v2 khi tắt chuyển động. Chưa nghiệm thu khách hàng, thiết bị thật, Zalo hoặc ghi dữ liệu production. Trước khi bán cần duyệt ảnh, hạng, poster, bộ lọc và luồng tạo thiệp.

### Điều chỉnh ảnh và độ dài

Tám bản 3–10 có thêm hai vị trí dàn ảnh, dùng chú thích và dữ liệu story nếu có. Mỗi trang ảnh chỉ hiện khi có đủ ảnh riêng. Trang kỷ niệm có thể chỉ có nội dung khách viết. Tạp Chí Cưới dùng bộ sunrise và tranh tĩnh vật thay cho bộ giay-nga. Đen Trắng chuyển nền giấy ngà, giữ thanh kéo ảnh. Đã bỏ cách đặt tiêu đề theo chủ đề trong nội dung mời. Xem AGENTS.md. Đợt tiếp theo cần thử ảnh khách theo từng tỷ lệ và kiểm tra các trang ít ảnh trên điện thoại thật.
