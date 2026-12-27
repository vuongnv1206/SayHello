# Kho kỹ thuật và kiến thức thiết kế

## Tra theo nhu cầu

Trong Admin mở **Gợi ý thiết kế theo nhu cầu**, dùng ô tìm chung. Từ gốc repo chạy `npm run ideas -- "nhiều lễ"`, `npm run ideas -- "ít ảnh"` hoặc `npm run ideas -- "hồi âm tối giản"`. Tìm đủ các từ, có thể bỏ dấu và đổi thứ tự. Nếu ít kết quả, bớt từ rồi tra tiếp theo vật liệu hoặc cử chỉ. Mở demo đúng ID, đối chiếu README và mã. Tra ID trong [ánh xạ](../../packages/theme-files.json) khi tên biến thể khác tên thư mục.

- [Gợi ý](../../apps/web/src/app/admin/kho-sang-tao/ideas.json) là hướng vận dụng từ từng demo, gồm cả cách thích ứng khi dữ liệu đổi. Đây không phải cam kết demo đã xử lý hết các trường hợp. Khi có bài học hữu ích, cập nhật thẻ gần nhất hoặc thêm theo ID kèm từ khóa, cách làm và giới hạn. Không ép mẫu mới đóng góp thẻ.
- Với lỗi hoặc kinh nghiệm kỹ thuật, bổ sung ngắn tại mục liên quan bên dưới, trỏ tới mã hoặc README. Với cảnh đã kiểm chứng cần xem và thử riêng, dùng [quy trình Admin](#kho-sáng-tạo-trong-admin). Chỉ tách helper khi hành vi chung có đầu vào và vòng đời rõ.
- Nếu đang tìm cách trình bày RSVP, thử so phiếu tại chỗ của Exhibit với trục chữ của Trắng Ngà và lựa chọn buổi của Hai Miền. Cùng nghiệp vụ vẫn có thể khác vị trí, hình thức và thao tác. Khi không hợp, bỏ cả ba.

## Khi phần thân dễ lặp

- [seasonTheme](../../packages/standard-kit/src/season-scenes.js) nhận `sections(scenes(mark))` và mặc định `autoReveal=true` cho bài chuyện, ảnh kết và tiêu đề cảm ơn. Xem cả DOM do `scenes` tạo. Nếu nguồn có nhịp riêng, dùng `autoReveal:false` và chọn phần cần dựng riêng. So [T11](../../packages/themes/ecardgarden/basic/theme.js) chạy lại với [T12](../../packages/themes/everafter/basic/theme.js) chỉ chạy một lần qua [scrollEntry](../../packages/standard-kit/src/scroll-entry.js).
- [Herbier](../../packages/themes/herbier/README.md), [Papercloud](../../packages/themes/papercloud/README.md) và [Kappan](../../packages/themes/kappan/README.md) cùng nhấn giờ cạnh tên buổi bằng `hourInTitle`. Xem cách tách phần địa điểm thành nhãn tiêu bản, tờ giấy gấp hoặc dòng in đánh số. [revealSectionsOnce](../../packages/standard-kit/src/scroll-entry.js) chỉ đánh dấu lúc vào khung. CSS từng mẫu chọn mờ hiện hoặc ép mực. Khi khảo sát trình biên tập, cuộn đúng khung preview và bỏ qua hoạt ảnh tải của bảng điều khiển.
- A Good Day và Always Us cùng dùng `day` và `changeMonth` của [photo-invitation](../../packages/standard-kit/src/photo-invitation.js). Khi cần lịch khác, kiểm tra cả hàm dựng lịch và kiểu dáng bao ngoài. So với Lịch Bàn chọn buổi bằng tờ lịch hoặc Mâm Quả dùng các hàng giờ gọn.
- Đối chiếu thứ tự cảnh ở bản demo nhẹ cho thấy Bút Nghiên, Chỉ Hồng, Gấm Son, Mộc Bản, Sao Rơi và Trăng Non có cùng khung thân. Thử xem riêng đoạn gia đình → chuyện → lịch và cách đi từ album sang hồi âm. Đừng lấy khác biệt bìa làm bằng chứng cho phần thân.
- Hai Miền và Áo Dài cùng đặt sự kiện trước album. Bản Đồ Hẹn Ước đưa cả hồi âm lên trước album. Chọn thứ tự theo việc khách cần làm. Cùng thứ tự chưa đủ kết luận hai thiết kế trùng nhau.

## Kinh nghiệm triển khai

- Khi đổi thiết lập nghe thử, dọn riêng bộ hẹn giờ và trình nghe sự kiện. Chỉ dừng phần tử âm thanh khi đóng hoặc thay bài. Kiểm tra cả vị trí phát và số lần nhận sự kiện pause bằng tệp im lặng.

- Hộp xác nhận xóa giữ ID ảnh, không giữ chỉ số đang hiển thị vì album có thể đổi thứ tự. Dùng URL ảnh thu nhỏ có sẵn và cho phép ngắt dòng tên tệp dài.

- Tệp được thêm khi thay ảnh vẫn tồn tại trong kho sau hoàn tác. Đánh dấu ẩn tệp mới trong lịch sử bố cục của mẫu để tránh tự thêm vào album. Không chuyển khung cắt cũ sang ảnh mới. Khi thay ảnh, giữ những mẫu đã lưu độc lập với tệp mới. Khi thêm ảnh vào kho theo cách thông thường, vẫn dùng chung.

- Kiểm tra nhập ảnh bằng lỗi ghi ở giữa lượt chọn nhiều tệp. Đếm lượt ghi trước và sau khi thử lại, kiểm tra số ảnh khi xem mẫu. Giữ danh sách lỗi thử ảnh riêng để không chặn xuất bản trong Studio.

- Khi xuất QR PNG, vẽ từng ô theo số pixel nguyên trên nền trắng, chừa bốn ô mỗi cạnh. Kiểm tra bằng cách giải mã tệp tải xuống sau khi đổi người nhận và trở về link chung.

- Chia sẻ lời mời bằng nội dung đang xem. Tin nhắn đã chứa link cá nhân hóa nên chỉ truyền trường `text` để ứng dụng nhận không chèn link lần hai.

- Tạo tệp chia sẻ từ cùng blob PNG sau khi ghép ảnh. Kiểm tra hỗ trợ tệp trước khi hiện nút để có thể gọi trình chia sẻ ngay trong lượt chạm. Khi khách hủy, giữ ảnh hiện tại và nút tải.

- Chỉ ghi dấu kiểm tra nội dung sau khi máy chủ xác nhận cập nhật link. Sắp xếp khóa trước khi so sánh, giữ thứ tự ảnh và sự kiện. Link cũ chưa có dấu kiểm tra chỉ hiện hạn dùng đến lần cập nhật kế tiếp.

- Khi chuyển từ hộp chia sẻ sang Hoàn thiện nhanh, giữ trạng thái link trong thành phần chia sẻ nhưng chỉ mở một hộp thoại tại một thời điểm. Kiểm tra không có yêu cầu tạo link khi đóng hộp nhập.

- Khi lịch đang dùng dữ liệu mẫu, chỉ số thẻ và buổi chính trên thiệp có thể khác bản nháp. Dùng chỉ số của mẫu để cập nhật hình ảnh lịch, dùng chỉ số của nháp để lưu dữ liệu.

- Bộ chọn lịch cần ngày giờ buổi chính đã dựng. Đếm ngược có thể ẩn hoặc trỏ đến buổi khác. Không lấy ngày buổi đầu để bù cho buổi chính chưa nhập.

- Khi mở hộp Tên hai bạn, iframe chỉ báo thao tác. Đọc giá trị từ nháp vì chữ đã dựng trong iframe có thể là tên minh họa. Kiểm tra lại cả hai ô sau khi chỉ sửa một ô và mở lại nháp.

- Với hai tên ngắn trùng nhau, chỉ dùng thứ tự hiển thị để gán vai trò khi tiêu đề có đúng hai nút chữ trùng khớp. Không thay đồng loạt theo chuỗi tên.

- Chỉ mở ô sửa trực tiếp khi có trường lưu. Không dò tên ngắn theo chuỗi con vì tên An cũng nằm trong nhiều từ khác. Giữ ánh xạ theo phần tử trong suốt vòng đời của bản xem để lần sửa tiếp theo vẫn ghi đúng trường.

- Địa điểm và địa chỉ có thể chung một đoạn, cách nhau bằng `<br>`. Không ghi toàn bộ `textContent` vào một trường. Dùng chỉ số buổi và cho sửa hai giá trị riêng.

- Đặt `data-ev` theo chỉ số gốc trong danh sách lễ, kể cả khi đổi thứ tự hiển thị. Studio dùng chỉ số này để tránh sửa nhầm ngày buổi chính. Giữ liên kết bản đồ, nút, ảnh và lịch tương tác độc lập. Kiểm tra vị trí ô nhập trước khi điền vì Playwright có thể tự cuộn đến ô và che mất lỗi bố cục.

- Khi cho sửa dấu sáp trong Studio, bắt thao tác trên cả dấu vì lớp ánh sáng có thể nằm trước chữ. Loại trừ bìa và nút mở phong thư. Thử mẫu đã ẩn bằng bản nháp cũ thay vì đường dẫn tạo mới.

- Khi thử ảnh A/B, mỗi khung quản lý riêng lượt tải và URL blob. Tải lại cả cặp khi một bên lỗi sẽ làm mất vị trí đọc ở bên kia.

- Khi tạo dữ liệu nháp bằng Playwright `addInitScript`, chỉ ghi ở cửa sổ chính. Iframe xem thử có thể tải lại sau khi sửa bố cục và ghi đè nháp vừa lưu nếu script chạy trong mọi khung.

- Chỉ mở bộ chọn hình hạt cho mẫu dùng `touch` ở chế độ `dust`. Mẫu vẽ vòng tròn không dùng đường SVG của hạt. Kiểm tra hình thực tế sau `pointerdown` trong iframe đang hiển thị và kiểm tra riêng khi bật giảm chuyển động vì máy chậm có thể tự chuyển sang `lite`.

- **Khôi phục so sánh.** Ghi phần đang chọn và bên A/B cùng cặp mẫu trong mục lịch sử thư viện. Kiểm tra đủ hai biến thể hợp lệ trước khi mở lại. Khi đã đóng hoặc đang thử ảnh cá nhân, chỉ lưu cặp mẫu để tránh tự hiển thị ảnh minh họa thay cho ảnh khách.

- **Từ so sánh sang Studio.** Lấy trạng thái mở bìa, mã phần và độ lệch của chính khung được chọn tại thời điểm bấm. Dựng lại liên kết từ dữ liệu gốc để tránh dùng lại vị trí cũ sau khi quay về bìa. Kiểm tra bằng cách cuộn riêng một khung trước khi chọn.

- **Vuốt trong khung so sánh.** Gắn sự kiện vào tài liệu của khung đang hiện sau khi tải, gỡ khi chuyển khung. Chừa album, vùng cuộn ngang và các điều khiển của mẫu. Thanh A/B vẫn dùng được khi nội dung thiệp có cử chỉ riêng.

- **Lối tắt theo bố cục thiệp.** Khi dựng HTML, dùng `ctx.sceneVisible(id)` để xác định đích của liên kết trong hàm render sau khi lọc nội dung và áp dụng lựa chọn ẩn. Không gọi trong điều kiện `when` vì lúc đó danh sách còn đang được tính. Kiểm tra cả thuộc tính href và data-go. Giữ cố định cảnh lịch trình thay thế lịch cưới nếu mẫu dùng chung dữ liệu.

- **Khóa ghi nháp.** Chỉ giữ khóa khi đọc đối chiếu và ghi bộ nhớ trình duyệt. Kiểm tra lượt sửa còn hiệu lực khi nhận khóa. Khi trang sắp bị đóng băng, ghi ngay phần còn chờ. Nếu thao tác lưu đã chạy rồi báo lỗi, không chạy lại bên ngoài khóa.

- **Cùng nháp ở hai tab.** So sánh nội dung trước khi tự lưu, gửi và dọn nháp sau khi gửi. Bỏ qua mã lịch sử thay đổi do tải lại. Thử hai trang trong cùng một browser context, kiểm tra cả hai hướng giải quyết và giữ bố cục ảnh khi tải lại.

- **Bản xem lỗi.** Tách trường còn trống được phép minh họa khỏi lỗi kiểm tra dữ liệu. Không đổi toàn bộ thiệp về bản mẫu. Chỉ xóa cảnh báo sau khi đã dựng được HTML thay thế, tránh mất nút thử lại khi thao tác đóng bảng gây thêm yêu cầu.

- **Hộp mừng cưới trong Studio.** Kiểm tra thao tác nhập trên dòng gốc trước khi lọc dữ liệu chưa hoàn chỉnh để không vô tình đưa tài khoản mẫu trở lại. Khi thử QR qua giao diện, kiểm tra mã mẫu trong yêu cầu dựng thiệp vì mẫu đã ẩn có thể chuyển về mẫu mặc định.

- **Địa điểm minh họa.** Xét tên, địa chỉ và link Google Maps của từng buổi cùng nhau khi điền dữ liệu mẫu. Khi thử địa điểm thật thiếu địa chỉ, kiểm tra cả gợi ý sửa trực tiếp lẫn HTML và URL đã mã hóa để phát hiện chỉ đường tới địa chỉ minh họa.

- **Thử mẫu trong Studio.** Chỉ dựng thêm khung đọc khi khách chủ động thử. Giữ khung đang sửa trên trang và khóa tương tác để không mất vị trí. Khi giữ so sánh, ẩn khung thử bằng CSS. Kiểm tra nguồn thông điệp của từng iframe để tránh nhận nhầm sự kiện giữa hai thiệp. Không đưa vị trí ảnh vào dữ liệu gửi cho API dựng thử.

- **Khôi phục từng phần.** Dùng một bước lịch sử cho mỗi nhóm thiết kế. Khi đặt lại khung ảnh, chỉ bỏ khung cắt và đưa tiêu điểm về giữa trên từng ảnh để giữ ghim, ghi chú và ảnh ẩn.

- **Lịch sử sau khi tải lại.** Ghi nháp chính trước, sau đó mới lưu chênh lệch của hai bước liền kề vào bộ nhớ phiên. Chỉ ghép khi mã lần ghi trùng khớp. Lỗi bộ nhớ phiên không được làm sai trạng thái lưu nháp chính.

- **Hoàn tác khi vào Studio.** Chụp trạng thái sau khi đọc và chuẩn hóa nháp, trước khi áp dụng dữ liệu từ thư viện. So sánh hai trạng thái bằng `snapshotsEqual` để bỏ qua lượt mở trùng. Giữ tham chiếu đến ảnh, tránh đưa tệp vào lịch sử.

- **Đổi mẫu trong Studio.** JSON bỏ thuộc tính có giá trị `undefined`. Khi trả lại thiết kế đã lưu, khởi tạo từ `originalDesign()` rồi áp dụng tùy chỉnh. Kiểm thử qua một vòng ghi và đọc JSON với A mặc định, B đã ẩn phần, quay lại A.

- Từ demo sang Studio, lưu cả vị trí cuộn tuyệt đối và phần thiệp đang đọc. Thử Back khi trình duyệt phải dựng lại trang và khi dùng bộ nhớ đệm. Để phát hiện lỗi ảnh tải trễ, tắt cơ chế giữ vị trí tự động của trình duyệt trong bài thử, thêm ảnh chưa biết chiều cao trước phần đang xem rồi mới gán nguồn. Thử lại sau khi người dùng chủ động cuộn để tránh kéo họ về vị trí cũ.

- Khi điền nhanh trong Gửi, chụp danh sách ô thiếu lúc mở bảng, tính lại số mục còn thiếu từ dữ liệu hiện tại. Nếu ẩn ô ngay sau ký tự đầu tiên, khách mất con trỏ khi gõ tên và địa điểm. Kiểm tra cả nháp nhiều buổi, xóa trắng, đóng bảng và xem như khách.

- Chạy `npm run test:couple` với `COUPLE_W` lần lượt là 320, 390, 1440 trên bản build. Trang chủ chỉ liệt kê mẫu đang mở. Để kiểm tra chủ sở hữu sửa thiệp dùng mẫu ẩn, tạo trạng thái đã có mẫu đó trong PGlite rồi sửa qua API như bình thường. Giữ kiểm tra từ chối tạo mới hoặc chuyển sang mẫu ẩn trong `tests/studio-api.mjs`.

- Đổi mã phiên bản trên URL ảnh chia sẻ khi đổi dữ liệu công khai, giữ URL thiệp và QR. Không dùng mã sửa thiệp, khóa lưu trữ, tài khoản hoặc tên người nhận trong mã phiên bản. Truy cập ảnh theo quyền hiện tại kể cả URL có mã cũ. Khi đổi cách dựng ảnh toàn hệ thống, cập nhật mốc định dạng trong `card-page.ts`.

- Với ảnh chia sẻ, phân biệt lựa chọn tải xuống tạm thời với lựa chọn đã lưu cho đường dẫn. Áp dụng lựa chọn đã lưu lúc dựng PNG ngang, trước bước đọc ảnh từ kho. Kiểm thử cả hai chiều trên cùng URL và xác nhận bản dọc, ảnh thiệp không đổi.

- Ảnh bão hòa màu có thể cần lớp sáng mạnh hơn ảnh xám cùng độ chói. Khi đổi lớp nền A Good Day, chạy `node --test packages/engine/test/photo-contrast.test.js` và `tests/studio-photo-contrast.spec.mjs` trên bản build. Kiểm tra theo vùng của khung ảnh thực. Với nền chuyển màu tuyến tính RGB đục, dùng biên trên và dưới của từng kênh để loại trường hợp chưa đủ chắc chắn trước khi cảnh báo.

- Khi kiểm tra chữ trong Studio, dùng vùng chữ thực của Range và kiểm tra chiều cao cuộn khi khung cắt theo chiều dọc. Gộp các khổ cùng lỗi trước khi thông báo. Chỉ kết luận tương phản khi xác định được màu nền dưới chữ. Kiểm tra riêng thiệp báo hỷ bằng biểu mẫu lời chúc. Chạy `tests/studio-publish-review.spec.mjs` với WEB_URL trỏ tới bản build.

- Với thiệp riêng tư, chốt chế độ mô phỏng ngay lúc dựng HTML và bỏ cả hai địa chỉ gửi. Kiểm thử bằng cách giữ tab mở, công khai ở tab khác rồi gửi thử từ tab cũ. Kiểm tra không phát sinh POST. Tránh phục vụ HTML cũ sau khi đổi quyền truy cập, kể cả khi làm mới bộ nhớ đệm ngầm.

- Trang /thu giữ slug minh họa vì một số mẫu như Hiyori B dùng slug để chọn tranh. Dùng simulate và bỏ địa chỉ nhận phản hồi khi dựng bản thử. Khi đổi ngày, giữ giờ từng lễ và tính lại lịch âm. Kiểm tra ngày trong nháp và bảo đảm địa điểm mẫu không bị điền theo.

- Khi gộp demo, so sánh đúng mẫu đại diện mà trang đang dựng. Kiểm tra cả thứ tự các phần và danh sách ảnh trước khi nhập, sau khi tải ảnh đầu và khi ẩn hết ảnh. Dùng `node tests/studio-full-template.spec.mjs` với WEB_URL trỏ tới bản build. Ảnh minh họa chi phối cả số phần xen kẽ của Giờ Lành.
- Lưu tham chiếu ảnh công khai trước khi cập nhật thiệp. Cả hàng đợi dọn tệp lẫn hạn mức tải phải loại trừ ảnh còn được bản đang xem hoặc lịch sử giữ lại. Khi đưa ảnh cũ về thư viện, gỡ khóa tệp khỏi hàng đợi trong cùng giao dịch.

- Khi thay ảnh đã phát hành, khóa dòng thiệp trước khi lấy danh sách ảnh khách được đọc và bố cục hiện tại. Loại tệp còn được bản công khai tham chiếu khỏi hàng đợi dọn và hạn mức tệp chờ. Chỉ gỡ tham chiếu sau khi lưu nội dung trong cùng giao dịch. Kiểm tra cả URL ảnh cũ, trang khách và PNG đường dẫn khi ghi thất bại.

- Nháp sửa thiệp đã lưu dùng mã phiên bản do máy chủ trả sau khi xác thực. So sánh với dữ liệu ban đầu để chỉ ghi phần thay đổi, tách khỏi nháp tạo mới. So giá trị đã đọc trước khi ghi hoặc xóa để tránh xóa nháp khác. Nếu tab khác đã ghi, chuyển sang bộ nhớ phiên và báo cho người dùng trước khi đóng tab.

- Lịch sử chỉ lưu bản công khai trước khi bị thay thế trong cùng giao dịch. Đọc theo chủ và ID thiệp, không khôi phục bằng cách tạo lại thiệp vì RSVP và lời chúc gắn với ID cũ. Đưa bản đã chọn qua cùng hàm chuyển dữ liệu như khi mở Studio và thêm vào hàng đợi hoàn tác.

- So phiên bản Studio và cập nhật trong cùng giao dịch sau khi khóa dòng thiệp theo chủ. Chỉ xoay mã khi nội dung, thiết kế hoặc trạng thái thay đổi. Lượt mở thiệp và phản hồi của khách không làm mất quyền cập nhật từ tab đang sửa. Không ghi số tài khoản vào hộp xác nhận.

- Với PNG chia sẻ, dùng EB Garamond tĩnh của standard-kit (OFL) cho tên và Be Vietnam Pro cho thông tin. Hai tệp biến thiên Playfair Display và Cormorant trong kho gây lỗi kết xuất dù build qua. Đường chỉ, lá, sao và dấu hình học là SVG tự vẽ trong `share-art.tsx`. Canvas đọc `X-Share-Side` từ phản hồi để ghép ảnh cùng phía với Sharp. Đo vùng ảnh bằng `tests/studio-share-art.spec.mjs` sau khi đổi cấu trúc.

- Khi ghép PNG, dùng chung hình học `share-frame.ts` cho Canvas và Sharp. Nháp cục bộ chỉ yêu cầu máy chủ dựng khoảng trống dành cho ảnh, ghép blob đã căn trên máy khách. Bản công khai lấy ảnh từ bố cục có quyền đọc, tuyệt đối tránh URL ảnh demo hoặc URL tùy ý từ request.

- Ảnh đường dẫn và thiệp PNG dùng chung `apps/web/src/lib/share-image.tsx`. Đọc giờ Việt Nam qua `fmt`, dùng phông cục bộ. Kiểm tra quyền công khai trước khi dựng từ slug. Bản nháp dùng POST riêng, không lưu cache. Đối chiếu byte PNG cùng dữ liệu trong `tests/studio-api.mjs`.

- Với ảnh `object-fit: cover`, quy đổi vị trí mặt từ ảnh gốc theo tỉ lệ phóng và `object-position` của từng khổ. Đo chữ bằng các dòng Range riêng. Dùng lại kết quả dò trong lần kiểm tra, không giữ tọa độ trong nháp. Bỏ qua ảnh biến đổi hình học khi chưa biết cách ánh xạ.

- Khi rà chỉ đường, đối chiếu cả chỉ số buổi trong `data-evs` và URL. Một liên kết xuất hiện đúng trên thiệp vẫn có thể gắn nhầm buổi. Với QR, so sánh cục bộ mã ngân hàng, số tài khoản và tên đã chuẩn hóa trong URL với dữ liệu thiệp. Tránh ghi thông tin tài khoản vào cảnh báo.

- Khi đo tràn chữ trước khi gửi, lấy bản khách và đo vùng chữ bằng Range theo từng khổ trong iframe riêng. Bỏ qua vùng cuộn và biến đổi hình học để giảm báo nhầm. Tắt script và nhúng media trong bản đo, dọn iframe và thu hồi URL blob khi đóng. Kiểm tra tĩnh không thay thế việc xem chuyển động thật.

- Khi chia sẻ bản nháp sang thiết bị khác, URL blob trên máy tạo không dùng được. Dựng bản xem trên máy chủ, bỏ dữ liệu tài khoản mừng cưới trước khi render, tải từng tệp theo phiên bản rồi mới chuyển link sang bản đủ tệp. Kiểm tra cả URL ảnh sau thu hồi và trường hợp cập nhật dở trong `tests/studio-api.mjs`.

- **Mời đích danh** · Chuẩn hóa chữ Unicode trước khi tạo link và đọc tên từ link, bỏ ký tự điều khiển hướng văn bản. Không cắt đôi emoji. Dùng `textContent` cho tên trên thiệp. Ưu tiên vị trí đầu trên bìa và đầu thân thiệp, giữ lời gọi mặc định về sau. Kiểm tra tên có dấu, dấu & và #, sửa ô RSVP và chuyển về link chung. Không dùng tên trong link làm mã xác thực.

- **Lời chúc chuyển động** · [Thắng Trang](https://thiepcuoithangtrang.web.app/) dùng `flyWish` và `flyAcross`, khởi động sau 5 giây, di chuyển khoảng 55 px/s và chừa khoảng giữa các lượt. Đã đọc JS, CSS và khảo sát 320/390/1440, không gửi phản hồi. SayHello dùng một dòng, đợi kết thúc trước lượt tiếp, không lặp tự động. Thông báo nhẹ và Bong bóng trích hai dòng, giữ toàn văn trong sổ. Chọn danh sách theo mẫu trong `packages/engine/src/wish-motion.js`. Chỉ dùng nội dung từ API công khai. Tạm dừng bằng `animation-play-state` để tiếp tục đúng vị trí.

- **RSVP** · Bấm nhãn bao trọn câu trả lời trong kiểm thử trình duyệt. Mỗi mẫu có thể đặt chữ hoặc ô chọn trong suốt ở lớp trên. Khi đổi sang cáo lỗi, ẩn các trường tham dự và loại giá trị khỏi dữ liệu gửi. Không xóa lựa chọn trước đó trên màn hình để khách có thể đổi lại.

- **Kiểm duyệt lời chúc** · Tách quyền đồng ý của người gửi khỏi quyết định duyệt của chủ thiệp. Kiểm tra tại DB cả khi ghi, duyệt và đọc. Khi trùng tên và nội dung, không dùng lần gửi lại để công khai tin từng gửi riêng. Trang khách chờ dữ liệu công khai từ máy chủ. Chỉ demo cục bộ mới tự chèn lời vừa gửi.

- **Hộp mừng cưới** · Dùng `details` đóng mặc định, đặt `img[data-sh=qr]` ngoài summary. Runtime thêm nút tải sau ảnh, lấy đúng URL đang hiển thị để giữ lời nhắn cá nhân hóa. Khi máy chủ ảnh không cho tải chéo nguồn, giữ liên kết mở ảnh. Đặt nút chép số ngoài vùng có thể bị ẩn do ảnh lỗi. Mẫu báo hỷ phải loại dữ liệu ngay từ khi tạo ngữ cảnh.

- **Ảnh VietQR** · Nạp jsQR khi chọn ảnh, giới hạn cạnh dài lúc đọc còn 1400 px. Không gửi tệp ảnh QR lên máy chủ. Đối chiếu BIN với [VietQR](https://api.vietqr.io/v2/banks) khi mở rộng danh sách ngân hàng. CRC chỉ giúp phát hiện dữ liệu lỗi. Người dùng vẫn phải kiểm tra thông tin người nhận trong ứng dụng ngân hàng. Bỏ qua số tiền và lời nhắn của mã nguồn.

- **Nhạc tải lên** · Tách mã tệp khỏi đường dẫn. Studio dùng URL blob riêng cho từng khung xem trước và thu hồi cùng khung. Postgres giữ tối đa một bản đang dùng và một bản chờ mỗi thiệp. Chỉ trả tệp khớp nội dung đã lưu. Hỗ trợ HTTP Range để tua, hiện mỗi lần đọc vẫn lấy cả tệp từ DB. Đo chi phí trước khi mở rộng quy mô hoặc tăng giới hạn. Kiểm thử bằng khung MP3 im lặng.

- Video cưới lưu liên kết và vai trò ảnh, không lưu HTML nhúng. `videoSource` dựng URL trình phát từ mã YouTube hoặc Vimeo, tệp MP4/WebM dùng phần tử video. Chỉ tạo iframe hoặc video khi bấm. Ảnh đại diện lấy từ thư viện cá nhân, không gọi thumbnail bên ngoài. Ghi nhớ trạng thái nhạc ngay trước khi mở và dọn trình phát khi đóng.

- Nhạc mặc định dùng `themeMusic` trong engine. Trường `musicTrack` của topic hoặc palette nhận mã thư viện, `off` để im lặng, bỏ trường để kế thừa. Chỉ gán nhạc đã xác minh quyền. Dữ liệu khách đã chọn hoặc tắt nhạc luôn ưu tiên. Đừng dùng chuỗi URL của khách làm mã nhạc.

- Nhạc theo đoạn cần truyền cả musicStart và musicOptions qua sh-data. Studio và trang khách dùng chung bindPlayback. Chỉ dùng loop của trình duyệt khi phát cả bài. Với đoạn cắt, quay về đúng mốc đầu thay vì giây 0. Khi thử tua bằng WAV im lặng trong Playwright, trả HTTP 206 và Content-Range cho yêu cầu Range để trình duyệt tua đúng vị trí.

- Gợi ý ảnh bìa trong Studio phải đối chiếu URL blob của ảnh chính theo đúng iframe đang dùng. A Good Day trên desktop có hai ảnh bằng nhau, ảnh phụ đứng trước trong DOM. Với object-fit cover, phần diện tích còn lại bằng tỉ lệ cạnh nhỏ hơn chia cho tỉ lệ cạnh lớn hơn giữa ảnh và khung. Chỉ gợi ý nếu ảnh hiện tại giữ dưới 70%, ảnh mới giữ ít nhất 65% và tăng ít nhất 20 điểm phần trăm. Không suy đoán nội dung bị mất sau mặt nạ trang trí.

- Chỉ nạp `client/photo-contrast.js` khi ảnh cá nhân có data-contrast-photo="personal". Dành cho ảnh cover neo theo phần trăm. Đo vùng data-contrast-zone trong cùng phần tử cha sau khi ảnh và font tải xong, đo lại khi đổi kích thước. Lấy mẫu 64×32 theo vùng chữ, tính độ chói tương đối, tránh đổi màu toàn ảnh. Theme tự quyết định lớp phủ. Khi canvas bị chặn đọc pixel, dùng mức phủ bảo vệ. Đo trên ảnh chụp đã ẩn màu chữ để tránh lấy màu nét chữ làm nền. Kiểm tra riêng vùng có gradient hoặc mask.

- Dùng lại mẫu RGBA 8×8 trong nháp cho gợi ý bảng màu. Chỉ xét tâm ô nằm trong vùng cắt. Bỏ ô trong suốt, gần xám và trường hợp các hướng màu triệt tiêu nhau. So màu với swatch có sẵn, ưu tiên mẫu hiện tại. Phép so màu này không đánh giá độ tương phản chữ trên ảnh.

- Thử nghiệm căn mặt Studio dùng @mediapipe/face_detection 0.4.1646425229 (Apache-2.0). Chạy npm install và node apps/web/scripts/sync-engine.mjs để tạo tài nguyên riêng trong public/studio-face, ngoài bộ thiệp. Bản cố định cần sửa hai chỗ khi sinh JS cho worker, bỏ tệp nhị phân khỏi importScripts và gán WebGL context hiện hành. Khi nâng phiên bản, kiểm lại bằng mô hình thật.
- Chỉ chuyển ảnh thu nhỏ tối đa 384 px cho worker cục bộ. Trả về mốc dọc, bỏ tọa độ khuôn mặt. WASM khoảng 5,8 MB trước nén, cần đo lần đầu trên mạng di động. Dừng chờ sau 4 giây lần đầu hoặc 400 ms các lần tiếp theo, tắt khi lỗi và giải phóng worker sau 15 giây nhàn rỗi. Mốc giữa cũng có thể do không phát hiện mặt. Không dùng số ảnh có kết quả để suy ra độ chính xác.

- Đặt hàng đợi ảnh nháp ngoài vòng đời bảng Ảnh. Khi mở lại, đăng ký nhận nhóm ảnh trước khi đọc IndexedDB, gộp theo ID để tránh mất hoặc trùng ảnh giữa hai thao tác. Chỉ gắn src cho ảnh thu nhỏ quanh vùng nhìn thấy, giữ kích thước khung ổn định để tránh nhảy khi cuộn. Phân biệt số nguồn thumbnail với bộ nhớ của toàn bộ thiệp.

- Lưu vùng căn theo phần trăm khoảng có thể kéo ở mỗi trục. Dùng cùng dữ liệu cho transform-origin trong hộp căn và tọa độ cắt trên canvas. Dựng lại từ bản chưa cắt, dùng chung kết quả cho thumbnail, Studio, thử mẫu và tải lên. Nếu đổi vùng sau một lần lưu lỗi, cấp mã tải lên mới và chỉ gỡ các bản cũ có mã thuộc chính nháp đó.

- Ảnh nháp mới chỉ lưu thêm File gốc vào cùng bản ghi IndexedDB khi nén tạo tệp khác. Chỉ dùng blob đã xử lý cho thiệp và gửi máy chủ. Đừng gắn nhãn bản gốc cho dữ liệu cũ thiếu dấu preserved. Khi kiểm tra chuyển PNG sang WebP, đo alpha ở vùng trống và so từng byte bản tải về sau khi tải lại trang.

- Khi nén ảnh trả về tệp đầu vào, chưa thể kết luận ảnh đọc được. Nếu thiếu mẫu RGBA, thử giải mã bằng Image.decode trước khi lưu nháp. Tách lỗi giải mã và lỗi lưu từng tệp để thử lại mà không nhân đôi ảnh đã lưu.

- Ảnh nháp Studio dùng SHA-256 của tệp đã xử lý để nhận ra bản trùng khi trình duyệt hỗ trợ. So sánh mẫu RGBA 8×8 với tối đa 12 ảnh lân cận để gợi ý ảnh gần giống. Màu và bố cục tương tự có thể gây nhầm nên luôn giữ ảnh. Chỉ lưu dữ liệu so sánh trong IndexedDB cùng tệp. Kiểm tra bằng `tests/studio-similar-photos.spec.mjs`.

- **Lời mời theo chủ thể.** Nếu case có người mời riêng, khai báo `host` trên topic hoặc palette bằng `couple`, `families`, `groom` hoặc `bride`. Xem quy tắc kế thừa trong [Studio mục 4.1](../STUDIO.md). Dùng `ctx.invitationLine()` khi cần cả câu có tên khách. Nếu mẫu tách chữ và tên thành hai dòng, dùng `ctx.invitation?.greeting` cùng `ctx.guest()`, giữ câu gốc khi chưa tùy chỉnh. Kiểm tra riêng thân thiệp vì bìa và Thông tin nhanh có thể che lỗi thiếu lời mời trong kiểm thử toàn trang.

- **Gia đình chỉ có một bên.** Ghép theo trường `side` khi đổi thứ tự tên. Trong phần gia đình tự thiết kế, dùng `familyDetails(f)` từ engine cho thứ bậc và đại diện. Thử với một người đại diện không phải bố mẹ để phát hiện mẫu tự thêm danh xưng hoặc gán nhầm bên. Xem [Studio mục 4.1](../STUDIO.md).

**Khuy gấm và khung thêu.** [Gấm Son](../../packages/themes/gam-son/README.md) dựng đường chỉ bằng SVG nét đứt, hai lớp vân sợi mảnh và vòng gỗ CSS. Giữ chiều cao khung theo không gian dọc, bỏ dòng phụ trước khi thu tên. Chỉ thay kích thước và độ nghiêng của vòng khi mở để chữ mời dễ đọc.

**Vải và giấy.** [Exhibit](../../packages/themes/exhibit/README.md) cần thống nhất đơn vị thời gian và thứ tự bước vật lý trước khi so đỉnh lưới. Giữ điểm kéo qua nhiều khung kể cả khi con trỏ đứng yên. Với [Botanical](../../packages/themes/botanical-pressed-wildflower/README.md) và [Wild Stems](../../packages/themes/wild-stems/README.md), lấy mốc đầu khi mặt giấy quay ngang, so vị trí tương đối với thẻ lúc dừng để tách phần lệch do chiều cao iframe. Kiểm tra cả đường gấp và phần lót còn lộ sau khi túi hạ xuống.

**Khảo sát mẫu có phần xem trước.** Với [Paperless Post](../../packages/themes/botanical-pressed-wildflower/README.md), mở Preview rồi tìm iframe có đường dẫn `/composition/` trước khi đọc chuyển động. Trang danh mục có animation và nút phát riêng. DOM ban đầu có thể chưa có iframe. Với [Jardim](../../packages/themes/jardim/README.md), kiểm tra khung giữa khi hoa tách và chữ phía dưới bắt đầu hiện. Đo riêng tọa độ thẻ, hàng ngày giờ và thanh hồi âm sau khi font tải xong. Một dòng tên dài có thể đẩy lịch xuống dù ảnh đã khớp. Cho phép nét lá vượt viewBox nhưng cắt toàn cảnh tại mép bìa.

- **Mở phong bì bằng dấu sáp.** [A Good Day](../../packages/themes/a-good-day/README.md) dùng chiều rộng phong bì để tính cả dấu và nắp. Khi đo trang có lớp chờ, đợi hết pha mở 4,3 giây trước khi lấy khổ nội dung. Đo sớm có thể trả về cột rộng 0 px.

## Kho sáng tạo trong Admin

Mở Quản trị → Kho sáng tạo (`/admin/kho-sang-tao/`). Khám phá lọc theo phần thiệp, nhóm và thao tác. Theo kỹ thuật gom biến thể. Theo mẫu gốc dẫn đến nguồn, phong cách và gợi ý phối. Đọc [cách phát triển từ ý tưởng](../THEMES.md) khi tự sáng tạo.

[Thêu tên khách](../../packages/themes/stitch/README.md) dùng lưới chữ thập cho tên ngắn trên nhãn vải hoặc khăn tay. Tên dài dùng chữ thường để giữ đủ dấu. Rút kim và để vải lắng trước khi hiện chữ ký.

[Kéo bìa](../../packages/standard-kit/src/helpers.js) dùng bindCoverPull cho tờ giấy hoặc vải có một vùng chạm riêng. Stitch kéo lên, VOWS cho kéo thêm về trái, Exhibit dùng radial để nhận mọi hướng và gom vải gần tay. Không gắn lên vùng chứa nút khác. Sau khi thả, kiểm tra bằng cảm ứng xem có vô tình mở ảnh phía dưới. [Cửa Heritage](../../packages/themes/heritage/README.md) xoay quanh bản lề, khác chuyển động trượt của [Hiyori B](../../packages/themes/hiyori-b/README.md). So cả độ rộng nhìn thấy và mép trong cánh ở giữa hành trình.

**Tiêu chí đưa vào kho.** Chỉ chọn kỹ thuật có giá trị rõ ràng, có thể tái sử dụng và chỉ ra được tình huống cụ thể áp dụng cho mẫu khác. Ghi khi nào nên dùng và giới hạn trong applications. Nếu chỉ đổi hoa văn, màu hoặc nội dung, liên kết về kỹ thuật cũ khi cần. Chỉ tách biến thể có khác biệt đáng học về cách dùng hoặc hành vi. Một mẫu có thể không đóng góp mục nào. Ý tưởng chưa đủ sức thành sản phẩm có thể dừng ở ghi chú nghiên cứu. Không ép phối cho đủ thành phần hoặc đủ nhóm.

Khi chọn thêm cảnh xem thử, cập nhật [danh mục trong Git](../../apps/web/src/app/admin/kho-sang-tao/catalog.ts) cùng mã. Khai báo nguồn, phong cách, nguyên tắc phối, ID cảnh, nhóm, kỹ thuật, tên biến thể, thao tác, cách làm và tệp triển khai. Kiểm tra cảnh trong demo. Ảnh thẻ là ảnh chụp demo SayHello ở 390 × 680 lưu WebP tại `apps/web/public/creative/<theme>-<scene>.webp`, dùng hậu tố riêng nếu cần cận cảnh. Chỉ dùng tài sản demo được phép công khai. Dùng chung tên kỹ thuật cho các biến thể. Cảnh độc lập dùng chính demo với những phần khác ẩn đi. Giữ toàn trình cho trải nghiệm phụ thuộc nhiều cảnh.

Khảo sát theo quy trình Source-First ([THEMES.md](../THEMES.md#quy-tắc-bắt-buộc-khi-làm-hoặc-rà-mẫu-có-nguồn)): **đọc HTML, CSS, JS, SVG và shader công khai trước** để trích đúng cơ chế và thông số (`[nguồn]`), sau đó mới kiểm chứng runtime (`[đo]`). Kỹ thuật chưa dùng chỉ ghi trong README nghiên cứu, nêu rõ nguồn, suy luận và phần chưa kiểm chứng. Khi sản phẩm cần mới dựng và đánh giá lại theo tiêu chí trên. Kho lớn theo sản phẩm, không cần nhập liệu thủ công trong Admin hay tải website gốc về.

Tra theo 5 lớp chuẩn tại [THEMES.md](../THEMES.md#định-nghĩa-chuẩn-5-lớp-tránh-hiểu-nhầm-từ-hiệu-ứng) và nhóm hiển thị trong Admin (`Cơ chế mở`, `Tương tác`, `Bố cục`, `Thành phần`, `Mỹ thuật`, `Kiểu chữ`). Với cảnh xem thử, ghi nguồn, mẫu đầu tiên, nơi dùng, cách thử, phần điều chỉnh được, bản tĩnh, giới hạn và mức kiểm chứng. Liên kết mã dùng chung hoặc bài học trong README, tránh chép lại triển khai.

## Bản đồ 11 phần của thiệp và biến thể hiệu ứng

Tổng hợp từ brainstorm ngày 25/12/2026 để nhìn rõ mỗi phần của một tấm thiệp có **nhiều kiểu/biến thể hiệu ứng** (không chỉ là một công tắc bật/tắt `data-fx="off"`). Tách bạch **đã có trong repo** và **đề xuất mở rộng** (chưa triển khai).

### Cấu trúc 11 phần của một tấm thiệp SayHello
- **0. Lớp toàn trang & tiện ích nổi:** `.sh-quick-btn`, `#sh-quick`, `.sh-music`, `.sh-fx-btn` (`✦`), `.sh-progress`, `.sh-loi-noi`, `.sh-roi`, `.sh-cham`, `[data-sh="group-note"]`.
- **1. Mở bìa (`kind: 'gate'`, `bia`):** `[data-open]`, `[data-skip]`, `.sh-keo-goi`.
- **2. Lời mời & mở màn (`loi-moi`, `mo-man`, `thu`):** tên đôi, `[data-guest]`, ảnh hero, đếm ngược, neo nhảy nhanh, đổi bảng màu.
- **3. Hai gia đình & đôi uyên ương (`hai-gia-dinh`, `gia-dinh`, `doi-lua`).**
- **4. Câu chuyện / mốc thời gian (`chuyen`):** dòng thời gian, thước năm dính trái (`vows`), gài ảnh dư (`exhibit`).
- **5. Album ảnh cưới (`album`, `trang-doi`):** cuộn ngang (`bindFilmstrip`) hoặc dọc/editorial (`data-album-layout="editorial"`), nối `createLightbox()`.
- **6. Ngày cưới, lịch lễ & hậu cần (`ngay`, `su-kien`, `lich`, `mau`, `luu-y`, `trang-phuc`, `luu-tru`, `di-lai`).**
- **7. Địa điểm & bản đồ (`dia-diem`).**
- **8. Lời nhắn bí mật (`loi-nhan` / `.letter`).**
- **9. Hồi âm RSVP & mừng cưới (`rsvp`, `mung-cuoi`).**
- **10. Sổ lời chúc & trang kết (`luu-but`, `cam-on`).**

### Biến thể theo từng nhóm hiệu ứng & tương tác

| Nhóm | Đã có trong repo | Đề xuất mở rộng (chưa dựng) |
|---|---|---|
| **Hoa rơi / Ambient** (`ambient.js`, `loi-noi.js`) | `AMBIENT_SHAPES`: `canh`, `giay`, `bot` (`down`/`up`); `FX_PRESETS`: `auto`, `hoa-roi`, `anh-sao`, `kim-tuyen`, `em-diu`; cánh hoa Canvas 2D chuẩn `dt` (`hiyori-b`); lời chúc nổi; `.sh-progress` | Ma trận **Hình thái × Quỹ đạo** trên cùng `.sh-roi`: giữ `petal-flutter`, `petal-outline`, `bokeh-rise`, `confetti-drift`; thêm `firefly-hover`, `snow-soft`, `sunbeam-dust` |
| **Lướt chuột / Nghiêng / Ánh sáng** (`hover.js`, `depth25d.js`, `foil.js`, `light.js`) | `hoverFx` (`--rx/--ry/--mx/--my/--hv`), `parallax`, `depth25d` (chuột/cuộn/gyro/3D), `foilFx`, `anhSang` (`am`/`vang`/`lanh`), vệt hạt hover + `dodge` | Tách preset hover độc lập (`card-tilt-3d`, `card-foil-glint`, `photo-spotlight`, `photo-depth-25d`, `pointer-trail`); thêm `card-lift-shadow`, `magnetic-cta`, `image-gentle-zoom` |
| **Click / Chạm, Nhấn giữ, Cào & Ký** (`touch.js`, `perform.js`, `helpers.js`) | `touchFx` (`canh`, `tim`, `sao`, `tron`, `giay`; 4 mode `minimal`/`dust`/`refined`/`signature` + `bloom()`); `burst()`; `bindScratch()` (lưới `12×6` hoặc nét liền `brush: 44, coverage: 0.6`); nhấn giữ (`vows` `750 ms`, `stitch` `1800 ms` / lật `550 ms`); xé vé `44 px` & ký bút (`exhibit`) | Đóng gói module tương tác rõ ràng: `ripple-minimal`/`dust-burst`/`petal-burst`/`bloom-signature`; `scratch-brush-percent`/`scratch-grid-cells`/`scratch-peel-wax`; gom `bindHoldAction()`; `tear-perforation`; `ink-signature` |
| **Mở bìa (`kind: 'gate'`)** | Kéo/vuốt: `page-curl-3seg` (`vows`), `curtain-cloth-3d` (`exhibit` Three.js `34×44` + Canvas 2D), `stitch-unravel` (`stitch`), `ribbon-pull-down` (`thap-ly`), `sheet-slide-up`. Chạm mở: `doors-hinge-3d` (`heritage`), `doors-slide-apart` (`hiyori-b`), `envelope-unfold` (`stationery.js`/`botanical`), `popup-shutter-handoff` (`relief`), `paper-fold-unveil` (`paper.js`) | Phân nhóm `Cử chỉ × Ẩn dụ vật lý`, thêm `tap-wax-break` (chạm bẻ dấu sáp); luôn giữ chung `[data-skip]` + `lite` |
| **Album ảnh & Chuyển động ảnh** (`photos.js`, `filmstrip.js`, `canh-cuon.js`) | Ngang: `bindFilmstrip` loop 3× (`basic`/`premium`/`signature`), `pinGallery` + `canhCuon` (`exhibit`), `mountStays` (`stationery.js`). Dọc/Editorial: `vows` nhịp 4 ảnh + ScrollTrigger `clip-path`/`yPercent`, `hiyori-b`/`lookbook.js` 2 cột lệch, `heritage`, `relief` `trang-doi`. Chuyển động ảnh: `.sh-dolly`/`v-photo` `14s`, `depth25d`, `canhCuon` | Ma trận **`albumMode` (ngang / dọc)** × **`photoMotion`** (`none`, `reveal-slide`, `curtain-clip-expand`, `inner-frame-parallax`, `dolly-ken-burns`, `depth-25d`, `pin-layer-drift`); thêm `card-fan-deck` (Mộc Bản) và `editorial-masonry` |
| **Khối nội dung & Kiểu chữ** (`reveal.js`, `perform.js`) | `reveal()` (`mo-dan`, `truot-len`, `phong-nhe`, `vien-sang`), vẽ nét SVG `pathLength="1"` (`hiyori-b`, `heritage`, `stitch`), tách chữ Việt `Intl.Segmenter` (`vows`), lật số đếm ngược (`heritage`) | Gom thành `svg-stroke-draw`, `vi-grapheme-rise`, `flip-digit` |

---

## Album

- [Khung album Heritage](../../packages/themes/heritage/README.md). Nhịp một ảnh ngang và các ảnh nhỏ hơn dùng viền kép như vòm giấy. Giữ nguyên tỉ lệ ảnh trong khung, dùng trình xem chung khi chạm. Không có ảnh thì thu gọn cả chương.

- [Khung giấy Hiyori B](../../packages/themes/hiyori-b/basic/theme.css). Hai cột ảnh có độ lệch dọc, nền giấy lộ quanh ảnh dọc hoặc ngang. Một ảnh nằm giữa. Ảnh bìa và kết được loại khỏi album, ảnh trống bỏ cảnh. Dùng trình xem chung của engine.

- [VOWS · nhịp bốn ảnh](../../packages/themes/vows/README.md). [CSS](../../packages/themes/vows/basic/theme.css) và [cách chia ảnh](../../packages/themes/vows/basic/theme.js). Xitie dùng hai ảnh lệch hàng, một ảnh giữa rồi một ảnh ngang tràn trang. Trên điện thoại cho khung hai và ba chồng mép. Dùng hai cột minmax(0,…) để khung 100vw không kéo giãn các cột. Khung cắt ảnh có thêm 14% chiều cao cho chuyển động theo cuộn. GSAP và ScrollTrigger mở ảnh đầu nhóm từ giữa, ba ảnh kế nới bốn cạnh. Lite, tắt hiệu ứng hoặc thiếu thư viện giữ ảnh đứng. Mở ảnh gốc qua lightbox chung. Thử một ảnh, album lẻ, nhóm bốn và ảnh ngang. Ảnh người có thể cần đổi vị trí nếu khuôn mặt sát mép.
- [Thước năm VOWS](../../packages/themes/vows/basic/theme.js). Chọn ảnh theo số thứ tự trong album. Bìa và ảnh kết được ưu tiên, sau đó tới mốc đầu tiên chọn ảnh, phần còn lại vào album. Năm đang đọc nằm giữa thanh cuộn khi đủ chỗ. Ở 320 px cần thử sáu mốc, ảnh lặp và mốc không ảnh. Đổi thứ tự album phải kiểm lại chỉ số.

- [Mộc Bản](../../packages/themes/moc-ban/README.md) · Đã quan sát, chưa tích hợp. Quạt để lộ từng phần ảnh cho phép chọn trực tiếp. Một ảnh bỏ quạt. Cần thử cách chọn ảnh khuất và trả focus sau khi đóng.

- [Exhibit](../../packages/themes/exhibit/README.md) · Đã thử Chrome. Với album dài, phân ảnh dư theo mốc chuyện, giữ tám ảnh trở lên trên tường khi đủ dữ liệu. Hai khung lớn rồi một cặp lệch trục, ảnh lẻ cuối chiếm cả hàng. Dùng bố cục editorial với lightbox của engine, kiểm bằng cách mở ảnh trong cặp, đóng và kiểm tra focus. Không tự gán ký ức bằng chữ cho ảnh khách.

## Mở thiệp và tương tác

- [eCard Botanical](../../packages/themes/ecardgarden/README.md) · Với thiệp dài có các thẻ dẫn nhanh, tạo mục lục từ những phần thực sự xuất hiện. Đo vị trí trước biến đổi để thẻ đang phóng hoặc trượt không tự đổi ngưỡng kích hoạt. Botanical chạy lại khi cuộn ngược, [Ever After](../../packages/themes/everafter/README.md) chỉ chạy một lần. Giữ nội dung đang có tiêu điểm đọc được.

- [Always Us](../../packages/themes/alwaysus/README.md) · Khi hai ảnh chuyển tiếp theo cùng một nhịp, đợi cả hai tải hoặc lỗi rồi mới chạy đồng hồ chung. Giới hạn chờ 4 giây, loại khung lỗi, giữ Bỏ qua từ đầu và hủy bộ hẹn giờ khi mở. Chỉ dùng khi có ảnh phù hợp cho chuyển động cận cảnh.

- [Đêm Sao](../../packages/themes/starlit/README.md) ghép chữ đầu thành chòm sao. Khi thử lại, so chạm ngắn và giữ đủ thời gian, tắt ✦ riêng với chế độ nhẹ. [Song Hỷ](../../packages/themes/xitie-chinese/README.md) và [Mùa Đông](../../packages/themes/hiyori-winter/README.md) dùng chung xử lý bỏ qua trong [season-scenes.js](../../packages/standard-kit/src/season-scenes.js). Hai bản dựng đang đối chiếu, chưa đưa vào danh mục Admin.

- [Trục đọc Heritage](../../packages/themes/heritage/README.md). Căn cửa và thân theo cùng một khổ trên desktop. Lịch lễ đổi màu trong khổ thiệp, để lề ngoài giữ màu giấy. Đặt lối chỉ đường của lễ chính ngay dưới hồi âm, áp dụng lọc sự kiện của engine.

- [Cửa giấy Hiyori B](../../packages/themes/hiyori-b/README.md). Tách phông hoa desktop bằng một lớp trang trí cố định ngoài cột nội dung. Hai cửa tách từ gáy giữa, lời mời và triện nằm giữa khe. Bỏ qua hoặc mở trực tiếp khi giảm chuyển động. Đặt bảng màu trên các nút dưới màn hình và tăng vùng chạm khi xem trên điện thoại.

- [Kéo mở bìa](../../packages/standard-kit/src/helpers.js) · bindCoverPull dùng chung ở VOWS và Exhibit. Theo dõi chuyển động theo thời gian, xử lý hủy, thả ngắn và kích hoạt qua bàn phím. Mỗi mẫu tự dựng biến dạng góc giấy hoặc mép màn. Chỉ dùng trên bìa có thể chạm để mở.
- [Lật giấy VOWS](../../packages/themes/vows/basic/cover.js) · [Đo và thử](../../packages/themes/vows/README.md). Ba phần giấy nối tiếp, góc phản chiếu theo tay, vệt sáng và bóng gáy. Chữ bay riêng đến ảnh. Chỉ nhân bản lớp in trang trí không có ID hoặc biểu mẫu. Dùng bindCoverPull để nhận cử chỉ, giữ hình học trong theme. Lật 820 ms, chữ kết thúc ở 840 ms. Hỗ trợ bỏ qua, lite, giảm chuyển động và ✦.
- [Thiệp giấy và liên hệ](../../packages/standard-kit/src/helpers.js) · tách paperChoice, mountPaperChoice và contacts từ Exhibit để dùng lại tại VOWS. Sự lựa chọn được ghi vào ghi chú hồi âm, cần chừa chỗ cho phần này. Kiểm FormData mà không gửi thật. Chỉ hiện liên kết điện thoại hoặc HTTPS theo danh sách cho phép. Không đưa thông tin liên hệ mặc định vào thiệp khách.

- [Botanical · Paperless Post 48839](../../packages/themes/botanical-pressed-wildflower/README.md) · [Mã dùng chung](../../packages/standard-kit/src/stationery.js). Để cùng một tờ thiệp trong thân trang, chỉ dùng lớp mở để nhận chạm. Phong bì tách nắp, lót và túi để giấy đi ra trước khi xoay. Có thể thay màu giấy, hình in, góc xoay và thời gian. Khi giảm chuyển động hoặc bỏ qua, dừng hẹn giờ và giữ mặt thiệp đứng yên. Thử phát lại ở cả ba cỡ Chrome. [Wild Stems](../../packages/themes/wild-stems/README.md) tách hình in lót qua `liner`. Tắt ✦ vẫn phát lại được.
- [Hộp hồi âm dùng chung](../../packages/standard-kit/src/helpers.js) · bindReplyDialog từ Exhibit, áp dụng thêm ở Botanical. Nút có data-answer chọn radio rồi đưa cùng form vào dialog. Đóng trả về vị trí cũ. Thử nhập tên, đóng, đổi lựa chọn và kiểm tên còn nguyên. Chưa thử gửi thật.
- [Thẻ lưu trú Botanical](../../packages/standard-kit/src/stationery.js) · Tách khung cuộn khỏi chấm chọn, chừa lề cho mép thẻ tiếp theo. Đổi bố cục minh họa theo chiều rộng. Một mục bỏ chấm, không dữ liệu bỏ cả cảnh. Lite cuộn tức thì. Đã thử chọn thẻ thứ hai trên Chrome 320, 390 và 1440 px.

- [Exhibit case 2](https://xitie.co/demo/exhibit/?to=An&case=2) · [M14](../../packages/themes/exhibit/basic/theme.js). Giữ nguyên ảnh thật ở bên dưới suốt quá trình mở. Canh tấm phủ theo chiều cao nhãn sau khi font tải xong. Chạm để rơi, bỏ qua để xem ngay. Dùng Three.js để vải nhận ánh sáng và đổ bóng theo nếp. Canvas 2D dự phòng. Thử cả khung ngang lẫn dọc.
- [Vé hồi âm M14](../../packages/themes/exhibit/basic/theme.js) · Tách thao tác khám phá, lựa chọn và gửi. Xé chỉ hé hai lựa chọn ngay trong kích thước cuống. Lựa chọn mở hộp thoại dùng chính form bên dưới. Đóng trả form về chỗ cũ, bảo toàn nội dung. Không cuộn hay gửi tự động. Khi tắt hiệu ứng hiện lựa chọn ngay. Chỉ giữ tương tác xé vé trong Exhibit.
## Tường ảnh theo cuộn dọc

- Học từ [Exhibit case 2](https://xitie.co/demo/exhibit/?to=An&case=2), dùng đầu tiên tại [M14](../../packages/themes/exhibit/basic/theme.js). Đã thử Chrome 1440 × 900. Mở album, cuộn xuôi và ngược, chọn ảnh và đóng, tắt rồi bật ✦.
- [pinGallery](../../packages/engine/src/canh-cuon.js) dùng canhCuon. Truyền ngữ cảnh, cảnh, dải chứa các figure và điều kiện media. Bề rộng dư quyết định quãng đường ghim. CSS của theme đặt khung sticky khi có sh-gallery-pinned, dịch dải theo âm của --travel nhân --cuon. Không chặn bánh xe, không nhân bản ảnh. Khi gỡ cảnh gọi hàm dọn dẹp trả về nếu có.
- Cách chọn tỷ lệ khung và bố trí nhãn thuộc từng thiết kế. Exhibit đặt tên phòng theo trục đứng, xen ảnh đơn lớn với hai khung nhỏ. Điện thoại xếp dọc. Màn hình rộng ở chế độ tĩnh dùng lưới. Luôn có bố cục đọc được khi không ghim.

## Chất liệu, chạm và lời nhắn

Đã quan sát [Exhibit case 2](https://xitie.co/demo/exhibit/?to=An&case=2) trên Chrome desktop và điện thoại mô phỏng. [Bản Việt M14](../../packages/themes/exhibit/README.md) dùng những kỹ thuật sau.

- **Gió trên vải**. [Exhibit](../../packages/themes/exhibit/basic/cloth.js) dùng Three.js của engine, ghim mép trên, kéo lưới theo tay. Kiểm tra cả mất context và không tải được thư viện. Khi mở xong phải giải phóng tài nguyên GPU. Chỉ dùng dải ngang Canvas 2D trong lúc chờ hoặc dự phòng.
- **Ký tên tại chỗ**. [Cuối Exhibit](../../packages/themes/exhibit/basic/visit.js) bút đổi nét theo tốc độ và tự đóng dấu ngày sau một giây. Chữ ký chỉ để xem, không lưu vào dữ liệu khách.
- **Cánh hoa Hiyori B**. [Canvas 2D](../../packages/themes/hiyori-b/basic/theme.js) có nhịp rơi, lắc, xoay và gập riêng. Đổi vận tốc mỗi khung hình sang px/s theo mốc 60 Hz để máy 120 Hz không rơi nhanh gấp đôi.
- **Bụi giấy**. [touchFx](../../packages/engine/src/touch.js) nhận mode dust, shape tron và bảng màu. Chạm tỏa tám chấm nhỏ, không vẽ vòng hoặc rắc theo đường di chuyển. Tắt khi lite, giảm chuyển động hoặc tắt ✦. Chọn data-no-zoom cho ảnh minh họa chuyện. Ảnh thuộc tường dùng lightbox với nút ở hai cạnh. Kiểm chạm cả hai loại ảnh.
- **Cào để đọc**. [bindScratch](../../packages/engine/src/touch.js) tách từ [VOWS](../../packages/themes/vows/basic/theme.js), tái sử dụng trong [Exhibit](../../packages/themes/exhibit/basic/visit.js). VOWS dùng nét liền 44 px và mở khi 60% diện tích đã trong suốt. Dấu sáp gỡ độc lập. Exhibit vẫn đếm 16 ô đã đi qua. Có nút mở trực tiếp và phương án tĩnh. Thông điệp nằm trong HTML và mọi khách có liên kết đều đọc được. Khi cần chất liệu riêng, truyền `paintStroke(ctx, previous, point, rect)` cho chế độ nét liền. Điểm tính bằng px CSS, engine lo quy đổi sang canvas và đo diện tích đã xóa. [M16](../../packages/themes/korean/README.md) dùng cùng nét năm ngón cho hướng dẫn và khi khách lau kính.
- **Thông tin sau album**. Exhibit giữ bố cục lịch cũ theo lựa chọn của chủ dự án. Gộp lịch theo ngày, giữ chỉ số từng buổi để lọc nhóm khách. Đặt địa chỉ, liên kết mở bản đồ ngoài và tải lịch ICS cạnh giờ của từng lễ. Không nhúng bản đồ.
- **Phiếu hồi âm**. Đặt hạn và tiêu đề cạnh tờ giấy trên desktop, phía trên ở mobile. Chỉ có một form dù mở từ vé hay cuối trang. Tùy chọn thiệp giấy dùng phần ghi chú của phản hồi, dành chỗ cho câu trả lời trong giới hạn 160 ký tự. Đây là cách lưu của Exhibit, chưa có trường thống kê riêng.
- **Đo chuyển động bìa**. Với [Starlit](../../packages/themes/starlit/README.md), [Song Hỷ](../../packages/themes/xitie-chinese/README.md) và [Hiyori mùa đông](../../packages/themes/hiyori-winter/README.md), lưu cả thời gian từ sự kiện chạm và currentTime của chuyển tiếp CSS. Mốc đầu cho thấy độ trễ, mốc sau giúp so quỹ đạo khi hai máy vẽ khác số khung. Tách thời điểm ẩn phần tử để tránh đọc nhầm transform trở về 0 là chuyển động ngược.

- **Bố cục Lanna.** [M05](../../packages/themes/lanna/README.md) dùng thanh trên bám cửa sổ và năm điểm đến dưới màn nhỏ. Đặt điều hướng ngoài vùng có transform, kiểm lại anchor khi thiếu dữ liệu. Giữ hai lớp bóng ảnh riêng cho màn ngang và dọc. Khi dùng IntersectionObserver chỉ đặt transition lúc hiện để chữ không mờ đi lúc vừa gắn lớp theo dõi.
- **Đường hoa và album Hiyori A.** [M04](../../packages/themes/hiyori-a/README.md) lấy điểm dọc path SVG và góc tiếp tuyến để lá bám theo cành ở mọi khổ. Giữ khoảng cách theo hệ SVG. Album nguồn dừng ở hai đầu, vì vậy dùng scroll-snap và IntersectionObserver ngưỡng 60% để đồng bộ số ảnh. Tắt hiệu ứng xuất hiện chung khi mẫu đã tự chạy theo vùng nhìn thấy, tránh nhân đôi độ mờ.
- **So chữ và hình học theo biến thể.** Đo phông thực tải, hộp tên, mép ảnh và điểm bắt đầu chuyển động ở cùng khổ. Với Hiyori A, tách thời điểm chạy nội dung (1850 ms) khỏi gỡ bìa (3000 ms). Dành cố định chiều cao hàng tên khi co chữ Việt để vòm không bị kéo lên. Với Korean, lưu cả tham số case và thuộc tính data-cover. Case 7 chọn edge, khác nhánh ảnh loang ngay trong cùng tệp CSS. Khi thư rút ra thành trang đầu, dùng chính DOM trang đầu đã điền tên khách, cắt bằng hai lớp dịch ngược chiều rồi phóng về tỷ lệ 1. So cả cỡ ảnh trong thư và cỡ ảnh thật để phát hiện CSS theo ID làm lệch khung khi chuyển cảnh.
- **Mở thư và dẫn đến lịch**. [Hiyori A](../../packages/themes/hiyori-a/README.md) gập hai mặt SVG quanh cạnh trên. [Lanna](../../packages/themes/lanna/README.md) dùng liên kết về lịch ngay sau album. [Jardim](../../packages/themes/jardim/README.md) tự mở sau khi engine gắn xong các cảnh. [Korean](../../packages/themes/korean/README.md) tách dấu kỷ niệm khỏi việc gửi hồi âm. Khi thử lại, so ảnh ngang và dọc, chạm giữa chừng và thử bản nhẹ.
- **Tranh thực vật và chữ**. [Sen Son](../../packages/themes/xitie-chinese/README.md) dùng Great Vibes cho tên, EB Garamond cho câu dài và tranh màu nước Đầm Sen qua sharedArtwork. Tránh ghép hình minh họa vào danh sách ảnh demo. [Mùa Đông](../../packages/themes/hiyori-winter/README.md) dùng chữ Cormorant Garamond và nét thông thay đồ trang trí nhiều màu. Dùng strokeDraw khi cuộn tới họa tiết, giữ đoạn mời sát bìa ở tương phản đầy đủ.
- **Chuyển từ cảnh 3D sang ảnh thật**. [Song Hỷ](../../packages/themes/xitie-chinese/README.md#lịch-sử-thử-nghiệm) đo khung ảnh sau khi bố cục đã ổn định. Với khoảng cách d và góc nhìn dọc f, mỗi pixel ứng với 2d × tan(f/2) chia chiều cao viewport. Áp dụng cùng kiểu cắt ảnh với CSS, kiểm tra ảnh đã tải xong, đo lại lúc mở và đổi chiều. Khi cảnh dừng, chỉ vẽ lại nếu có thao tác hoặc thay đổi kích thước.

- **Giữ đúng ảnh đã gán khi chia thư viện**. [photographs](../../packages/standard-kit/src/paper-invitation.js) giữ ảnh bìa và ảnh kết trước khi lọc trùng trong album. Danh sách thư viện vẫn chứa các ảnh này. Khi kiểm, đổi cả hai ảnh khỏi mặc định, lưu, đổi mẫu rồi quay lại và mở phiên khách. Kiểm chính xác từng vị trí vì đếm đủ ảnh vẫn có thể bỏ sót lỗi mất ảnh kết.

- **Trăng khuyết dần đầy**. [Trăng Non](../../packages/themes/trang-non/README.md) đặt đĩa tối rộng 118% trong một hình tròn cắt tràn. Trượt đĩa từ 26% tới 120% để vầng sáng lớn dần. Tính tâm sáng theo tọa độ trong nút mở, dùng điểm mặc định khi mở bằng phím. Kiểm riêng thời điểm vầng trăng đầy và thời điểm bìa biến mất để tránh che mất đoạn cuối.

- **Quạt ảnh có dải chọn**. [Mộc Bản](../../packages/themes/moc-ban/README.md#i02) xếp tối đa chín ảnh và dùng dải thu nhỏ của engine để chọn phần bị che. Kiểm tra khi đóng trình xem sau khi vuốt. Trình duyệt trả tiêu điểm về ảnh mở ban đầu, vì vậy bỏ qua lần nhận tiêu điểm đó để giữ đúng tấm đang xem. Với ảnh đơn, bỏ quạt và dải chọn.

### I01 · [Duo](tuong-tac/duo.html)

Thử riêng theo [nguồn](https://xitie.co/demo/duo/?to=An). Chạm trong 8 px hoặc kéo ngang quá 10,5% chiều rộng để mở. Kéo ngắn thả về, làm mượt với hằng số 45 ms. Hai mỏ thiên nga chỉ cần đi 9,5% bề rộng mỗi hình để gặp nhau, đi đủ 48,5% như hình gốc sẽ xuyên qua nhau. Sau 620 ms, thu màn mở trong 880 ms để lộ ảnh đôi. Thử lời nhắn bằng chữ khi chạm ảnh. Lite và giảm chuyển động vào thẳng ảnh. Đã thử Chromium 320/390/1440 px.

## Khi nguồn chỉ có một tờ thiệp

Nếu cần thêm ảnh, xem cách người nhận cầm và đọc tờ giấy. [Herbier](../../packages/themes/herbier/README.md) dành bìa cho tiêu bản, chuyển chân dung sang lời mời và xếp ảnh dọc. [Kappan](../../packages/themes/kappan/README.md) hợp xem cả loạt như bản in thử. [Wild Stems](../../packages/themes/wild-stems/README.md) dùng động tác vuốt từng tấm rời. Cả ba cách đều cần xem lại phần cắt ảnh khi ảnh khách có nhiều người sát mép. Với ảnh cần giữ trọn bố cục, ưu tiên khung tự cao theo ảnh như Herbier.

[Hai phong bì](../../packages/standard-kit/src/stationery.js) giữ chuyển động ở khung đầu cho đến khi chạm. Cách này hữu ích khi chính phong bì đã là bìa. Kiểm tra vị trí dòng mời ở màn thấp vì nội dung kế tiếp có thể hiện dưới lớp bìa trong suốt.

## Dùng chung dữ liệu demo và thử ảnh bìa

- [Kho Case](../../apps/web/src/lib/demo-cases.ts) tạo hồ sơ hư cấu độc lập, ghép ảnh theo bối cảnh từ [danh sách nguồn](../../apps/web/public/demo-cases/SOURCES.md). Chỉ chọn hồ sơ ở đường demo, không ghép vào registry hay lời mời thật. Khi gộp mẫu, chỉ định đại diện ở demoThemeId. Mỗi nhóm cũ chỉ giới thiệu một thiết kế.
- Tham khảo [dữ liệu Xitie](https://xitie.co/demo-data/demo-cases.js) và [Korean](https://xitie.co/templates/wedding-korean/render.js). Cùng một mẫu có thể thử nhiều bộ dữ liệu. Cách xử lý nền phụ thuộc ảnh thật. [Bộ đo](../../packages/engine/src/photo-profile.js) lấy mẫu 24 × 24, ưu tiên ảnh tối dưới 92, sau đó xét độ lệch chuẩn viền trên và hai bên. Ngưỡng 42 được chọn cho vòm Giờ Lành để giữ ảnh biển ở chế độ dịu. Dùng lớp viền khi nền nhiều chi tiết. Khi không đọc được canvas, trả về màu mặc định.
- Đổi lần lượt ảnh biển, ngoài trời và buổi tối trong cùng thiết kế. Thử không ảnh, ảnh đơn, tên dài và lite. Kiểm tra cảm giác toàn bìa và số ảnh còn lại trong album sau khi trừ các ảnh xen.

### Xuống dòng lời cảm ơn và xác nhận

Trong mẫu mới, dùng `br()` của engine với từng chuỗi do cặp đôi nhập. Hàm này thoát HTML trước khi chuyển dấu xuống dòng thành `<br>`. Giữ riêng nhánh lời mặc định có đánh dấu tên khách. Khi sửa trực tiếp, đọc lại phần tử `br` thành dấu xuống dòng để tránh ghép hai từ. Kiểm tra bằng `tests/studio-copy-lines.spec.mjs`.

### Bộ đếm khi đổi mốc trong Studio

Giữ các nút DOM gốc của bộ đếm trước lần cập nhật đầu để khôi phục cả nhãn và kiểu riêng của mẫu khi mốc mới nằm trong tương lai. Studio đổi `data-target` và phát `sh:countdown-change` trên bộ đếm. Engine cập nhật ngay bằng cùng hàm chạy mỗi giây.
