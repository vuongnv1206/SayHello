# Album, thư viện ảnh và phân hạng · 23/12

Đọc [hồ sơ Grill me từ góc nhìn người mua](GOC-NHIN-NGUOI-MUA.md) để hiểu câu hỏi, phương án bị loại và các phép thử còn thiếu. Mục 6 dưới đây là bản tóm tắt. Mục 7 ghi thay đổi sau mốc kiểm ban đầu, chưa phải quyết định duyệt.

Cơ sở là main 36563b4 và các thay đổi cục bộ về album, runtime, bốn mẫu riêng, tài liệu và bài thử. Chưa commit hoặc phát hành. [Kế hoạch đã duyệt](https://chatgpt.com/space/page_363263cd5b988191931604342b35f321).

## Quyết định sản phẩm

Đôi cưới là người mua. Khách mời là người xem. Người mua cần thấy ảnh của mình đẹp, thao tác tạo thiệp đơn giản, thân thiệp có giá trị đến tận lời cảm ơn. Gác kênh gửi Zalo, hộp thư tương lai, album cộng đồng và các yêu cầu viết thêm nội dung. Lời chúc có giá trị hơn thao tác vẽ chữ ký bằng chuột hoặc ngón tay. Không dùng chữ ký để chứng minh hạng, giữ tính năng cũ khi chưa duyệt thay đổi.

Standard dùng khung linh hoạt và chất lượng nền đầy đủ. Premium cần mỹ thuật, mở thiệp và ít nhất hai đoạn thân riêng. VIP có storyboard và phương án giảm chuyển động. Khi so cùng dữ liệu, thiết kế và trải nghiệm phải vượt rõ Premium. Có thể đạt bằng biên tập ảnh và typography ít chuyển động. Bỏ yêu cầu bắt buộc có tương tác độc quyền, chiều sâu hay 3D. Không tự nâng hạng theo màu, độ dài, số ảnh, số hiệu ứng hoặc công sức. Giữ nguyên mã thiệp, giá và danh mục. Thử nghiệm dừng ở mốc duyệt trước khi nhân rộng.

## 1. Album

Dải lớn theo ảnh gốc. Dải nhỏ dùng ba bộ khi tràn, ưu tiên bản gần tâm. Chỉ bộ thật tham gia trình tự bàn phím. Khi đủ chỗ chỉ đổi ảnh được đánh dấu. Trình xem có ảnh liền trước và sau, kéo theo tay, thả rồi chuyển trong 210 ms hoặc về vị trí cũ. Hỗ trợ phím và chọn ảnh trực tiếp. Không tự trôi trong trình xem. Các trang ảnh tĩnh giữ bố cục thay vì biến lưới thành dải ngang.

Dải tự trôi dừng sau thao tác, chỉ tiếp tục khi rời vùng rồi trở lại hoặc chủ động bật lại. Tắt hiệu ứng, ẩn trang và giảm chuyển động ưu tiên hơn tự trôi. Trước đây nút nhỏ chạy ngược và timer tiếp tục sau 2,6–2,8 giây. Không phục hồi timer. Kiểm tra cả drag.js, photos.js, Dạ Yến, Nhật Quang, Mâm Quả và Đầm Sen. Danh sách mở bán lấy từ activeThemeIds. Chính xác 8 ảnh demo trong album, số ảnh trong trình xem có thể khác vì còn ảnh chính và chân dung.

## 2. Hiệu ứng

Trong packages/engine/src/decoration.js, danh sách 48 mã ở thời điểm chuyển đổi chỉ phục vụ tương thích. Không tự thêm mã mới. Mẫu mới bắt đầu với decorations trống. Chọn từng khóa foil, depth, progress, sheen, bloom, album, petals, touch. Ví dụ decorations: ['progress','petals']. Khai báo [] tắt trang trí bổ sung kể cả ở mẫu cũ. Hạng vẫn dùng cho phân loại. Những hiệu ứng mẫu tự gọi ngoài runtime cần được rà riêng. Khi chạm form, thử tắt hoa và giảm chuyển động.

## 3. Thư viện và tương thích

Cần áp migration 20261223030000_photo_layouts.sql trước phiên bản web này. Chỉ chạy trên Postgres thử cục bộ. Trước triển khai thật cần sao lưu và đối chiếu trên staging. Giữ slot và object_key hiện có. Thêm thời điểm tải để giữ thứ tự thay vì xếp ngẫu nhiên theo UUID. Tệp mới dùng library-UUID. photo_layouts lưu thứ tự, vai trò, màu, tọa độ dọc theo mã ảnh cho mỗi cặp thiệp và mẫu. Bản ghi có revision để chống ghi đè. Khách mời chỉ lấy được tệp thư viện mới được tham chiếu từ mẫu đang công khai. Vị trí cũ vẫn có quy tắc đọc cũ. Thử chuyển Giờ Lành → Thư Tay → Giờ Lành sau tải lại và thử xóa thiệp. Nếu phải quay lui, giữ nguyên bảng, tệp và bản ghi, không chạy lệnh xóa để hạ phiên bản.

Trình tạo có gợi ý số ảnh, tải theo lô, thử lại ảnh lỗi, chọn vai trò, thứ tự và điểm nhìn trên, giữa hoặc dưới. Ưu tiên ảnh ngang cho ảnh đôi khi chưa chọn. Không tự phân loại khuôn mặt. Các vị trí cũ vẫn có để tương thích. Giới hạn hiện tại gồm 4 MB mỗi ảnh và kiểm soát tần suất của API. Cần đo dung lượng và hiệu năng trước khi tăng quy mô. Điểm nhìn hiện theo ảnh trong từng mẫu, chưa độc lập cho từng lần một ảnh xuất hiện. Xóa ảnh còn dùng cảnh báo tổng quát.

## 4. Sáu phần và quy tắc hiển thị

| Phần | Giá trị cho người đọc | Khi thiếu dữ liệu |
| --- | --- | --- |
| Mở và mời | Lời mời theo tên, ảnh đôi, ngày, lối tắt | Dùng lời mời chung và chữ |
| Hai người, hai họ | Chân dung, tên, gia đình theo thứ tự chọn | Thu gọn chân dung, không lấy ảnh album gán người |
| Ngày hẹn | Lịch tháng, đếm ngược, giờ, địa điểm, chỉ đường | Chỉ hiện lễ được mời, không dựng nghi lễ |
| Ảnh cưới | Trang ảnh xen kẽ, chú thích thật và trình xem | Bỏ trang trống, một ảnh đứng yên |
| Tham dự | Hồi âm, lời chúc, QR cùng mỹ thuật | Theo loại thiệp và tài khoản thực |
| Lời kết | Ảnh kết, tên và cảm ơn | Dùng lời cảm ơn và vật liệu của chủ đề |

Đã xem toàn bộ [Minh Thắng và Linh Trang](https://thiepcuoithangtrang.web.app/) bằng Chrome giả lập 390 × 844, khoảng 8242 px sau mở. Học nhịp xen ảnh và thông tin, không sao chép tài sản. Không lấy chiều dài đó làm hạn mức. So ba hướng gồm thêm ảnh liên tục, kéo giãn form, xen ảnh với nội dung có ích. Chọn hướng cuối để tránh giống portfolio và khoảng trống. Lịch, ảnh, lời mời, hai họ, hồi âm và cảm ơn có thể thay đổi trình tự theo chủ đề.

## 5. Giờ Lành thử nghiệm

Chỉ trong tests/theme-review.mjs với ?study=1. Không đưa gio-lanh-vip vào 36 mã đang bán. Cùng dữ liệu 09:00, 11:00, 17:30. So ba hướng là lịch hẹn đọc nhanh, lịch tháng dẫn sang giờ lễ và biên tập một ngày từ chân dung đến hồi âm. Giữ mặt trời và cung bán nguyệt. Không đưa lại hạc ở bản thử.

| Khung | Standard | Premium | VIP |
| --- | --- | --- | --- |
| Bìa | Giữ nghi thức cũ | Bìa cung giờ | Ảnh đôi |
| Mở | Giấy hẹn | Dẫn từ chân trời tới lời mời | Ảnh dẫn vào lời mời |
| Chân dung | Bố cục gọn | Hai mặt trời tròn | Hai trang vòm lệch theo hai họ |
| Lịch | Giờ ngay sau lời mời | Lịch tháng trước giờ, màu trời theo buổi | Làm nổi buổi đã chọn, giữ nguyên bản đồ |
| Ảnh | Trang ảnh đứng | Từng ảnh và lời chú | Ảnh mở rộng, sau đó cặp ảnh và số trang |
| Hồi âm đến kết | Form và cảm ơn | Lối tắt từ đầu thiệp | Chọn lại giờ lễ trước hồi âm, sổ chúc và hoàng hôn |

Nút mở dùng thời lượng của từng bìa, chuyển kim theo quãng đường 360–950 ms. Ảnh VIP dịch 16 px khi vào vùng nhìn, bỏ dịch khi giảm chuyển động. Lối tắt tới lịch và RSVP. Quan sát lần đầu thấy chữ thời gian Premium quá sáng trên nền nhạt, hai bản cao giống nhau ở nửa đầu. Đã thêm nền tối cục bộ cho cung, đổi màu tiêu đề và tách bố cục chân dung VIP. Ảnh toàn trang chụp ở chế độ lite vì reveal ẩn phần đã cuộn khỏi màn hình. Video ghép từ khung hình trình duyệt ở 12 fps, dùng xem nhịp và bố cục, không dùng đo fps thực.

## Chạy lại

Dùng Node 24, npm run sync -w @sayhello/web. Truyền danh sách mã activeThemeIds cùng gio-lanh-vip cho node tests/theme-review.mjs --serve. Dùng CHROMIUM_PATH nếu không có Chromium của Playwright. Truyền URL máy chủ review vào node tests/album-effects-review.mjs và node tests/album-study.mjs. Bài thứ hai cần Chrome và ffmpeg. Kết quả nằm trong test-results/album-study. Chạy npm test, npm run build rồi các lệnh npm run test:api, npm run test:couple, npm run test:media với CSDL tạm. Không đồng bộ lại public/_e trong lúc trình duyệt đang chạy.

## Bằng chứng cục bộ và phần cần duyệt

Node 24.19.0, Chrome desktop giả lập. Build production và lint đạt. npm test đạt 144 engine + 129 mẫu và hợp đồng + 33 CSDL và catalog. Luồng cặp đôi 17 bước, API khách mời 5 bước, ảnh và liên hệ 9 nhóm trên CSDL thử. Cập nhật kỳ vọng cũ theo 36 mã đang bán, kiểm sổ lời chúc thực tế thay hộp thoại không còn ở Giờ Lành. Sửa đường dẫn Trầu Cau trên máy chủ review. Kiểm tải ba ảnh, chọn ảnh chính khác nhau qua hai mẫu rồi tải lại trang. Đã bắt lỗi thứ tự ngẫu nhiên theo UUID, sửa bằng thời điểm tải.

Bài album-effects-review kiểm 36/36 với fixture common, chặn tài nguyên ngoài và kiểm tràn ngang ở 320, 390, 1440. Có 19 mẫu dải cuộn và 17 mẫu dùng trình xem từ trang ảnh. Đã thử phím, kéo chuột, bật tắt, mở lại theo loại album. Bài node tests/album-seam.mjs kèm URL máy chủ review thử riêng engine chung 0, 1, 2, 8, 11 ảnh. Kiểm dịch chuyển ba vòng hai chiều theo bước trên dải tràn, sai số 1,1 px, kéo trình xem qua 8 ↔ 1 và kiểm ảnh 8 khi đóng. Video loop-8.mp4 giúp phát hiện ảnh nhỏ có chiều cao bằng 0 do CSS ảnh lớn, đã sửa và thêm kiểm chiều cao. Chưa đo quán tính bằng ngón tay trên từng mẫu riêng.

Giờ Lành ba bản × ba chiều rộng đạt kiểm chiều rộng, không thiếu ảnh đang hiện hay lỗi JS trong lần chụp. Gói bằng chứng chỉ trên máy trong test-results/album-study. Xem comparison.png, từng ảnh toàn trang, bìa, video và results.txt. VIP còn dùng chung nhiều phần hồi âm, mừng cưới và lời cảm ơn với Premium. Chưa đủ căn cứ tự duyệt. Cần chủ dự án xem bản thử trước khi nhân rộng. Chưa thay Đen Trắng hay đưa VIP thử vào danh mục.

Chưa kiểm Safari iOS và điện thoại thật, chưa xác minh production, chưa thử mọi tổ hợp ảnh, nhóm khách, lỗi mạng, đồng thời hai cửa sổ trên giao diện và các mức dữ liệu trên từng mẫu. Video dựng từ khung hình không đại diện cho tốc độ thật. Không chạy migration hay ghi dữ liệu khách trên máy chủ thật.

---

## 6. Tổng hợp quyết định & phản biện từ phiên Plan + Grill me (23/12)

Nguồn tham khảo: [phiên plan & grill me với Astra 6.3](https://chatgpt.com/s/cx_6b2b44945e7481918d666a9f208e862a).

### Các quyết định đã chốt
1. **Album cuộn vòng vô tận là chuẩn nền (Standard / Premium / VIP):** Cuộn vòng hai chiều mượt qua điểm nối `8 ↔ 1` cho cả 3 thành phần (dải ảnh lớn, dải ảnh nhỏ, trình xem toàn màn hình) trên 100% mẫu mở bán, gồm cả 4 mẫu có album riêng (`da-yen`, `nhat-quang`, `dam-sen-v2`, `mam-qua`). Áp dụng **tự trôi thông minh**: tự trôi chậm khi chưa tương tác, dừng hẳn khi khách chạm/vuốt để ngắm ảnh, chỉ chạy lại khi rời vùng album và quay lại hoặc chủ động bật hiệu ứng.
2. **Kiến trúc hiệu ứng 3 lớp & opt-in:** Tách thành (1) trải nghiệm nền mọi mẫu đều có, (2) thư viện hiệu ứng mỹ thuật mẫu tự chọn qua `decorations` (không tự động áp ép nhũ/3D chỉ vì tên hạng), và (3) trải nghiệm đặc trưng theo chủ đề. Mẫu mới chọn lọc từ đầu; mẫu cũ giữ danh sách tương thích 48 mã ở `decoration.js` để rà soát lần lượt và bảo toàn thiệp đã phát hành.
3. **Thư viện ảnh chung & ghi nhớ theo mẫu:** Tách dữ liệu đôi cưới dùng chung khỏi bố cục từng mẫu (`photo_layouts`). Tải nhiều ảnh một lần, tự phân bổ theo tỷ lệ ảnh và cho chỉnh tay; đổi mẫu vẫn giữ thư viện và ghi nhớ chỉnh sửa riêng từng mẫu. Giữ chuẩn 8 ảnh album demo để kiểm thử, còn số ảnh thật của khách linh hoạt theo gợi ý của từng mẫu và tự thích ứng khi thiếu ảnh.
4. **Cấu trúc 6 phần & nguyên tắc chiều dài:** *"Mỗi lần cuộn xuống, người xem có thêm một điều đáng xem"*. Tách ảnh trình bày xen kẽ (cuộn dọc cùng nội dung) khỏi album vuốt ngang; khai thác dữ liệu sẵn có (ngày cưới nghệ thuật, lịch trình, RSVP/QR/lời chúc thiết kế theo mỹ thuật chủ đề), tự thu gọn khi thiếu dữ liệu, không lặp ảnh hay kéo dài bằng khoảng trống.
5. **Định nghĩa VIP đa phong cách:** Cho phép VIP tối giản, ít chuyển động nếu chất lượng biên tập ảnh, typography và trải nghiệm tổng thể vượt rõ Premium trên cùng dữ liệu. Không bắt buộc mọi VIP phải có Coverflow 3D hay tương tác độc quyền.

### Phương án đã phản biện & loại / gác lại
- **Ký tên điện tử bằng chuột/tay:** Khó thao tác trên điện thoại/chuột, ít giá trị thực tế — loại khỏi tiêu chí VIP; ưu tiên nội dung lời chúc gõ và cách đọc lại.
- **Hộp thư tương lai & album khách mời tự tải lên:** Phát sinh lưu trữ, kiểm duyệt, quyền riêng tư và vận hành — gác lại.
- **Cá nhân hóa từng khách mời sâu & tối ưu kênh gửi Zalo:** Tăng công sức nhập liệu cho đôi cưới và không làm nổi bật giá trị cốt lõi của tấm thiệp — gác lại.
- **Coverflow 3D cố định cho mọi VIP:** Dễ làm đồng dạng và phá bố cục bộ ảnh cưới tối giản — chuyển sang cơ chế chọn lọc theo chủ đề.

---

## 7. Phản hồi & tinh chỉnh bản thử Giờ Lành (`?study=1`, 23/12)

- **Phản hồi từ chủ dự án:** Mở bìa Giờ Lành vẫn dính ảnh minh họa AI (`images/sunrise/anh2.jpg` — đình/hồ và các cảnh `anh7.jpg`/`anh8.jpg` tràn `78svh`) lấn át tấm thiệp; bìa Premium bị trùng bố cục với Standard (chỉ đổi nền tối) và bìa VIP bị crop sát mặt kèm mảng tối đè lên ảnh đôi.
- **Đã sửa trong `packages/themes/gio-lanh/study.js` và `study.css` (giữ nguyên mã xuất bản `theme.js`/`theme.css`):**
  - Ghi đè `#mo-dau` cho Premium & VIP: bỏ ảnh `venue` (`anh2.jpg`), dùng ảnh đôi (`chiaAnh(ctx).hero`) trên nền giấy sáng ấm với tiêu đề, ngày giờ và lối tắt tới lịch/RSVP.
  - Ẩn `#anh-1` và `#anh-3` (ảnh AI cổng/bàn trà) trong bản `study`; giữ `#anh-2` (ảnh đôi bên sông) trong khung biên tập gọn (`max-height: 52svh`), không tràn màn hình.
  - Tách rõ bìa 3 hạng: Standard giữ giấy kem + khung vòm; Premium dùng giấy nắng ấm viền mảnh + khung bo góc `14px` + nút giờ lễ nổi bật; VIP dùng bố cục biên tập với biểu tượng cung giờ ở đỉnh, tên đôi cưới phía trên khung vòm ảnh đôi (không cắt mặt, không scrim tối đè người).
  - Tách phần cuối VIP (`#xac-nhan`, `#mung-cuoi`, `#cam-on`) khỏi Premium bằng thẻ phúc đáp/mừng cưới riêng và kết hoàng hôn sáng ấm.
- **Kiểm chứng độc lập sau chỉnh sửa (Node 24.19.0, Chrome desktop giả lập):** `npm run sync -w @sayhello/web`, `npm test` (engine + 129 theme/contract + 33 db/catalog), `npm run lint`, `npm run build` (345/345 trang), `tests/album-seam.mjs` (0/1/2/8/11 ảnh), `tests/album-effects-review.mjs` (36/36 mẫu active đạt), `tests/album-study.mjs` (3×3 ở 320/390/1440 px, 0 ảnh lỗi, 0 lỗi JS) và soi lại `comparison.png` cùng 3 ảnh bìa. Chưa kiểm thử Safari iOS, Zalo WebView và ảnh cưới thật của khách.

### Tinh chỉnh giao diện Thư viện ảnh thông minh (`PhotoEditor`)
- **Đã sửa (`apps/web/src/components/photo-editor.tsx`):** Thay `<fieldset>` thô và `<input type="file">` mặc định (`"Choose Files No file chosen"`) bằng thẻ bo góc `6px` đồng bộ Sáng/Tối: vùng kéo-thả/chọn nhiều ảnh, badge đếm số ảnh + gợi ý theo mẫu, mục **Ảnh quan trọng** có ảnh thu nhỏ `44×44px` bên cạnh dropdown, lưới thẻ ảnh có nhãn vị trí (`#1`, `#2`…), nút `←`/`→`, chọn vùng hiển thị và nút `Chọn ảnh`/`Đổi ảnh` cho các vị trí đơn lẻ.
- **Kiểm chứng:** `npm run lint`, `npm run build` (345/345 trang) và `npm run test:media` (9/9 nhóm kiểm thử E2E) đạt; đã soi ảnh chụp thực tế [photo-editor-mobile.png](../../test-results/media/photo-editor-mobile.png) và [photo-editor-desktop.png](../../test-results/media/photo-editor-desktop.png) (320/390/1440 px không tràn ngang).
