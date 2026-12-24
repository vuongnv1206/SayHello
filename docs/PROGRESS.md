# Tiến độ SayHello

**Tranh đôi cưới dùng chung** — [Kho ảnh và cách chọn bộ demo](AGENT-NOTES.md#kho-tranh-đôi-cưới-dùng-chung-sau-3eef63d). Đã rà 48 phiên bản, dùng chung 35 tranh và 3 ảnh bìa xem trước. Mỗi album có 8 ảnh khác nhau.

**Ảnh demo và ảnh thử** — Cấm dùng ảnh người do AI tạo hoặc chỉnh sinh trông như ảnh chụp người thật, kể cả fixture nội bộ, ảnh chụp màn hình và video bàn giao. Dùng ảnh thật có quyền sử dụng hoặc minh họa cách điệu rõ là tranh. Khi cần thử tỷ lệ hay bố cục, ưu tiên hình tĩnh vật hoặc khung giữ chỗ. Bộ Giấy Ngà đã bị loại, không khôi phục.

Đã bổ sung lịch Premium theo ngày và nơi, bìa và kỷ vật VIP. Xem [kiểm chứng và giới hạn](GIO-LANH-MOC-1C-2D.md). Dùng cổng 46377. Chưa duyệt phát hành.

**Ưu tiên hiện tại · [Giờ Lành 1C, 2D](GIO-LANH-MOC-1C-2D.md)** — Tạm giữ Giờ Hẹn và Ngày Hai Nhà. Premium kết hợp hai họ và ảnh thật. VIP kết hợp khoảnh khắc mở, ảnh thật và giá trị lưu giữ. Câu 3 chỉ ghi để sau, không mở thêm nhánh. Gác các vòng thảo luận và bản thử sau mốc này, kể cả chỉ dẫn ưu tiên vòng 2 bên dưới. Chủ dự án đã yêu cầu triển khai. Xem [bản chạy 1C, 2D](GIO-LANH-MOC-1C-2D.md#ban-chay). Chưa phát hành.

**Giờ Lành cả ba hạng** — Lấy độ dài VIP làm mốc khi cùng dữ liệu. Tách trang ảnh biên tập “Khoảnh khắc” khỏi “Album ảnh cưới”. Luôn dùng dải ngang nối vòng, ảnh nhỏ và trình xem khi có từ hai ảnh khác nhau. Bỏ nút “Xem tất cả ảnh”. Thiếu ảnh thì thu gọn. Bản xem mới dùng cổng 46377, tham số ?lanh=1.

**Giờ Lành · chờ duyệt bản chạy thử** — [Ba hạng và cách kiểm tra](GIO-LANH-THU-02.md). Chỉ mở lại triển khai trong luồng review `?study=1`. So cùng ảnh, kiểm lịch và phần thân trước khi quyết định phát hành. Bình Phong Hỷ tách riêng, ưu tiên B hé ảnh sau Giờ Lành.

**Mốc cũ** — **Sau vòng xem hình** — Loại hẳn ý tưởng Ngày In Dấu. Bỏ bản Bức Họa hiện tại vì nền AI lấn ảnh. Bình Phong Hỷ là mốc tham khảo, Đồng Hồ chưa duyệt. ImageGen chỉ phụ trợ. [Lý do và điều cần kiểm](visuals/gio-lanh-vip-01/README.md). Các đề xuất trước đây bên dưới là lịch sử. Chưa code.

## Tạm dừng triển khai theo yêu cầu sau bản thử

Chủ dự án phản hồi phần ghi chép và cách làm lại còn qua loa. Đã bổ sung [hồ sơ Grill me từ góc nhìn người mua](GOC-NHIN-NGUOI-MUA.md), cập nhật quy tắc và phiếu duyệt. Đợt ghi nhận này chỉ sửa tài liệu. Chưa duyệt Giờ Lành, chưa tiếp tục code. Các kết quả dưới đây thuộc đợt trước.

## Mốc thử trên main sau 36563b4

Xem [Album, thư viện ảnh và phân hạng](ALBUM-VA-PHAN-HANG.md). VIP được phép tối giản khi thiết kế và trải nghiệm vượt Premium. Đã cập nhật tổng hợp phiên plan & grill me (`cx_6b2b44945e7481918d666a9f208e862a`), chỉnh sửa bản thử Giờ Lành 3 hạng (`?study=1`) và thiết kế lại giao diện Thư viện ảnh thông minh (`PhotoEditor`). Đã kiểm chứng lại `sync`, `npm test`, `npm run lint`, `npm run build` (345/345), `npm run test:media` (9/9), `album-seam`, `album-effects-review` (36/36) và `album-study` (3×3). Chưa duyệt phát hành, chưa thay giá hay danh mục.

Đã đưa [ba mẫu đợt 34–36](THU-34-36.md) vào luồng tạo thật trong mã nguồn. Build production, 321 kiểm thử chung và kiểm tra tạo/sửa/ảnh/album/RSVP/QR trên CSDL thử đạt. Mã Trầu Cau mới là trau-cau-premium. Chưa xác nhận triển khai production.

[Bắt đầu trên máy khác](BAN-GIAO.md) · [Sổ giao tiếp agent](AGENT-NOTES.md) · [Quy trình và skill thiết kế](QUY-TRINH-THIEP.md) · [Việc đang mở](TASKS.md)

## Hiện tại · 36 lựa chọn thuộc 29 chủ đề

### Đối chiếu sau 36563b4

Mốc 33 ở 86ff110 là lịch sử. Sau khi thêm ba bản Premium, 36/36 lựa chọn có đúng 8 ảnh album demo. Node 24.19.0 chạy lại catalog, editions và engine/render đạt 62/62. Chưa chạy lại build hay kiểm tra thiết bị trong lượt đối chiếu này.

Theo [lộ trình](MOC-60.md), theo dõi riêng số chủ đề độc lập. Hiệu ứng chung theo hạng là nền kỹ thuật. Khi xét Premium vẫn cần chứng minh hai đoạn thân có thiết kế riêng sau khi bỏ bìa và màu.

Đề xuất kiểm tra trước đợt 37–39. Nút ✦ đổi data-fx và phát sự kiện effects, còn vòng tự trôi trong photos.js và relief/drag.js kiểm tra ctx.reduced nhưng không đọc hai tín hiệu đó. Thử tắt khi album đang chạy, tải lại và bật lại, kiểm tra vuốt tay riêng. Chưa xác nhận tự trôi dừng theo nút trên trình duyệt.

17 Standard, 14 Premium, 5 VIP. 12 mã lưu trữ. [Đợt 31–33 và Linh Lan](THU-31-33.md) đã vào trình tạo, đã thử lưu và mở lại bằng Next với CSDL thử. Giữ thay đổi Đầm Sen và Mâm Quả từ main. Build Next, 319 kiểm thử và 36 lượt Chromium đạt. Chưa xác nhận production. Xem [việc mở](TASKS.md) trước khi làm tiếp.

### Đã đồng bộ ở 86ff110 · Phân tầng hiệu ứng Standard/Premium/VIP, Album vòng nối tiếp & đồng bộ 8 ảnh

- **Phân tầng hiệu ứng (`@sayhello/engine`):** Gắn `data-tier` lên `<html>` và `data-sh-foil` lên `.sh-gate` cho `Premium`/`VIP`; tách 3 mức `touchFx` (`minimal` / `refined` / `signature` + `ctx.bloom()`), 3 mức `ambient`, tự gắn `[data-sh-depth="auto"]` (2.5D cho Premium, 3D Tilt + Ken Burns cho VIP), thanh tiến độ `.sh-progress`, `.sh-vip-sheen` khi mở bìa VIP, và album Coverflow 3D cho VIP. Cập nhật [effects-showcase.tsx](../../apps/web/src/components/effects-showcase.tsx).
- **Album cuộn vòng nối tiếp vô tận:** Nhân bản 3× slide (`data-clone="1"`) + `scrollSnapType = 'none'` + wrap `scrollLeft ± loopWidth` mượt trong `photos.js`, `standard-kit/src/relief/drag.js`, `da-yen.js`, `nhat-quang/theme.js`, `dam-sen/v2.js`, `mam-qua/theme.js`.
- **Đồng bộ 8 ảnh album:** Chuẩn hóa toàn bộ 33 mẫu đang mở bán về đúng `8` ảnh trong `demo.images.album` và thêm kiểm thử khóa cứng trong `tests/catalog.test.mjs`. Chi tiết quy ước xem [AGENT-NOTES.md](AGENT-NOTES.md).
- **Kiểm chứng:** `npm test` (toàn bộ engine, 129 theme tests, 32 DB/catalog tests), `tests/editions.test.mjs` (42/42), `npm run lint` (0 lỗi), `npm run build` (324/324 route) và Playwright Chromium (`390×844`) đạt, 0 lỗi console/page.

## Lịch sử tại d971d3f trên main

- 1159d35 đã lưu tài liệu bàn giao, AGENTS.md và bốn skill. 3815dcf và d971d3f đã đưa các thay đổi giao diện, thiệp và album từ máy khác lên main.
- [Hai Miền, Phóng Sự Cưới và Tin Hỷ](THU-31-33.md) đã có bản thử toàn trang trên máy dựng. Tại thời điểm bàn giao, mã thử và media còn local. Máy khác cần nhận mã thử trước khi chạy. Chưa phát hành, không cộng vào 30 lựa chọn.
- Đã sửa tiêu đề tài liệu danh mục để phân biệt 36 mẫu nguồn, 42 mã và 30 lựa chọn tạo mới. Lượt chạy lại sau d971d3f đạt 313/313 kiểm thử chung, 6/6 kiểm thử riêng và 27 lượt Chromium cho ba bản thử.

Có **30 lựa chọn tạo mới thuộc 25 chủ đề, gồm 16 Standard, 9 Premium và 5 VIP**. [Danh mục](TEMPLATES-AND-TOPICS.md) còn 12 mã lưu trữ để đọc và sửa thiệp cũ. Tổng cộng 42 mã. Đây là trạng thái mã nguồn. Chưa xác nhận triển khai production.

| Commit | Đã hoàn thành |
|---|---|
| c1c71e4 | Đưa Thiệp Nổi · Ảnh đôi và Giờ Lành · Nhật Quang vào trình tạo. [Đánh giá VIP](VIP-REVIEW.md) |
| f74c778 | Thêm Lịch Bàn và Hoa Ép hạng Standard. [Mốc 30](MOC-30.md) |
| 6b85c42 | [Rà 30 lựa chọn](AUDIT-30.md), sửa Hồng Trắng, tên dài, lịch riêng và QR. Xóa 89 ảnh cũ, xác minh 89 chuyển hướng. Không dùng lại kho đã xóa. |

Đợt kiểm tra vừa qua có 313 kiểm thử đạt và build thành công. Đã thử Chromium với ảnh minh họa, tên dài, hai buổi và nhóm khách riêng. Còn thiếu xác nhận trên Safari iOS, Zalo, ảnh khách thật và thanh toán thực tế.

### Đã đồng bộ ở d971d3f · Làm lại bìa Lễ Đường VIP (`le-duong-vip`)

- Đã thay bìa vector không ảnh cũ bằng bìa phối cảnh 3 lớp vòm cuốn khắc chỉ vàng ôm khung ảnh vòm đôi uyên ương (`packages/standard-kit/src/layouts/ceremony.js`, `packages/standard-kit/src/layouts/hall.css`), đồng bộ engine (`apps/web/public/_e/`) và cập nhật poster `apps/web/public/posters/le-duong-vip.jpg`. Giữ nguyên phần thân `le-duong-vip`, `le-duong-premium` và `thiep-noi-anh-vip`. Chi tiết 3 hướng và chuyển cảnh xem [CEREMONY-STORYBOARD.md](CEREMONY-STORYBOARD.md).
- Kiểm chứng Chromium (`tests/theme-review.mjs`, `tests/audit30.mjs after le-duong-vip`, ảnh biên thiếu ảnh/tên dài/chuỗi khung hình mở): `320×568` tên dài không tràn ngang (`btnBottom: 510 <= 568`), `390×844` và `1440×900` đạt cả 3 bảng màu (`dusk`, `river`, `wine`), `audit30` báo `le-duong-vip 9 2 2 false 0 0`. Đã chỉnh lại tỷ lệ thu phóng và độ mờ giao thoa của `.hall-portal` sau lượt soi khung hình `t=820ms` để hết vệt khung dư dưới chữ lời mời.
- Lỗi kiểm thử tiêu đề danh mục của đợt này đã được sửa khi rà ba bản thử. Chưa kiểm chứng Safari iOS, Zalo WebView và ảnh khách thật.

### Đã đồng bộ ở d971d3f · Làm lại bìa & đồng bộ Album Đầm Sen (`dam-sen-v2`)

- **Định hướng theo phản hồi chủ dự án:** Đặt ảnh đôi uyên ương làm trung tâm để tôn đám cưới thật, giảm đầm sen xuống làm phụ kiện/điểm nhấn tinh tế, đồng bộ album theo chuẩn filmstrip vuốt ngang 8 ảnh. Giữ nguyên mã lưu trữ `dam-sen` phục vụ thiệp đã phát hành.
- **Ba hướng bìa đã so:** (1) nền xanh hồ đậm + khung chữ nhật chữ lồng (loại vì trùng `da-yen`, `son-mai-vip`); (2) đặt ảnh đè lên tranh thuyền sen `dam-sen.webp` (loại vì rối nền, lấn ảnh khách); (3) **tờ giấy dó sương mai sáng ấm viền chỉ kép, khung ảnh vòm ôm ảnh đôi & nhành sen màu nước `art/sen-mau-nuoc.webp` cài nhẹ góc chân khung** (chọn).
- **Đã sửa:** `packages/themes/dam-sen/v2.js`, `packages/themes/dam-sen/v2.css`, `packages/themes/dam-sen/v2.json` (album demo 8 ảnh + `hero` + `thanks`), thêm chặn an toàn `if (!water) return;` trong `packages/themes/dam-sen/mat-ho.js`, đồng bộ engine và cập nhật poster `apps/web/public/posters/dam-sen-v2.jpg` + `packages/themes/dam-sen/v2-cover.jpg`.
- **Chi tiết chính:**
  - Phân bổ ảnh `curate(c)` không trùng lặp (SSR mỗi ảnh xuất hiện đúng 1 lần); thiếu ảnh hiển thị chữ lồng (monogram) trong khung vòm kèm nhành sen nhẹ; giờ lễ theo nhóm khách (`?n=...`) ẩn ở `bao-hy`/`cam-on`; tên dài tự thu cỡ `.long-pair`.
  - Bỏ các mảng tranh phong cảnh lớn `dam-sen.webp` (`.water`, `.dusk`, `.night`), `art/canh-dam.webp` và `art/lieu.webp`; ưu tiên nền giấy sáng ấm, thẻ hồi âm/sổ lời chúc tương phản rõ, giữ cụm đèn sen mừng cưới trên dải xanh hồ trầm, thêm ảnh kết `.close-photo` ở phần cảm ơn.
  - Thay lưới `.prints` bằng **Album Filmstrip 8 ảnh** (`bindFilmstrip`): slide `4/3` căn giữa (`is-active`), dải thumbnail `54×54px` chọn thẳng, nút `‹ 1 / 8 ›`, kéo/vuốt 1:1, phím mũi tên, tự chuyển mỗi `4.2s` (dừng khi chạm/hover/giảm chuyển động) và chạm mở `dialog.sh-xem`.
- **Kiểm chứng Chromium & tự động:**
  - Sau lượt soi đầu, đã dời `.lotus-sprig` ra ngoài mép phải chân khung (`right: -46px; bottom: -18px;`) để cánh hoa sen màu nước nằm trọn trên nền giấy kem thay vì bị hòa tối vào vạt áo dài xanh đậm.
  - `320×568` tên dài (`?fixture=long`): `overflow: 0`, `btnBottom: 529 <= 568`, `sprigRight: 278 <= 320`.
  - `390×844` (thiếu ảnh, nhóm khách một lễ) và `1440×900`: cân đối, không cắt chữ; `album`: 8 slide, 8 thumbnail, bấm thumbnail 3 cập nhật `3 / 8`, chạm ảnh mở `dialog.sh-xem` (`viewerOpen: 1`).
  - `tests/audit30.mjs after dam-sen-v2`: `dam-sen-v2 8 2 0 false 0 0`.
  - `node --test packages/themes/dam-sen/test/*.test.js tests/editions.test.mjs packages/standard-kit/test/*.test.js packages/engine/test/*.test.js`: **`208/208` đạt**.
- **Giới hạn & Git:** Chưa kiểm thử trên Safari iOS, Zalo WebView và ảnh cưới thật của khách. Đã đồng bộ ở d971d3f.

### Đã đồng bộ ở d971d3f · Bỏ sticker tròn & thiết kế lại cấu trúc Mâm Quả (`mam-qua`)

- **Phản hồi từ ảnh chụp chủ dự án:** Hình tròn `82px` (`.mq-offering`) cắt từ ảnh ghép `art/atelier.webp` đặt trên tiêu đề `"Hai họ nên duyên / Chú rể và cô dâu"` thiếu tinh tế; nền giấy có vệt xước xám (`art/gam.webp` lọc `sepia`). Nếu chỉ thay một hình vật thể dán vào bố cục cũ thì chủ đề quá đơn sơ.
- **Ba hướng đã so:** (1) thay bằng dãy icon mâm tráp (loại vì vẫn là dán sticker và dễ sai số tráp vùng miền); (2) đưa tranh mâm quả lớn quay lại che bìa (loại vì mất ảnh đôi); (3) **Thiệp Hồng Khăn Điều & Sớ Kết Thân Đối Xứng Hai Họ** (chọn).
- **Đã sửa:** `packages/themes/mam-qua/theme.js`, `packages/themes/mam-qua/theme.css`, `packages/themes/mam-qua/test/contract.test.js` (chỉ đổi dòng 45 sang khóa hồi quy `assert.doesNotMatch(css, /\.mq-offering[^}]*atelier\.webp/)`), đồng bộ engine và cập nhật poster `apps/web/public/posters/mam-qua.jpg`.
- **Chi tiết chính:**
  - **Bìa khung khánh & diềm khăn điều (`#bia`)**: giữ ảnh đôi là trung tâm trong vòm `.mq-portrait`, thêm diềm lụa khăn điều SVG khắc chỉ vàng `diemKhan()` ôm đỉnh vòm (vén nhẹ lên trên khi mở `620ms`, vẫn giữ nút `Mở thiệp` và `Xem thiệp ngay`); thiếu ảnh rơi về chữ lồng `囍` trong vòm chỉ vàng.
  - **Sớ Kết Thân Hai Họ & Khánh Kết Duyên (`#hai-nguoi`)**: xóa hẳn hình tròn cắt từ `atelier.webp` và lớp nền xước `gam.webp`; hai gia đình Nhà Trai / Nhà Gái là hai tấm thiệp gia lễ đối xứng kèm lối tắt giờ lễ tại tư gia, nối liền bằng trục chỉ vàng & ấn khánh vector `khanhKetDuyen()` (`囍` + đôi lá trầu cau nét mảnh, không dùng `<img>`) — dọc trên mobile, ngang 3 cột (`1fr 104px 1fr`, `gap: 0`) trên desktop `>= 900px`.
  - **Giấy dó sáng & Album Filmstrip đồng bộ**: bỏ `.gau`, `.canh`, `bong-cuc`/`bong-dao`/`bong-do`; chuyển `#thoi-gian` và `#xac-nhan` sang giấy dó sáng dễ đọc; thay cột ảnh nghiêng ở `#album` bằng **Album Filmstrip** (slide `4/3` bo góc `6px`, dải thumbnail `54×54px` dựng phía client để giữ SSR không trùng ảnh, nút `‹ 1 / N ›`, kéo/vuốt 1:1, tự chuyển `4.2s`, chạm mở `dialog.sh-xem`).
- **Kiểm chứng Chromium & tự động:**
  - `apps/web/public/posters/mam-qua.jpg`, `320×568` tên dài (`overflow: 0`, `btnBottom: 529`, `skipBottom: 565 <= 568`), `390×844` (3 bảng màu `ngoc-son`, `lam-trieu`, `luc-tram`, thiếu ảnh monogram `囍`, cận cảnh `#hai-nguoi`), `960×900` và `1440×900` (`overflow: 0`, đã nới cột giữa `104px` + `gap: 0` để sợi chỉ vàng chạm kín hai thẻ gia đình).
  - Album Filmstrip: `slideCount: 5`, `thumbCount: 5`, bấm thumbnail 3 cập nhật `3 / 5`, chạm ảnh mở `dialog.sh-xem` (`viewerOpen: 1`).
  - `tests/audit30.mjs after mam-qua`: `mam-qua 9 2 2 false 0 0`.
  - `node --test packages/themes/mam-qua/test/*.test.js packages/engine/test/*.test.js packages/standard-kit/test/*.test.js tests/editions.test.mjs`: **`206/206` đạt**.
- **Giới hạn & Git:** Chưa kiểm thử trên Safari iOS, Zalo WebView và ảnh cưới thật của khách. Đã đồng bộ ở d971d3f.

## Việc tiếp theo

1. [Kiểm tra trên thiết bị thật và xác nhận migration](TASKS.md). Ưu tiên ảnh ngang đông người ở Hoa Ép, lịch nhiều ngày và chia sẻ cho từng nhóm khách.
2. Kiểm tra chia sẻ [ba mẫu đã tích hợp](THU-31-33.md) trên Zalo và phản hồi khách về lịch theo địa phương, chương ảnh và báo hỷ.
3. Kiểm tra ba lễ khác tháng trong trình duyệt và khi lưu thiệp, thử ảnh khách thật.
4. Sau mỗi đợt, cập nhật số mã tạo mới, chủ đề độc lập, mã lưu trữ và bằng chứng nghiệm thu. Giữ giá hiện tại.

## Nhật ký lịch sử

Các số liệu dưới đây thuộc các lần thử trước, chỉ dùng tra cứu.

### Các đợt trước

- Đã thay hai lựa chọn VIP trong trình tạo bằng Thiệp Nổi · Ảnh đôi (thiep-noi-anh-vip) và Giờ Lành · Nhật Quang (gio-lanh-nhat-quang). Giữ thiep-noi-vip và gio-lanh-vip để đọc và sửa thiệp cũ. Không đổi giá. Xem [hồ sơ nghiệm thu](VIP-REVIEW.md).
- Đã đưa Sắc Ảnh (Standard), Cuộn Phim · Bản in, Dưới Tán Cây · Chạng vạng và Tạp Chí Cưới · Ấn phẩm (Premium) vào trình tạo. Ba mã cũ den-trang, cuon-phim, tiec-duoi-tan-cay giữ cho thiệp đã tạo. Có 28 lựa chọn từ 23 chủ đề, 12 mã lưu trữ. Không đổi giá.
- Xem EDITIONS.md để chạy kiểm thử. Ưu tiên kiểm tra trên iPhone và Zalo với ảnh do khách tải lên, rà phản hồi sau khi phát hành. Chưa duyệt Lễ Đường · Chương trình lễ, Hồng Thiệp · Song Hỷ, Dạ Yến · Ánh nến và Đầm Sen · Mặt hồ.

### Ghi chép trước đợt rà danh mục

---

### 1. Trạng thái ở mốc 10 lựa chọn

- **Nhánh duy nhất:** `main`.
- **Danh mục mẫu (15 mẫu nguồn → 17 ID phục vụ):**
  - `packages/themes/`: **11 mẫu gốc** (`bien-som`, `cua-dong-duong`, `dam-sen`, `gio-lanh`, `hop-nhan`, `khan-voan`, `mam-qua`, `phong-thu`, `son-mai`, `thap-ly`, `trau-cau`).
  - `packages/standard-kit/`: **4 mẫu Standard** (`hong-thiep`, `thu-tay`, `linh-lan`, `tap-chi-cuoi`).
  - Riêng `gio-lanh` xuất 3 phiên bản (`gio-lanh-standard` · `basic`, `gio-lanh` · `premium`, `gio-lanh-vip` · `signature`).
  - `apps/web/src/lib/themes.ts` (`themeChoices`): **10 lựa chọn mở bán mới** (từ 8 chủ đề) và **7 mẫu lưu trữ** phục vụ thiệp cũ.
- **Database:** 6 migration SQL trong `supabase/migrations/` + PGlite cục bộ (`npm run db:local`).
- **Tài liệu:** đã rút gọn từ ~65 tệp (kèm `docs/de-xuat/`, `docs/collections/`, `prototypes/`) xuống **8 tệp chuẩn** trong `docs/` khớp hoàn toàn với mã nguồn hiện tại.

---

### 2. Kết quả kiểm thử & Việc vừa hoàn tất

- **18–19/12/2026 (các commit `ec7b21b`, `d0e11da`):**
  - Tích hợp 3 phiên bản Giờ Lành (`gio-lanh-standard`, `gio-lanh`, `gio-lanh-vip`).
  - Đồng bộ danh sách 10 mẫu chọn mới & 7 mẫu lưu trữ qua `themeChoices`.
  - Ẩn lớp lời chúc nổi trên màn hình nhỏ (`< 680px` rộng hoặc `< 641px` cao) để không che lịch/biểu mẫu/đoạn kết.
  - Đang có chỉnh sửa cục bộ chưa commit tại `packages/themes/gio-lanh/{standard.js,theme.css,theme.js,vip.js}` và `tests/theme-review.mjs` (được bảo toàn nguyên vẹn).
- **21/12/2026 — Chuẩn hóa docs & dọn rác:**
  - Xóa `docs/de-xuat/`, `docs/collections/`, `docs/CHI-DAO.md`, `docs/CLAUDE-HANDOFF.md`, `docs/HOC-THIET-KE.md`, `prototypes/`, `debug.log`, `test-results/`, 2 thư mục WIP trùng (`packages/themes-wip/{cua-dong-duong,hop-nhan}/`) và các script một lần không còn tham chiếu trong `tests/`.
  - Hợp nhất chuẩn thẩm mỹ, Anti-Cringe và Quality Gates vào [DESIGN.md](DESIGN.md) và [TAO-MAU-MOI.md](TAO-MAU-MOI.md).
  - Format sạch `packages/theme-catalog.mjs` và `tests/catalog.test.mjs`.
  - Kiểm thử mới nhất xem kết quả xác minh ngay sau bước dọn dẹp (`npm test`, `npm run lint`, `npm run typecheck`, `npm run build`).

---

### 3. Lưu ý tại thời điểm ghi chép

- Migration thứ 6 (`anh_cuoi_va_danh_sach_gui_khach.sql`) cần được áp lên Supabase thật trước khi triển khai production.
- Ảnh khách thật, Safari iOS và Zalo WebView thực tế cần được kiểm tra thủ công cho từng mẫu trước khi chốt phát hành chính thức.

### Rà kỹ thuật 36 mẫu và nút ✦

Chrome mở đủ 36 demo và kiểm tra không tràn ngang ở 320, 390, 1440 px. Lưu ảnh toàn trang, bìa và lúc mở ở `test-results/common`. Tin Hỷ dùng demo báo hỷ nên ẩn RSVP. Catalog xác nhận đủ 8 ảnh demo trên 36 mẫu. Nhật ký browser ở `test-results/album-effects.log`.

Phát hiện album tự trôi chưa dùng trạng thái của nút ✦. Đã sửa engine, Standard Kit và trình album riêng của Đầm Sen, Mâm Quả, Dạ Yến và Giờ Lành Nhật Quang. Kiểm tra 11 demo có dải nhân bản xác nhận tắt thì dừng, vẫn cuộn bằng tay, tải lại giữ lựa chọn và bật lại tiếp tục tự trôi. 25 demo còn lại đã chạy kiểm tra nút và kích thước. Dùng `node tests/album-effects-review.mjs http://localhost:46039` với Next chạy thử. Node 24.19.0 chạy npm test đạt 303/303 và editions đạt 40/40.

Đợt này rà kỹ thuật với dữ liệu demo. Chưa hoàn tất so thân thiệp khi bỏ bìa và màu, xem video toàn danh mục, thử ảnh khách, tên dài, dữ liệu nhiều lễ, Safari iOS và Zalo trên máy thật.

## Phản biện Giờ Lành sau bản thử

Xem [đánh giá từ vị trí người mua](GIO-LANH-GOC-NHIN-NGUOI-MUA.md). Standard hiện là lựa chọn của người đánh giá. Premium có lợi thế về chân dung hai họ. VIP chưa thuyết phục về giá trị tăng thêm. Chỉ ghi nhận xét, tiếp tục dừng code và chưa thay hạng.

## Brainstorm Giờ Lành theo hướng B

Chủ dự án nghiêng về ba tác phẩm độc lập. [Ba hướng từ bìa đến kết](GIO-LANH-BA-TAC-PHAM.md) là đề xuất chưa duyệt. Đã đối chiếu ý tưởng VIP với Nhật Quang. Tạm dừng code.

## Mở rộng hướng VIP

[Hồ sơ brainstorm nhiều bản VIP](GIO-LANH-CAC-HUONG-VIP.md). Premium chọn C, VIP chọn D. Chưa chốt một trọng tâm chung, số bản hay hướng sản xuất. Mặt trời là một lựa chọn. Tiếp tục dừng code.

## Bốn ứng viên VIP được chọn để phát triển ý tưởng

Chủ dự án thích Đồng Hồ Kỷ Niệm, Ngày In Dấu, Bình Phong Hỷ và Bức Họa Ngày Cưới, đồng tình nghiên cứu kỷ vật và cho phép tách chủ đề nếu đủ khác biệt. [Bốn kịch bản từ bìa đến kết](GIO-LANH-BON-VIP.md) là đề xuất bằng chữ. Chưa dựng hình, chưa duyệt sản xuất, tiếp tục dừng code.

## Duyệt hình vòng 1

[Bốn bảng sáu khung và bốn kỷ vật](visuals/gio-lanh-vip-01/README.md). Đã dựng lại Bình Phong Hỷ và Bức Họa để phân biệt ảnh khách với nền trang trí theo lưu ý mới. Ảnh demo phục vụ bán hàng, mọi vị trí phải thay được khi giao. Chưa code hoặc duyệt sản xuất.

## Bình Phong Hỷ · Bố cục vòng 2

[Ba cách đặt bìa và hai mức dữ liệu](visuals/BINH-PHONG-HY-02.md). Đề xuất thử hé ảnh, giữ nếp gấp ngoài ảnh và chữ. Chỉ phác Markdown với tranh demo sẵn có. Chưa kiểm ảnh thật, chưa chốt hướng, dừng code.

## Giờ Hẹn · Đi sâu Standard trước

[Storyboard và phản biện từng cảnh](GIO-HEN-STANDARD.md). Chủ dự án cho phép thử code riêng Standard. Mốc này chỉ có thiết kế bằng chữ, chưa thay sản phẩm.

## Bản xem thử ba hạng · Sau mốc 1C, 2D

Chủ dự án yêu cầu code cả ba từ bìa tới kết, đặc biệt tránh đồng hồ phô trương, lấn ảnh Giờ Hẹn. Chỉ dùng máy chủ review. Node 24, REVIEW_PORT=46318, node tests/theme-review.mjs --serve gio-lanh-standard gio-lanh gio-lanh-vip. Mở /demo/{id}/?proof=1. Giữ study và mẫu phát hành. Thiết kế mới trong packages/themes/gio-lanh/proof.js và proof.css dùng lại các cảnh và hành vi chung của study.

Giờ Hẹn ưu tiên vòm ảnh, bấm giờ trên bìa, mặt số nhỏ nét mực ở lịch. Bỏ tên buổi lặp cắt ngang đường đáy. Ngày Hai Nhà dùng chân dung, trang hai họ và ảnh chung, đã tách vòng khỏi chữ ngày bìa và thay mặt số lặp bằng cột giờ. VIP mở từ tranh đường chân trời sang ảnh đôi, dấu giờ theo buổi, ảnh dọc xen kẽ và tranh ở kết. Đã tách tranh khỏi tiêu đề lịch, tránh chậm hiện nội dung form và địa chỉ. Đánh giá nội bộ thấy Standard dễ gửi, Premium đáng cân nhắc khi đủ chân dung. VIP còn dùng chung nhiều phần thân, cảnh nền chưa thay đổi theo từng đôi ngoài các dấu giờ, chưa đủ chứng minh vượt Premium. Không duyệt hạng.

Đã xem ảnh toàn trang Chrome 390, kiểm chiều rộng 320/390/1440 và chọn ba buổi đối chiếu mã thẻ địa điểm trên cả ba mẫu. Thử fixture=evening một lễ, không album hay tài khoản. Bằng chứng cục bộ test-results/h0f.jpg, h1f.jpg, h2f.jpg và gl0.mp4 đến gl2.mp4 theo thứ tự Standard, Premium, VIP. Video ghép ảnh chụp không đo tốc độ thực. Chưa kiểm gửi form thật, máy thật, Safari, bộ ảnh khách khác, người mua hay hồi quy toàn hệ thống.
