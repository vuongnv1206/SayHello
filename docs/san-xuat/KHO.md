# Kho kỹ thuật và kiến thức thiết kế

Tra theo mở thiệp, chuyển động, album, bố cục, chữ, vật liệu, tương tác, kể chuyện, trang trí và UX. Mỗi mục ghi nguồn, mẫu đầu tiên, nơi dùng, cách thử, phần điều chỉnh được, bản tĩnh, giới hạn và mức kiểm chứng. Liên kết mã dùng chung hoặc bài học trong README, tránh chép lại triển khai.

## Album

- [Mộc Bản](../thu-vien-thiep/MAU-DA-UNG.md) · Đã quan sát, chưa tích hợp. Quạt để lộ từng phần ảnh cho phép chọn trực tiếp. Một ảnh bỏ quạt. Cần thử cách chọn ảnh khuất và trả focus sau khi đóng.

- [Exhibit](../../packages/themes/exhibit/README.md) · Đã thử Chrome. Với album dài, phân ảnh dư theo mốc chuyện, giữ tám ảnh trở lên trên tường khi đủ dữ liệu. Hai khung lớn rồi một cặp lệch trục, ảnh lẻ cuối chiếm cả hàng. Dùng bố cục editorial với lightbox của engine, kiểm bằng cách mở ảnh trong cặp, đóng và kiểm tra focus. Không tự gán ký ức bằng chữ cho ảnh khách.

## Mở thiệp và tương tác

- [Exhibit case 2](https://xitie.co/demo/exhibit/?to=An&case=2) · [M14](../../packages/themes/exhibit/basic/theme.js). Giữ nguyên ảnh thật ở bên dưới suốt quá trình mở. Canh tấm phủ theo chiều cao nhãn sau khi font tải xong. Chạm để rơi, bỏ qua để xem ngay. Dùng [CSS](../../packages/themes/exhibit/basic/theme.css) riêng cho chất liệu vải.
- Vé mời M14 · Đường răng cưa báo trước vị trí tách. Chạm cuống, xoay quanh góc rồi rơi, đưa focus tới biểu mẫu. Khi giảm chuyển động giữ liên kết trực tiếp. Thử cả bàn phím và tắt hiệu ứng trong lúc xé. Chưa tổng quát hóa chuyển động vật liệu.