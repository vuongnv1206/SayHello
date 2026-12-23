# SayHello · Quy tắc phát triển thiệp cưới

Áp dụng cho mọi đợt thiết kế, sửa mẫu, phân hạng và cập nhật danh mục. Đọc cùng docs/DESIGN.md và docs/TASKS.md. Khi tài liệu cũ ghi hạng thử nghiệm, dùng quyết định mới nhất của chủ dự án và đối chiếu registry.

## Làm việc qua nhiều máy và nhiều phiên

- Đầu phiên đọc [bàn giao](docs/BAN-GIAO.md), phần hiện tại trong [tiến độ](docs/PROGRESS.md) và [việc đang mở](docs/TASKS.md). Đối chiếu nhánh, thay đổi cục bộ và mốc code. Theo đường dẫn hồ sơ đợt trong PROGRESS.md.
- Luôn lưu các quyết định mới, nhận xét cụ thể kể cả từ ảnh, lý do loại phương án, việc đã làm, phép thử, giới hạn và bước tiếp theo trong docs ngay khi phát sinh. Khi dừng giữa chừng cũng cập nhật. Đánh dấu đề xuất riêng với quyết định đã chốt. Không dựa vào bộ nhớ chat hoặc đường dẫn chỉ có trên một máy.
- Khi thiếu skill cài riêng, đọc bốn SKILL.md trong .agents/skills và [quy trình dùng chung](docs/QUY-TRINH-THIEP.md). Nếu rút ra phương pháp có giá trị dùng lại, ghi vào repo. Không chép khóa hay dữ liệu khách vào tài liệu.
- Khi được yêu cầu commit và push, kèm tài liệu liên quan, xác minh remote và báo phần chưa đồng bộ. Trước khi kết thúc nêu rõ thay đổi nào mới chỉ có ở máy hiện tại.

## Phân hạng theo trải nghiệm của từng phiên bản

- Standard (basic) là nền chất lượng cao. Thiệp đẹp, chỉn chu, dễ thay ảnh và chủ yếu khác nhau ở màu, chữ hoặc họa tiết thuộc Standard. Không tự gán Premium vì tên chủ đề, số animation hay công sức thực hiện.
- Cùng một chủ đề có thể có Standard, Premium và VIP. Giữ bản Standard khi phát triển thêm bản cao hơn. Dùng mã riêng cho từng bản để bảo toàn thiệp đã phát hành. Không bắt buộc làm đủ ba hạng.
- Premium (premium) cần hướng mỹ thuật riêng, bộ tài sản phù hợp, mở thiệp đặc trưng và ít nhất hai đoạn thân được thiết kế riêng về bố cục hoặc tương tác. Chỉ rõ giá trị khách cảm nhận được sau khi bỏ bìa và màu.
- VIP (signature) cần storyboard, chuyển cảnh có chiều sâu, tương tác riêng và bản giảm chuyển động. Khách tìm được giờ, địa điểm và hồi âm ngay.
- Ví dụ Giờ Lành có thể phát triển theo ba hạng vì thời khắc cưới chi phối cả lịch lễ và chuyển động. Đổi màu và thêm hoa rơi không đủ căn cứ nâng hạng.
- Đếm riêng số lựa chọn và chủ đề. Không đếm màu, font, ảnh, họa tiết hay phiên bản giá thành chủ đề mới. Ưu tiên gu có nhu cầu, gác ý tưởng gượng ép. Không chia đều theo nhóm.

## Trước khi duyệt

1. Nêu đôi cưới phù hợp, điều họ muốn thể hiện, ảnh nào tôn họ và lý do họ tự hào khi gửi thiệp. So ba hướng trước khi code. Không bịa câu chuyện hoặc nghi lễ.
2. Thiết kế từ bìa đến lời cảm ơn. Giữ album có trình xem, hai họ, lịch và bản đồ, RSVP, mừng cưới, sổ lời chúc theo dữ liệu và loại thiệp. Hỗ trợ nhạc và cánh hoa có điều khiển, tôn trọng giảm chuyển động. Đặt tên các bảng màu để tìm kiếm.
3. Che tên, bỏ màu, bỏ bìa và so với mẫu gần nhất. Cần ba khác biệt đáng kể, gồm ít nhất một về bố cục, kể chuyện hoặc tương tác. Nếu chỉ nhận ra màu, giữ Standard và xem xét gộp thành biến thể.
4. Xem ảnh toàn trang và video bản chạy. Kiểm tra 320, 390, 1440 px, tên dài, thiếu ảnh, ảnh ngang dọc sáng tối, nhiều lễ và các form. Ghi rõ thiết bị chưa thử. Không tự duyệt dựa trên điểm AI.
5. Khi đổi hạng, kiểm tra registry, bộ lọc, tạo thiệp, giá và tương thích thiệp cũ. Đồng bộ mã sinh, kiểm thử và tài liệu. Không tự sửa bảng giá. Ghi quyết định, bằng chứng và phần chưa kiểm chứng trong docs.

## Ghi nhớ từ các trao đổi với chủ dự án

### Điều đã thống nhất

- Lấy thiệp Minh Thắng và Linh Trang tại https://thiepcuoithangtrang.web.app/ làm mốc Standard về độ hoàn thiện, nội dung và nhịp đọc trên điện thoại. Xem cả trang khi nghiên cứu. Không sao chép hình, mã hay bố cục đặc trưng. Chưa xem trực tiếp thì ghi rõ.
- Mục tiêu dài hạn 120 chủ đề độc lập, các mốc 30, 60, 90, 120. Tỷ lệ 60 Standard, 40 Premium, 20 VIP và 300–400 lựa chọn màu là giả định lập kế hoạch. Đừng ép đủ số. Có thể làm nhiều mẫu hoa cưới và rất ít Đông Dương nếu nhu cầu khác nhau. Gạch bông riêng lẻ chưa phải lý do chọn thiệp.
- Câu hỏi quyết định của khách là thiệp có thể hiện đúng đám cưới của họ, ảnh của họ có đẹp và họ có tự hào khi gửi qua Zalo cho người thân không. Hình ảnh minh họa có thể tái sử dụng để tiết kiệm chi phí. Ưu tiên ảnh được phép sử dụng, minh họa chỉnh sửa được. Không dùng người thật giả lập bằng AI làm đôi cưới mẫu. Không ghi đè ảnh khách, không tự kể chuyện tình yêu hay gán phong tục.
- Thiệp cần đủ dài cho đôi cưới thể hiện mình. Dùng nội dung, ảnh và nhịp đọc thực sự có ích. Khi thiếu ảnh hoặc nội dung, thu gọn khoảng trống. Không ép ảnh album làm chân dung, không che mặt, không đặt thông tin quan trọng trên ảnh khó kiểm soát.
- Mọi mẫu có nhạc, hoa rơi và cách tắt. Mở bằng thao tác đơn giản. Hiệu ứng gắn với chủ đề từ đầu tới cuối, nhất là album, lịch, hai họ, form, QR, lời chúc và cảm ơn. Tránh hạc vẽ vụng, tim bay, kim tuyến, vàng giả, ánh sáng nhựa, font lỗi dấu, câu chữ ngôn tình và các khối giao diện bo góc lặp lại.
- Dùng màu tối khi hợp ảnh và tiệc tối. Dạ Yến có thể giữ tím trầm, kiểm tra cạnh ảnh khách. Cuộn Phim ưu tiên giấy sáng. Đặt tên bảng màu dễ nhớ, hiển thị mẫu màu, cho phép tìm kiếm và giữ mã ổn định để lọc về sau.
- Rà mạnh tay 11 mẫu cũ. Giữ, làm lại, gộp hoặc rút khỏi luồng tạo mới theo giá trị thực. Bảo toàn mã và tài nguyên phục vụ thiệp đã phát hành. Kiểm tra số lượng hiện tại bằng activeThemeIds và registry sinh tự động, không cộng cơ học 11 mẫu cũ.
- Làm trọn đợt từ bìa đến kết, tự phản biện và sửa trước khi gửi. Đưa ảnh toàn trang, video chuyển động và liên kết chạy thử. Phân biệt thử demo với dữ liệu thật. Commit và push khi được yêu cầu, kiểm tra nhánh và báo mã commit. Ghi lại các quyết định mới trong repo để chuyển chat tiếp tục được.

### Phản hồi cụ thể cần giữ khi thiết kế lại

- Giờ Lành đã chốt ba hạng. Chủ dự án thích mặt đồng hồ bán nguyệt, mặt trời chạy theo giờ và nút chọn lễ của bản cũ. Giữ tinh thần đó, giảm ánh sáng gắt. Tránh đưa lại con hạc bị chê và phần mở rườm rà.
- Hồng Thiệp và Thư Tay lấy lời mời và hai gia đình làm trọng tâm. Bìa Phong Thư từng bị chê màu mè. Mâm Quả chọn hướng C, đôi cưới là trung tâm, lễ vật chỉ xuất hiện đúng lúc.
- Hộp Nhẫn và Thêu Tay từng quá giống nhau sau bìa. Nếu có thể thay vật trang trí mà cả trải nghiệm vẫn y nguyên, nghiên cứu lại hoặc gác. Không tự khôi phục tài sản đã bị loại.
- Đào Xuân là mẫu đã rà khi người dùng gọi Anh Đào. Giữ nhành hoa gọn trên màn hình nhỏ. Biển Sớm và Cuộn Phim cần khác nhau ở cách xem lịch, ảnh và chuyển động dù cùng dùng ảnh biển.
- Năm bản Áo Dài, Hồng Trắng, Lễ Đường, Bưu Thiếp Quê Nhà và Đen Trắng hiện thuộc Standard. Phản hồi là đẹp nhưng còn chung, khách chủ yếu thấy khác màu và phong cách. Đừng nâng hạng chỉ bằng chỉnh CSS. Các nhận xét Premium trước đây cho năm bản này đã hết hiệu lực.

### Đề xuất còn chờ duyệt

Bưu Thiếp Quê Nhà có thể phát triển thêm bản Premium nếu khách chọn được hành trình về từng nhà bằng dữ liệu thật. Đen Trắng có thể thử một trải nghiệm biên tập bộ ảnh theo cặp. Cần so với bản Standard bằng cùng dữ liệu trước khi quyết định. Không coi hai hướng này là yêu cầu sản xuất.

### Hồ sơ duyệt

So tám mặt gồm chủ đề, vật liệu, bìa, chữ, cấu trúc thân, cách dùng ảnh, tương tác và nhịp chuyển cảnh. Xem sáu trạng thái gồm bìa, mở, giới thiệu đôi, gia đình và lịch, album, hồi âm đến kết. Bổ sung storyboard cho Premium và VIP. Quy trình đi từ ý tưởng, nghiên cứu, chọn hướng, thiết kế, phản biện, lập trình, thử, đánh giá thực tế đến phát hành.

Thang tham khảo gồm thẩm mỹ 20, bố cục và chữ 15, sáng tạo 15, phù hợp cưới 10, nhất quán 10, ảnh khách 10, chuyển động 10, dễ dùng 5, hiệu năng 5. Mốc đề xuất 85, 90, 95 tương ứng ba hạng. Lỗi thông tin lễ, trùng thiết kế, khó dùng hoặc lỗi thẩm mỹ nghiêm trọng phải sửa dù tổng điểm cao.

Phản hồi về album và bìa Lễ Đường, Thiệp Nổi. Ưu tiên dải ảnh thu nhỏ để chọn thẳng ảnh và hỗ trợ vuốt. Không buộc khách bấm tuần tự. Chủ dự án đã loại bìa nhà hình khối đơn giản. Giữ thiết kế thân Lễ Đường khi làm lại bìa. Kiểm tra cả lúc mở và ảnh tĩnh trước khi gửi.

## Quyết định danh mục sau đợt rà ảnh chung

Đọc docs/CATALOG-AUDIT.md trước khi đổi danh mục. A giữ, B giữ độc lập làm nhóm phổ biến, C giữ bản hiện tại và thử các hạng riêng khi remake, D tiếp tục lưu trữ. Không dùng đề xuất gộp ban đầu để rút mẫu. Thiệp Nổi thử bản ảnh dựng ở mã riêng, không dùng lại nhà giấy hay bó hoa đặt trên đế.

## Thiệp theo loài hoa

Chủ dự án chê Linh Lan khi thay cành hoa khác là đổi được chủ đề. Học Đầm Sen ở cách nối hình dáng, chuyển động và thao tác có ích. Với Linh Lan dùng nhịp chuông rủ dẫn mắt qua ảnh và từng buổi lễ. Tránh dán lặp hình hoa lên mỗi đoạn.

## Ảnh và lời trong thiệp

- Ảnh minh họa dùng tranh có nét cọ và chất giấy như bộ sunrise của Giờ Lành. Tránh chân dung giả ảnh chụp. Ảnh thật của khách là nội dung chính khi tạo thiệp.
- Ưu tiên giấy sáng cho nền thiệp. Giữ màu gốc ảnh khách và tranh minh họa từ bìa đến lời cảm ơn, kể cả lúc chuyển cảnh. Sắc Ảnh dùng album vuốt ngang và dải ảnh nhỏ, bỏ thanh kéo so màu. Tránh các mảng nền đen lớn.
- Tên chủ đề dành cho danh mục. Tiêu đề trong thiệp gọi đúng nội dung, chẳng hạn “Lịch cưới”, “Ảnh cưới”. Không tự suy diễn nơi tổ chức hoặc câu chuyện của đôi uyên ương từ tên mẫu.
- Dành chỗ cho trang ảnh, chú thích và kỷ niệm do khách cung cấp. Bỏ trang trống khi ít ảnh. Rà ảnh lặp liền nhau khi cuộn, kiểm tra với bộ ảnh khác và giữ album dễ vuốt.
