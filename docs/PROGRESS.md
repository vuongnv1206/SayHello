# Tiến độ SayHello

Đã đưa [ba mẫu đợt 34–36](THU-34-36.md) vào luồng tạo thật trong mã nguồn. Build production, 321 kiểm thử chung và kiểm tra tạo/sửa/ảnh/album/RSVP/QR trên CSDL thử đạt. Mã Trầu Cau mới là trau-cau-premium. Chưa xác nhận triển khai production.

[Bắt đầu trên máy khác](BAN-GIAO.md) · [Sổ giao tiếp agent](AGENT-NOTES.md) · [Quy trình và skill thiết kế](QUY-TRINH-THIEP.md) · [Việc đang mở](TASKS.md)

## Hiện tại · 36 lựa chọn thuộc 29 chủ đề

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
