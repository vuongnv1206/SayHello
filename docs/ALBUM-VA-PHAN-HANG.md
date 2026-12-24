# Chuẩn Album 8 Ảnh & Phân Hạng Trải Nghiệm

> **Mục đích:** Quy chuẩn chung về cấu trúc album ảnh cưới, cách thích ứng khi thiếu ảnh và ranh giới phân hạng `Standard / Premium / Signature (VIP)`.

---

## 1. Quy chuẩn Album & Ảnh khách

- **Chuẩn demo 8 ảnh:** mọi mẫu mở bán phải khai báo đúng `8` ảnh khác nhau trong `demo.images.album` (được kiểm tra tự động bởi `tests/catalog.test.mjs`).
- **Tự thích ứng theo ảnh thật:** số ảnh chỉ là khuyến nghị. Khi cặp đôi tải ít ảnh hơn (0, 1 hoặc 2–5 ảnh), bố cục tự thu gọn khoảng trống, không lặp ảnh liên tiếp khi cuộn và không đưa ảnh demo vào thiệp thật.
- **Trình xem thống nhất:** sử dụng `bindFilmstrip` và `lightbox` từ `@sayhello/engine` để hỗ trợ cuộn vòng nối tiếp, dải ảnh nhỏ chọn thẳng, kéo/vuốt mượt trên di động và đóng/mở giữ nguyên vị trí cuộn.
- **Tôn trọng màu gốc:** giữ nguyên màu gốc ảnh cưới của khách; không phủ bộ lọc làm sai sắc da hay cắt che mặt.

## 2. Ranh giới phân hạng (`theme.tier`)

| Tiêu chí | Standard (`basic`) | Premium (`premium`) | Signature / VIP (`signature`) |
|---|---|---|---|
| **Vai trò** | Nền chất lượng cao, dễ thay ảnh, rõ thông tin | Thiết kế mỹ thuật & tương tác có chủ đích | Trải nghiệm toàn trình vượt trội trên cùng dữ liệu |
| **Bìa & mở thiệp** | Mở nhanh, gọn | Nghi thức mở đặc trưng gắn chất liệu | Storyboard mở → thân → kết liền mạch |
| **Thân thiệp** | Bố cục chuẩn, sạch, đầy đủ khối | Ít nhất 2 đoạn thân thiết kế riêng theo chủ đề | Nhịp kể & trình bày biên tập hoàn chỉnh (có thể tối giản) |
| **Hiệu ứng engine** | Hoa rơi dịu, chạm tối giản | Ép nhũ bìa, thanh tiến độ đọc, chiều sâu 2.5D | Quét sáng mở bìa, 3D Tilt + Ken Burns, bloom chào mừng |
| **Bản giảm chuyển động** | Bắt buộc hoàn chỉnh | Bắt buộc hoàn chỉnh | Bắt buộc có storyboard bản tĩnh hoàn chỉnh |
