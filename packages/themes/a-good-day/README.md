# T01 · A Good Day

Mã công khai `a-good-day` · Standard · [Mẫu gốc](https://saranghada.com/th/templates/a-good-day/sample/) · [Bố cục](basic/theme.js) · [Mỹ thuật](basic/theme.css) · `/demo/a-good-day/`.

[nguồn] Source Inspector, chunk-DRJYZMla và nhánh seal trong chunk dùng chung. Mẫu chạy qua Mantine, nền blush, Italianno cho tên và tiêu đề, Cormorant Garamond cho gợi ý. Nắp cao 47%, sáp rộng 23%, nhấn 420 ms, xoay nắp −171° trong 1550 ms từ giây 0,42. Thẻ nhấc 74% trong 1,5 giây từ giây 1,6. Cả khối tan từ giây 3,2, chuyển sang ảnh ở giây 4,3. Thân dùng chữ hiện từ dưới 25 px với blur 3 px, ảnh từ scale 0,97.

[bản Việt] Giữ cơ chế CSS, chuyển sang DOM thuần và IntersectionObserver. Dựng lại họa tiết sáp và dòng chữ viết tay vì chưa có quyền phân phối SVG gốc. Noto Sans cho nội dung tiếng Việt. Ảnh bìa, chân dung và album theo dữ liệu. Cột trái lấy ảnh đầu album hoặc ảnh chính. Lịch đổi tháng, nút lưu lịch giữ ngày cưới. Gia đình ở phần địa điểm. Biểu mẫu, bản đồ và lưu bút dùng cơ chế SayHello. Không sao chép ảnh người, nhạc, dữ liệu liên hệ, thanh quảng bá hay thông báo cookie của trang mẫu.

[đo] Chromium 320 × 568, 390 × 844, 1440 × 900. So lúc chờ, sau chạm 440, 1050, 1900, 3350 và 6200 ms rồi cuộn đến kết. Phong bì 282 × 184, 343 × 225, 640 × 419. Ảnh đầu cao 700, 844, 900 px. Ở desktop nửa phải bắt đầu tại x=720. Bản có nhiều lễ và tên dài tự giãn. Chưa thử điện thoại thật, Safari iOS, Zalo hoặc gửi biểu mẫu. Chưa duyệt ⑥.

[đo] Sau sửa ở 390 px, lời mời bắt đầu y=916, hai chân dung y=1361, đếm ngược y=1774 như nguồn. Dòng tên bắt đầu y=658/796/831 ở ba khổ. Lối tắt đặt phía trên tránh che tên. Đã thử lịch qua tháng sau và quay lại, thông tin nhanh, album và phím điều hướng, tắt ✦, lite. Kiểm thử dữ liệu khách 0/1/3/8/15 ảnh.

## Đối chiếu chuyển động và phần mở rộng

[Tham chiếu T01](https://saranghada.com/th/templates/a-good-day/sample/). So dấu sáp và nhịp mở phong thư. Vòng nhắc mở đổi từ 2 thành 2,6 giây ease-out, phóng 0,95 → 1,2 rồi tắt ở 70%. Giữ ảnh và lời cảm ơn của đôi ở cuối. Xem [phạm vi kiểm tra chung](../../../docs/STATUS.md#rà-28-mẫu).


**Ảnh cá nhân.** Tăng lớp nền giấy sau tiêu đề và tên đôi uyên ương độc lập khi vùng ảnh bên dưới quá tối. Demo giữ thiết kế gốc. Xem [kiểm tra tương phản](../../../tests/studio-photo-contrast.spec.mjs).
