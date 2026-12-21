# 18/12/2026 · Đang nghiên cứu và phác thảo
[Quyết định](MASTER-PLAN.md) · [120 đề xuất](CATALOG.md) · [11 đánh giá](reviews/BASELINE.md) · [9 hướng thử](design-briefs/PILOT.md) · [So bìa](design-briefs/compare.html)

- Cả 11 ID hiện có giữ nguyên, chưa nghiệm thu theo chuẩn mới. Đã chụp 320, 390, 1440 và phản biện ảnh tĩnh ở 390. Chưa có video, kiểm tra thiết bị thật hay đánh giá người dùng.
- Hồng Thiệp, Thư Tay và Giờ Lành có ba phác thảo bìa mỗi mẫu. Chưa chọn hướng. Sáu mẫu khác ở mức ý tưởng. Cửa Đông Dương gác mở rộng.
- Tiếp theo đối chiếu hình tham chiếu, thay tên dài, dựng cả thân với cùng dữ liệu, kiểm tra sáu trạng thái và bản tĩnh. Lưu quyết định trước khi code. Kiểm tra lại hình ảnh và lỗi lặp của 11 mẫu. Chưa mở các đợt 30/60/90/120.
- Đã có bốn skill dự án, công cụ so ảnh và tìm kiếm trong gallery. Cần kiểm thử luồng web thực tế, tạo thiệp, giá và thiệp cũ trước phát hành.

## Cập nhật sau vòng phác thảo
Hồng Thiệp, Thư Tay và Giờ Lành đã có [bản tương tác toàn trang](design-briefs/full/index.html) và [phản biện](design-briefs/full/REVIEW.md). Ưu tiên bản này khi xem thay cho compare.html. Chưa duyệt phát hành.

## Giờ Lành · ba hạng trên nền mẫu cũ
- Chốt hướng ở MASTER-PLAN.md. Đây là bản thử qua máy chủ review. Với Node 24, chạy `node tests/theme-review.mjs --serve gio-lanh` rồi mở /gio-lanh/ trên địa chỉ được in ra. Có thể đặt REVIEW_PORT=4320. Không mở tiers.html trực tiếp.
- Standard có lời mời và đồng hồ gốc. Premium thêm hai trang tranh và lời riêng. VIP thêm cảnh cuộn qua cổng đến chân dung, đổi ánh sáng theo buổi. Cả ba có album engine, ba phối màu, chưa tách SKU, chưa thay giá. Đã chỉnh nhịp đồng hồ trong theme gốc. Bản full/gio-lanh.html là nghiên cứu cũ, không dùng làm hướng chính.
- Hồng Thiệp và Thư Tay ở full/ có thêm lời riêng và album ảnh lớn, dải chọn, vuốt, toàn màn hình. Lời và tranh minh họa trong bản thử là dữ liệu giả lập. Chưa nối trình biên tập, không tự sinh nội dung cho khách. Kiểm tra Chrome 320/390, chưa có Zalo thật.

## Giờ Lành Premium · vòng kiểm tra chuyển động
Mở trang so sánh /gio-lanh/ trên máy chủ review. Chọn Mở cả ba thiệp, sau đó Xem cuộn tranh. Bìa chung → Standard mở nhanh 460ms, Premium vệt nắng xoay theo vành giờ → cổng cưới → hai họ → Trà sớm và Nắng chiều trải theo tay cuộn → đồng hồ và hồi âm. Bản tĩnh hiển thị đủ tranh.
Phản biện Chrome 320/390/1280: lần đầu thanh cuộn đi quá sớm, đã dời điểm bắt đầu xuống khi tranh vào màn và cho cuộn ngược. Kiểm tra chạm kép, bỏ qua, giảm chuyển động, ngắt tự cuộn, video đối chiếu test-results/so-sanh-premium.mp4. Bản thử vẫn dùng tranh demo, chưa kiểm chứng ảnh khách, Zalo hoặc Safari thật, chưa phát hành.

## Giờ Lành Premium · album, hồi âm và kết
Bản thử /demo/gio-lanh/?edition=premium trên máy chủ review. Album giữ thao tác vuốt và phóng to của engine. Tranh mới trải ngang, mặt trời trượt theo vị trí, hiển thị số ảnh. Phiếu hồi âm kẻ viền, gấp phong thư và đóng dấu Hỷ sau khi nhận trạng thái is-sent. Hoàng hôn đi theo cuộn và đôi hạc mở ra hai phía. Ẩn lời chúc nổi khi đang đọc phiếu và khi cảnh kết xuất hiện.
Đã xem toàn tuyến bìa → hai họ → tranh → đồng hồ → lịch → album → hồi âm → mừng cưới → lời chúc → cảm ơn. Đã sửa chồng ảnh và lời chúc che thông báo. Chrome 320/390/1280, ba màu, thử chọn ảnh liên tục, phóng to, đóng, gửi trống và hợp lệ, giảm chuyển động. Dữ liệu thử cục bộ. Chưa kiểm thử backend thật, Safari, Zalo và album ảnh người dùng. Video cục bộ test-results/gio-lanh-premium-full.mp4.

## Giờ Lành Premium · hai họ, mừng cưới, sổ lời chúc
- Bản review ở /gio-lanh/ có danh sách đến từng phần Premium. Hai nhẫn gặp trên đường chỉ khi mỗi nhà xuất hiện. Giữ thứ tự, danh xưng và địa chỉ theo dữ liệu.
- Từng tài khoản nằm trong một phong bao riêng. Thông tin và nút chép số lấy từ engine. Khi mã đang tải hoặc lỗi, hiển thị trạng thái. Căn giữa mã, ẩn lớp hoa rơi khi xem phong bao mở. Đã tải ảnh VietQR bằng dữ liệu demo, chưa xác minh chuyển tiền.
- Sổ giấy có dải đánh dấu, lật trang và số thứ tự. Giữ các phần tử lời chúc do engine tạo kể cả quà đính kèm. Đã thử sổ trống, hai lời chúc cục bộ, lật hai chiều.
- Rà lại từ bìa tới hoàng hôn qua Chrome. Kiểm tra tên dài 320px, nhà gái trước và giảm chuyển động 390px, thiếu thông tin hai họ và tài khoản 1280px. Đã sửa lỗi thiếu nút chọn buổi lễ làm dừng script. 14 kiểm thử theme và danh mục đạt. Video cục bộ test-results/gio-lanh-premium-v2.mp4. Chưa nghiệm thu trên Zalo, Safari, dữ liệu khách hoặc backend thật. Hồ sơ chỉ là bản thử Premium.

## Giờ Lành VIP · vòng 1 sau khi chốt bản thử Premium
Chủ dự án thích hạc cũ và muốn bỏ cảm giác hiệu ứng AI đại trà lúc mở. Giữ nét vẽ SVG hạc khảm nguyên bản. Trước đó có hạc bay trùng đôi hạc trên đĩa, cánh hoa che giờ, cánh đĩa và ấn son bị ẩn. Bản VIP mở bằng đĩa tám cánh, ấn Hỷ và cửa cưới, bỏ lớp hạc nhân bản cùng hạt bắn khi chạm. Giữ nút mở nhanh. Không thêm nhãn bán hay đổi giá.
Trình tự thử: mặt đĩa → qua cổng → hai họ và tranh mở theo vòng tròn → chọn giờ và ánh sáng cầu sáu nhịp → cửa trăng mở theo cuộn → lịch, album chuyển theo khẩu độ tròn → hồi âm, mừng cưới và sổ chúc dùng lại tính năng Premium → mặt trời hạ sau cầu. Nút Xem cảnh VIP chạy thử trên /gio-lanh/. Video thử cục bộ test-results/gio-lanh-vip.mp4.
Đã kiểm tra khung 320/390/1280, giảm chuyển động, nhà gái trước, dữ liệu dài và trống, cuộn hai chiều. Sửa chữ chồng tại điểm chuyển cảnh, tránh hạc ngang mặt và lời chúc che tranh. Bản thử dùng tên, ngày, tranh và khung cảnh Huế minh họa. Chưa dùng làm mẫu phát hành. Cần nối dữ liệu thật, làm rõ phương án ngoài Huế, thử ảnh khách, Zalo, Safari và điện thoại thật.

## Giờ Lành VIP · vòng 2
Đính chính phản hồi vòng 1. Hạc nét mảnh trong ảnh người dùng gửi chính là mẫu cần bỏ. VIP thay bằng hạc khảm tạo với ImageGen, lưu tại packages/themes/gio-lanh/art/hac-kham.webp. Giữ chuyển động có nguyên nhân, tránh chớp trắng khi vào cổng.
Cảnh cuộn có lớp cửa trước, cầu và chân dung trong cửa trăng. Nửa sau dùng dải ảnh tròn, ấn hồi âm, khay sơn chọn từng người nhận, sổ chúc lật từng trang và cảnh mặt trời lặn. Biểu mẫu còn chia sẻ cấu trúc Premium và chữ hơi mờ khi vừa cuộn tới. Cần xem lại với ảnh thật và trên điện thoại trước khi duyệt.
Đã kiểm tra Chrome giả lập 320/390/1280, đổi hai tài khoản mẫu và tình huống lỗi tải QR. Video cục bộ test-results/gio-lanh-vip-v2.mp4, ảnh test-results/vip-inlay.jpg. Chưa phát hành.

## Giờ Lành VIP · vòng 3
Mở thiệp bằng chuyển động nghiêng của tám cánh đĩa, giữ nhịp đi vào cổng và bỏ quầng chớp. Hồi âm dùng tờ giấy kem trên nền sơn nâu, lựa chọn tham dự đặt cạnh nhau và đóng ấn khi gửi thành công. Bỏ blur chữ lúc cuộn và dành khoảng trống cho nút nổi trên màn nhỏ.
Đã thử Chrome 320/390/1280, cả hai lựa chọn tham dự và từ chối, kiểm tra 14 bài test. Video toàn thiệp ở test-results/gio-lanh-vip-review.mp4 ghi trước chỉnh sửa cuối về blur. Ảnh hồi âm sau chỉnh sửa ở test-results/gio-lanh-vip-rsvp.jpg. Còn cần kiểm chứng ảnh khách và Zalo/Safari trên thiết bị thật trước khi nghiệm thu.
