# Botanical Pressed Wildflower · M21

Mã công khai `botanical-pressed-wildflower`. Hạng kỹ thuật tạm `basic`; chủ dự án đã cho phép triển khai, ưu tiên giống bản mẫu và tạm chưa xét tier. [Mã](basic/theme.js) · [CSS](basic/theme.css) · [Cành hoa tự vẽ](basic/art.js).

[Nguồn · variant 48839](https://www.paperlesspost.com/card/botanical-pressed-wildflower?variant=48839) · [Quy trình](../../../docs/THEMES.md) · [Tiến độ](../../../docs/STATUS.md)

## Trạng thái và phạm vi

Đã dựng bản Việt theo phương án đã duyệt, tạm đặt Standard. [Demo](http://127.0.0.1:4319/demo/botanical-pressed-wildflower/) · [Trình tạo](http://127.0.0.1:3000/tao-thiep/?mau=botanical-pressed-wildflower). Thay đổi đang ở local.

Đôi cưới phù hợp: thích lời mời ít chi tiết, một cành hoa mảnh và giấy sáng, ảnh cưới giữ nguyên màu. Đây là giả thuyết, chưa kiểm chứng với người mua. Khách đọc ngay tên, ngày giờ, địa điểm và tìm RSVP; không phải mở phong bì qua nhiều thao tác.

## Quan sát nguồn và giới hạn

Mở đúng URL trên trình duyệt in-app desktop, xem mặt thiệp tại viewport mặc định 1280 × 720. Quan sát ảnh sản phẩm và cấu trúc nội dung. Đã yêu cầu chuyển 390 × 844 nhưng ảnh chụp trả về co nhỏ bất thường, nên không coi đó là kiểm chứng bố cục nguồn trên mobile. Chưa vào Customize hoặc Preview, chưa xem chuyển động phong bì và trải nghiệm người nhận. Chưa thấy một thân thiệp cuộn đầy đủ. Không tải hoặc nhập ảnh, mã, cành hoa hay tài sản của Paperless Post; chưa có quyền tái sử dụng chúng. Không lưu ảnh/video nguồn trong lượt này.

Mặt thiệp quan sát được: giấy kem có vân nhẹ, tên xếp bên trái phía trên, nội dung ngắn phía dưới trái; cành hoa đồng nội nét mảnh màu xanh xám uốn theo mép phải, lá nhỏ và hoa thưa. Phía sau là phong bì tối, lót xanh lá có nhánh nhỏ. Trang có các lựa chọn màu nhưng chưa thử đổi biến thể, không lấy tên màu trên bộ lọc làm bằng chứng về mọi hình đã xem.

## Thiết kế đã chọn

Mặt thiệp bám tương quan chữ trái / cành phải của nguồn, vẽ cành mới bằng tài sản tự tạo có thể chỉnh sửa, không trace hình gốc. Phần thân dưới đây do SayHello thiết kế bổ sung, không nhận là bản sao của nội dung Paperless Post chưa quan sát.

| Cảnh | Thiết kế đề xuất | Dữ liệu và khả năng thu gọn |
|---|---|---|
| Bìa | Một tờ giấy kem, tên bên trái, cành mảnh bên phải; gợi lót xanh ở mép sau | Ngày dương/âm, địa điểm và RSVP đọc được từ đầu. Tên dài đẩy cành ra mép trước khi giảm cỡ chữ; không xếp từng chữ tiếng Việt theo chiều dọc |
| Mở | Chạm một lần, giấy dịch nhẹ để vào lời mời; đề xuất 650 ms và bỏ qua | Không coi thời lượng này là đo từ nguồn; lite/reduced motion mở ngay, không bắt chờ phong bì |
| Lời mời và hai họ | Giữ trục chữ trái, lề giấy rộng, nét phân cách mảnh; hai họ thành hai nhóm rõ ràng | Thứ tự theo dữ liệu, bỏ phần thiếu; không tự gán tiệc vườn, vùng miền hoặc nghi lễ từ tên chủ đề |
| Ảnh đôi và album | Sang trang ảnh không có cành chồng lên ảnh; nền giấy sáng, ảnh nguyên màu, filmstrip và lightbox engine | 8 ảnh khác nhau trong demo; với 0/1/3 ảnh thì bỏ trang trống và tránh lặp bìa ngay ở ảnh kế; ảnh ngang có chỗ nguyên tỷ lệ |
| Lịch và địa điểm | Hàng ngày/giờ/địa điểm trái, nhãn nhỏ xanh đậm; mỗi lễ có bản đồ riêng | Nhiều lễ khác tháng không dùng lịch chung sai ngày; địa chỉ dài xuống dòng tự nhiên, lọc nhóm khách |
| Hồi âm, mừng cưới, lời chúc | Vùng giấy phẳng, nhãn đọc rõ; không lặp thẻ bo góc ở mọi phần | Nội dung theo loại thiệp và dữ liệu; QR có nền sạch, chữ đủ tương phản; dùng form engine |
| Cảm ơn | Tên và lời cảm ơn theo dữ liệu; nhánh nhỏ ở ngoài vùng ảnh/chữ | Thu gọn nếu không có ảnh kết; không thêm lời kể hoặc kỷ niệm thay khách |

Ba tình huống phải so trước nghiệm thu: (1) mặt thiệp đủ nội dung theo tỷ lệ nguồn, (2) “Nguyễn Hoàng Phương Thảo” và “Trần Minh Khôi”, địa chỉ dài, (3) không ảnh, một ảnh và nội dung ngắn. Chưa dựng hoặc đo bất kỳ tình huống nào. Đề xuất bảng màu đầu “Giấy Kem · Lá Xám”; chưa thiết kế thêm các màu chưa quan sát.

## Đối chứng tám mặt

So với Hoa Ép để ghi bối cảnh, giữ sản phẩm riêng theo quyết định đợt 23 mẫu: chủ đề là cành đồng nội đơn; vật liệu giấy kem và lót xanh; bìa chữ trái/cành phải thay bố cục giấy can của Hoa Ép; chữ tên ngắt hàng có chủ đích; thân giữ trục trái; ảnh chuyển sang vùng sạch không phủ cành; tương tác mở một lần và viewer chung; nhịp từ lời mời ngắn sang ảnh rồi lịch. Đây là phương án cần nhìn bản dựng, chưa phải bằng chứng khác biệt hoặc căn cứ nâng hạng.

## Tài sản và nghiệm thu sau duyệt

Cành mới phải có nét thực vật tự nhiên, lá/hoa thưa và nguồn quyền rõ ràng. Không lấy ảnh sản phẩm làm nền thiệp, không đưa người AI giả ảnh chụp vào demo. Font có dấu và giấy phép trong repo; tranh demo dùng ánh xạ chung, không sao chép mã/ảnh của Hoa Ép. Dùng nhạc có sẵn được phép dùng, không tải nhạc từ nguồn tham khảo.

Kiểm mặt thiệp trước, sau đó toàn thân ở 320/390/1440 px; tên dài, địa chỉ dài, ảnh ngang/dọc/sáng/tối, 0/1/3/8 ảnh, nhiều lễ, nhóm khách, báo hỷ, lite/reduced motion và nút tắt hiệu ứng. Chữ thân ít nhất 16 px, nhãn 13 px, tương phản 4.5:1; cành không chạm chữ hoặc QR. Album dùng chung, mọi form và dữ liệu lưu phải thử trên môi trường cô lập, gồm A → B → A. Sync, test, lint, typecheck, build, ảnh toàn trang và video không âm thanh sau khi có mã. Chưa duyệt mỹ thuật cho bản chạy. Safari iOS, Zalo, ảnh khách thật và phát hành chưa xác minh.

## Kiểm bản local

Đã chụp bìa và toàn trang ở 320, 390 và 1440 px trong test-results/phase2. Chromium đã thử tên dài, mở bằng Enter, chọn ảnh thứ ba và đóng trình xem bằng Escape ở cả ba kích thước. Demo dùng tranh chung trong dự án và để nhạc trống. Video 390 px không âm thanh nằm cạnh ảnh toàn trang. Các bài kiểm tra render, registry, lint và build đạt. Cần thử thêm thiết bị thật và luồng lưu qua tài khoản thực tế.
