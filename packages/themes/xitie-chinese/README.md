# M09 · Song Hỷ · Đèn Hoa

Mã công khai `xitie-chinese`. Bản dựng đầu `basic`. [Nguồn](https://xitie.co/demo/chinese/?to=An) · [Mã](basic/theme.js) · [CSS](basic/theme.css) · [Tiến độ](../../../docs/STATUS.md).

- [nguồn] Đọc HTML, `/templates/wedding-chinese/style.css` và `render.js`. Hai cánh cửa xoay vào trong quanh mép ngoài ±102°, phối cảnh max(1100px,115vw), mở 1,1 giây với đường linear có pha vượt nhẹ rồi lắng. Nguồn dùng album ngang và giữ đèn 900 ms ở cuối.
- Bản Việt dùng CSS 3D và bindCoverPull, chạm hoặc kéo theo bán kính. Tranh mở bằng clip-path, ảnh riêng trên nền son. Nút Thắp ngay thay cho nhấn giữ. Chưa tái tạo chiều sâu của sân, tia sáng và cảnh trời khi thả đèn. Đèn và đinh cửa là hình CSS của dự án.
- [đo] Từ lệnh chạm Playwright tới khi nút bìa ẩn lần lượt 1434 / 1416 / 1356 ms. Đây là thời gian bao gồm thao tác công cụ, không phải thời lượng CSS.

[đo] So bìa và cảnh đầu nguồn tại 390 × 844. Bản Việt mở bằng chạm trên Chrome 320 × 568, 390 × 844, 1440 × 900. Không tràn ngang hoặc bật nhầm hộp thoại. Preview ba cỡ và bản nhẹ đạt. Bỏ qua và giảm chuyển động đi thẳng tới nội dung. Thân dùng lịch, địa điểm, album, hồi âm và lời chúc theo dữ liệu. Tài nguyên demo từ sampleWedding, không chép tài sản nguồn.

Chưa đối chiếu đồng bộ từng khung và toàn bộ phần thân, chưa thử lưu với ảnh khách, Safari iOS hay Zalo thật. Chưa xác nhận ⑤, ⑥ hoặc phát hành.
