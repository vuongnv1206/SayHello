# Danh mục hiện hành

## Ba hạng Giờ Lành trong trình tạo

Giờ Lành có ba lựa chọn trong trình tạo. `gio-lanh-standard` dùng hạng basic, `gio-lanh` tiếp tục dùng premium và `gio-lanh-vip` dùng signature. Có 10 lựa chọn từ 8 chủ đề, cộng 7 ID phục vụ thiệp cũ.

Standard dùng bìa giấy sáng, lịch ngay sau lời mời và album lưới. Premium giữ ID cũ, chân dung vòm, đồng hồ và album cuộn. VIP có đĩa tám cánh, ánh sáng đổi theo giờ lễ, album so le, phiếu hồi âm và sổ chuyển trang. Các bản dùng cùng dữ liệu của đôi cưới. [So sánh cục bộ](../../test-results/ten.jpg) gồm 8 mẫu ban đầu, sau đó là Giờ Lành Standard và VIP.

Đợt này chỉnh lịch, ảnh, phần hồi âm và chuyển động theo từng mẫu. Đã thử 390 px thường và 320 px giảm chuyển động trên Chromium với dữ liệu minh họa. Cần kiểm tra ảnh khách hàng, Safari iOS và Zalo trước khi duyệt mỹ thuật. Các ghi chép bên dưới phản ánh từng vòng trước.

## Rà chuyển động và tiến độ remake 11 mẫu

Đã cập nhật trong ứng dụng 4/11 mẫu cũ. Giờ Lành giữ đồng hồ chọn lễ, Phong Thư giản lược bìa và dùng album tem, Mâm Quả chuyển trọng tâm sang ảnh đôi và lịch đón khách, Biển Sớm dẫn đường theo từng điểm hẹn. Bảy mẫu còn lại đang gác theo [đánh giá từng mẫu](reviews/REVIEW-8.md). Bản phác thảo remake trong phòng mẫu chưa thay thế thiệp cũ.

Đã mở và cuộn cả 8 mẫu đang cho chọn trên Chromium với dữ liệu demo ở 390 px và 320 px giảm chuyển động. Lời chúc nổi che lịch, biểu mẫu và đoạn kết. Đã ẩn lớp nổi khi chiều rộng dưới 680 px hoặc chiều cao dưới 641 px, giữ sổ lời chúc. Kiểm tra lại 16 trường hợp không thấy tràn ngang hoặc ảnh đã tải bị lỗi. Ảnh cục bộ [trước](../../test-results/review8.jpg) và [sau](../../test-results/review8-final.jpg) theo thứ tự bảng dưới. Chưa chấm điểm nghiệm thu.

Mốc code 5c9c12d có 8 mẫu cho khách chọn mới và 7 mẫu giữ trong registry để phục vụ thiệp cũ. Đây là trạng thái trong ứng dụng, còn việc nghiệm thu và phát hành được theo dõi riêng. Các mục bên dưới ghi lịch sử và có thể nêu số lượng tại các mốc trước.

| Mẫu | Hạng trong ứng dụng | Trọng tâm kiểm tra tiếp |
| --- | --- | --- |
| Hồng Thiệp | Standard | Tên cha mẹ dài và trường hợp một bên đứng mời. |
| Linh Lan | Standard | Ảnh cưới thật trong khung vòm, album và độ rõ của lịch lễ. |
| Tạp Chí Cưới | Standard | Bố cục biên tập với ảnh ngang, dọc và album ít ảnh. |
| Thư Tay | Standard | Lời mời dài, cách xưng hô và lối tắt đến lịch lễ. |
| Biển Sớm | Premium | Chỉ đường theo nhóm khách, nhiều địa điểm và ảnh cưới thật. |
| Giờ Lành | Premium | Nhịp mở và lựa chọn giờ lễ. So với hai hạng mới ở cùng lịch lễ. |
| Mâm Quả | Premium | Bìa ảnh đôi, trường hợp thiếu chân dung và đường dẫn theo bên mời. |
| Phong Thư | Premium | Tên dài trên bìa, cách mở bằng dấu niêm và luồng hồi âm. |

Mẫu giữ cho thiệp cũ gồm Cửa Đông Dương, Đầm Sen, Hộp Nhẫn, Khăn Voan, Sơn Mài, Tháp Ly và Trầu Cau.

Kiểm tra sau pull trên Windows với Node 24.22.1: build Next.js thành công, 272 bài `npm test` và 17 bước `npm run test:couple` đạt. Luồng Chromium dùng cơ sở dữ liệu tạm, gồm chọn mẫu, lưu, mở link khách, hồi âm và quản lý thiệp. Đã kiểm tra thứ tự 8 mẫu đang mở và 7 mẫu lưu trong registry.

Đang chuẩn bị cho mốc 30 mẫu đã duyệt. Ưu tiên nghiệm thu nhóm Standard đang cho chọn và Giờ Lành Premium qua luồng tạo → lưu → mở thiệp → hồi âm, với ảnh ngang, ảnh dọc, thiếu ảnh và tên dài. Kiểm tra Safari iOS, Zalo và điện thoại thật. Chấm lại bìa, thân, chuyển động, nhạc, hoa rơi và album theo tiêu chí từng hạng. Sau vòng này, chọn đợt mẫu mới theo nhu cầu còn thiếu và theo dõi số mẫu đã duyệt riêng với số mẫu kỹ thuật.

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

## Quyết định thiết kế trước mốc 30

Đã rà 11 mẫu theo thứ tự thư mục packages/themes, khung Chrome 390 × 844, giảm chuyển động. Ảnh cục bộ test-results/audit11.jpg gồm bìa, đoạn đầu, khoảng giữa và đoạn cuối. Ba cột cuối là Giờ Lành cùng dữ liệu. Đây là đề xuất cho kho mới. Các thiệp đã phát hành vẫn dùng được.

| Mẫu | Đề xuất | Căn cứ và việc cần làm |
|---|---|---|
| Biển Sớm | Gác | Bìa và đầu thiệp cùng bó hoa xanh, khó nhận ra đám cưới biển. Chỉ mở lại khi có cảnh biển và bố cục cho ảnh ngang. |
| Cửa Đông Dương | Gác | Cửa xanh chuyển vào sân nhà khá rõ nhưng phần lễ dựa nhiều vào khung hoa. Chờ nhu cầu cưới tại nhà cổ. |
| Đầm Sen | Nâng cấp | Hoa sen nhận diện tốt, lặp ở bìa, tên và lịch. Giảm số bông, để khoảng thoáng cho ảnh và dùng mặt hồ nối cảnh. |
| Giờ Lành | Giữ | Mốc giờ và quỹ đạo mặt trời dẫn tới từng lễ. Kiểm chứng ba hạng với dữ liệu khách trước phát hành. |
| Hộp Nhẫn | Nâng cấp | Hộp nhung và nhẫn hợp nghi lễ. Thân chia ô chữ nhật tối liên tục, cần đưa chi tiết chế tác vào album và hồi âm. |
| Khăn Voan | Nâng cấp | Khung voan hồng riêng ở bìa nhưng bó hoa ở phần tên gần Biển Sớm. Dùng độ trong của vải dẫn vào chân dung. |
| Mâm Quả | Giữ | Tráp đỏ, hoa quả và mảng son xuyên suốt. Giữ trọng tâm lễ hỏi để tách khỏi Hồng Thiệp. |
| Phong Thư | Giữ | Phong bì niêm sáp và tem theo từng buổi lễ có liên kết. So mù với Thư Tay trước khi tính thêm mẫu. |
| Sơn Mài | Nâng cấp | Tranh đôi trên nền đen đỏ nổi bật, lịch và khung chữ phẳng. Cần thử độ sâu khảm qua chuyển động và ở chế độ tĩnh. |
| Tháp Ly | Nâng cấp | Rót ly nhận diện tốt nhưng xuất hiện muộn sau nơ và hoa. Đưa nghi thức nâng ly lên bìa, bớt đốm sáng. |
| Trầu Cau | Gác | Cổng mái ngói gần Giờ Lành, lịch xanh còn chung chung. Cần câu chuyện trầu cau ở cả mở, lễ và kết. |

### Giờ Lành

Chốt hướng Standard đọc thẳng vào ngày và từng buổi lễ, Premium kể bằng tranh, chân dung và ánh sáng, VIP mở đĩa tám cánh rồi qua cửa trăng, khay son và sổ lật trang. Standard và Premium còn gần nhau ở bìa tĩnh. Tính một chủ đề. Chỉ xét độc lập khi qua so sánh thân, cách dùng ảnh và tương tác. Bản phân hạng chạy ở máy chủ review, cần nối luồng tạo thiệp, thử ảnh thật, Zalo, Safari và đánh giá người thật.

### Hồng Thiệp và Thư Tay

Bản thử toàn trang tại design-briefs/full. Hồng Thiệp mở chữ Hỷ, hai họ đi trước lời mời, lịch son, ảnh vòm, đóng ấn và kết hình vòm đảo. Thư Tay rút giấy khỏi bì, thư có chữ ký, ảnh rời, lời riêng, lịch hẹn, hồi âm trên giấy và ảnh tròn kết thư. Thử 320 và 390 px, giảm chuyển động và bình thường. Dữ liệu minh họa, lời chúc chỉ tồn tại trong phiên xem, mừng cưới là chỗ giữ thông tin. Cần ảnh thật và tích hợp engine để xét phát hành.

### Lộ trình

Giữ 3 hướng, sửa 5, gác 3. Thử tiếp Trắng Ngà, Linh Lan và Tạp Chí Cưới để bổ sung cưới tối giản, hoa và ảnh thật. Đo số lần sửa sau phản biện, thử che tên, bỏ màu và bỏ bìa trước khi lập danh sách sản xuất 30 mẫu. Chỉ đếm thiết kế đã nghiệm thu.

## Đợt thử Trắng Ngà, Linh Lan, Tạp Chí Cưới

Mở [bảng so sánh](design-briefs/full/spring-board.html). Dùng chung Minh Anh, Quang Huy và hai buổi lễ để so sánh. Tranh đôi từ tranh.png của bản thử, linh-lan.webp do ImageGen tạo, phông EB Garamond và Great Vibes có OFL trong thư mục. Thử thay bốn ảnh cục bộ ở cuối mỗi mẫu. Ảnh và lời chúc chỉ tồn tại trong trang. Mừng cưới là phần giữ chỗ, chưa có dữ liệu giao dịch.

| Hướng | Cặp đôi và cách khách đọc | Quyết định |
|---|---|---|
| Trắng Ngà | Cặp đôi ít ảnh muốn đặt tên và gia đình trước. Khách đọc giờ theo cột rồi đến lịch, lời riêng, album. | Thử Standard. Giữ chữ lồng và khoảng trắng. Kiểm tra thêm tên dài, tránh đơn điệu ở thân. |
| Linh Lan | Tiệc vườn, hoa trắng. Bó hoa dẫn tới chân dung hai nhà, lời riêng, ảnh, lịch và hồi âm. | Thử Standard. So thêm với Khăn Voan, hạn chế lặp hoa. |
| Tạp Chí Cưới | Cặp đôi có bộ ảnh biên tập. Bìa chân dung, lời hẹn trên trang tối, album theo lưới, giờ lễ và sổ chúc. | Thử Premium. Cần bộ ảnh cưới có quyền sử dụng để duyệt nhịp ảnh và kiểu cắt. |

Chrome 320 giảm chuyển động và 390 thông thường đã thử mở, album, từ chối tham dự, lời chúc kèm hồi âm và lời chúc riêng, thay ảnh bằng dữ liệu minh họa. Còn dùng chung phần biểu mẫu, cần nối engine, thử Safari và Zalo. Chưa tính vào 30 mẫu đạt chuẩn.

## Chuẩn tương tác cho mọi mẫu
Bổ sung nhạc nền và hoa rơi cho mọi mẫu theo yêu cầu mới. Khách chủ động mở thiệp để phát nhạc, có thể tắt từng hiệu ứng. Tôn trọng giảm chuyển động. Trắng Ngà, Linh Lan và Tạp Chí Cưới có thêm tranh phố cũ, áo dài, trà, lời kể minh họa và giờ đón khách. 11 mẫu cũ đều được phép thiết kế lại, kể cả nhóm từng đề xuất gác. Giữ tương thích dữ liệu thiệp đang dùng.

## Đợt thủ công và 11 bản cũ

Xem [danh sách tương tác](design-briefs/full/collection.html). Từ gốc dự án chạy python -m http.server 4344 --bind 127.0.0.1 và mở /docs/collections/design-briefs/full/collection.html trên cổng 4344. Mục Giờ Lành dùng máy chủ review với REVIEW_PORT=4339 và node tests/theme-review.mjs --serve. Các mẫu là phương án thiết kế cho dữ liệu giả lập, không ghi dữ liệu khách.

- Thêu Tay dùng tranh ImageGen theu.webp, vòng chỉ và hai áo dài so le. Chuyển cảnh khi cuộn điều khiển góc xoay khung. Cần kiểm chứng cảm giác đường kim trên màn hình thực.
- Hộp Nhẫn dùng lớp hộp và nhẫn trong kho gốc. Nắp quay theo bản lề khi mở và theo tiến độ cuộn khi đến đoạn trao nhẫn. Cần thử thêm tên dài và khung thấp.
- Thiệp Nổi dùng cửa hai cánh và lớp giấy bật lên. Cảnh giữa mở phối cảnh khác bìa. Mép gấp còn phẳng khi nhìn trực diện.
- Chín bản thử thay hướng cũ dùng atelier.webp do ImageGen tạo. Biển Sớm lấy biển và buồm làm chủ đạo, Khăn Voan dùng vải ren, Trầu Cau dùng lá và quả. Cửa Đông Dương gắn với căn nhà có ý nghĩa trong lời kể minh họa. Đầm Sen, Mâm Quả, Phong Thư, Sơn Mài và Tháp Ly có tranh riêng, sắp lại trình tự theo nghi thức. Giờ Lành dùng bản ba hạng đã làm. Hộp Nhẫn chỉ tính một lần.
- Đã rà 15 bản trên Chrome, ảnh ở 390, tương tác ở 320, tắt nhạc, bật hoa khi giảm chuyển động và chọn người nhận. Sáu bản mới thử cả album, hồi âm và thay bộ tranh. 97 bài kiểm thử gốc và danh mục đạt. Video cục bộ test-results/three-craft.mp4 quay trước khi thêm nút đổi bên nhận quà, không thu âm. Ảnh test-results/covers15.jpg và matrix.jpg.
- Điểm yếu chung còn lại là lịch, biểu mẫu và album dùng lại nhiều cấu trúc. Hướng mới cần đánh giá bỏ bìa và thử ảnh khách trước khi tính độc lập. Chưa thay thiết kế mặc định của thiệp phát hành. Cần kiểm tra thiết bị thật và nối luồng tạo thiệp trước nghiệm thu.

## Chọn mẫu qua phần thân và tích hợp trình tạo

Chủ dự án loại hướng đặt hộp nhẫn giữa bìa. Ẩn Hộp Nhẫn khỏi gallery và bộ chọn mới, giữ registry cho thiệp cũ. Thêu Tay tiếp tục ở bản thử. Che bìa và bỏ màu khi đánh giá. Nếu chỉ thay tranh là có thể đổi tên mẫu, cần xem lại lý do khách chọn mẫu. Khả năng giúp cặp đôi kể chuyện bằng ảnh và giúp khách tìm đúng lễ là hai giả thuyết cần quan sát khi dùng thật.

Đã đưa Linh Lan và Tạp Chí Cưới vào Standard Kit, mỗi mẫu ba bảng màu. Tạp Chí Cưới thử ở hạng Standard dù kế hoạch ban đầu đề xuất Premium. Hai mẫu dùng chung engine, giữ nhạc, hoa, lời chúc trong sổ. Linh Lan ghép thông tin từng gia đình với chân dung và dẫn thời gian dọc cành hoa. Tạp Chí Cưới đặt ảnh ngang toàn hàng, giữ tỷ lệ ảnh và chú thích nếu có. Dùng tranh minh họa của dự án, không dùng bộ ảnh người AI Giấy Ngà.

Build Next mặc định bằng Node 24.19.0, 98 kiểm thử theme và danh mục, 17 bước trên cơ sở dữ liệu tạm gồm chọn mẫu, xem thử, lưu và mở đường dẫn khách. Bằng chứng cục bộ test-results/compare-body.jpg và test-results/linh-lan-tap-chi.mp4. Cần quan sát khách hàng thật, ảnh tải lên, Safari và Zalo. Chưa phát hành lên máy chủ.

## 21/12/2026 · [Rà lại 11 mẫu cũ](reviews/REVIEW-11.md)

Giữ Giờ Lành và Phong Thư. Ẩn chín mẫu khỏi lựa chọn mới, giữ registry để sửa và xem thiệp cũ. Ưu tiên làm lại Mâm Quả theo nhu cầu mời hai nhà. Biển Sớm chỉ thử khi có bối cảnh cưới ven biển. Bảy mẫu còn lại gác. Chưa triển khai bản thiết kế mới hoặc phát hành.

## 21/12/2026 · Mâm Quả trở lại bộ chọn Premium

Sau [vòng rà 11 mẫu](reviews/REVIEW-11.md), đưa Mâm Quả vào thử trong luồng thật, giữ ID, hạng và giá. Tổng cộng 5 lựa chọn. Thiệp cũ cùng ID sẽ nhận bố cục mới. Đây là bản thử cần người thật xem và đánh giá.

- Giữ mở khăn tráp và kết đậy tráp. Đổi bóng đôi lặp sang 8 tranh minh họa có sẵn từ packages/standard-kit/assets, sao chép vào gói để trình dựng độc lập tải được. Hai ảnh riêng là áo dài minh họa. Chưa có chân dung khách thật.
- Thay trò bày lễ vật bằng lịch đón khách. Đặt cha mẹ và địa chỉ ngay dưới ảnh mỗi người theo thứ tự thiệp. Khi có nhiều lễ, chỉ nối các địa điểm ghi rõ nhà trai hoặc nhà gái (có thể có tiền tố “Tư gia” hoặc “Tại”). Tiệc chung chỉ có một thẻ chi tiết. Khách tự chọn lễ khi xác nhận. Không tự gán bên hoặc đổi dữ liệu RSVP.
- Dùng bộ lọc nhóm hiện có cho lịch, liên kết dưới ảnh, ngày cuối thiệp và đếm ngược. Nếu nhóm không dự buổi chính thì ẩn lịch tháng và đếm ngược của buổi đó. Trên di động ưu tiên địa chỉ trước lịch tháng và bỏ tráp lớn trước biểu mẫu.
- [So trước và sau](../../test-results/mq-final/index.html) và [video 390px](../../test-results/mam-qua.mp4). Bên trái là thiệp đủ lễ, bên phải là nhóm nhà gái bản nhẹ. Đã rà ảnh 320, 390, 1440. Ảnh so sánh chụp trước chỉnh bộ lọc ngày cho nhóm. Video quay lại sau chỉnh.
- Node 24.19, build Next, 100 kiểm thử mẫu và danh mục, 21 kịch bản Chrome cho ba mẫu thử và album cũ. Cần thử người dùng có tìm đúng bên khi có hai địa chỉ, ảnh tải lên, Safari và Zalo. Phần album và sổ chúc còn theo cấu trúc chung. Chưa nghiệm thu hay triển khai máy chủ.

## 21/12/2026 · Hồng Thiệp, Thư Tay và tranh Mâm Quả

Đã đăng ký hai mẫu Standard trong packages/standard-kit, thêm poster, tìm kiếm, bộ chọn và kiểm tra lưu/mở lại. Hiện có 7 lựa chọn mới. Ba bảng màu mỗi mẫu là phối màu của cùng một thiết kế.

- Hồng Thiệp dành cho cha mẹ cùng đứng tên mời. Tờ gấp mở sang bên, chữ Hỷ bằng nét vẽ, hai họ theo đúng thứ tự, tên đầy đủ hội về một ngày chung. Lịch tháng đứng trước địa chỉ, ảnh đôi đi cùng khung vòm. Cần thử tên cha mẹ dài trên giấy in son và trường hợp chỉ một bên đứng mời.
- Thư Tay dành cho đôi muốn tự viết lời mời. Giấy gấp hai nếp, ảnh rời, dòng kẻ, chữ ký và trang hồi âm. Ô Nội dung Thư Tay trong trình tạo giữ xuống dòng, tối đa 800 ký tự, dùng chung cho khách của thiệp. Tên khách tự thay ở lời chào. Không chuyển nội dung này sang báo hỷ, ăn hỏi hoặc cảm ơn. Tránh đọc thư dài mới thấy lịch bằng nút Thông tin nhanh. Cần thử cách xưng hô với người lớn. Album và biểu mẫu còn dùng chung engine.
- Mâm Quả dùng ô giữa của [bộ chín tranh](design-briefs/full/atelier.webp) ở bìa và kết, thay thao tác kéo khăn bằng chuyển cảnh từ tranh sang thiệp. Đã thay poster. Các ô còn lại chưa được đưa vào mẫu thật trong đợt này. Không dùng tranh tem cho Thư Tay để tách khỏi Phong Thư.
- Phông EB Garamond và Great Vibes từ bản thử, kèm OFL trong packages/standard-kit/assets. Tranh đôi và áo dài dùng lại từ Standard Kit. [Bìa 320px](../../test-results/three-covers.jpg), [sáu phối màu](../../test-results/pp-palettes.jpg), [so hai lượt dựng 390px](../../test-results/paper2/index.html), [video hai mẫu](../../test-results/hong-thiep-thu-tay.mp4). Bìa 320px được chỉnh khoảng cách sau lượt quay và build.
- Chrome Windows, Node 24.19. Build Next, 17 bước luồng cặp đôi trên DB tạm, 270 kiểm thử npm test. Đã thử xem album bằng bàn phím, mở nhanh địa điểm, thiếu ảnh, trùng ảnh, tên dài và đảo thứ tự gia đình. Chưa có nghiệm thu người thật, Safari, Zalo hay ảnh tải lên. Chưa triển khai lên máy chủ.

## Ba mẫu cũ · vòng giản lược mở thiệp

- Bỏ hiệu ứng chạm tung hạt cả ba mẫu. Vẫn giữ nhạc, hoa rơi và nút bỏ qua. Giờ Lành gốc dùng vòm chân dung, mở 460 ms, giữ cung chọn giờ. Khi có ảnh địa điểm, dùng ảnh đó ở đầu thân. Phong Thư mở 1120 ms, Mâm Quả 1060 ms. Các thời lượng này tính tới lúc gọi mở của engine.
- Hai bộ tranh minh họa tạo bằng imagegen, mỗi bộ 8 khung, ở images/sunrise và images/postcards. Mâm Quả giữ tranh áo dài. Không suy diễn từ tranh sang chất lượng ảnh khách. Phong Thư dùng album tem, Giờ Lành trải ảnh theo chiều cuộn, Mâm Quả giữ trình chọn ảnh. Cập nhật poster 600 × 1233.
- [Video so sánh](../../test-results/three-final.mp4) ghép khung Chrome, tốc độ minh họa, không âm thanh. [Bìa](../../test-results/covers-final.jpg). 103 kiểm thử đạt. Trình xem mở được cả ba, số ảnh khác nhau trong trình xem lần lượt 6, 7, 8. Cần thêm ảnh khách, kiểm tra Safari, Zalo, đo thời gian thực và phản biện lại phần QR, biểu mẫu còn gần nhau. Chưa nghiệm thu.

## Mừng cưới và hồi âm · Giờ Lành, Mâm Quả, Phong Thư

Giờ Lành cho xem giờ và ngày khi chọn lễ, chép số ngay hoặc mở QR riêng. Mâm Quả chỉ ghi bên khi địa điểm xác định được, mở phiếu theo người nhận. Phong Thư dùng dòng hồi âm có giờ, mở bưu thiếp theo tên người nhận. Không đoán tài khoản từ bên mời. QR tĩnh trên nền trắng và thông báo nếu tải lỗi. Sửa lỗi hiện trường số người khi đã cáo lỗi.

[So sánh Chrome 390px](../../test-results/reply-gifts-final.jpg). Đã xem QR demo tải từ VietQR. 240 kiểm thử đạt. Chạy tests/reply-gifts.mjs với máy chủ tests/theme-review.mjs --serve để thử 3 mẫu × 2 chiều rộng, hồi âm demo, chuyển tài khoản, sao chép giả lập và QR lỗi ở 320px. Chưa xác nhận quét bằng ứng dụng ngân hàng, Safari hay Zalo.
Phản hồi chủ dự án về Phong Thư: bìa quá màu mè. Đã bỏ hoa, nơ, viền và nền loang, giữ dấu niêm trên giấy ngà. Chuyển tên khách xuống dưới để không bị cắt khi tên đôi cưới dài. Thử mở bằng dấu niêm ở 320 và 400 px. Mâm Quả giữ ở nhóm truyền thống, cần thử mức độ khách thích bìa tráp.

## Biển Sớm · [rà tám mẫu với bộ tranh remake](reviews/REVIEW-8.md)

Chỉ đưa Biển Sớm trở lại Premium. Tổng cộng 8 mẫu được chọn mới. Giữ bảy mẫu khác trong registry cho thiệp cũ. Bộ tranh có bảy ô ứng với tám mẫu rà lần này. Dùng tranh thuyền ở bìa và sáu tranh minh họa mới ở thân. Đã thêm hướng dẫn từng điểm hẹn, lối tắt từ đầu thiệp, giờ trên phiếu xác nhận và sửa lọc bản đồ theo nhóm. Cần thử với khách đi xa và địa điểm thật trước khi nghiệm thu.

## Mâm Quả · hướng C theo quyết định chủ dự án

Lấy ảnh đôi làm bìa. Nếu thiếu ảnh dùng chữ Hỷ. Mở bằng ảnh hoặc nút trong 620 ms, bỏ qua được. Lời mời dẫn thẳng đến lịch đón khách, hình tráp nhỏ chỉ nằm trên phần giới thiệu hai họ. Tranh chân dung mới là minh họa imagegen dựa trên hero.webp và thanks.webp. Khi thiếu chân dung riêng, giữ tên và gia đình, tránh tự gán vai cho ảnh album. Khép thiệp bằng ảnh đôi. Giữ lời chúc trong sổ, bỏ thông báo che nội dung. Đã đồng bộ poster.

[Toàn trang](../../test-results/mq-c-mam-qua_390.png) · [Video không tiếng](../../test-results/mam-qua-c.mp4). Chrome 320, 390, 400, 1440, kiểm tra tỷ lệ bìa với ảnh thử ngang và dọc ở 360. Đã thử nhóm khách, ảnh ít, tên dài, album, hồi âm và sao chép giả lập. Chưa thử ảnh thật của khách hay Zalo và Safari trên điện thoại. Ảnh rất ngang chiếm ít chiều cao. Chưa nghiệm thu phát hành.
