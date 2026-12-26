# T11 · eCard Botanical

Mã công khai `ecardgarden` · Standard. [Nguồn Thái](https://ecard.in.th/botanical) · [Demo](http://localhost:3000/demo/ecardgarden/?k=An).

## Bố cục và chuyển động

[nguồn] Đọc HTML, biến CSS theo thiệp, stylesheet Botanical và JS khởi tạo AOS sau khi chạy inspect:source. Biến của thiệp ghi đè font mặc định. Great Vibes cho tên, tiêu đề và số đếm ngược, Anuphan cho nội dung. Bản Việt dùng Great Vibes có sẵn dưới tên Couple, tăng nhãn đếm ngược lên 13 px và làm đậm chữ trên nền sáng.

[nguồn] Vòm tối đa 960 px, ảnh neo 25% (riêng tranh demo trên desktop neo 6% để giữ trọn đầu), thẻ lấn 110/80/60 px. Nhánh lá hai bên đung đưa 6,5/7 giây. Nguồn dùng AOS 900 ms ease-out-cubic, mirror, offset 60 px. Bản Việt dùng IntersectionObserver và CSS để bám nhịp cuộn hai chiều, giữ chuyển động nâng bìa 1 giây và phóng ảnh 1,1 giây. Chữ bìa giữ độ tương phản trong lúc di chuyển. Lớp nền có 6 hoặc 10 lá trôi chu kỳ 16–25 giây. Vẽ lại lá và dây vàng bằng SVG và nền bằng CSS.

Thanh điều hướng lấy các phần có dữ liệu. Ba thẻ dẫn đến câu chuyện, lịch trình và ảnh. Lịch trình từ chương trình của khách, một cột trên điện thoại và bốn cột ở 1440 px. Album 9 ảnh vuông trong demo, lưới một đến ba cột. Giữ lịch tháng, lời mời gia đình, biểu mẫu và ảnh kết của SayHello. Demo dùng tranh minh họa. Không có video, nhạc hay tài khoản quà tặng của mẫu gốc. Khối quà chỉ hiện khi có dữ liệu.

## Kiểm tra Chromium

[đo] So khung ảnh và thẻ tên sau khi chuyển động kết thúc. Tọa độ tính từ đầu trang.

| Khung | Ảnh gốc và bản Việt | Đỉnh thẻ | Thẻ gốc | Thẻ Việt |
| --- | --- | --- | --- | --- |
| 320 × 568 | 282 × 340 | 394 | 296 × 495 | 296 × 488 |
| 390 × 844 | 352 × 340 | 394 | 366 × 456 | 366 × 456 |
| 1440 × 900 | 938 × 520 | 532 | 820 × 437 | 820 × 437 |

Ở 320 px, tên demo giảm từ 32 xuống 26 px để vừa một dòng. Đưa thông tin nhanh và nút hiệu ứng vào vùng thanh trên để tránh che tên, kiểm tra mở mục lục, đổi ảnh, chọn RSVP, lite và giảm chuyển động. Kiểm thử dữ liệu riêng 0, 1, 3, 8, 15 ảnh, không lấy ảnh hay lịch trình demo. Chờ Safari iOS và Zalo trên máy thật, gửi RSVP thật và duyệt riêng.
