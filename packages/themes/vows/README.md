# M01 · VOWS · Bản xem tiếng Việt

## Bản tích hợp web · vòng 2

[Thiệp Việt](http://127.0.0.1:3000/demo/vows/?k=An) · [Tạo thiệp](http://127.0.0.1:3000/tao-thiep/?mau=vows) · [Nguồn đối chiếu](https://xitie.co/demo/?to=An). Dùng web ở cổng 3000. Khởi động lại bằng Node 24 với npm run dev từ gốc. Cổng 47162 và video bên dưới chỉ thuộc vòng 1.

Chủ dự án yêu cầu dùng thật, không cần vòng test. Đã thêm vào activeThemeIds, đồng bộ registry, trình tạo, xem trước, dữ liệu lưu và render. 37 phiên bản cho chọn, 49 mã toàn bộ. Giữ basic mặc định, không sửa giá. Ảnh bìa dùng thư viện ảnh chung. Khi tạo thiệp không lấy ảnh minh họa, câu chuyện hay lời nhắn demo nếu khách bỏ trống. Kỷ niệm tối đa 6, màu trang phục tối đa 4. Thư chà mở dùng chung cho người có link, không phải tin nhắn bảo mật.

So trực tiếp trên Chrome 390 × 844. Bìa nguồn dùng Playfair Display 700 cỡ 78px, chữ phụ Cormorant Garamond 11,52px cách chữ 5,76px. Đã dùng hai font Google Fonts kèm OFL ở packages/standard-kit/assets. Bìa lật ngang từ gáy trái thay vì lật lên trên. Sửa tỷ lệ năm cuối, nhịp ảnh rộng rồi hẹp trái và phải, thẻ màu dán băng giấy, phần phụ lục, bản đồ và thanh điều hướng. Trang cuối dùng hoa vẽ riêng và dấu độc giả. Giữ ảnh đôi, lời cảm ơn và thông tin hai nhà. Chữ Việt dùng font hỗ trợ dấu thay font chữ Hoa. Nguồn thay dữ liệu theo lần mở, không coi các khoảng cách khác do dữ liệu là lỗi. Chưa xác nhận trùng từng chuyển động.

Chưa chạy bộ kiểm thử, build phát hành hoặc lưu bằng tài khoản thật. Máy hiện tại thiếu cấu hình Supabase. Chưa đưa lên môi trường công khai. Không dùng kết quả thử vòng 1 làm chứng nhận cho bản tích hợp.

## Vòng 1 · lịch sử

**Đang chờ chủ dự án xem.** [Bản gốc Xitie](https://xitie.co/demo/?to=An) · [Bản Việt](http://127.0.0.1:47162/demo/vows/?k=An) · Video 390 px chưa có trong kho · [Bìa](review/390-gate.jpg) · [Sau khi mở](review/390-cover.jpg) · [Toàn trang 320](review/320-full.jpg) / [390](review/390-full.jpg) / [1440](review/1440-full.jpg) · [Tên dài](review/long.jpg)

Chủ dự án muốn làm kỹ từng mẫu, bám VOWS, Việt hóa, xem lại rồi mới chuyển Hiyori B và Heritage. Đề xuất cho đôi có bộ ảnh muốn gửi như một số báo riêng. Người nhận thấy tên mình và có đường tới giờ lễ, bản đồ, hồi âm từ Thông tin nhanh. Không gộp vào Tạp Chí Cưới. So với Ấn phẩm, dấu hiệu riêng sau bìa là thước năm theo cuộn, nhịp ảnh lệch trục có số hình, mẫu vải và dấu độc giả. Chưa xếp hạng.

## Đối chiếu trực tiếp

Xem nguồn ở Chrome 390 × 844 với tên An, chạm và cuộn nhiều đoạn. Nội dung demo gốc có thể thay đổi. Không nhập tài sản của nguồn vào dự án. Ba tình huống bìa đã thử là tranh dọc tràn, ảnh ngang tách chữ và thiếu ảnh dùng nền chữ. Thay chữ Việt dài chuyển sang khung tách ảnh, mỗi tên một hàng khi đủ chỗ.

| Cảnh | Quan sát nguồn và bản Việt | Sai khác, kiểm lại |
|---|---|---|
| Bìa | Giấy sáng, masthead VOWS, dòng chữ nghiêng và mã vạch. Chạm, vuốt lên hoặc bỏ qua. | Dùng EB Garamond cục bộ. Lật quanh mép trên khoảng 800 ms, chế độ giảm chuyển động mở ngay. |
| Ảnh mở | Tên báo trắng, tên khách, tên đôi, ngày, đếm ngược. | Tranh có sẵn thay ảnh chụp. Đưa đếm ngược lên để tránh nút nhanh. Màn nhỏ với tên dài đổi cách đặt ảnh. |
| Chuyện và ảnh | Thước năm theo cuộn, chọn năm để tới đoạn, đường kẻ đôi và nhánh lá, ảnh đánh số trái phải. | Nguồn xem có sáu ảnh, demo có tám. Thiếu chuyện thì ẩn. Thiếu album không lặp bìa thành nhiều hình. |
| Ngày và nơi | Lịch đánh dấu tim, giờ, hai nhà, ba mẫu vải, địa chỉ, lời nhắn chà mở hoặc mở thẳng. | Dùng liên kết bản đồ từng lễ thay bản đồ nhúng. Lịch tuần bắt đầu thứ Hai. Mẫu màu chỉ dành cho dữ liệu demo hiện tại. |
| Hồi âm | Nền xanh đậm, giấy sáng, dùng biểu mẫu sẵn có. | Có thêm mừng cưới và lời chúc theo dữ liệu. Chưa gửi form, không chuyển tiền. |
| Kết | Ảnh đôi, tên, ngày, độc giả và số phát hành, chọn một trong năm dấu rồi nhấn giữ. | Dấu vẽ và ký hiệu riêng, chỉ hiển thị trong phiên, không xuất kỷ vật. Không phát nhạc trong bản thử. |

## Bằng chứng và giới hạn

- [Mã mẫu](basic/theme.js), [CSS](basic/theme.css), [dữ liệu minh họa](basic/demo.js). Tranh Biển Sớm và Giờ Lành có sẵn trong dự án. Lời kể, trang phục, lời nhắn và tên là dữ liệu giả lập do demo cung cấp. Không tự kể thay khách. Chưa nối trình sửa cho các trường riêng. Lời nhắn là nội dung hiển thị chung với hiệu ứng mở, không dùng cho thông tin bí mật.
- Dùng Node 24, đồng bộ engine rồi chạy `node scripts/tools/theme-review.mjs --serve vows`. Ảnh đã chọn nằm trong review/.
- Chrome mô phỏng ba chiều rộng, chạm mở, điều hướng năm, trình xem, chà thư, nhấn giữ dấu, thử giảm chuyển động và bỏ qua. Có dữ liệu tên dài, rỗng, một ảnh, hai ảnh, một lễ, ảnh ngang, thiếu nội dung, ảnh trùng và bộ tĩnh vật. Đã xem thêm vuốt mở bằng chuột và thông tin nhanh. Sửa lỗi mã hóa ký hiệu lịch, độ rõ viền nhập, chỗ nút nhanh và tên dài.
- Chưa xác nhận lưu trên thiệp thật, đổi mẫu A → B → A, gửi phản hồi, liên kết khách từng nhóm, ảnh khách thật, Safari iOS, Zalo hoặc phát hành. Không đổi danh mục. Chưa chuyển M02.
Đợt chỉnh sau M02. Giãn sau chuyện đôi, thu khoảng cách giữa ảnh album, tăng khoảng đọc giữa địa chỉ và thư. Bìa tôn trọng tắt hiệu ứng. Đối chiếu Chrome 390 × 844.

## VOWS · basic

Mã công khai `vows`. [Kiểu trình bày](basic/theme.css).

## Kiểm chứng chuyển cấu trúc · 24/12/2026

Chrome desktop, chế độ lite và giảm chuyển động. Ảnh màn hình đầu ở 320, 390 và 1440 px khớp trước và sau chuyển. Chưa xác minh thiết bị thật hoặc chuyển động đầy đủ. [Phạm vi kiểm thử chung](../../../docs/STATUS.md).
