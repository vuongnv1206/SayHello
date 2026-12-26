# M05 · Lanna · Nâu Trầm

Standard tạm thời. Mã công khai `lanna`. [Nguồn](https://ecard.in.th/lanna) · [Bố cục](basic/theme.js) · [Mỹ thuật](basic/theme.css) · Đường dẫn thử `/demo/lanna/`.

## Từ nguồn đến bản Việt

[nguồn] `https://ecard.in.th/lanna`, không có nghi thức mở. Đọc HTML, CSS nội tuyến, `assets/css/theme-lanna.css` và logic menu, bộ đếm, IntersectionObserver, gallery và biểu mẫu. Kiểm tra DOM khi cuộn qua 14 phần. Source Inspector thu được 21 tệp mã ở cả ba khổ. Sự kiện load quá hạn ở hai khổ nhỏ. Đã mở lại trang, bỏ tải media và khung nhúng bên ngoài khi đo, kiểm tra phần nhìn thấy từ đầu đến chân trang.

- Nền ngà #f4eddf, nâu #3a281f, màu nút theo ghi đè #7c5946. Tên và tiêu đề Lobster, dấu & và chữ ký Charmonman, Pridi cho lịch, Bai Jamjuree điều hướng, Sarabun thân bài. Season dự phòng cho ký tự thiếu. Nâng nhãn lên 13 px và tăng tương phản.
- Thanh trên cố định, menu thu gọn ở 900 px, thanh năm lối tắt dưới cùng. Menu đóng khi chọn mục, nhấn Escape hoặc chạm ngoài. Dành nút ✦ cho chuyển động nếu demo không có nhạc. Ảnh bìa phủ bóng hai lớp, điểm ảnh mặc định 42% desktop và 58% ngang mobile. Đảo chiều riêng tranh bìa demo để đôi đứng bên phải, giữ nguyên ảnh khách.
- Phần lời mời hai cột với tiêu đề bám khi cuộn, dải đếm ngược, hai thẻ chân dung, bản kể chuyện chồng ảnh 90 px ngang hoặc 80 px dọc. Lịch chia ba cột giờ, nét chỉ, nội dung. Địa điểm dùng khung nâu mờ đặt trên ảnh và liên kết bản đồ, lịch từng lễ. Bảng màu chuyển từ hai cột sang xếp dọc. Album chín ảnh, ba cột hoặc hai cột. Tiếp theo là hồi âm, lưu bút, quà nếu có tài khoản, chữ ký cuối.
- `IntersectionObserver` ngưỡng 0,1, hiện một lần từ 24 px trong 800 ms. Ảnh album phóng 1,045 lần trong 600 ms khi trỏ chuột. Tắt ✦, bản nhẹ và reduced motion giữ nội dung tĩnh. Dùng cùng trình xem ảnh của engine để đồng bộ dữ liệu và điều hướng bàn phím. Nguồn dùng LightGallery 2.7.2 kèm lgZoom 500 ms. Chưa có giấy phép dự án cho thư viện này, thao tác zoom và chuyển ảnh còn khác.

## Đo và giới hạn

[đo] Chromium 320 × 568, 390 × 844, 1440 × 900. Ở 390 px bìa 820 px, khối tên 50,7 px, hai thẻ và phần gia đình 1401 px so với 1402 px nguồn, chuyện 900 px so với 905 px. Desktop bìa 900 px, tên 99,2 px, đếm ngược 308 px, lịch 1185 px, trang phục 560 px. So từng phần khi cuộn, thử menu, đường dẫn nội bộ, hộp nhanh, mở ảnh, phím mũi tên, Escape, ✦ và bản nhẹ. Kiểm dữ liệu khách với 0/1/3/8/15 ảnh.

[Khác biệt] Tranh và nền dệt từ kho hoặc dựng riêng. Thiếu dữ liệu thì thu gọn. Không lấy nhạc, video, QR hay thông tin tài khoản của cặp đôi nguồn. Bản demo không có video, thẻ quà hoặc nhạc. Dùng biểu mẫu SayHello cho hồi âm và lưu bút văn bản, không có tải ảnh lời chúc của nguồn. Chưa thử thiết bị thật, gửi biểu mẫu hoặc mở ứng dụng bản đồ ngoài. Chờ chủ dự án duyệt.

## Đối chiếu chuyển động và phần mở rộng

[Tham chiếu M05](https://ecard.in.th/lanna). Kiểm bố cục ảnh tràn, menu, dải lịch và album. Nguồn có CSS hover cho timeline-card nhưng không thấy phần tử tương ứng ở biến thể này. Inspector quá hạn load ba khổ, lượt riêng cuộn tới kết, chưa kiểm media nhúng. Xem [phạm vi kiểm tra chung](../../../docs/STATUS.md#rà-28-mẫu).
