# SayHello · Trạng thái và bàn giao

Làm trên main. Xem [hợp đồng kỹ thuật](AGENT-NOTES.md) và [quy trình](THEMES.md). Git là nguồn lịch sử. Khi bàn giao, cập nhật mục hiện tại, phạm vi local, kết quả, giới hạn và bước tiếp theo.

## Trạng thái hiện tại

- Studio 2.2 · Đã kiểm tra cảnh báo trước khi tải lại lúc hết dung lượng và lưu thành công khi còn chờ khóa, không cảnh báo thừa. Chromium qua studio-design-memory và studio-draft-lock. Build, typecheck, lint, test đạt. Chưa kiểm tra trên Safari iOS thật.

- Studio 5.1 · Giữ vị trí khi cuộn lúc chờ ghim ảnh. studio-replace-photo tái hiện lỗi trước sửa và đạt sau sửa ở 320/390/1440. studio-full-template và studio-guest-preview đạt phần kiểm dữ liệu 64 mẫu cùng các luồng trình duyệt đại diện. Build, typecheck, lint, test đạt.

- Studio 5.1 · [Kế hoạch](STUDIO.md). Bản thử dùng lại ảnh thứ tám chỉ tạo một URL ảnh trong kiểm thử mô phỏng. Đạt gallery-photos ở 320/390/430/1440, studio-full-template với 64 mẫu và studio-replace-photo ở 320/390/1440 (chạy lại sau một lần quá hạn chờ mở thiệp). Build, typecheck, lint và test đạt. Tiếp theo đo album lớn trên điện thoại thật.

### Kho Case và Giờ Lành

- Đã gộp demo chính của Giờ Lành, Lễ Đường, Hồng Thiệp và Áo Dài thành một đại diện mỗi nhóm. Chỉ áp dụng cho /demo/<mã>/, giữ ID đăng ký, liên kết biến thể cụ thể, giá và dữ liệu khách. Danh mục vẫn có 29 mẫu.
- [Giờ Lành](../packages/themes/gio-lanh/README.md) thí điểm một bìa tự thích ứng. [Kho Case](../apps/web/src/lib/demo-cases.ts) tách khỏi dữ liệu khách, có ba hồ sơ dùng chung. Không trưng bày nhiều Case cho mẫu cũ. Chờ xem mỹ thuật và thử thiết bị thật trước khi mở lại.

### Thanh lọc danh mục đợt 1

- Trang chủ và Studio tạo mới có 29 mẫu gồm 28 mẫu có nguồn và Tin Hỷ. Danh sách 35 mã ngừng nhận thiệp mới nằm ở [themes.ts](../apps/web/src/lib/themes.ts). Giữ registry, demo cũ, giá và thiệp đang dùng. Khi duyệt mở lại từng mẫu, gỡ đúng mã khỏi danh sách này.
- Bản nháp trong trình duyệt và bản nhân đôi xem lại được mẫu cũ. Để tạo thiệp mới, khách chọn thiết kế đang mở. Thiệp đã lưu trên máy chủ tiếp tục sửa và lưu đúng mẫu gốc. Kiểm tra bằng `node tests/studio-api.mjs` sau build.
- Thứ tự đầu tư dự kiến gồm Giờ Lành, Lịch Bàn, Hai Miền, Bưu Thiếp Quê Nhà, Thư Tay, Áo Dài, Biển Sớm, Cuộn Phim, Sổ Lưu Niệm và Thiệp Nổi. Tiếp theo chuẩn bị bộ dữ liệu demo (case), thử trên Giờ Lành. Các cách thể hiện trong một mẫu dùng chung tier và giá. Phân hạng sau khi hoàn thiện.

### Studio tạo thiệp

- Đợt 3.3 · `tests/gallery-photos.spec.mjs` thử hai đợt ảnh lỗi, thử lại, bỏ qua, so sánh và chuyển sang Hiyori B ở 320/390/430/1440 px. Đối chiếu mã, thứ tự và vai trò tám ảnh sau tải lại. Kiểm tra 12 tháng trên khung 320 × 568 px.

- Đợt 4.2 · `tests/studio-events.spec.mjs` kiểm tra Hoàn tác xóa buổi ngay trong Lịch lễ trên Stitch 320/390/1440 px. Thử xóa buổi chính và buổi làm mốc đếm ngược riêng, kiểm tra nút biến mất khi chỉnh tiếp và đối chiếu danh sách sau tải lại.

- Đợt 4.2 · `tests/studio-countdown-restore.spec.mjs` cố định đồng hồ để thử qua lại giữa giờ đã qua và sắp tới, Huỷ, Áp dụng và tải lại trên Stitch ở 320/390/1440 px. Kiểm tra đủ bốn ô số và lời âm lịch riêng.

- Đợt 4.2 · Bộ chọn nhanh ngày giờ buổi phụ. `tests/studio-event-target.spec.mjs` kiểm tra Huỷ và Áp dụng trên Stitch 320/390/1440 px và Hiyori B 390 px. Đổi cả ngày và giờ ở 1440 px, giữ mốc chính. Trên Stitch 320/390 px thử đếm ngược theo buổi phụ. `tests/studio-date-preview.spec.mjs` kiểm tra lịch khi tắt đếm ngược.

- Đợt 4.2 · `tests/studio-event-target.spec.mjs` sửa trực tiếp tên buổi phụ trên Stitch 320/390/1440 px, địa chỉ trùng và địa điểm trên Hiyori B 390 px. Kiểm tra dữ liệu buổi chính không đổi. `tests/studio-inline-save.spec.mjs` kiểm tra sửa nhiều lần và tải lại.

- Đợt 7.2 · `tests/studio-publish-review.spec.mjs` kiểm tra hai buổi trùng địa chỉ, chọn đúng ô địa chỉ, tên buổi và trường hợp thiếu mã buổi. Dùng HTML mô phỏng ở 320/390/1440 px và kiểm tra riêng bản khách của bảy mẫu đang mở.

- Đợt 7.2 · `tests/studio-publish-review.spec.mjs` thử từ cảnh báo đến ô tên, lời cảm ơn, chỉ đường buổi thứ hai và Mừng cưới. Đã kiểm tra nút quay lại khi cuộn và bỏ cảnh báo sau khi sửa trên Chromium với dữ liệu mô phỏng. Kiểm tra riêng bảy mẫu với bản khách thực do engine dựng.

- Đợt 7.2 · `tests/studio-publish-review.spec.mjs` bổ sung tên tách chữ, lời lồng thẻ và ngắt dòng. Kiểm tra không báo nhầm chữ ẩn và nhãn không khớp trên Chromium 320/390/1440 px. Bảy mẫu đang mở không phát sinh cảnh báo với dữ liệu thử.

- Đợt 7.2 · `tests/studio-publish-review.spec.mjs` kiểm tra mất dòng cuối lời cảm ơn, cắt ngang lời xác nhận theo khổ và chạy bản khách có lời tự viết của bảy mẫu đang mở. Chromium 320/390/1440 px. Tin Hỷ giữ nội dung báo hỷ riêng.

- Tên hai bạn · `tests/studio-same-names.spec.mjs` kiểm tra trên Stitch 320/390/1440 px. Chạm tên thứ hai khi hai người trùng tên, đổi thứ tự, chuyển ô bằng Enter, hủy, áp dụng và tải lại. Chạm cả cụm ưu tiên ô trống nếu thiếu tên.

- Sửa lời dài · `tests/studio-inline-save.spec.mjs` thử 18 dòng, vùng nhìn cao 350 px, giữ vùng chọn và cuộn đến cuối trên Chromium 320/390 px. Kiểm tra Escape trong lúc ghép chữ dùng sự kiện mô phỏng. Chưa kiểm tra Telex với bàn phím thật.

- Thanh sửa lời · `tests/studio-inline-save.spec.mjs` kiểm tra từng nút từ 44 × 44 px, nhãn vừa nút và thanh không đè ô lời cảm ơn trên Stitch ở 320/390/1440 px. Đã mô phỏng thay đổi chiều cao visualViewport trên Chromium ở hai khổ điện thoại. Cần thử bàn phím thật trên iOS và Android.

- Đợt 4.1 · `tests/studio-suggestions.test.mjs` kiểm tra 4 người đứng tên × 2 giọng văn cho 3 loại lời. `tests/studio-inline-save.spec.mjs` kiểm tra đổi câu và hoàn tác trên Stitch ở 320/390/1440 px. `tests/studio-wording.spec.mjs` vẫn đạt.

- Đợt 4.1 · `tests/studio-copy-lines.spec.mjs` xác nhận HTML xem như khách giữ xuống dòng và thoát ký tự đặc biệt trên 63 thiệp mời, Tin Hỷ không dùng lại lời mời. Đã thử sửa và tải lại trên Stitch ở 320/390/1440 px.

- Đợt 4.1 · `tests/studio-inline-save.spec.mjs` đã kiểm tra trên Stitch ở 320/390/1440 px khi lời cảm ơn và RSVP cùng mở đầu hoặc giống hệt nhau, sửa độc lập và giữ dòng trong nháp. Kiểm tra chọn đúng buổi lễ trên Stitch và Hiyori B vẫn đạt.

- Đợt 5.3 · Đã kiểm tra nghe thử thư viện, đổi bài đang nghe, tim, quay lại giữ nguyên đoạn và chọn bài khi thiệp đang tắt nhạc. `tests/studio-music.spec.mjs` dùng WAV im lặng trên Chromium 320/390/1440 px.

- Đợt 2.2 · Đã kiểm tra chọn và kéo thả nối tiếp, chờ lượt cuối trước khi gửi, giữ lỗi qua lượt nhập mới và thử lại trên Chromium 320/390/1440 px bằng `tests/studio-photo-queue.spec.mjs` và `tests/studio-photo-recovery.spec.mjs`. Kéo thả dùng sự kiện mô phỏng.

- Kiểm tra nghe thử khi chỉnh âm lượng, lặp và mốc bắt đầu bằng tệp im lặng trong `tests/studio-music.spec.mjs` trên Chromium 320/390/1440 px.

- Xác nhận trước khi xóa ảnh nháp khỏi kho. `tests/studio-remove-photo.spec.mjs` kiểm tra hủy, ẩn trên Stitch, dùng lại trên Hiyori B và xóa khỏi IndexedDB ở 320/390/1440 px.

- Thay ảnh trực tiếp, hoàn tác và làm lại trên Stitch, kiểm tra đổi qua lại với Hiyori B đã lưu. `tests/studio-replace-photo.spec.mjs` kiểm tra màu ảnh đang hiện, khung 300%, ghim và bản nháp ở 320/390/1440 px, có tải lại ở 390 px.

- Thử ảnh trong thư viện tiếp tục sau tệp lỗi. `tests/gallery-photos.spec.mjs` kiểm tra ảnh hỏng, lỗi ghi ảnh thứ ba trong tám ảnh và chỉ ghi lại một tệp ở 320/390/430/1440 px.

- Quản lý cho tải QR riêng và chung dạng PNG hoặc SVG. `tests/studio-api.mjs` giải mã PNG vừa tải để đối chiếu với link ở 320/390/1440 px.

- Trang Quản lý hỗ trợ chia sẻ lời mời hoặc báo hỷ qua trình đơn hệ thống. Kiểm tra lời mời riêng, link chung, hủy và từ chối bằng Web Share mô phỏng trong `tests/studio-api.mjs`.

- Chia sẻ PNG từ bản nháp hoặc Quản lý. `tests/studio-share-png.spec.mjs` kiểm tra khổ ngang và dọc, thử lại, tải xuống và Web Share mô phỏng trên Chromium. Chưa kiểm tra chuyển tệp sang ứng dụng thật.

- Hộp QR báo bản cũ và thời hạn link. Kiểm tra đổi tên, tải lại, cập nhật chủ động và hết hạn ở 320/390/1440 px bằng API mô phỏng trong `tests/studio-share-status.spec.mjs`.

- Hoàn thiện nhanh từ hộp chia sẻ bản xem thử, kiểm tra đóng giữa chừng, điền đủ và không tự tạo link ở 320/390/1440 px trong `tests/studio-share-quick.spec.mjs`.

- Lịch mẫu nhiều buổi trong Studio. Kiểm tra mở từng thẻ trên Stitch 320 px, đóng giữ một buổi trống, xác nhận ngày chuyển về một thẻ thật trong `tests/studio-date-preview.spec.mjs`.

- Kiểm tra lịch Stitch khi ẩn đếm ngược với ngày mẫu và ngày tự nhập, gồm giờ và phút, ở 320/390/1440 px trong `tests/studio-date-preview.spec.mjs`.

- Thử bản trống, chỉ một tên thật và hai người cùng tên An trên Stitch, đổi thứ tự, sửa cô dâu, hủy và lưu qua tải lại. Xem `tests/studio-same-names.spec.mjs` ở 320/390/1440 px.

- Kiểm tra sửa liên tiếp và tải lại nháp tại 320/390/1440 px trong `tests/studio-inline-save.spec.mjs`. Tiêu đề Lịch lễ của Stitch giữ nguyên, tên buổi lễ lưu đúng lần sửa cuối.

- Stitch cho sửa địa chỉ trong khối ghép của buổi chính. Kiểm tra chạm ngày, hủy, sửa địa chỉ và đối chiếu bản nháp với thiệp ở 320/390/1440 px.

- Chạm ngày giờ, địa điểm buổi phụ hoặc đếm ngược riêng để sửa đúng buổi. Ô tên lễ hiện ngay, thao tác xóa và nhân bản nằm trong Quản lý lịch lễ. Kiểm tra Stitch và Hiyori B ở 320/390/1440 px trong `tests/studio-event-target.spec.mjs`.

- Sửa chữ lồng trực tiếp trong phần nội dung thiệp. Kiểm tra thao tác chạm và nhấp tại 320/390/1440 px bằng `tests/studio-stamp.spec.mjs`, kiểm tra chữ tự động và lưu nháp bằng `tests/studio-monogram.spec.mjs`.

- Thư viện hỗ trợ thử lại riêng bản xem ảnh gặp lỗi. `tests/gallery-photos.spec.mjs` mô phỏng lỗi 503 ở 320/390/430/1440 px và kiểm tra giữ khung so sánh còn lại ở 1440 px.

- Khôi phục thiết kế gốc giữ nguyên thứ tự ảnh, ảnh ẩn, ghim, vai trò và chú thích. Kiểm tra ngay sau khôi phục và sau hoàn tác trong `tests/studio-design-memory.spec.mjs`.

- Studio cập nhật ngay hiệu ứng chạm trên toàn thiệp. `tests/studio-touch.spec.mjs` kiểm tra hình hạt, tắt, hoàn tác, tải lại nháp và giảm chuyển động trên Chromium 320/390/1440 px.

- [3.3](STUDIO.md) · Khôi phục phần thiệp và bên A/B khi quay lại so sánh mẫu từ Studio. Đã thử Quay lại, đóng hộp và tải lại trên Chromium 320, 390 và 1440 px.

- [3.3](STUDIO.md) · Giữ vị trí đọc từ khung so sánh và thử ảnh khi chuyển sang Studio. Đã thử cuộn riêng trong album, chọn biến thể và thử ảnh cá nhân trên Chromium.

- [3.3](STUDIO.md) · Thêm vuốt A/B khi so sánh hai mẫu hoặc hai biến thể trên điện thoại. Kiểm tra sáu phần, chuyển sang Studio và mẫu thiếu phần ở `tests/gallery-compare.spec.mjs`.

- [3.2](STUDIO.md) · Mở rộng ẩn phần theo mẫu cho 29 thiết kế và đổi thứ tự từng cặp trên 28 mẫu. Đã thử mục lục, tổng quan, điều hướng và hiện lại phần đã ẩn trên Chromium với Heritage 320, Hiyori B 390 và Stitch 1440 px.

- [2.2](STUDIO.md) · Xếp lần lượt các lượt tự lưu nháp tạo mới giữa các tab bằng Web Locks. Đã thử giữ khóa, chỉnh sửa liên tiếp, tải lại tab xung đột, mô phỏng rời trang và trình duyệt thiếu Web Locks.

- [2.2](STUDIO.md) · Phát hiện nháp tạo mới đã đổi ở tab khác khi lưu và gửi. Giữ bản xung đột trong tab, cho chọn bản cần giữ. Tệp gốc dùng chung.

- [2.4](STUDIO.md) · Khi dựng thiệp lỗi trong lúc sửa cùng mẫu, Studio giữ bản xem gần nhất, hiển thị lỗi và cho thử lại. API bỏ cơ chế trả về toàn bộ dữ liệu mẫu khi thông tin không hợp lệ.

- [2.4](STUDIO.md) · Bỏ tài khoản mẫu ngay khi nhập thông tin mừng cưới. Đã kiểm tra 64 mã mẫu, thử nhập QR tổng hợp và chuyển Stitch → Tin Hỷ → Stitch trên Chromium 320, 390 và 1440 px.

- [2.4](STUDIO.md) · Đã tách địa điểm thật và minh họa theo từng buổi lễ. Kiểm tra bản sửa và bản xem như khách trên 64 mã mẫu, thử chỉ đường trong Chromium 320, 390 và 1440 px.

- [2.3](STUDIO.md) · Khôi phục riêng từng nhóm thiết kế từ menu cạnh nút khôi phục toàn bộ. Đã thử đổi lại bố cục và hoàn tác trên Chromium 320, 390 và 1440 px. Đã thêm thử mẫu trước khi áp dụng và giữ để so sánh ở Thiết kế. Xem `tests/studio-theme-trial.spec.mjs`.

- [2.3](STUDIO.md) · Nháp tạo mới đã tự lưu giữ một bước hoàn tác và một bước làm lại khi tải lại cùng tab. Đối chiếu mã lần ghi để bỏ lịch sử cũ nếu nháp trên thiết bị đã đổi. Kiểm thử tại `tests/studio-design-memory.spec.mjs`.

- [2.3](STUDIO.md) · Khách có nháp có thể hoàn tác và làm lại việc áp dụng mẫu từ thư viện ngay trong Studio. Dùng hai nút hiện có, không thêm màn xác nhận.

- [2.1](STUDIO.md) · Đổi mẫu sau khi tải lại nháp giữ đúng các phần mặc định của mẫu đích. Khôi phục bản phát hành khác mẫu dùng vị trí ảnh của mẫu đích. Xem `tests/draft-history.test.mjs` và `tests/studio-design-memory.spec.mjs`.

- [1.4 · Từ trang chủ và demo sang Studio](STUDIO.md) · `tests/gallery-photos.spec.mjs` đã thử tên, ngày và ảnh cùng một nháp tại 320, 390, 430 và 1440 px. `tests/studio-handoff.spec.mjs` kiểm tra giữ vị trí khi trở lại demo Stitch đã mở, ảnh tải muộn làm đổi chiều cao phía trên, dừng căn khi khách cuộn, không tự phát nhạc và giữ màu Hiyori B khi quay lại bìa đóng. `tests/gallery-history.spec.mjs` kiểm tra lịch sử thư viện ở 320 và 1440 px. Chưa thử trên điện thoại thật.

- [1.3 · Hoàn thiện nhanh](STUDIO.md) đã thử nhập trực tiếp các mục còn thiếu trong Gửi với `tests/studio-quick-edit.spec.mjs` trên Chromium 320, 390, 430 và 1440 px. Đã thử xóa giá trị, nhập lại, đóng và mở bảng, tải lại, chuyển xem thử, nháp hai buổi lễ trong chế độ tối. Chưa xác minh bàn phím tiếng Việt trên máy thật.

- [Kiểm thử Studio](STUDIO.md) · `tests/couple-flow.mjs` dùng thư viện đang mở và các công cụ Studio hiện tại. Đã qua 17 bước ở 320 × 568, 390 × 844 và 1440 × 900 từ đăng nhập, tạo thiệp, chỉnh nội dung đến RSVP, duyệt lời chúc, CSV, QR, quyền riêng tư, khóa hồi âm và xóa. Kiểm tra riêng 13 thiết kế cũ ở 320 px bằng bản ghi mô phỏng trên PGlite. Dùng email giả và Chromium, chưa thử thiết bị hoặc dịch vụ thật.

- [7.3 · Phiên bản ảnh chia sẻ](STUDIO.md) kiểm tra qua `tests/studio-api.mjs` trên PGlite và Chromium. Ảnh báo hỷ có đúng loại và kích thước, bản riêng tư không phát thẻ ảnh. Mã ảnh ổn định khi lưu lỗi, đổi khi thay ảnh hoặc chuyển bản chữ, phục hồi khi dùng lại ảnh cũ. Chưa xác minh thời gian làm mới trên ứng dụng thật.

- [7.3 · Ảnh đường dẫn](STUDIO.md) đã kiểm tra Chromium 390 px và PGlite với lựa chọn dùng bản chữ, lưu nháp, tải lại, xác nhận cập nhật và bật lại ảnh. Ảnh ngang công khai chỉ đổi sau khi lưu. Thiệp ảnh dọc và ảnh trong thiệp giữ nguyên. Chưa kiểm tra bộ nhớ đệm Zalo và Messenger thật.

- [7.2 · Nền chuyển màu và ảnh bìa](STUDIO.md) đã thử cảnh báo chữ tối trên nền chuyển màu tối. Kiểm tra 140.608 màu RGB với lớp sáng dưới tên của A Good Day, đo điểm nền qua ảnh chụp Chromium trên A Good Day và Everafter ở 320, 390, 1440 px. Chưa xác minh thiết bị thật hoặc mọi vị trí chữ trên ảnh.

- [7.2 · Kiểm tra trước khi gửi](STUDIO.md) đã thử cắt dòng ngang, dọc và tương phản trong khung lồng nhau ở 320, 390, 1440 px. Chromium 390 px không báo sai với dữ liệu thử cơ bản trên Exhibit, Botanical Pressed Wildflower, Stitch, Heritage, Hiyori B, Vows và Tin Hỷ. Tin Hỷ chỉ kiểm tra lời chúc. Còn các nền nhiều lớp và hiệu ứng phức tạp.

- [2.4 và 7.1 · Bản khách](STUDIO.md) đã thử 64 mẫu với 0 và 1 ảnh trong chế độ xem như khách. Chromium và PGlite đã kiểm tra tab chủ mở khi thiệp riêng tư vẫn chỉ mô phỏng RSVP và lời chúc sau khi phát hành ở tab khác. Lần mở mới nhận cấu hình thật, chuyển lại riêng tư thì khách nhận 404. HTML thiệp dùng no-store, chưa đo tải máy chủ và bộ nhớ đệm trên CDN thật.

- [2.4 · Xem thử từ trang chủ](STUDIO.md) đã đối chiếu phần và ảnh minh họa của 64 mẫu trên /thu với bản gốc tương ứng, kể cả ID cũ. Đã kiểm tra ngày nhuận hợp lệ và sai, Hiyori B 390 px nền tối giữ ngày trong nháp và để trống địa điểm, Stitch giữ vị trí cuộn, trạng thái mở, tên đôi và tên khách. Chưa thử trên Safari hoặc Zalo thật.

- [2.4 · Hiện đủ mẫu](STUDIO.md) đã đối chiếu thứ tự phần và ảnh của 64 đường dẫn demo với Studio, tính theo mẫu đại diện của sáu đường dẫn cũ đã ẩn. Giờ Lành dùng cùng bộ ảnh minh họa để giữ ba phần xen kẽ. Chromium đã bấm Dùng mẫu này và đối chiếu các phần trong iframe trên Vows 320, Hiyori B 390, Stitch 1440 px. Chưa đối chiếu từng hiệu ứng trên máy thật.
- [7.3 · Ảnh trong lịch sử](STUDIO.md) đã thử PGlite và Chromium 390 px với bản chỉ thay ảnh, từ chối khác chủ, tab cũ và ảnh nháp đang sửa. PNG công khai giữ nguyên trước khi lưu và khớp bản cũ sau khi lưu. Chưa chạy migration trên máy chủ.

- [7.3 · Ảnh nháp](STUDIO.md) đã kiểm tra bằng PGlite và Chromium 390 px. Tải, đổi ảnh chính, xóa, đổi bố cục, lỗi phiên bản, quyền đọc ảnh, tải lại và phát hành PNG đều đã thử trong `tests/studio-api.mjs`. Chưa chạy migration trên máy chủ.

- [7.3 · Nháp khi sửa thiệp đã lưu](STUDIO.md) đã thử trên Chromium 390 px với hai tab, tải lại sau khi mở lịch sử, lỗi 502 rồi lưu lại thành công. Bản công khai giữ nguyên trong khi sửa nội dung.

- [7.3 · Lịch sử phát hành](STUDIO.md) đã thử 12 lần cập nhật trên PGlite, giữ 10 bản, kiểm tra quyền đọc, mở lại và hoàn tác trên Chromium 390 px. Khôi phục giữ nguyên đường dẫn, tài khoản đang dùng, trạng thái nhận phản hồi, từng bản ghi RSVP và lời chúc. Chưa chạy migration lịch sử trên máy chủ.

- [7.3 · Xác nhận và chống ghi đè](STUDIO.md) đã kiểm tra trên PGlite và Playwright 390 px. Hai lần ghi cùng phiên bản cho một 200 và một 409, hủy giữ nguyên phiên bản, cập nhật giữ URL. Cần áp dụng migration phiên bản trên máy chủ.

- [7.3 · Bố cục ảnh chia sẻ](STUDIO.md) đã giải mã PNG cho 137 trường hợp thuộc 64 mẫu gồm cả mẫu ẩn (113 standard-kit và 24 độc lập), luân phiên ngang và dọc, mỗi trường hợp một khổ. Kiểm tra kích thước và vùng ảnh với tên dài. Studio 390 px đã thử ảnh bên phải trên Hiyori B xanh lam. Chưa duyệt mỹ thuật toàn bộ cặp khổ và case.

- [7.3 · Ảnh cá nhân trên PNG](STUDIO.md) đã có hai bố cục ngang và dọc, lựa chọn tải bản chữ, kiểm tra ảnh nháp cục bộ và đường dẫn công khai bằng `tests/studio-api.mjs`.

- [7.3 · Xuất ảnh](STUDIO.md) đã kiểm tra tải PNG từ Studio 390 px và Quản lý, đối chiếu ảnh công khai và nháp, đổi palette Hiyori B, chặn tải bản riêng tư bằng URL công khai. Chưa kiểm tra bộ nhớ đệm Zalo và Messenger.

- [7.2 · Độ tương phản và ảnh chính](STUDIO.md) đã kiểm tra trên Chromium. Khổ 320 dùng bộ dò thật với ảnh có sẵn của Biển Sớm trong khung cố ý cắt mặt. Khổ 1440 dùng vùng mặt mô phỏng để kiểm tra chữ đè mặt. Khổ 390 giữ mặc định tắt dò mặt. Đã chạy lại thử nghiệm căn ảnh và tương phản A Good Day, Everafter.

- [7.2 · Ngày giờ, chỉ đường và QR](STUDIO.md) đã thử bản render 64 mẫu với hai buổi, hai tài khoản giả và lễ chính thứ hai. Playwright kiểm tra sai lệch từng trường và bảo đảm bước kiểm tra không tải QR sai. Chưa kiểm tra đích thực tế của link rút gọn hay ảnh từ nhà cung cấp.

- [7.2 · Kiểm tra trước khi gửi](STUDIO.md) đã có cảnh báo bố cục, ảnh và RSVP. Playwright kiểm tra lỗi riêng từng khổ và mẫu Hiyori B với dữ liệu hợp lệ trong `tests/studio-publish-review.spec.mjs`.

- [7.1 · Chia sẻ bản xem](STUDIO.md) đã kiểm tra cục bộ với PGlite và hai phiên trình duyệt độc lập trong Playwright. Kiểm tra lại 64 mẫu trong Studio và chế độ xem khách. Chưa triển khai migration từ xa hay thử camera điện thoại thật.

- Đợt 6.3 · `tests/guest-name.spec.mjs` mở 64 mẫu ở 390 px trên Chromium với ngày cưới đã qua, kiểm tra số lần hiện tên, ô điền sẵn và bộ đếm. Thử mở lại Phong Thư, tên đặc biệt và link chung Stitch. `tests/studio-api.mjs` kiểm tra chép lời mời, link chung, link riêng, từ chối clipboard và tách danh sách ở 320/390/1440 px bằng clipboard giả lập. Chưa thử Zalo thực. Tiếp theo [7.1](STUDIO.md) là QR và link xem trước có thể thu hồi.

- Đợt 6.2 · Đã nối hiệu ứng sổ vào Lưu & gửi, mặc định tắt. `tests/studio-guestbook.spec.mjs` xác nhận vị trí sổ trên 64 mẫu, chọn và khôi phục Bay ngang trên Phong Thư. `tests/studio-api.mjs` kiểm tra Phong Thư Nâu trầm 320 px với Thông báo nhẹ, Rêu sâu 390 px với Bong bóng, Lam khói 1440 px với Bay ngang. Đã thử tắt, bật lại, phát lại, nhập chữ, hộp thoại mô phỏng, lite và giảm chuyển động trên Chromium. Chưa thử máy thật.

- Đợt 6.2 · Đã tách lời chúc khỏi RSVP trên 63 mẫu mời cưới, kiểm tra HTML trong `tests/studio-guestbook.spec.mjs`. Kiểm tra chọn hai buổi, bỏ chọn hết, chọn lại, đổi sang cáo lỗi, tên điền sang lời chúc và xóa đồng ý bằng `tests/studio-api.mjs` trên Phong Thư. `tests/guest-api.mjs` kiểm tra nhánh tham dự trên Giờ Lành.

- Đợt 6.2 · Cần áp dụng `20261226190000_guestbook.sql` trước API mới. Lời cũ giữ trong quản lý và chuyển sang riêng tư vì chưa có xác nhận cho phép chia sẻ. Chưa chạy migration trên máy chủ thật. `tests/studio-guestbook.spec.mjs` kiểm tra trường đồng ý trên 64 mẫu và công tắc Studio 320/390/1440. `tests/studio-api.mjs` kiểm tra gửi, duyệt và tắt sổ với Phong Thư trên Chromium và Postgres cục bộ.

- Đợt 6.1 · `tests/gift-fold.spec.mjs` xác nhận 63 mẫu mời cưới có QR trong hộp đóng và có nút chép số. Tin Hỷ không chứa tài khoản. Chromium 320/390/1440 bấm mở và tải ảnh đúng từng byte trên Đầm Sen v2, Sơn Mài VIP, Dạ Yến, Phong Thư và Stitch. Thử thêm lỗi ảnh và lỗi tải trên Phong Thư 390 px. Dùng ảnh QR tổng hợp, chặn truy cập dịch vụ bên ngoài.

- Đợt 6.1 · `tests/studio-gift.spec.mjs` thử QR tổng hợp trên mẫu Phong Thư, Chromium 320/390/1440. Mã sai CRC bị từ chối, hủy giữ nguyên dữ liệu, số 0 đầu được giữ và chế độ chung chỉ gửi một tài khoản. Chưa xác minh với ứng dụng ngân hàng hay máy thật.

- Đợt 5.3 · Tải MP3 riêng cần migration `20261226120000_invitation_music.sql` trước khi triển khai. Đã thử tệp im lặng ở Chromium 390 px, tải lỗi rồi tải lại trang và lưu tiếp với API giả lập. API local và Postgres thử quyền chủ, khách, tua theo byte và gỡ nhạc trong `tests/studio-api.mjs`. Bài cũ `tests/media-contacts.mjs` hết thời gian chờ DELETE ảnh chú rể khi chưa mở công cụ Ảnh. Chưa áp dụng lên máy chủ thật.

- Đợt 5.3 · `tests/studio-video.spec.mjs` kiểm tra thêm, gỡ, tải lại nháp, chọn ảnh kết và không tải video trước khi bấm trên Stitch ở Chromium 320/390/1440. Đã giả lập trình phát nhúng và trạng thái nhạc, thử lỗi tệp WebM tại 390 px. Chưa kiểm tra phát trên thiết bị thật hay nhà cung cấp trực tiếp.

- Đợt 5.3 · `tests/studio-theme-music.spec.mjs` kiểm tra Phong Thư → Stitch → Mâm Quả ở 320/390/1440 trên Chromium, giữ bài đã chỉnh và tôn trọng tắt nhạc. Test engine dùng case giả lập có bài riêng, không nhạc, không khai báo và mã không hợp lệ. Git và metadata MP3 chưa cung cấp bằng chứng về quyền sử dụng ba tệp hiện có.

- Đợt 5.3 · `tests/studio-music.spec.mjs` kiểm tra điều khiển nâng cao, yêu thích, lưu nháp và tắt nhạc trên Chromium 320/390/1440. Ở 390 px còn kiểm tra phát lặp đoạn 1–2 giây, tăng âm và dừng trên trang khách với tệp WAV im lặng thay cho nhạc thực tế. Chưa thử Safari iOS, Zalo hoặc loa thật.

- Đợt 5.2 · `tests/studio-cover-fit.spec.mjs` kiểm tra A Good Day trên Chromium. Cùng bộ ảnh thử, khung 320/390 px gợi ý ảnh dọc, 1440 px gợi ý ảnh vuông. Kiểm tra đổi kích thước hai chiều, ghim, chấp nhận và tải lại. `tests/studio-cover-fit.test.mjs` kiểm tra ngưỡng và loại trừ ảnh có lựa chọn riêng. Chưa kiểm chứng mọi mẫu hay điện thoại thật.

- Đợt 5.2 · `tests/studio-photo-contrast.spec.mjs` kiểm tra A Good Day và Everafter trên Chromium 320/390/1440 px với nền trắng, đen, chia vùng và thử căn dọc ở A Good Day. Tỷ lệ thấp nhất tại các tâm vùng lấy mẫu trên nền bất lợi đồng màu là 8,88∶1 và 6,72∶1 tương ứng. Chưa đo toàn bộ ký tự, ảnh thật hay máy thật. Kiểm tra lại đủ nội dung 64 mẫu.

- Đợt 5.2 · Đã kiểm tra gợi ý màu theo vùng cắt, bỏ qua ảnh ít màu và trường hợp màu đối lập bằng `tests/studio-palette.test.mjs`. Trên Hiyori B, Chromium 320/390/1440 giữ Trà sữa tới khi khách chọn Xanh xô thơm, đổi gợi ý thành Lam khói sau khi ẩn ảnh đầu. Xem `tests/studio-palette.spec.mjs`.

- [Đợt 5.2](STUDIO.md) · `tests/studio-face-focus.spec.mjs` chạy mô hình thật trong Chromium với GPU phần mềm. Ảnh chân dung Biển Sớm căn trên, ảnh trống giữ giữa, căn tay giữ sau tải lại. Mặc định và giả lập máy yếu không tải mô hình. Chặn worker vẫn thêm được ảnh. Chưa đánh giá độ chính xác trên tập ảnh cưới hay thiết bị thật.

- Đợt 5.1 · `tests/studio-photo-queue.spec.mjs` chạy trên Chromium với 40 tệp PNG thử. Bảng Ảnh ban đầu gán nguồn cho 4/4/6 ảnh thu nhỏ ở 320/390/1440 px. Đã kiểm tra cuộn đến cuối, đóng và mở bảng giữa lượt thêm, chờ khi lưu và giữ lỗi để xử lý. Chưa đo RAM hoặc thời gian trên máy thật.

- Đợt 5.1 · Căn ảnh nháp, giữ vùng sau tải lại, hủy và đặt lại đã kiểm tra trên Chromium 320/390/1440 với `tests/studio-framing.spec.mjs`. Kiểm tra dữ liệu gửi và đổi vùng ảnh giữa hai lần thử lưu trong `tests/studio-upload-recovery.spec.mjs` bằng API giả lập. Chưa thử điện thoại thật hay tải lên máy chủ thật.

- Đợt 5.1 · Đã kiểm tra đổi chỗ và giữ ghim sau tải lại, tải đúng từng byte ảnh gốc đã qua nén và ảnh không cần nén, giữ độ trong suốt trên Chromium 320/390/1440 bằng `tests/studio-photo-original.spec.mjs`.

- Đợt 5.1 · Kiểm tra tệp ảnh hỏng xen giữa ảnh tốt, lỗi ghi IndexedDB giả lập, thử lại riêng ảnh lỗi và tự ghim khi căn tay trên Chromium 320/390/1440 bằng `tests/studio-photo-recovery.spec.mjs`.

- [Đợt 5.1](STUDIO.md) đã kiểm tra nhận diện ảnh nháp trùng, gần giống, xếp xen kẽ và giữ ghim sau tải lại trên Chromium 320/390/1440. Kiểm tra lại đủ nội dung mẫu và thay ảnh minh họa trên 64 mẫu. Chưa đo máy thật.

[Quyết định 01–56 và kế hoạch triển khai](STUDIO.md) là đầu mối cho `/tao-thiep/`. Mục 4.1 đã nối người mời và lời tự viết vào thân thiệp. Xem phạm vi kiểm thử và các phần còn mở trong kế hoạch. Các hạng mục trong kế hoạch chưa phải xác nhận đã triển khai hay nghiệm thu.

Đợt 1 đang triển khai, chưa duyệt phát hành. Nháp mới từ trang chủ cho nhập hai tên ngay trên màn hình đầu, ưu tiên thiệp mời cưới. Mẫu đã chọn và nháp cũ vào thẳng Studio. Dùng mẫu này trên demo thiệp cưới chuyển tên, ngày, khách, biến thể, trạng thái mở và vị trí cuộn sang Studio. Đổi mẫu vẫn giữ các buổi lễ. Ngày truyền vào chỉ đổi ngày của buổi chính.

Kiểm tra Chromium bằng `tests/studio-quick-edit.spec.mjs` ở 320, 390, 430 và 1440 px cho tên trên bìa, checklist, lưu nhanh và xem thử. `tests/studio-handoff.spec.mjs` kiểm tra hai buổi lễ, ngày trên Botanical và chuyển từ bản thử Stitch đang mở. `tests/studio-tao-thiep.spec.mjs` kiểm tra sáng tối, chọn ngày, ảnh và đổi mẫu. Còn kiểm tra bàn phím tiếng Việt trên thiết bị thật và đường vào từ các case khác. Tiếp tục bảo toàn tùy chỉnh từng mẫu ở đợt 2.

Đã tách dữ liệu minh họa trong Studio khỏi bộ dựng bản phát hành. `tests/studio-full-template.spec.mjs` đối chiếu danh sách phần và nguồn ảnh với 64 bản demo, sau đó thử một vị trí ảnh thật. Kiểm tra này so sánh HTML, chưa đánh giá độ giống về chuyển động hoặc bố cục trên từng thiết bị.

Đợt 2 đang triển khai. Mỗi mẫu nhớ màu, hiệu ứng, vai trò ảnh, vị trí, vùng cắt và trạng thái ghim/ẩn trên cùng kho ảnh nháp. Khôi phục thiết kế gốc giữ nội dung và ảnh, có thể hoàn tác. `tests/studio-design-memory.spec.mjs` thử Hiyori B → Stitch → Hiyori B trên 390 px, thay tên, tải lại, ghim, ẩn, sắp lại, hoàn tác và giả lập hết dung lượng rồi thử lưu lại. Còn kiểm tra đồng bộ với tài khoản, khôi phục sau gián đoạn mạng và các case có bố cục độc lập trong cùng theme.

Tạo thiệp có ảnh qua bản riêng tư trước khi công khai. Sau khi máy chủ trả đường dẫn, Studio lưu trạng thái để tiếp tục tải ảnh theo mã tệp, kiểm tra lại ảnh đã gắn và chỉ hoàn tất sau khi lưu bố cục. `tests/studio-upload-recovery.spec.mjs` dùng API giả lập để kiểm tra mất mạng, mất phản hồi tải ảnh, tải lại trang, lỗi lưu bố cục và ẩn ảnh giữa hai lần gửi. Chưa thử với tài khoản thật. Nếu phản hồi tạo thiệp đầu tiên mất trước khi nhận đường dẫn hoặc mất phản hồi công khai cuối cùng, cần kiểm tra trong Quản lý.

Xem thử khi đủ trường bắt buộc dùng dữ liệu đã kiểm tra, không bù ảnh, tài khoản hoặc sự kiện minh họa. Khi chưa đủ, Studio ghi rõ đang xem mẫu và cho mở Hoàn thiện nhanh. Phản hồi mô phỏng chỉ tồn tại trong bộ nhớ của lần xem. `tests/studio-guest-preview.spec.mjs` kiểm tra HTML và dữ liệu trình duyệt trên 64 mẫu không có ảnh, vị trí quay lại trên Hiyori B và nhãn xem mẫu trên Stitch. Cần tiếp tục rà các lời văn riêng của từng theme và kiểm chứng bản công khai với tài khoản thật.

Đợt 3 đã có mục lục và lưới tổng quan trong Nội dung. Chạm phần để mở đúng vị trí, chạm bìa để xem lại. `tests/studio-scene-index.spec.mjs` đối chiếu thứ tự, mục trùng tên và điều hướng album trên Phong Thư, Hiyori B và Stitch. Các phần dùng ảnh đại diện khi có, còn lại dùng số thứ tự hoặc tiêu đề. Đã mở ẩn, hiện lại và đổi chỗ có chọn lọc trên ba mẫu thử. Các mẫu khác giữ nguyên thứ tự. Nút ẩn các phần chưa dùng đã có trên ba mẫu thử, tự hiện lại khi đủ dữ liệu cá nhân. Mục Thêm hỗ trợ chuyện đôi mình, lịch trình, lưu ý và lời nhắn trên 28 mẫu, kèm gợi ý trang phục trên 20 mẫu có hiển thị. Xem phạm vi tùy chỉnh tại [đợt 3](STUDIO.md#đợt-3--thiết-kế-theo-case-và-quản-lý-nội-dung).

Thư viện lưu yêu thích theo biến thể, so sánh theo phần và dùng được ảnh nháp khi khách bật **Thử với ảnh của tôi**. Thẻ trên lưới vẫn dùng ảnh đại diện gốc. Xem [đợt 3](STUDIO.md#đợt-3--thiết-kế-theo-case-và-quản-lý-nội-dung).

### Rà 28 mẫu

Đã đối chiếu [M16 từ phong bì đến P.S.](../packages/themes/korean/README.md) với case 7 trên Chromium ở 320, 390 và 1440 px. Đã kiểm tra mở và hủy kéo, ghi chú ảnh, cuộn ngược, lau sương và giữ dấu. Phong bì hồi âm dùng giấy SVG và sáp tương tác riêng. Chưa nghiệm thu trên điện thoại thật. Chờ chủ dự án xem lại trên web và điện thoại.

**Chờ xem lại về mỹ thuật** · Chủ dự án nêu M14, M21, M22, M08, M09, M10, M06, J02, J03, J04, J07 và đặc biệt M16. Đã chỉnh vòng tiếp theo theo README từng mẫu. Kiểm tra kỹ thuật không thay cho duyệt hình ảnh và chuyển động. Các phần bổ sung sau thẻ Paperless Post và album Việt hóa cần đánh giá riêng.

Đã kiểm tra các URL theo [bảng sản xuất](#mốc-sản-xuất) bằng Source Inspector và Chromium ở 320 × 568, 390 × 844 và 1440 × 900. Đối chiếu ảnh và hành vi trên bản thường. Với Paperless Post vào Preview, với Harebiyori xem phần thiệp trong trình biên tập. Các lần cuộn và ảnh chụp ở vị trí tương đối dùng để tìm sai khác, không phải so khớp từng khung. Bản Việt dùng tài nguyên cục bộ, chặn tải ngoài trong lượt tự động. Xem ghi chú từng README về phần giữ và phần sửa.

- Chỉnh chuyển động hoặc bố cục M09, M10, M11, M12, M16, M18, M19, M20, M22, J02, J03, J04, J07, T01, T11, T12. Kiểm lại bản Việt với tên dài và thiếu dữ liệu. Các quyết định riêng về M03, M09, M10 vẫn được giữ.
- M01 và M05 có chờ tải nguồn quá hạn, đã kiểm lại trang trong lượt riêng. Chưa xác nhận toàn bộ media nhúng, thao tác kéo, GPU thật, Safari iOS, Zalo và gửi biểu mẫu thật. Giữ mốc duyệt như cũ.

### Kho và quy trình

[Tra theo nhu cầu](san-xuat/KHO.md) từ Admin hoặc `npm run ideas -- "ít ảnh"`. Đã rà cấu trúc 64 ID demo trong 58 thư mục, gồm biến thể ngoài bảng sản xuất. Chromium cục bộ ở 320/390/1440 px với `open=1&tier=lite` và giảm chuyển động, chặn mạng ngoài, không thấy tràn ngang cấp trang hay lỗi JS. Đã xem ảnh thu nhỏ vùng lịch và hồi âm ở 390 px khi cảnh hiện trực tiếp, ghi [nhóm dùng chung bố cục](san-xuat/KHO.md#khi-phần-thân-dễ-lặp). Chưa so lại từng nguồn, chuyển động hoặc duyệt mỹ thuật trong lượt này. I01 vẫn là thử nghiệm riêng.

**[Bảng sản xuất](#mốc-sản-xuất)** · 28/28 mẫu đang giữ đã có mã (20 M, 4 J, 4 T). M23 đã gỡ. I01 có bản thử riêng. I02 đã tích hợp vào M19. Mốc tiếp theo là thử Safari iOS, Zalo và luồng RSVP thật trước khi xin duyệt. Các lượt đối chiếu dưới đây chưa thay thế việc thử trên máy thật và duyệt phát hành.

- **Rà Source Inspector theo mã mẫu.** Đã sửa [M01](../packages/themes/vows/README.md), [M02](../packages/themes/hiyori-b/README.md), [M06](../packages/themes/jardim/README.md), [M08](../packages/themes/starlit/README.md), [M10](../packages/themes/hiyori-winter/README.md), [M13](../packages/themes/stitch/README.md), [M16](../packages/themes/korean/README.md). Chrome 320/390/1440 đã thử mở, cuộn, kiểm tra tràn ngang, tắt fx và mở thẳng lite với reduced motion trên 14 bản Việt. Đây là kiểm tra kỹ thuật, chưa duyệt ⑥.
- **Phần còn khác hoặc chưa xác minh.** M03 có cùng nhịp cửa 1,8 giây và lời nhắc 2,4 giây. M04 đã rà từ bìa đến kết ở ba khổ, chỉnh nhịp lời nhắc 2 giây, kiểm riêng dữ liệu khách và album. Xem [khác biệt còn lại](../packages/themes/hiyori-a/README.md). M05 đã đọc mã và rà từ ảnh mở tới cuối ở ba khổ. Hai lần tải nguồn mobile quá hạn load, đã đo lại DOM khi cuộn, trừ media nhúng. Xem [giới hạn Lanna](../packages/themes/lanna/README.md). M09 giữ sen và chữ riêng. Đã so 1.575 đỉnh khi giữ và thả vải [M14](../packages/themes/exhibit/README.md), đo lại quỹ đạo và chỉnh nếp gấp [M21](../packages/themes/botanical-pressed-wildflower/README.md) và [M22](../packages/themes/wild-stems/README.md). Cả ba đã thử Chrome ở 320/390/1440 px, gồm mở nhẹ và đường dự phòng không có CDN. Chưa duyệt ⑥. Chưa thử Safari iOS, Zalo, lưu và gửi RSVP thật.

- **Quy trình & định nghĩa:** Đã chuẩn hoá lại theo nguyên tắc **Source-First** (đọc mã nguồn công khai trước để lấy đúng cơ chế & thông số `[nguồn]`, dùng đo runtime `[đo]` để kiểm chứng), linh hoạt **dùng lại hoặc cài/nạp thêm thư viện ngoài** khi sát nguồn/hiệu quả hơn, và bảng **5 lớp chuẩn** tại [THEMES.md](THEMES.md#định-nghĩa-chuẩn-5-lớp-tránh-hiểu-nhầm-từ-hiệu-ứng).
- **Bản đồ phần thiệp & biến thể hiệu ứng:** Đã ghi nhận kết quả brainstorm 25/12/2026 vào [Kho sáng tạo](san-xuat/KHO.md#bản-đồ-11-phần-của-thiệp-và-biến-thể-hiệu-ứng) (11 phần của thiệp + 6 nhóm biến thể, tách rõ *đã có* và *đề xuất mở rộng*) và [cách làm theo từng phần](THEMES.md#chọn-cách-làm-theo-từng-phần).
- **Trang chủ `apps/web/`:** Đã thiết kế lại theo phong cách xưởng giấy **Xanh Ô-liu Trầm (`#3F4D3A`)** kèm Light/Dark và commit lên `main` (`fbba189`).
- **6 mẫu có nguồn đã hoàn tất lượt đối chiếu (Stitch, Exhibit, Botanical, Hiyori B, Heritage, VOWS):** Chủ dự án đã phản hồi ổn và yêu cầu chuyển tiếp sang các mẫu mới (giữ nguyên cột duyệt ⑥ bên dưới cho tới khi nghiệm thu cuối / thiết bị thật).
- **Thứ tự ưu tiên** — M04 Hiyori A → M05 Lanna → M06 Jardim → M16 Korean. Đã rà lại bìa, khung đầu và chữ ở 320/390/1440 px theo mã nguồn và trình duyệt. M16 dùng case 7 (edge). Bốn bản Standard chờ xem lại, chưa duyệt phát hành. Các mẫu chưa dựng khác xếp sau nhóm này, giữ mã và thứ tự tương đối.
- **Lượt trước** — Đã hoàn thiện nội dung, bố cục & **hiệu ứng đặc trưng từ Kho sáng tạo** cho 2 chủ đề hoa (**M21 Botanical**: cánh hoa thưa `ambient`, `clip-path` + parallax ảnh VOWS, giấy can mờ cào `bindScratch`, dấu triện lá ép `bindHoldAction`; **M22 Wild Stems**: bụi phấn hoa `touchFx`, vẽ nét SVG `strokeDraw`, chiều sâu `depth25d`, hoa nở `bindHoldAction`). Đã tách 2 helper dùng chung (`bindHoldAction`, `strokeDraw`) vào `@sayhello/engine` và cập nhật [Kho](san-xuat/KHO.md) + `catalog.ts`. Đã xoá hoàn toàn **M23 Wisteria Canopy**.
- **M22 và M23** đã tách màu túi, lót phong bì và sửa phát lại khi tắt ✦. Đã đo quỹ đạo ở 320/390/1440 px, chỉnh nhịp riêng desktop và kiểm hồi quy M21. Đã lưu M22 → M23 → M22 trên cơ sở dữ liệu tạm và sửa thiếu họ tên đầy đủ ở lời mời. Node 24, đồng bộ 44 mẫu, 351 kiểm thử, lint, typecheck và build đạt. Xem README từng mẫu về sai lệch và các phép thử còn thiếu. Chưa xác nhận ⑤, ⑥ hoặc phát hành.

- Chủ dự án đã phản hồi Starlit ổn và xác nhận bỏ sân 3D, hồ đèn của M09. M09 giữ giấy gấp và sen nở, dùng tranh màu nước và chữ viết tay của Đầm Sen. M10 giữ sương, thay dây đèn và tranh hình khối bằng nét thông mảnh, chữ Cormorant Garamond và ảnh viền bạc. Cả hai chờ chủ dự án xem, chưa duyệt phát hành.

## Lịch sử · hoàn thiện sáu mẫu trước khi dựng M22


Chủ dự án trước đó yêu cầu bám nguồn từ bìa tới cuối theo thứ tự **Stitch → Exhibit → Botanical → Hiyori B → Heritage → VOWS**, ưu tiên làm giống nguồn trước, dùng đúng cơ chế và thư viện sẵn có khi phù hợp. Đọc mục đầu README từng mẫu khi cần rà lại.

- [Stitch](../packages/themes/stitch/README.md) · lịch, album, cào thư. [Exhibit](../packages/themes/exhibit/README.md) · Three.js WebGL, vé, ký tại chỗ và treo chữ ký cạnh ảnh. [Botanical](../packages/themes/botanical-pressed-wildflower/README.md) · quỹ đạo phong bì và thiệp.
- [Hiyori B](../packages/themes/hiyori-b/README.md) · cánh hoa và nhịp chữ. [Heritage](../packages/themes/heritage/README.md) · hiện từng đoạn và đếm ngược. [VOWS](../packages/themes/vows/README.md) · đóng dấu cuối.
- Đã kiểm tra Chrome cảm ứng giả lập 320/390/1440 và lite, giảm chuyển động ở 390 trên sáu mẫu. Không tràn ngang, không bật nhầm hộp thoại khi mở. Node 24 đồng bộ, 350 kiểm thử, lint, typecheck và build đạt.
- Lượt đo tiếp theo ngày 25/12/2026 đã sửa cả sáu. Xem mục **Đối chiếu từng khung** đầu README từng mẫu. Stitch dùng mũi SVG và nút chỉ, Exhibit so 79 khung lưới 3D, Botanical đo cả nắp lẫn thiệp, Hiyori B dùng Canvas 2D, Heritage đợi cửa và vẽ nét cuối, VOWS đóng dấu 550 ms. Không suy từ sai số một thuộc tính ra độ giống toàn trang.
- Tiếp tục ở sáu mẫu này. Cần kiểm thêm thao tác kéo tự do và hậu kỳ ánh sáng Exhibit, chiều sâu nắp Botanical, các đoạn cuộn với dữ liệu Việt dài, Safari iOS và Zalo thật. Chưa duyệt bước ⑥ hoặc phát hành.

### 25/12/2026 · Đối chiếu sáu mẫu đã dựng

Đã đo kéo chỉ và thêu [Stitch](../packages/themes/stitch/README.md), kéo màn [Exhibit](../packages/themes/exhibit/README.md), góc thiệp [Botanical](../packages/themes/botanical-pressed-wildflower/README.md), cửa [Hiyori B](../packages/themes/hiyori-b/README.md) và [Heritage](../packages/themes/heritage/README.md). Dùng chung xử lý chạm của [VOWS](../packages/themes/vows/README.md) cho ba mẫu có bìa kéo. Xem README từng mẫu để biết thông số, phần còn khác và giới hạn đo. Đã cập nhật [Kho](san-xuat/KHO.md).

Chrome cảm ứng giả lập, 30 lượt gồm 320, 390, 1440 px và lite, giảm chuyển động tại 390. Đã chạm mở, kiểm tra không tự bật hộp ảnh, có album và form, không tràn ngang, cuộn cuối và về đầu. Đo thêm hướng gom vải Exhibit sau lượt này. Chưa gửi biểu mẫu, đo hết các cảnh thân thiệp hoặc kiểm Safari iOS và Zalo thật. Giữ nguyên trạng thái duyệt. Ưu tiên tiếp phần cào, album, lời chúc và thêu của Stitch, sau đó các tương tác còn khác trong từng README. M22 Wild Stems là mẫu chưa dựng kế tiếp.

### 25/12/2026 · M01 VOWS, chữ trên ảnh, album và thư

Đã đọc mã công khai và thử lại [ba tương tác](../packages/themes/vows/README.md). Dùng GSAP và ScrollTrigger có sẵn cho chữ và khung ảnh. Chặn chạm xuyên bìa, gỡ sáp riêng, chà theo diện tích và chỉnh đơn vị trong Admin. Chrome 320/390/1440 px, thử cả mất CDN, lite, giảm chuyển động, tắt ✦, mở ảnh và đọc thư. Chưa kiểm Safari iOS, Zalo thật hoặc nghiệm thu lại với chủ dự án. 350 kiểm thử đạt.

### 25/12/2026 · Bìa M01 VOWS

Đã thay cách lật mười dải bằng ba phần giấy nối khớp, tách nhịp chữ và đo lại [58 mốc mỗi cỡ màn hình](../packages/themes/vows/README.md) trên Chrome. Đã cập nhật quy tắc trong THEMES và mục lật giấy trong Kho. Đồng bộ Node 24, 349 kiểm thử, lint, typecheck và build đạt. Chờ xem lại cảm giác mở, bóng giấy và thử Safari iOS/Zalo thật. Chưa triển khai lên máy chủ.

**Đã chốt M14 Exhibit và M21 Botanical. Đã chốt M01 VOWS. Đã chốt M02 Hiyori B. M03 Heritage đã bổ sung nội dung và M13 Stitch đã hoàn thiện thêm tương tác, chờ chủ dự án xem lại**, sau đó các mã còn lại theo bảng. Xem lại nguồn và hoàn thiện từng trải nghiệm. Các kết quả trước đây chưa thay thế nghiệm thu mới.

## Đo chuyển động từng thành phần · 25/12/2026

Đã áp dụng [quy trình](THEMES.md#quy-tắc-bắt-buộc-khi-làm-hoặc-rà-mẫu-có-nguồn) cho [bìa Stitch](../packages/themes/stitch/README.md#đo-lại-nghi-thức-mở--25122026). Sửa trục vạt, bóng, nhịp tháo chỉ và đường bay chữ lồng trên mobile và desktop. Node 24 đã đồng bộ, 348 kiểm thử, lint, typecheck và build đạt. Tiếp theo đo kéo và thả trên hai bản, rà từng đoạn còn lại. Chưa thay đổi trạng thái duyệt.

## Rà chi tiết năm mẫu sau Stitch · 25/12/2026

Đã đối chiếu và sửa [VOWS](../packages/themes/vows/README.md), [Hiyori B](../packages/themes/hiyori-b/README.md), [Heritage](../packages/themes/heritage/README.md), [Exhibit](../packages/themes/exhibit/README.md) và [Botanical](../packages/themes/botanical-pressed-wildflower/README.md). Lượt này đã xem được Preview dành cho khách của Botanical. [Quy tắc đối chiếu](THEMES.md) áp dụng mặc định. Cập nhật hướng dẫn hai thao tác bìa trong Kho. Chưa thay đổi trạng thái duyệt của chủ dự án.

Nguồn xem ở 390 × 844, có khác biệt dữ liệu và biến thể. Bản build chạy Chrome desktop, mô phỏng cảm ứng 320, 390, 1440 px, thêm lite 320 và giảm chuyển động 390. 25 lượt mở bìa, kiểm chiều ngang, có ảnh album và form, cuộn đến cuối rồi trở về đầu. Thử thêm hộp hồi âm và tương tác riêng ở 390 px. Node 24 đồng bộ, 348 bài kiểm, lint, typecheck và build đạt. Chưa thử trên máy thật, mạng chậm, Safari/Zalo hoặc lưu dữ liệu và gửi hồi âm trong lượt này. Chưa deploy.

## Stitch và rà sơ bộ năm mẫu trước · lịch sử

[Stitch](../packages/themes/stitch/README.md) đã sửa kéo thả và đối chiếu từng đoạn tới hộp kim. Đồng bộ Node 24, 347 bài kiểm, lint, typecheck và build đạt. Chưa duyệt, chưa phát hành.

Rà VOWS, Hiyori B, Heritage, Exhibit và Botanical trên Chrome 320, 390, 1440 px. Cả 15 lượt mở hết bìa, có album và biểu mẫu hồi âm, không tràn ngang ở thân trang. Cuộn tới phần kết và quay lại đầu. Không sửa năm mẫu trong lượt này. Đối chiếu hình ảnh nguồn ở 390 px cho thấy VOWS có bìa lật và dấu cuối, Exhibit có màn và ảnh đóng khung, Hiyori B gốc dùng minh họa trong khi bản Việt ưu tiên ảnh đôi. Heritage giữ hướng tối giản đã chọn. Botanical gốc mới kiểm tới hộp nhập thông tin trên Paperless Post. Chưa đánh giá độ khớp từng khung hình của năm mẫu.

## Stitch · đối chiếu mở bìa và cảm ơn

Đã sửa cách rút chỉ, tách vải, đưa chữ lồng tới nhãn ảnh và thêu tên bằng kim, đóng dấu, gắn ngày. Kiểm Chrome 320, 390, 1440 px, thử thêm tên dài, lite và giảm chuyển động ở 390 px. 347 bài kiểm, lint, typecheck, build đạt. [Khác biệt còn lại](../packages/themes/stitch/README.md). Chưa duyệt, chưa deploy.

## Stitch · chỉnh chuyển động

Bản trước thiếu chuyển động tự diễn ra. Đã đối chiếu lại từ lúc tải, bổ sung đường thêu trên bìa, ảnh, chữ, lịch và album. [Bằng chứng và giới hạn](../packages/themes/stitch/README.md). Chờ xem lại.

## Heritage và Stitch · 25/12/2026

Cả hai đã có trường nhập kỷ niệm, lời nhắn, chương trình, lưu ý và hạn hồi âm. Nội dung trống tự ẩn kể cả thiệp cũ. Chrome 320, 390, 1440 px đã kiểm tra mở bìa, chuyện đôi mình và hộp hồi âm Heritage, kéo chỉ hoặc chạm, album và thêu tên Stitch. Node 24.19.0 đạt 347 bài kiểm, lint, typecheck và build. Đã thử nhập nội dung, API xem trước cùng nguồn và Stitch lite, giảm chuyển động ở 320 px. Cần thử ảnh khách, gửi hồi âm và kiểm tra Safari iOS/Zalo trên máy thật. Chưa phát hành.

## Kho sáng tạo · 25/12/2026

[Kho trong Admin](san-xuat/KHO.md) có 17 mục thuộc 12 kỹ thuật từ VOWS, Exhibit, Hiyori B, Botanical và Stitch. Khi phát triển mẫu mới, chỉ tích lũy kỹ thuật có giá trị dùng lại. Một mẫu có thể không thêm mục nào.

Đợt đầu của Kho dùng Node 24.19.0 đồng bộ 42 mẫu, 345 bài kiểm đạt, lint, typecheck và build đạt. Chrome trên dev với Auth giả lập kiểm 401/403/200, ba chế độ duyệt, mở 16 mục, thử cào hai biến thể, đổi ngưỡng, đặt lại, thay lời nhắn và ảnh đầu album. Kiểm danh mục và phòng thử VOWS ở 320, 390 và 1440 px cùng trường hợp giảm chuyển động. Điều chỉnh tốc độ áp dụng cho CSS. Chưa kiểm phiên Admin thật, Safari iOS, Zalo hoặc tương tác trên máy chủ production. Chưa triển khai lên website.

## Chuẩn hóa trên main · 24/12/2026

**Đợt chuẩn hóa được đóng gói để commit và push lên main. Chưa deploy.** [34 chủ đề](../packages/themes/) chứa 40 lựa chọn theo hạng. Xem [quy trình](THEMES.md), [ánh xạ tệp](../packages/theme-files.json) và chạy `npm run themes` sau khi đồng bộ. Giữ ID, URL cũ và nguồn tài sản của Đầm Sen, Sơn Mài, Thập Lý. Các mã M chỉ còn là khóa tra cứu trong đợt 23 mẫu. VOWS, Hiyori B, Heritage và Stitch có hồ sơ và tư liệu tại thư mục chủ đề.

- Mốc ban đầu có 267 bài đạt. Sau chuyển đổi, 327 bài đạt với Node 24.19.0, gồm kiểm tra cấu trúc và các phiên bản. Lint, typecheck, build và kiểm tra liên kết đạt. Manifest không đổi. Giữ đủ 444 đường dẫn xuất bản trước đây và thêm hai tệp. Hai lượt đồng bộ cho nội dung 446 tệp giống nhau.
- Trên môi trường thử độc lập, API hồi âm đạt 5 bước, luồng cặp đôi 17 bước, quản lý ảnh và khách 8 nhóm. Đã bỏ danh sách ID viết tay thiếu Stitch khỏi phép thử trình tạo.
- Chrome desktop kiểm 40 demo ở 320, 390 và 1440 px. Bài kiểm tra riêng sau mở bìa với lite và giảm chuyển động đạt 120 trường hợp, gồm thông tin chính và RSVP hoặc điều kiện không có RSVP đối với báo hỷ. Đây là phép thử khả năng tìm thông tin sau mở, chưa đo từ lúc người dùng chạm đường dẫn. Trước đợt sửa lỗi E2E, so sánh ảnh màn hình trước và sau chuyển thư mục ở ba cỡ cho ba bản Giờ Lành, Heritage, VOWS, Hiyori B và Stitch cho 21 cặp giống nhau. Bằng chứng tạm ở test-results/sh-audit trên máy thực hiện.
- Lượt cuối trên bản build cục bộ với Chrome đạt **761/761 E2E**, gồm 110 trường hợp tương phản, 200 trường hợp chuyển động và 47 hành trình. Smoke đạt **480/480** trên 40 mẫu ở ba kích thước, cộng 5 URL phải trả 404. Báo cáo chi tiết chỉ lưu trên máy chạy, không nằm trong Git, ở `test-results/full/final.json` và `test-results/smoke-final.log`. Đã chạy lại 327 bài, lint, typecheck, build, API, cặp đôi và quản lý ảnh thành công. Xem [lệnh kiểm tra](../README.md).
- Đã sửa nhãn dưới 13 px, tương phản, khung desktop Hiyori B, chiều cao ảnh Sắc Ảnh và album khi tắt hiệu ứng. Bộ thử mở biểu mẫu thu gọn, phân biệt báo hỷ và kiểm tra nghi thức theo HTML thực tế. Chạy `--mode=start` dùng tài sản từ build để tránh đồng bộ giữa lượt thử. Kiểm tra tương phản tự động dựa vào màu CSS, cần xem lại chữ trên ảnh và nền chuyển sắc bằng mắt.
- Chưa duyệt mỹ thuật toàn bộ mẫu hoặc xác minh Safari iOS, Zalo trên thiết bị thật. Chưa khẳng định tương thích các ID đã bị xóa trước mốc kiểm kê. Giữ các đề xuất nâng cấp thiết kế cho đợt riêng.
- Đợt 2 đã dựng Exhibit và Botanical Pressed Wildflower theo phương án chủ dự án đã duyệt. Tạm đặt Standard và thêm vào danh mục local, tổng 42 lựa chọn. Đã chụp Chromium ở 320, 390 và 1440 px. Chi tiết, đường dẫn thử và giới hạn tại README từng chủ đề. Chưa duyệt phát hành.

Máy khác tiếp tục bằng Node 24, chạy `npm ci`, `node apps/web/scripts/sync-engine.mjs`, rồi `npm run build`. Xem lệnh kiểm thử trong README. Các thư mục `reference/` và `review/` của chủ đề được theo dõi trong Git. Không cần mang `node_modules`, `.next` hoặc `test-results` để xây dựng lại dự án. Cấu hình môi trường riêng của máy lấy từ các tệp ví dụ trong repo.

## 1. Ưu tiên hiện tại

| # | Việc | Trạng thái | Tiêu chí hoàn thành |
|---|---|---|---|
| 1 | Kiểm thử thực tế bộ mẫu đang mở bán trên thiết bị thật (Safari iOS, Zalo WebView) với ảnh cưới thật, tên dài và địa chỉ dài | Mở | Không tràn ngang, mở bìa mượt, không che mặt người, lịch/bản đồ/RSVP rõ ràng |
| 2 | Xác nhận triển khai toàn bộ migration (`supabase/migrations/`) lên Supabase production | Mở | Chạy thử upload/xoá ảnh, lưu danh sách đa thiết bị và `npm run photos:gc` trên môi trường thật |
| 3 | Tiếp tục sản xuất bộ mẫu tham khảo theo [docs/san-xuat/README.md](san-xuat/README.md) và [docs/thu-vien-thiep/README.md](thu-vien-thiep/README.md) | Mở | Mỗi mẫu đạt đủ quality gates trong [DESIGN.md](DESIGN.md) và pass `npm test` |

---

## 2. Backlog giai đoạn sau

- **Thanh toán VietQR tự động qua Webhook** (SePay / PayOS) thay cho duyệt đơn thủ công ở `/admin/`.
- **Nâng cấp trải nghiệm trình tạo thiệp (`/tao-thiep/`):** nối dữ liệu từ `TryNames` ở trang chủ sang `/tao-thiep/`.
- **Hệ thống đối tác / cộng tác viên** (Studio ảnh cưới, Wedding Planner).

## Mốc đã ghi nhận


- **Chuẩn hoá sản phẩm (2026-12-24):**
  - Gỡ bỏ tính năng `keepsake` (ký tên/triện lời chúc) và `tach-nen` (tách nền AI) khỏi ứng dụng web, engine và test.
  - Gỡ bỏ 12 mã archived và `packages/themes-wip/`, dọn các script review một lần trong `tests/`, tách công cụ dev sang `scripts/tools/`.
  - Hợp nhất `bindFilmstrip` & `lightbox` vào `@sayhello/engine`, loại bỏ code lặp ở 5 mẫu và các file CSS shim 1 dòng ở `standard-kit`.
  - Tổ chức lại `apps/web/src/components/` thành `ui/`, `layout/`, `showcase/`, `editor/`, `manage/`, `auth/`.
- **Tích hợp M01 · VOWS & Hiyori B:** đưa `vows` và `hiyori-b` vào trình tạo và bộ sưu tập web.
Đã rà lại cửa son, kiến trúc, lịch và hồi âm [Heritage](../packages/themes/heritage/README.md), đo lại [Trang phục Hiyori B](../packages/themes/hiyori-b/README.md). Bản cục bộ qua 266 bài kiểm và typecheck.
Heritage phát triển riêng bộ nét kiến trúc và cửa son, xem [năm cảnh M03](../packages/themes/heritage/review/heritage-scenes.jpg). Đã đồng bộ bản chạy cục bộ.
Bản Heritage trước khi tối giản có vân gỗ và chạm nổi. [Video M03](../packages/themes/heritage/review/heritage.mp4).

## Bàn giao · Kiểm tra Git & môi trường trước khi làm

```powershell
git status -sb
git remote -v
git fetch origin
git log -5 --oneline --decorate
git rev-list --left-right --count HEAD...origin/main
```

- Nếu `main` sạch và chỉ chậm hơn `origin/main`, cập nhật bằng `git pull --ff-only origin main`.
- Nếu đang có thay đổi cục bộ hoặc phân nhánh, đối chiếu trước để không ghi đè công việc giữa các máy. Không `push --force` lên `main`.
- Trên Windows, nếu PATH mặc định trỏ Node cũ (< 22), luôn thêm Node 24 vào PATH trước khi chạy lệnh `node` / `npm`:
  ```powershell
  $env:PATH = "C:\Users\Admin\AppData\Local\nvm\v24.19.0;" + $env:PATH
  ```
- Sau khi sửa `packages/engine/*`, `packages/standard-kit/*` hoặc `packages/themes/*`, chạy `node apps/web/scripts/sync-engine.mjs` trước khi chạy test hoặc build.


## Mốc sản xuất

[Quyết định sản xuất](san-xuat/README.md) · [Hồ sơ gốc và nhóm J, T](thu-vien-thiep/README.md). Khi bắt đầu, gắn liên kết phiếu, đường dẫn chạy và mốc duyệt. Giữ nguyên ID và biến thể nguồn. M07 và M15 chỉ tham khảo phần bên trong. M23 lưu lịch sử, không nằm trong 28 mẫu đang theo dõi.

① Có nguồn · ② Khảo sát · ③ Dựng · ④ Đối chiếu · ⑤ Nghiệm thu và tích lũy · ⑥ Chủ dự án duyệt. ✓ đạt, ~ cần kiểm lại, — chưa ghi nhận. Chuyển mẫu sau ⑤.

| Đợt | Mã | Nguồn | ① | ② | ③ | ④ | ⑤ | ⑥ | Điểm cần đối chiếu khi làm | Bằng chứng trước đây / hồ sơ |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | M01 | [VOWS](https://xitie.co/demo/?to=%E6%B7%91%E8%8A%AC%E9%98%BF%E5%A7%A8) | ✓ | ✓ | ✓ | ✓ | ~ | ✓ | Lật bìa báo, chú thích ảnh, người nhận trở thành độc giả ở cuối | [Bìa lật, thước năm, album tạp chí và phụ lục](../packages/themes/vows/README.md) · [Kho](san-xuat/KHO.md) · Đã chốt, còn thử máy thật |
| 1 | M02 | [Hiyori B](https://wedding.knittinghiyori.com/b/) | ✓ | ✓ | ✓ | ✓ | ~ | ✓ | Khe giấy và dấu đỏ, hình đôi lớn khi mở, hình nhỏ dưới lời cảm ơn | [Cửa giấy, cành hoa desktop, album và hồi âm](../packages/themes/hiyori-b/README.md) |
| 1 | M03 | [Heritage](https://weddingsbyuzair.pk/invitations/demo/heritage/) | ✓ | ✓ | ✓ | ✓ | ~ | — | Cửa đỏ, vòm trên giấy ngà, ba lễ được tách rõ trên nền xanh, trở về đường chân trời | [Cửa xanh ngọc, ảnh đôi, lịch và album tối giản](../packages/themes/heritage/README.md) |
| 2 | M13 | [Stitch](https://xitie.co/demo/stitch/?to=%E6%B7%91%E8%8A%AC%E9%98%BF%E5%A7%A8) | ✓ | ✓ | ✓ | ~ | — | — | Đường chỉ đỏ, ảnh trong khung vải, cúc nối từng giờ và lời mời thêu tên ở kết | [Chrome 3 cỡ](../packages/themes/stitch/README.md) |
| 2 | M14 | [Exhibit](https://xitie.co/demo/exhibit/?to=%E6%B7%91%E8%8A%AC%E9%98%BF%E5%A7%A8) | ✓ | ✓ | ✓ | ✓ | ~ | ✓ | Hai tên như nhãn triển lãm, ảnh lệch trục, đánh số, có sổ khách ở cuối | [Đã đối chiếu desktop và mobile, khôi phục lịch cũ và bỏ bản đồ nhúng](../packages/themes/exhibit/README.md) · [Kho](san-xuat/KHO.md) · Còn dữ liệu thật, lưu và thiết bị |
| 2 | M21 | [Botanical Pressed Wildflower](https://www.paperlesspost.com/card/botanical-pressed-wildflower?variant=48839) | ✓ | ✓ | ✓ | ✓ | ~ | ✓ | Hoa ép quanh khung mời, chuyển tiếp sang lịch và hồi âm nhẹ | [Phong bì, hồi âm, lưu trú và đi lại trên desktop và mobile](../packages/themes/botanical-pressed-wildflower/README.md) · [Kho](san-xuat/KHO.md) · Đã chốt, còn kiểm thiết bị thật |
| 2 | M22 | [Wild Stems](https://www.paperlesspost.com/card/wild-stems?group=wedding-invitations&variant=76411) | ✓ | ✓ | ✓ | ~ | ~ | — | Nhành hoa dại đặt lệch, nhịp chữ thoáng | [Bản dựng và đối chiếu](../packages/themes/wild-stems/README.md) |
| 2 | M23 | [Wisteria Canopy](https://www.paperlesspost.com/card/wisteria-canopy-invitation?group=wedding-invitations&variant=35544) | ✓ | ✓ | — | — | — | — | Tán tử đằng rủ trên đầu thiệp | Đã xóa mẫu khỏi repo (25/12/2026) |
| 3 | M08 | [Starlit](https://xitie.co/demo/starlit/?case=10&to=%E6%B7%91%E8%8A%AC%E9%98%BF%E5%A7%A8) | ✓ | ✓ | ✓ | ✓ | ~ | — | Nối chữ đầu của đôi và tên khách với chòm sao | [Đêm sao, chòm sao tên đôi, đèn sao dây treo và thắp sao tên khách](../packages/themes/starlit/README.md) · Đã kiểm Chrome, chờ máy thật |
| 3 | M09 | [Xitie Chinese](https://xitie.co/demo/chinese/?to=%E6%B7%91%E8%8A%AC%E9%98%BF%E5%A7%A8) | ✓ | ✓ | ✓ | ✓ | ~ | — | Cửa đôi, tranh cuộn và đèn lồng nối mở với kết | [Giấy son và sen nở](../packages/themes/xitie-chinese/README.md) |
| 3 | M10 | [Hiyori Winter](https://wedding.knittinghiyori.com/c/) | ✓ | ✓ | ✓ | ✓ | ~ | — | Mở sương bằng bông tuyết, minh họa nhỏ cho nội dung | [Vén sương và cành thông nét mực](../packages/themes/hiyori-winter/README.md) |
| 3 | M04 | [Hiyori A](https://wedding.knittinghiyori.com/a/?photo) | ✓ | ✓ | ✓ | ~ | ~ | — | Phong bì, khung hoa vòm, chạm ảnh vào trình xem có số thứ tự | [Phong bì màu đào và vòm hoa](../packages/themes/hiyori-a/README.md) |
| 3 | M05 | [Lanna](https://ecard.in.th/lanna) | ✓ | ✓ | ✓ | ~ | ~ | — | Nhịp nâu và kem trên trang dài. Chạm nút lịch ở giữa trang quay về đúng mục lễ | [Ảnh tràn trang, menu, lịch và album lưới](../packages/themes/lanna/README.md) |
| 3 | M06 | [Jardim](https://amorei.com.br/exemplo-de-convite/jardim) | ✓ | ✓ | ✓ | ~ | ~ | — | Khung ảnh cong, hai góc hoa và thông tin chính trên trang ngắn | [Sáu lớp cành, vòng 28 lá, bướm và thiệp ngắn](../packages/themes/jardim/README.md) |
| 3 | M16 | [Korean](https://xitie.co/demo/korean/?to=An&case=7) | ✓ | ✓ | ✓ | ✓ | ✓ | — | Case 7, thư rút thành trang ảnh, lịch tối, ảnh cào và dấu sáp | [Case 7 · rút thư, album và dấu sáp](../packages/themes/korean/README.md) |
| 4 | M11 | [Gấm Son Thêu Hỷ](https://traothiep.vn/i/demo/tc29-gam-son-theu-hy) | ✓ | ✓ | ✓ | ✓ | ~ | — | Khuy Hỷ, chân dung thêu tròn, hai nhà xếp dọc | [Gấm Son](../packages/themes/gam-son/README.md) · chờ thử máy thật |
| 4 | M12 | [Bút Nghiên Thảo Ước](https://traothiep.vn/i/demo/tc30-but-nghien-thao-uoc) | ✓ | ✓ | ✓ | ✓ | ~ | — | Tên trên giấy, chân dung như tranh cuộn, hai họ song song | [Bút Nghiên](../packages/themes/but-nghien/README.md) · chờ thử máy thật |
| 4 | M17 | [TC31 · Trăng Non Hẹn Rằm](https://traothiep.vn/i/demo/tc31-trang-non-hen-ram) | ✓ | ✓ | ✓ | ✓ | ~ | — | Trăng khuyết ở đầu, pha trăng ở lịch, trăng tròn lúc kết | [Trăng Non](../packages/themes/trang-non/README.md) · chờ thử máy thật |
| 4 | M18 | [TC41 · Sao Rơi Đúng Hẹn](https://traothiep.vn/i/demo/tc41-sao-roi-dung-hen) | ✓ | ✓ | ✓ | ✓ | ~ | — | Chòm sao nối chân dung tròn, ngày sáng trên lịch, album dạng lưới | [Sao Rơi](../packages/themes/sao-roi/README.md) · chờ thử máy thật |
| 4 | M19 | [TC26 · Mộc Bản Trao Duyên](https://traothiep.vn/i/demo/tc26-moc-ban-trao-duyen) | ✓ | ✓ | ✓ | ✓ | ~ | — | Nét khắc, dấu vuông, hai chân dung như tranh dọc | [Mộc Bản](../packages/themes/moc-ban/README.md) · chờ thử máy thật |
| 4 | M20 | [TC28 · Chỉ Hồng Se Duyên](https://traothiep.vn/i/demo/tc28-chi-hong-se-duyen) | ✓ | ✓ | ✓ | ✓ | ~ | — | Chỉ nối hai tên, hai họ và mốc chung | [Chỉ Hồng](../packages/themes/chi-hong/README.md) · chờ thử máy thật |
| 5 | J02 | [Herbier](https://harebiyori.jp/invitation/edit?template=herbier) | ✓ | ✓ | ✓ | ✓ | ~ | — | Nhành cây như tiêu bản giấy đặt lệch, tên ở dưới | [Herbier](../packages/themes/herbier/README.md) · chờ thử máy thật |
| 5 | J03 | [Papercloud](https://harebiyori.jp/invitation/edit?template=papercloud) | ✓ | ✓ | ✓ | ✓ | ~ | — | Góc giấy vén chéo sau ảnh, ngày phía dưới | [Papercloud](../packages/themes/papercloud/README.md) · chờ thử máy thật |
| 5 | J04 | [Kappan](https://harebiyori.jp/invitation/edit?template=kappan) | ✓ | ✓ | ✓ | ✓ | ~ | — | Hai tên so le và một đường kẻ trên giấy ngà | [Kappan](../packages/themes/kappan/README.md) · chờ thử máy thật |
| 5 | J07 | [OMNIWEB Japanese](https://app.wedding.omniweb.jp/designs/japanese) | ✓ | ✓ | ✓ | ✓ | ~ | — | Cùng tên, ảnh và ngày trên bố cục Nhật tối giản | [OMNIWEB Japanese](../packages/themes/omniweb/README.md) · chờ thử máy thật |
| 5 | T01 | [A Good Day](https://saranghada.com/th/templates/a-good-day/sample/) | ✓ | ✓ | ✓ | ✓ | ~ | — | Ảnh sáng, nét chữ viết tay, cuối có lưới hai cột | [A Good Day](../packages/themes/a-good-day/README.md) · chờ thử máy thật |
| 5 | T03 | [Always Us](https://saranghada.com/th/templates/always-us/sample/) | ✓ | ✓ | ✓ | ✓ | ~ | — | Mở hai ảnh 3,1 giây, Judson và Inter, lịch trình riêng, kết mờ sáng | [Always Us](../packages/themes/alwaysus/README.md) · chờ thử máy thật |
| 5 | T11 | [eCard Botanical](https://ecard.in.th/botanical) | ✓ | ✓ | ✓ | ✓ | ~ | — | Vòm lá, Great Vibes và Anuphan, ba thẻ điều hướng, lịch trình và lưới ảnh vuông | [eCard Botanical](../packages/themes/ecardgarden/README.md) · chờ thử máy thật |
| 5 | T12 | [eCard Demo](https://ecard.in.th/demo) | ✓ | ✓ | ✓ | ✓ | ~ | — | Kính mờ, chữ Great Vibes, lịch trình, ảnh ghép, thanh dưới trên điện thoại | [eCard Demo](../packages/themes/everafter/README.md) · chờ thử máy thật |

### Tương tác được chọn riêng

| Mã | Nguồn | Gắn với | Tình trạng |
|---|---|---|---|
| I01 | [Duo](https://xitie.co/demo/duo/?to=An) | Đợt 2 | [Bản thử riêng](san-xuat/tuong-tac/duo.html) · chạm hoặc kéo, ảnh đôi, lời nhắn và xem tĩnh. Chưa chọn mẫu áp dụng. |
| I02 | [Album Mộc Bản](https://traothiep.vn/i/demo/tc26-moc-ban-trao-duyen) | M19 | [Quạt ảnh M19](../packages/themes/moc-ban/README.md#i02) đã thử chạm, vuốt và chọn ảnh khuất trên Chromium. Chờ thử máy thật. |
