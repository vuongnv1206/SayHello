# M04 · Hiyori A · Vòm Hoa

Standard tạm thời. Mã công khai `hiyori-a`. [Nguồn](https://wedding.knittinghiyori.com/a/?photo) · [Bố cục](basic/theme.js) · [Mỹ thuật](basic/theme.css) · Đường dẫn thử `/demo/hiyori-a/`.

## Đối chiếu bản có ảnh

[nguồn] Chốt `/a/?photo`. Đọc HTML, CSS, SVG và JS nội tuyến, `assets/invite-gallery.js` và DOM sau khi bấm `#env`. Dùng Source Inspector và Chromium ở 320 × 568, 390 × 844, 1440 × 900. Cột thiệp tối đa 480 px. Desktop có hai nhánh hoa 260 × 560 px cố định. Chữ Anh Caveat, chữ chính LXGW WenKai TC, thêm Season cho glyph thiếu. Bản Việt co chữ theo độ dài tên và giữ chiều cao hàng tên.

- **Phong bì.** Rộng tối đa 320 px, nhịp nổi 3,2 giây, lời nhắc 2 giây. Tính từ chạm, dấu thu trong 450 ms, nắp trước và sau gập từ 250/630 ms trong 380 ms, giấy lên 96 px từ 750 ms. Bìa tan từ 1650 ms, cảnh đầu chạy từ 1850 ms, gỡ bìa tại 3000 ms. Bỏ qua vào thẳng.
- **Vòm và nền.** Ảnh 200 × 394 trong hệ 400 × 512, nét vòm 1,4 giây, ảnh trễ 400 ms, tên trễ 300 ms rồi cách 80 ms. Dùng getPointAtLength trên đường cong, lá theo tiếp tuyến bước 11/13 đơn vị, hạt giống cố định. Canvas 10 hoặc 16 cánh, rơi theo thời gian thực, tạm dừng khi tab ẩn, tắt ✦ hoặc bản nhẹ. Mây cuộn theo hệ số 0,22 và 0,35.
- **Thân thiệp.** Theo dõi phần vào màn hình với ngưỡng 0,15 và lề dưới −8%. Dịch 18 px trong một giây, lệch 90 ms. Vòng hoa chữ đầu, lịch và đếm ngược, đường chuyện dọc, album, lịch trình so le, trang phục, lưu ý, địa điểm, bưu thiếp hồi âm, lời cảm ơn. Album dùng CSS snap và ngưỡng 60%, dừng ở hai đầu. Giữ trình xem ảnh, chỉ đường, lịch, biểu mẫu, lưu bút và quà theo hợp đồng của engine.
- **Dữ liệu.** Lịch trình, lưu ý, trang phục và hạn trả lời đi qua parseInvitationInput và buildInviteData. Không lấy nội dung mẫu khi trường của khách trống. Bảy màu xem thử chỉ có trên trang demo độc lập. Khách vẫn có một chủ đề mặc định.

## Kiểm chứng và khác biệt

[đo] So trước chạm, 1100, 2300 và 4800 ms, sau đó cuộn qua các phần. Khung đầu nguồn và Việt cao lần lượt 589/589, 690/689, 812/810 px. Không tràn trang ở ba khổ. Kiểm tra chuyển ảnh bằng vuốt mô phỏng và nút, mở lớn, Escape, đổi màu, ✦, mở thẳng, lite và reduced motion. Kiểm thử dữ liệu 0/1/3/8/15 ảnh, mỗi đường dẫn khách xuất hiện một lần. Khi chỉ có album, ảnh đầu dùng làm ảnh chính.

[Khác nguồn] Hoa, huy hiệu và nhà vẽ riêng, màu chữ đậm hơn để đọc rõ. Ảnh thật theo dữ liệu, ảnh ngang giữ trọn trong vòm. Demo dùng tranh có sẵn của dự án. Bảng màu thu gọn trên màn nhỏ để tránh lối tắt. Story tiếng Việt dài hơn, hai địa điểm, RSVP trực tiếp và lưu bút làm thay đổi chiều cao. Ảnh kết hiện giữa hai nhánh hoa nếu đã chọn. Chưa thử Safari iOS/Zalo máy thật hoặc gửi RSVP thật. Chờ chủ dự án duyệt.

## Đối chiếu chuyển động và phần mở rộng

[Tham chiếu M04](https://wedding.knittinghiyori.com/a/?photo). Đối chiếu phong bì, nhịp nổi 3,2 giây, nhắc 2 giây và hai lớp trôi 26/34 giây. Giữ vòm ảnh thay được và nhịp hoa ở lời cảm ơn. Xem [phạm vi kiểm tra chung](../../../docs/STATUS.md#rà-28-mẫu).
