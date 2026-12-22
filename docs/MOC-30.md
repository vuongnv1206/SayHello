# Mốc 30 lựa chọn

Đây là hồ sơ tại f74c778. Sau đợt dọn ảnh ở 6b85c42, Hoa Ép đã chuyển sang kho ảnh chung. Xem [kết quả rà soát](AUDIT-30.md) và [mốc tiếp theo](MOC-60.md).

Mỗi màu là một tùy chọn trong mẫu. 30 lựa chọn thuộc 25 chủ đề. Giữ nguyên 12 mã cũ trong registry.

## Lịch Bàn

Đôi cưới có lễ gia đình và tiệc ở ngày khác muốn người thân xác định đúng ngày, giờ và nơi đến. Cân nhắc lịch treo có cả tháng ở bìa, thẻ ngày kiểu vé và lịch để bàn có ảnh đôi. Chọn lịch để bàn để tên, ảnh và ngày đều có chỗ, tránh chữ nhỏ trên bìa.

Khác Giờ Lành ở bìa lò xo, trang lịch riêng theo ngày và phiếu hồi âm liệt kê các buổi. Khách chọn buổi để xem tháng, đếm ngược, địa chỉ và bản đồ mà không tác động lựa chọn tham dự. Khi có một buổi, ẩn hàng nút. So với Bản Đồ Hẹn Ước, ngày tổ chức giữ vị trí chính, bản đồ chỉ mở khi khách cần đường đi.

## Hoa Ép

Đôi thích chất giấy và có ảnh vườn hoặc ảnh áo dài muốn chân dung nổi bật trên tông sáng. Cân nhắc vòng hoa, hoa in tràn nền và cành hoa ép dưới giấy can. Vòng hoa dễ che mặt, họa tiết tràn nền gây nhiễu cho lịch và địa chỉ. Chọn cành cúc cánh bướm vẽ SVG riêng, giữ khoảng trống cho tên.

Khác Hồng Trắng ở ảnh vòm mở qua giấy can, hai trang ảnh đặt lệch và đoạn sổ chúc trên nền giấy. Cành hoa giữ vai trò đánh dấu đầu và cuối phần ảnh. Dùng tên buổi và lời mời theo dữ liệu thật. Không suy diễn khách tổ chức tiệc ngoài trời.

## Sáu cảnh

| Phần | Lịch Bàn | Hoa Ép |
|---|---|---|
| Bìa | Chân dung ngang, ngày lớn theo nhóm khách | Chân dung vòm, cành hoa đặt bên mép |
| Mở | Tờ lịch xoay quanh mép trên trong 970 ms | Giấy can và cành hoa tách sang trái trong 1080 ms |
| Lời mời | Ảnh và chữ căn trái, liên kết xem lịch | Bản in nghiêng, chân dung hai họ |
| Lịch | Lật theo buổi, đếm ngược theo đúng ngày | Liệt kê từng lễ, lịch chung theo buổi được mời |
| Ảnh | Album có gáy, vuốt, chọn ảnh nhỏ, phóng lớn | Dải ảnh in màu, hai khung ảnh ghép và chú thích |
| Cuối | Phiếu hồi âm, QR theo người nhận, sổ đóng gáy | Hồi âm trên giấy, QR, sổ chúc và hoa dưới chữ ký |

Ảnh lấy từ kho minh họa có sẵn của SayHello trong packages/themes/phong-thu/images/postcards, bien-som/images/coast, packages/standard-kit/assets. Không dùng nguồn ngoài. Chưa đối chiếu hồ sơ quyền riêng từng ảnh. Tranh cành hoa trong layouts/posy.js. Tôn trọng giảm chuyển động và hỗ trợ ?open=1.

## Kiểm tra

Sau khi sync và build Next production, chạy tại gốc repo với Node 24 và CHROMIUM_PATH trỏ tới Chrome.

~~~powershell
$env:PAGES_ONLY='1'
node tests/edition-save.mjs
$env:REVIEW_PORT=46112
node tests/theme-review.mjs --serve lich-ban hoa-ep
~~~

Mở cửa sổ khác chạy node tests/pages-review.mjs. Bản xem, ảnh toàn trang và phim nằm cục bộ trong test-results. Video ghép từ ảnh dựng trên Chromium để đối chiếu chuyển cảnh, không đo tốc độ thực.

Đã thử 320 px với tên dài, thiếu ảnh, 390 px và 1440 px với hai ảnh. Đã sửa tên đôi xuống dòng không đúng, ảnh lặp giữa lời mời và album, ngày trong nhóm khách riêng. Kiểm tra hai lễ khác tháng trên Postgres tạm, lưu thiệp rồi mở lại bằng phiên khách và trình sửa. Kiểm tra RSVP và sổ lời chúc qua chế độ demo. Chưa thử thanh toán, Zalo hoặc iPhone thật. Lịch Bàn có lợi thế rõ nhất với hai buổi khác ngày. Hoa Ép cần thêm thử nghiệm ảnh nhóm ở mép trái và ảnh ngang trước khi duyệt phát hành rộng.
