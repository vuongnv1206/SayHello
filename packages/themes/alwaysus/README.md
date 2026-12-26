# T03 · Always Us

Mã công khai `alwaysus` · Standard. [Mẫu Thái](https://saranghada.com/th/templates/always-us/sample/) · [Demo](http://localhost:3000/demo/alwaysus/?k=An).

## Từ nguồn đến bản Việt

Đọc HTML, CSS và JS công khai bằng `inspect:source`, sau đó đo DOM trong Chromium. Khung mở rộng tối đa 56,25dvh. Chờ hai ảnh hoàn tất hoặc tối đa 4 giây. Ảnh đầu lia từ −8% đến 8% trong 2,4 giây ở tỉ lệ 1,2. Ảnh sau hiện trong 400 ms từ giây 1,1 và thu 1,44 → 1,2 trong hai giây. Mở ở giây 3,1 tính từ khi chạy. Bỏ qua hoạt động cả lúc chờ. Thiếu ảnh thì chỉ dùng khung còn lại hoặc bỏ phim.

Bìa cao 700–1000 px theo 100svh. Ảnh co giãn theo phần còn lại sau tiêu đề, tên và ngày. Trên máy tính ảnh bên trái đứng yên, bìa bên phải rộng tối đa 480 px. Dùng Judson cho tên và tiêu đề, Inter cho ngày và thân bài. Our Forever dùng Couple. Save the Date vẽ tay bằng SVG trong khung 448 × 141. Bó hoa và trái tim vẽ lại bằng SVG. Nhãn nhỏ tăng lên 13 px.

Sau lời mời là chân dung, đếm ngược, lịch đổi tháng, ảnh dọc, lịch trình, địa điểm, RSVP, quà nếu có, sổ lời chúc, album hai cột và ảnh cảm ơn mờ dần. Dùng chung các phần trùng với A Good Day trong [photo-invitation.js](../../standard-kit/src/photo-invitation.js). Demo dùng tranh minh họa nội bộ, ảnh đôi bên biển thay ảnh bó hoa. Giữ biểu mẫu SayHello, không hiển thị số tim giả.

## Đối chiếu

| Khung | Ảnh bìa gốc và bản Việt | Vị trí ngày từ đầu trang |
| --- | --- | --- |
| 320 × 568 | 320 × 493 | 660 px |
| 390 × 844 | 390 × 612 | 801 px |
| 1440 × 900 | 480 × 623 | 840 px |

Ở 390 px, lời mời bắt đầu tại 916 px, chân dung 1361 px, đếm ngược 1774 px, ảnh dọc 2803 px và lịch trình 3528 px. Nội dung tiếng Việt và trường tùy chọn làm thay đổi chiều cao các phần sau. Đã thử mở nhanh, đổi tháng, xem ảnh, tắt hiệu ứng và bản nhẹ trong Chromium. Kiểm tra dữ liệu khách với 0, 1, 3, 8, 15 ảnh. Chờ Safari iOS, Zalo trên máy thật và chủ dự án duyệt.

[nguồn] CSS anim-text và anim-photo dùng 1 giây với cubic-bezier(.22,1,.36,1), anim-item 700 ms. Chữ đi lên 25 px từ độ nhòe 3 px. Ảnh phóng từ 97%, cột sau lệch 80 ms. Tắt hiệu ứng để xem ngay.

[đo] Sửa album từ 3:4 thành 2:3 với lề 16 px và khe 12 px. Kích thước từng ô sau sửa khớp nguồn ở ba khổ lần lượt 138 × 207, 173 × 260 và 338 × 507 px. Ảnh kết phủ chiều ngang, cao 600 px. Ở 390 px, đường kẻ trên Forever Love nằm cách đầu ảnh khoảng 347 px.

## Đối chiếu chuyển động và phần mở rộng

[Tham chiếu T03](https://saranghada.com/th/templates/always-us/sample/). So hai lớp ảnh lần lượt 2,4 và 2 giây, chuyển mờ 400 ms, lịch và phiếu trả lời hai biểu tượng. Giữ ảnh kết mờ theo màu giấy. Xem [phạm vi kiểm tra chung](../../../docs/STATUS.md#rà-28-mẫu).
