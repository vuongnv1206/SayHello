# M06 · Jardim · Vườn Nhỏ

## Rà lại bằng Source Inspector

[nguồn] Đọc mã tạo cành, CSS và HTML công khai của Amorei trước khi đo trong Chromium. Hai nửa màn hình mỗi bên có ba lớp cành 9/9/6, phủ 62% chiều rộng và tách từ 1,16 / 1,22 / 1,28 giây. Vòng 28 lá quanh tên khách, hai bướm và lá rơi đi qua lúc thiệp hiện rõ. Huy hiệu 168 px trên điện thoại và 252 px từ 1024 px.

Standard tạm thời. Mã công khai `jardim`. [Nguồn](https://amorei.com.br/exemplo-de-convite/jardim) · [Bố cục](basic/theme.js) · [Mỹ thuật](basic/theme.css) · Đường dẫn thử `/demo/jardim/`.

## Cơ chế và mỹ thuật

[nguồn] HTML và CSS của trang Amorei. Khổ 1080 × 1350, ảnh 820 × 600 bo 16 / 344 px xen kẽ. Chu kỳ 3,1 giây, huy hiệu vào 550 ms và tan từ 1,3 giây. Thiệp rõ dần từ 1,45 giây, ảnh 1,6 giây, tên 1,95 giây. Desktop trễ thêm 50 ms.

[bản Việt] Fraunces và Lora. Giữ chữ đầu ở trên thẻ và lặp tên ở phần thông tin, chuyển từ một sang hai cột. Dùng SVG lá vẽ riêng. Thẻ tự hiện sau khi engine khởi tạo, chạm để vào thẳng. Dựng đường cong theo viewport với hạt giống riêng nên từng lá và hoa khác nguồn. Giữ trang chính ngắn, đưa các phần bổ sung vào “Xem thêm”. Hồi âm mở biểu mẫu của SayHello. Có nút xem lại, không lưu trạng thái qua lần tải trang.

## Kiểm chứng

[đo] Chromium 320 × 568, 390 × 844 và 1440 × 900. Thẻ hai bản lần lượt 280 × 350, 350 × 438 và 575 × 712 px theo khung bao. Ở 390 px dòng tên bắt đầu tại y=554, thông tin lễ tại y=657, thanh hồi âm tại y=727 cao 117 px. Tên tiếng Việt dài hơn nên điều chỉnh cỡ và cho phép xuống dòng. Các lối tắt bổ sung tăng chiều dài trang 56 px ở 390 px.

[đo] Thử bỏ qua, xem lại, tải lịch, liên kết chỉ đường, mở hồi âm, bản nhẹ và ảnh khách 0/1/3/8/15. Ảnh minh họa trong kho chỉ dành cho demo. Chưa thử gửi dữ liệu thật, chuyển sang ứng dụng bản đồ hoặc kiểm trên Safari iOS và Zalo thật. Chưa duyệt ⑥.

## Đối chiếu chuyển động và phần mở rộng

[Tham chiếu M06](https://amorei.com.br/exemplo-de-convite/jardim). So hai góc hoa, nếp cong của ảnh và nút phản hồi. Desktop giữ thiệp ngắn trong một màn, bản hẹp cuộn được tới cuối. Chưa đo từng quỹ đạo cành. Xem [phạm vi kiểm tra chung](../../../docs/STATUS.md#rà-28-mẫu).

**Bản Việt đang rà theo phản hồi** · Giảm chiều cao ảnh cắt cong, tăng độ phủ cành ở góc và giữ nhịp lá trong album vuốt. Phần mở rộng vẫn nằm sau nút xem thêm để thẻ chính gọn.
