# T12 · eCard Demo

Mã công khai `everafter` · Standard. [Nguồn Ever After](https://ecard.in.th/demo) · [Demo](http://localhost:3000/demo/everafter/?k=An).

## Bản gốc và bản Việt

[nguồn] Đọc HTML, CSS, JS và đo trình duyệt. Great Vibes cho tên và chữ viết tay, Anuphan cho nội dung, Cormorant Garamond cho số đếm và liên kết, Montserrat cho nhãn và nút. Dùng hai font nội bộ Couple, Book và khai báo hai font còn lại qua engine. Giữ kính mờ 12 px trên ảnh, dấu & riêng dòng, thanh trên cố định và thanh dưới 64 px ở khổ tới 860 px. Tăng tương phản màu hồng đất và nhãn lên 13 px.

Sau bìa là hai thẻ chân dung, mốc truyện xen kẽ, lời mời gia đình, lịch trình, trang phục, địa điểm, album, hồi âm, sổ lời chúc, quà khi có tài khoản và kết thiệp. Album có ảnh lớn và bốn ô nhỏ trước lưới mở rộng. Dùng trình xem ảnh của engine. Demo dùng tranh minh họa, hoa nét vàng vẽ lại. Không có video hay nhạc của nguồn. Ảnh mốc truyện và địa điểm tự thu gọn khi thiếu. Khi không có lịch trình, dùng lịch tháng.

## Kiểm tra

[nguồn] Bìa nâng 30 px trong 1 giây với cubic-bezier(.16,1,.3,1). AOS của nội dung chạy một lần, 800 ms, ease-out-cubic. Giữ cơ chế này qua [scroll-entry](../../standard-kit/src/scroll-entry.js). Tên và kích thước khung thực tế có thể thay đổi với tên dài và nhiều dòng địa điểm.

[đo] Chromium 320 × 568, 390 × 844 và 1440 × 900. Bản gốc có thẻ rộng 264, 334 và 580 px, bắt đầu tại x 28, 28 và 130 px. Bản Việt giữ chiều rộng và vị trí ngang, đỉnh thẻ lần lượt 368, 362 và 261 px so với 368, 362 và 262 px. Tên 43,2 px trên hai khổ nhỏ và 64,8 px ở desktop. Trên màn hình thấp cần cuộn để thấy hết bìa. Thử menu, thông tin nhanh, phóng và chuyển ảnh, đổi lựa chọn RSVP, tắt hiệu ứng, bản nhẹ và giảm chuyển động. Đã đo lịch trình từ y 100 px, opacity 0, qua khung trung gian rồi về y 0, opacity 1. Khi cuộn ngược vẫn hiện. Album phóng ảnh khi rê chuột. Chờ kiểm tra Safari iOS, Zalo trên máy thật, gửi biểu mẫu thật và duyệt riêng.

## Đối chiếu chuyển động và phần mở rộng

[Tham chiếu T12](https://ecard.in.th/demo). Đối chiếu thẻ kính hiện trong 1 giây, lịch khi cuộn ngược, album và thanh dưới. Phục hồi hover nâng 2 px, đổi nền và bóng cho nút hồi âm và gửi trên desktop. Xem [phạm vi kiểm tra chung](../../../docs/STATUS.md#rà-28-mẫu).


**Ảnh cá nhân.** Tăng độ đậm của nền xanh sau bảng thông tin khi ảnh quá sáng. Giữ màu chữ, khung và lớp mờ gốc. Demo giữ thiết kế gốc. Xem [kiểm tra tương phản](../../../tests/studio-photo-contrast.spec.mjs).
