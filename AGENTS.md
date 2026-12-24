# SayHello · Quy tắc phát triển thiệp cưới

**Tranh cô dâu chú rể cho demo** — Dùng lại [bộ minh họa chung](docs/AGENT-NOTES.md#kho-tranh-đôi-cưới-dùng-chung-sau-3eef63d), đổi bảng màu theo mẫu khi cần. Không chạy ImageGen riêng cho từng mẫu hoặc từng màu.

**Ảnh demo và ảnh thử** — Cấm dùng ảnh người do AI tạo hoặc chỉnh sinh trông như ảnh chụp người thật, kể cả fixture nội bộ, ảnh chụp màn hình và video bàn giao. Dùng ảnh thật có quyền sử dụng hoặc minh họa cách điệu rõ là tranh. Khi cần thử tỷ lệ hay bố cục, ưu tiên hình tĩnh vật hoặc khung giữ chỗ. Bộ Giấy Ngà đã bị loại, không khôi phục.

**Ưu tiên hiện tại · [Giờ Lành 1C, 2D](docs/GIO-LANH-MOC-1C-2D.md)** — Tạm giữ Giờ Hẹn và Ngày Hai Nhà. Premium kết hợp hai họ và ảnh thật. VIP kết hợp khoảnh khắc mở, ảnh thật và giá trị lưu giữ. Câu 3 chỉ ghi để sau, không mở thêm nhánh. Gác các vòng thảo luận và bản thử sau mốc này, kể cả chỉ dẫn ưu tiên vòng 2 bên dưới. Chủ dự án đã yêu cầu triển khai. Xem [bản chạy 1C, 2D](docs/GIO-LANH-MOC-1C-2D.md#ban-chay). Chưa phát hành.

**Giờ Lành cả ba hạng** — Lấy độ dài VIP làm mốc khi cùng dữ liệu. Tách trang ảnh biên tập “Khoảnh khắc” khỏi “Album ảnh cưới”. Luôn dùng dải ngang nối vòng, ảnh nhỏ và trình xem khi có từ hai ảnh khác nhau. Bỏ nút “Xem tất cả ảnh”. Thiếu ảnh thì thu gọn. Bản xem mới dùng cổng 46377, tham số ?lanh=1.

## Giữ lý do thiết kế qua các phiên

Đọc [hồ sơ Grill me từ góc nhìn người mua](docs/GOC-NHIN-NGUOI-MUA.md) trước khi đề xuất, sửa hoặc phân hạng thiệp. Dùng mục 9 để ghi phản biện vào hồ sơ đợt. Giữ câu hỏi gốc, lý do, hướng bị loại, ví dụ phản tác dụng, bằng chứng và phần chưa kiểm. Tách ý chủ dự án khỏi giả thuyết của người thiết kế.

- Trước khi làm, mô tả vì sao đôi cưới chọn mẫu này trên cùng dữ liệu với mẫu gần nhất và việc khách mời cần làm ngay. Ghi giá trị mới của từng đoạn cuộn và cách thu gọn khi thiếu ảnh.
- Khi duyệt, thử bỏ bìa, màu, hiệu ứng và thay bộ ảnh thường. Chỉ ra giá trị còn lại đến lời cảm ơn. Đối chiếu từng hiệu ứng với mục 3, kể cả phương án bỏ hẳn. Cấu hình cũ chỉ phục vụ tương thích.
- Ghi riêng thay đổi kỹ thuật, quan sát bản chạy và quyết định duyệt. Đừng đóng phản hồi bằng danh sách file, số bài kiểm đạt hoặc ảnh bìa.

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
- VIP (signature) cần storyboard, bản giảm chuyển động và trải nghiệm tổng thể vượt rõ Premium trên cùng dữ liệu. Chấp nhận mỹ thuật tối giản, không bắt buộc tương tác độc quyền, 3D hay chuyển cảnh chiều sâu. Khách tìm được giờ, địa điểm và hồi âm ngay.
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
- Câu hỏi quyết định của khách là thiệp có thể hiện đúng đám cưới của họ, ảnh của họ có đẹp và họ có tự hào khi gửi cho người thân không. Hình ảnh minh họa có thể tái sử dụng để tiết kiệm chi phí. Ưu tiên ảnh được phép sử dụng, minh họa chỉnh sửa được. Không dùng người thật giả lập bằng AI làm đôi cưới mẫu. Không ghi đè ảnh khách, không tự kể chuyện tình yêu hay gán phong tục.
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

## Chuẩn phân hạng hiệu ứng, Album 8 ảnh & Giao tiếp giữa các agent (từ 86ff110)

- **Giao tiếp giữa nhiều agent / nhiều phiên:** Đầu phiên, ngoài `PROGRESS.md` và `TASKS.md`, đọc thêm [sổ giao tiếp giữa các agent](docs/AGENT-NOTES.md) để nắm ngay các chuẩn chung mới nhất, lỗi đã gặp và vùng file đang có agent khác làm song song. Khi thêm hợp đồng chung hoặc đổi hành vi ở `@sayhello/engine`, ghi ngay một mục ngắn vào `docs/AGENT-NOTES.md` và chỉ `git add` các file thuộc phạm vi đợt việc của mình.
- **Quyết định 23/12 về thiết kế và ảnh (từ phiên plan & grill me):** Đọc [hồ sơ triển khai](docs/ALBUM-VA-PHAN-HANG.md). Mẫu mới chọn `decorations` theo chủ đề, mặc định tối giản. Giữ tám ảnh album demo. Thư viện thật dùng chung theo thiệp, ghi nhớ bố cục theo mã mẫu (`photo_layouts`). Số ảnh chỉ là khuyến nghị, tự thích ứng khi thiếu. Không ép viết chuyện hoặc ký tay bằng chuột/ngón tay; gác kênh gửi Zalo, hộp thư tương lai và album khách tự tải. Không dùng ảnh minh họa AI làm ảnh mở đầu lấn át đôi uyên ương khi mở bìa. Thiệp dài nhờ nội dung hữu ích, mỗi lần cuộn có thêm điều đáng xem.
- **Cấu hình tương thích của mẫu cũ chưa chuyển đổi (trong `@sayhello/engine`)**
  - `render.js` tự gắn `data-tier="basic|premium|signature"` lên `<html>` và tự gắn `data-sh-foil` lên `.sh-gate` cho `premium` và `signature`.
  - `basic` (Standard): mở nhanh, hoa rơi dịu (~60%), chạm tay gợn sóng tối giản, album cuộn vòng phẳng gọn.
  - `premium` (Premium): ép nhũ phản quang (`foilFx`), chiều sâu 2.5D (`depth25d`), thanh tiến độ đọc `.sh-progress`, chạm tay bung 10 hạt + né gió, hoa rơi 2 tầng, album cuộn phim nổi tiêu điểm ảnh giữa.
  - `signature` (VIP): đủ Premium + quét sáng nghi thức khi mở bìa (`.sh-vip-sheen`), `ctx.bloom()` bung 24 cánh chào mừng, chiều sâu 3D Tilt + Ken Burns theo cuộn, hoa rơi có ánh lấp lánh, album Coverflow 3D và ký tên/triện lưu niệm (`keepsake`).
- **Chuẩn Album 8 ảnh & cuộn vòng nối tiếp:**
  - **100% mẫu mở bán (`activeThemeIds`) phải có đúng `8` ảnh** trong `demo.images.album` (được khóa tự động trong `tests/catalog.test.mjs`). Không thêm mẫu mới với 2–5 ảnh album.
  - Các dải phim album (`photos.js`, `drag.js`, và helper nội bộ trong `da-yen`, `nhat-quang`, `dam-sen-v2`, `mam-qua`) dùng **nhân bản 3× (`data-clone="1"`) + `scrollSnapType = 'none'`** để tự trôi mượt và kéo/vuốt vô tận 2 chiều không giật.
- **Giao diện web (`apps/web`):** Giữ hai chế độ Sáng/Tối, bo góc vuông vắn `6px` (`rounded-[6px]`), ẩn thanh cuộn thô và dùng `WeddingDateTimePicker` tùy chỉnh thay cho input ngày giờ mặc định của trình duyệt.

### Ảnh demo và bàn giao thiệp, kỷ vật

**ImageGen chỉ phụ trợ.** Trước khi vẽ trang trí, đặt tên, ảnh đôi, lời mời và giờ lễ lên nền giấy đơn giản. Duyệt bằng ba câu hỏi của người mua. Thiệp có thể hiện đúng đám cưới của hai đứa mình? Ảnh của mình lên thiệp có đẹp? Mình có tự hào khi gửi cho người thân? Áp dụng từ bìa đến kỷ vật ở mọi hạng. Chỉ dùng minh họa rời khi có vai trò rõ. Không giao cả bố cục cho ImageGen hay dùng cảnh AI phủ trang giành sự chú ý với người trong ảnh.

Ảnh cô dâu chú rể trong mẫu bán hàng chỉ là ảnh demo. Thiết kế mọi vị trí để dùng ảnh thật do khách tải lên, gồm bìa, nắp đồng hồ, cánh bình phong, chân dung, album, đoạn kết và kỷ vật. Tách ảnh khỏi nền, chữ, họa tiết. Không vẽ cứng đôi mẫu vào tranh, không yêu cầu khách tách nền, tạo dáng giống demo hoặc chuyển ảnh thành tranh. Thiếu ảnh thì đổi bố cục, không để người mẫu demo lọt vào thiệp giao khách. Kiểm bằng bộ ảnh khác trước khi duyệt.
### Quyết định sau vòng duyệt Giờ Lành

Bình Phong Hỷ là chủ đề độc lập, chủ dự án nghiêng về bìa B hé ảnh. Gác để ưu tiên ba [bản xem thử Giờ Lành](docs/GIO-LANH-THU-02.md). Không tái dùng Ngày In Dấu hoặc nền AI của Bức Họa. Giữ Nhật Quang và các mã đã phát hành.
