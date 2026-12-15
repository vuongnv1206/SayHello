# PROGRESS · SayHello

> **Mục đích tài liệu:** Ghi nhận trạng thái hiện tại, kết quả kiểm thử mới nhất, các lỗi/cảnh báo đã biết và lịch sử các cột mốc đã hoàn thành.

---

## 1. Hiện trạng (09/12/2026)

- **Hoàn tất 100% chiến dịch khử AI-slop & làm lại sâu toàn bộ 22 mẫu Claude (`packages/themes/`) — Đợt cuối Nhóm 4 (`son-mai`, `men-lam`, `theu-tay`):**
  - Điều chỉnh sắc độ bộ 70 tệp `art/*.webp` của `son-mai` (`saturation: 0.80, brightness: 0.96`), `men-lam` (`0.85 / 0.98`) và `theu-tay` (`0.78 / 0.96`) giữ đúng chất liệu sơn mài trầm ấm, men gốm Bát Tràng và chỉ lụa trên vải lanh; bảo toàn nguyên vẹn kích thước, kênh alpha và hash hợp đồng.
  - Thay `Great Vibes` trên `theu-tay` bằng `Cormorant Garamond` italic 600; tháo nhãn pill `"Mài nhẹ lên mặt sơn"` trên `son-mai` thành khung viền mảnh 2px, làm dịu nút `"Xem thiệp ngay"`, chuẩn hoá bo góc nút 2px và ẩn mũi tên kéo `.sh-keo-goi` trên `theu-tay` và `men-lam`.
  - Nghiệm thu hoàn chỉnh toàn bộ 22 mẫu: `npm test` (**241** contract + **31** db/catalog + engine), `lint`, `typecheck`, `npm run build` (221 trang), kiểm tra trực quan đủ 22 poster (`apps/web/public/posters/`), và lượt quét `smoke.mjs` toàn diện đạt **264/264** (`Thiệp ổn (22 mẫu)` trên desktop, mobile, mobile-320, ba mức chuyển động & nhóm khách). (Nhánh WIP `themes-standard` của đợt trước vẫn giữ an toàn trong `stash@{0}`).
- **Khử AI-slop & làm lại sâu 22 mẫu Claude — Hoàn tất Nhóm 3 (5 mẫu: `hop-nhan`, `thiep-noi`, `vuon-trang`, `khan-voan`, `duong-ruoc-dau`):**
  - Thay toàn bộ 5 ảnh nhân vật chibi ở `thiep-noi/images/` (`anh1.jpg`, `anh3.jpg`–`anh6.jpg`) bằng 5 tranh màu nước kiến trúc & thực vật phố cổ Hội An (giữ nguyên 7 file & 7 hash MD5 riêng biệt); làm dịu độ bóng gắt ở bộ `art/*.webp` của `hop-nhan`, `thiep-noi`, `vuon-trang` và `duong-ruoc-dau`.
  - Thay font viết tay đại trà (`Style Script`, `Alex Brush`, `Great Vibes`, `Charm`) sang Display Serif (`Cormorant Garamond`, `Playfair Display`) dạng nghiêng trang trọng; đổi hạt sao 4 cánh trên `hop-nhan` thành ánh vàng mịn; bỏ nhãn pill chữ tròn sau địa điểm (`thiep-noi`) và đáy màn hình (`khan-voan`, `hop-nhan`), ẩn mũi tên `.sh-keo-goi` (`^`, `<`, `>`, `v`) và tắt viền sáng nhấp nháy quanh nút `Mở thiệp` (`duong-ruoc-dau`).
  - Nghiệm thu đầy đủ Nhóm 3: `npm test` (**241** contract + **31** db/catalog + engine), `lint`, `typecheck`, `npm run build` (221 trang), chụp và kiểm tra trực tiếp cả 5 poster (`apps/web/public/posters/`), và `smoke.mjs` đạt 100% (`60/60` lượt).
- **Khử AI-slop & làm lại sâu 22 mẫu Claude — Hoàn tất Nhóm 2 (7 mẫu: `gio-lanh`, `hy-khoi`, `song-hy`, `thap-ly`, `mam-qua`, `phong-thu`, `ngoc-bich`):**
  - Vẽ lại tranh nền & thay tranh chibi: bỏ nền bokeh vòng tròn ở `thap-ly/art/den.webp` bằng nền nhung đỏ trầm hạt giấy dệt; thay toàn bộ 5 ảnh nhân vật chibi ở `ngoc-bich/images/` (`anh1.jpg`, `anh3.jpg`–`anh6.jpg`) bằng tranh thủy mặc thực vật & kiến trúc Việt Nam (giữ đủ 7 file & 7 hash MD5 riêng biệt); làm dịu độ bão hòa lụa/vàng/hoa ở `mam-qua/art/` và `phong-thu/art/`.
  - Thay font chữ viết tay đại trà (`Pinyon Script`, `Dancing Script`, `Great Vibes`, `Allura`, `Alex Brush`) sang Display Serif (`Playfair Display`, `Cormorant Garamond`); bỏ sao 4–8 cánh và vệt sáng tỏa trên hạt bay (`mam-qua`, `phong-thu`), bỏ bụi trắng (`hy-khoi`), ẩn mũi tên kéo `.sh-keo-goi` (`^`, `>`, `v`), tháo pill tròn trên nền phong bì/giờ lễ (`phong-thu`, `gio-lanh`, `mam-qua`, `thap-ly`) và viền lại nút bìa `ngoc-bich`.
  - Nghiệm thu đầy đủ Nhóm 2: `npm test` (**241** contract + **31** db/catalog + engine), `lint`, `typecheck`, `npm run build` (221 trang), chụp và kiểm tra trực tiếp cả 7 poster (`apps/web/public/posters/`), và `smoke.mjs` đạt 100% (`84/84` lượt).
- **Khử AI-slop & làm lại sâu 22 mẫu Claude — Hoàn tất Nhóm 1 (7 mẫu: `la-dua`, `bien-som`, `dam-sen`, `trau-cau`, `hoa-giay`, `cua-dong-duong`, `thanh-duong`):**
  - Vẽ lại tranh nền & kiến trúc bằng `<canvas>`/`sharp` trên giấy cotton (giữ nguyên tên file/kích thước/alpha): cổng lá dừa đan bính miền Tây chuẩn xác (`la-dua`), mặt biển/trời nước họa sĩ & tường vôi Hội An thật (`bien-som`, `hoa-giay`, `thanh-duong`), đầm sen sương tĩnh bỏ sparkle (`dam-sen`), nắp cơi trầu sơn mài bỏ tia sunburst (`trau-cau`) và làm dịu ánh nhựa 3D (`cua-dong-duong`).
  - Nâng cấp toàn bộ chữ viết tay đại trà (`Charm`, `Great Vibes`, `Ephesis`) sang Display Serif (`Lora`, `Cormorant Garamond`, `Noto Serif Display`); thay hộp kính mờ/pill sticker/quầng spotlight thành khung thiệp viền chỉ đôi in phẳng; khử hạt đom đóm/sọc nền PowerPoint.
  - Nghiệm thu đầy đủ Nhóm 1: `npm test` (**241** contract + **31** db/catalog + engine), `lint`, `typecheck`, `npm run build` (221 trang), chụp và kiểm tra trực tiếp cả 7 poster (`apps/web/public/posters/`), và `smoke.mjs` đạt 100% cho cả 7 mẫu.
- **Khử AI-slop & nâng chuẩn thẩm mỹ toàn bộ 22 mẫu Claude (`packages/themes/`):** Đã hoàn tất 3 đợt (cộng thêm 2 mẫu thí điểm `dam-sen`, `phong-thu` từ trước). Chuyển nút bấm từ dạng pill vàng kim loại bóng loáng sang nút phẳng/lì có viền mảnh hợp chất liệu thiệp in; bỏ tia sunburst, chấm sao sparkle, neon glow/text-shadow dày, hộp trắng bo góc dán đáy bìa và tiết chế chuyển động lặp thừa; giảm tracking quá rộng ở nhãn `kicker` và làm dịu nút `Xem thiệp ngay`. Đạt toàn bộ `npm test` (**241** contract + **31** db/catalog + engine), `lint`, `typecheck`, `npm run build` (221 trang), chụp lại đủ poster (kèm bổ sung `ngoc-bich.jpg`) và `smoke.mjs` đạt **240/240** lượt (20 mẫu × 12 ca) cùng **24/24** lượt trước đó cho 2 mẫu thí điểm.
- **Đợt 2 — Làm lại tranh nền trời & nâng cấp typography Display Serif:**
  - Vẽ lại 6 tệp nền trời màu nước trên giấy cotton (`art/troi-*.webp`) cho `bien-som` (`1200x900`: `troi-binh-minh`, `troi-ngoc-bich`, `troi-hoang-hon`) và `thanh-duong` (`1200x1100`: `troi-troi-xanh`, `troi-xo-thom`, `troi-sam-panh`), loại bỏ hoàn toàn tia sunburst/sparkle.
  - Nâng cấp font tiêu đề/tên cô dâu chú rể sang Display Serif trên 6 mẫu kiến trúc/truyền thống: `hy-khoi` (`Playfair Display`), `son-mai` (`Noto Serif Display`), và `hop-nhan`, `gio-lanh`, `men-lam`, `ngoc-bich` (`Cormorant Garamond`, kèm chỉnh bo góc nhẹ `4px` ở nút phụ `ngoc-bich`).
  - Kiểm thử lại toàn bộ sau chỉnh sửa: `npm test` (**241** contract + **31** db/catalog + engine), `lint`, `typecheck`, `npm run build` (221 trang), chụp lại 8 poster (`bien-som`, `thanh-duong`, `hy-khoi`, `son-mai`, `men-lam`, `hop-nhan`, `gio-lanh`, `ngoc-bich`) và `smoke.mjs` đạt **96/96** lượt (`Thiệp ổn (8 mẫu)`).

- **Chỉ đạo mới về phân loại:** 22 mẫu Claude giữ tại `packages/themes/` và giá Premium; ba mẫu Codex/Antigravity chuyển sang `packages/themes-standard/` và giá tiêu chuẩn. Registry dùng chung `packages/theme-catalog.mjs`, không quét WIP. Giá lấy từ `theme.tier` của từng mẫu theo đánh giá chất lượng; thư mục chỉ quản lý nguồn. Đã thêm bộ lọc và nhãn giá trên gallery.
- **Dọn bản trùng:** đã xoá từng file mã của prototype remake Ấm Trà/Hỷ Đỏ, server preview riêng và các bản mã WIP trùng của ba mẫu đã tích hợp. Chỉ bản trong `packages/themes-standard/` là nguồn chính. Thư mục/ảnh dư chưa xoá hết do lệnh xoá thư mục bị công cụ chặn (blocked by policy); công cụ sinh asset cần rà riêng trước khi dọn.
- **Ảnh mẫu Giấy Ngà đã thay bộ mới:** chín ảnh minh hoạ AI cùng cặp đôi/trang phục/bối cảnh/tông kem-ngà; đã xem từng ảnh và gán đúng vai trò. WebP tổng khoảng 1,1 MB tại `apps/web/public/assets/anh-cuoi/giay-nga/`; Giấy Ngà và ba mẫu Lụa Ngà dùng chung bộ ảnh, không nhân bản. Demo không tham chiếu minh hoạ cũ. Đạt 16 test hợp đồng/dữ liệu/ảnh và preview 13/13 nhóm trên ba phối × 320/390/1440px, bản nhẹ và nhóm khách thật. Đã sửa CSS ghi đè màu chủ đề. Đây chưa phải chủ dự án duyệt nâng hạng.

- Chủ dự án đã duyệt hướng hai prototype Ấm Trà/Hỷ Đỏ và cho triển khai các ý tưởng còn lại có sàng lọc theo chủ đề cưới. Đã phân loại 24 ứng viên: 12 ưu tiên, 9 cần chỉnh hướng, 3 đã xoá theo yêu cầu chủ dự án (`phin-ca-phe`, `mua-lan`, `ve-cao`); chi tiết và điều kiện ở TASKS.md. Đây là quyết định phạm vi triển khai, chưa phải 21 mẫu đã hoàn thành hoặc đã phát hành.

- **Nhánh duy nhất:** `main`. Có 29 mẫu nguồn: 22 Claude, bốn `themes-standard` (`am-tra`, `hy-do`, `bao-chi`, `cuon-phim`), ba `standard-kit`; còn 17 mẫu remake chưa tích hợp. Ba bản mã WIP trùng đã xoá; tài nguyên nhị phân dư vẫn chờ dọn.
- **Phân loại giá (`theme.tier`):** `6 basic` / `22 premium`, dựa trên đánh giá chất lượng từng mẫu; thư mục và tác giả chỉ ghi nguồn.
- **Database:** `6` migration trong `supabase/migrations/` (cần áp migration thứ 6 `20261207033705_anh_cuoi_va_danh_sach_gui_khach.sql` lên Supabase thật trước khi deploy).
- **CI/CD:** Đã đồng bộ `package-lock.json` để sửa lỗi `npm ci` thiếu các gói `@sayhello/theme-*` trên GitHub Actions; đã thêm `npm run test:media` vào `.github/workflows/check.yml`.

---

## 2. Kết quả kiểm thử & Lỗi đã biết

### Bản phác remake Ấm Trà / Hỷ Đỏ (07/12/2026)

- **Báo Chí đã tích hợp nguồn local tại `packages/themes-standard/bao-chi/`, chưa phát hành (08/12):** chuyển từ trang tin giả sang ấn phẩm cưới giấy ngà/chữ lớn, bỏ mã vạch, tin độc quyền và nhãn độc giả. Hai cảnh ảnh trước album, album/viewer và hiệu ứng engine chung, phong bao tương tác; ba phối giấy/mực. Đạt 15 ca hợp đồng/dữ liệu/route tương thích, 12 nhóm smoke (ba màn hình × ba mức chuyển động và ba ca nhóm khách), chín tổ hợp phối màu/màn hình không tràn ngang. Đã xem ảnh bìa render. Đã đạt 12 ca cutout/viewer, ba ca tên dài và sáu ca phong bao/đổi tài khoản/QR tải thật/tên khách/clipboard dự phòng ở 320/390/1440px × lite/standard. Đã sửa CSS ghi đè hidden khiến hai tài khoản cùng hiện. Đạt kiểm tra catalog; ảnh xem trước chụp từ render thật. Chưa sync/build Báo Chí, chưa push.



- **Hỷ Đỏ đã đưa vào danh mục nguồn local tại `packages/themes-standard/hy-do/`, chưa phát hành (08/12):** giữ thiết kế lụa đỏ/hoa nét vàng của bản duyệt; thêm ba phối Hỷ Đỏ/Rượu Vang/Son Châu, dữ liệu động tên/thứ tự/hai họ/sự kiện/khách, hai cảnh ảnh trước album và phong bao dùng engine chung. Cutout chỉ dùng ảnh tách nền được cung cấp, thiếu thì hiển thị ảnh thường. Đạt 15 ca hợp đồng/dữ liệu/tương thích route cũ và kiểm tra trình duyệt 12 ca cutout/fallback/viewer, ba ca tên dài 320/375/390px. Smoke riêng Hỷ Đỏ đã đạt 12 nhóm (ba màn hình × ba mức chuyển động và ba nhóm khách); ba phối màu đạt chín tổ hợp màn hình. Đã chỉnh nhịp chữ tên đầy đủ trên mobile sau khi xem ảnh render; lượt smoke sau chỉnh tiếp tục đạt đủ 12 nhóm. Ảnh xem trước chụp từ bản render thật; kiểm tra catalog đạt. Đã sync/build 24 mẫu; npm test (bao gồm test dữ liệu mới), lint và typecheck đều đạt. Smoke tích hợp 24 mẫu đang chạy, chưa push.

- **Ấm Trà đã đưa vào danh mục local tại `packages/themes-standard/am-tra/`, chưa phát hành:** dữ liệu tên/thứ tự/hai họ, nhiều buổi lễ/nhóm khách, lời hồi âm/cảm ơn, hai cảnh ảnh trước album và phong bao QR/copy dùng engine chung. Ba phối Trà Sen/Bạch Trà/Hồng Trà đổi cả bộ ấm/chén. Ảnh xem trước được chụp từ bản render thật. Kiểm tra riêng đạt 13 ca hợp đồng/dữ liệu, 12 ca cutout/fallback/viewer và ba ca tên dài ở 320/375/390px; bộ cutout kiểm tra trực tiếp bản trong `packages/themes/` và xác nhận chén không nghiêng ở lite. `npm test`, build, lint, typecheck, test:api, test:couple và test:media đã đạt; smoke toàn danh mục đang chạy. Lượt smoke cũ kết thúc với ba lỗi góc nghiêng chén ở lite. Đã sync bản sửa và build 24 mẫu; lượt smoke mới đã qua các ca lite của Ấm Trà và đang kiểm tra phần còn lại. Chưa push.

- Đã dựng hai bản thử trọn luồng tại `prototypes/remake-am-tra/` (Đặc sắc) và `prototypes/remake-hy-do/` (Thanh lịch). Chạy `node prototypes/preview.mjs`, mở `http://127.0.0.1:3610/`; hướng dẫn và nguồn asset tại `prototypes/remake-shared/REVIEW.md`.
- Sau góp ý tiếp theo, đã bỏ bộ viewer/motion/preview tự viết và chuyển hai prototype sang `renderDocument()` + `boot()` thật. Dùng trực tiếp album/viewer, ambient, touch, hover, reveal/perform của engine hiện hành; không giữ zoom/viewer hoặc công tắc riêng. Đồng bộ cả nhạc, lịch/đếm ngược, biểu mẫu và thông tin nhanh. Form thử dùng localStorage chuẩn của engine, không nối DB/Sheet thật.
- Hỷ Đỏ vẫn thử chủ thể tràn khung bằng hai lớp ảnh. Thanh lịch phải đầy đặn, nhiều ảnh và hiệu ứng, không đồng nghĩa rút gọn. Màu/ảnh/chất liệu dẫn dắt, không ép câu chuyện theo tên mẫu; DESIGN/TASKS đã cập nhật yêu cầu dùng chung engine.
- `node prototypes/verify.mjs` so SHA-256 các module thực tải với nguồn engine cho hai prototype và Ngọc Bích/Men Lam/Phong Thư đã duyệt; kiểm tra album/modal/phím, hoa rơi/công tắc/nhạc/form và 320/390/1440px ở lite. Kết quả/ảnh hiện tại: `test-results/remake-engine/`; bộ kiểm tra và ảnh của prototype tự viết trước đó đã được thay thế.
- Đã tích hợp engine ở mức prototype; chưa nối hết dữ liệu cặp đôi vào bố cục, chưa thêm phối màu, chưa đưa mẫu vào danh mục. 22 mẫu chuẩn giữ nguyên. Chờ duyệt thiết kế trước khi dựng mẫu thương mại đầy đủ; chưa push/deploy.
- Theo góp ý kế tiếp: thêm hai cảnh ảnh đôi lớn trước album (trước/sau lịch cưới), tách Mừng cưới thành phong bao mở được theo tông màu thiệp. Bên trong chọn tài khoản chú rể/cô dâu, xem QR và sao chép bằng dịch vụ chung; hiệu ứng bung hạt dùng engine. Dữ liệu nhận mừng là minh hoạ, không dùng để chuyển tiền.
- Chốt mốc nội dung theo trang Tháng Trắng, thiết kế phải nâng cấp và có dấu ấn riêng. Đã bổ sung hướng hoàn thiện bề mặt/khung: Hỷ Đỏ gấm đỏ trầm + hoa ép kim tự vẽ; Ấm Trà giấy nhiều lớp + khung vòm men ngọc. Giữ runtime và các hiệu ứng chung; tiêu chí đối chiếu ghi trong DESIGN/TASKS.

### Đợt kiểm thử 07/12/2026 (sau commit `50875bc`)
- **Đạt:**
  - `npm test`: **238** engine tests, **286** hợp đồng mẫu, **30** database/danh mục tests đạt 100%.
  - `npm run lint`, `npm run typecheck`, `npm run build`: đạt.
  - `npm run test:api`: **5/5** bước đạt.
  - `npm run test:couple`: **17/17** bước đạt.
  - `npm run test:media`: **5/5** nhóm đạt (tải/nén ảnh cưới riêng, quyền riêng tư, danh sách khách đa thiết bị & xung đột `409`, `46` mẫu/giá, hàng đợi `photo_cleanup` và `photos:gc`).
- **07/12/2026 (sau `f5b2b57`):** Chuyển 24 mẫu (#23–#46: `am-tra`..`xanh-da`) sang `packages/themes-wip/` theo chỉ đạo của chủ dự án do dập khuôn/sai ảnh; trang chủ giữ 22 mẫu chuẩn đầu tiên.
- **07/12/2026 (`78e2abb`, `f5b2b57`):** Codex sửa 2 điểm biên API ảnh/danh sách và cảnh báo `RoomEnvironment.js` ở `hop-nhan`; Antigravity chuẩn hoá bộ 6 tài liệu `docs/`.

---

## 3. Lịch sử các cột mốc chính

- **07/12/2026 (`50875bc`):** Bổ sung tính năng ảnh cưới riêng (`wedding-photos` bucket, nén WebP 2400px, `photo_cleanup` trigger + `npm run photos:gc`), lưu danh sách gửi khách lên DB (`invitation_contacts` + `revision`), chuyển giá về nguồn duy nhất `theme.tier`, đồng bộ `package-lock.json` và tài liệu 46 mẫu.
- **06/12/2026 (`42d80eb`, `aba4bf6`):** Nâng cấp Hỷ Đỏ, Ngọc Bích và nâng tổng số mẫu lên **46 mẫu** (kèm ảnh minh hoạ khớp chủ đề).
- **04/12/2026:** Hoàn thiện mẫu Thêu Tay (`theu-tay`), Men Lam (`men-lam`), cải thiện kích thước ảnh chân dung trên desktop và tương tác hạt cánh hoa theo chuột.
- **01/12/2026:** Mở khoá khuyến khích chuyển động (giữ `?tier=lite` và `prefers-reduced-motion`), hoàn thiện luồng cặp đôi, trang chủ showcase và kiểm thử tự động không cần Docker (`local.mjs` PGlite).
- **26–30/11/2026:** Tái cấu trúc về một nhánh `main` duy nhất, chuẩn hoá nguyên tắc *Card-as-Centerpiece* (`Layout × Topic × Moment`), luật "mỗi ảnh một chỗ" và lời thiệp cưới phổ thông.

### Phối hợp Herdr (08/12/2026)

- Chủ dự án xác nhận Antigravity đang làm song song và cho phép dùng Herdr trao đổi. Đã gửi thông tin tới pane dự án `wZ:pE`, xác minh nội dung đã tới agent. Đề nghị Antigravity giữ standard-kit/render/registry/README/catalog; Codex giữ ba mẫu tại themes-standard cùng gallery/editor và kiểm tra riêng. Antigravity đã bàn giao standard-kit; Codex chạy tích hợp sau khi sửa nguồn khám phá test từ 25 thành đủ 28 mẫu. Không push.
- Bộ lọc hạng chất lượng đã thêm cả ở trang chủ và bước tạo thiệp; hạng đọc từ từng mẫu, không suy từ thư mục/tác giả. Typecheck đạt.

### Tích hợp 28 mẫu sau bàn giao standard-kit (08/12/2026)

- Antigravity bàn giao ba mẫu standard-kit, chưa push. Codex đã sửa nguồn khám phá smoke/e2e và media: trước đó chỉ gồm 25 mẫu dạng thư mục; đã thêm đủ ba mẫu factory, dùng loader phù hợp.
- Bản build 28 mẫu đạt npm test, build, lint, typecheck, test:api (5 bước), test:couple (17 bước) và test:media (7 nhóm, ảnh riêng/giá đủ 28 mẫu). Đã bổ sung kiểm tra bộ lọc chất lượng trong luồng cặp đôi; chạy lại vẫn đạt 17 bước. Gallery 390/1440px hiển thị đúng 22 cao cấp và sáu tiêu chuẩn.
- Smoke toàn bộ 28 mẫu đạt **336/336 lượt**, không có lỗi, trên 1440/390/320px, ba mức chuyển động và nhóm khách (`test-results/integration-28-smoke.log`).
- Sau build nền nói trên, dữ liệu demo Giấy Ngà và Lụa Ngà chuyển sang một pool chín ảnh cưới kem/ngà tại apps/web/public/assets/anh-cuoi/giay-nga/ (~1,1 MB WebP). Bốn mẫu tham chiếu cùng nguồn, không nhân bản ảnh. Lời mời demo Giấy Ngà đã bỏ nội dung mô phỏng báo chí.
- Preview ba layout Lụa Ngà trên ảnh mới đạt 39/39 nhóm; đã xem ảnh render ba phối. Contract/dữ liệu Giấy Ngà và standard-kit đạt 17/17 ca. Build cập nhật đạt; smoke mục tiêu Giấy Ngà và ba Lụa Ngà đạt **48/48 lượt**. Cả chín ảnh WebP dùng chung trả HTTP 200 trên bản build.
- Đã sửa cascade màu Hỷ Đỏ/Ấm Trà: nút/form nhận đúng chủ đề. Kiểm tra biến CSS thực trên chín chủ đề của ba mẫu đạt, không chỉ kiểm tra trạng thái chọn chủ đề.
- Cuộn Phim đã được tích hợp từ WIP sang `packages/themes-standard/cuon-phim/` (nâng tổng lên 29 mẫu, chưa push): thay sáu poster vector người que bằng bộ minh hoạ cưới chín ảnh cùng tông hổ phách/rêu; thêm hai cảnh ảnh lớn trước album; bỏ nội dung “hội nhiếp ảnh” và nhãn giao diện máy quay. Giữ mở thiệp, cánh phim, hiệu ứng chuột/chạm, reveal/perform/hover và viewer/album gốc của engine. Đạt preview 14/14, contract 5/5, chụp poster `cuon-phim.jpg`, đồng bộ 29 mẫu (`npm test` 241 engine + 31 db/catalog, `lint`, `typecheck`, `build` 221 trang) và smoke `cuon-phim` 12/12.
- Chưa push. Còn 17 mẫu remake chưa tích hợp; ba mẫu standard-kit bổ sung không tự thay thế các mẫu còn lại trong phạm vi đã chốt.
# Điểm lưu 14/12/2026 — tạm dừng theo yêu cầu chủ dự án

Đã triển khai nền tảng và bản làm việc của ba pilot Mâm Quả, Đầm Sen, Hộp Nhẫn theo [kế hoạch hiện hành](de-xuat/remake-22-mau.md). Chưa nghiệm thu ba pilot; 19 mẫu còn lại chưa remake. Dừng để commit/push tiến độ do quota, không coi là phát hành hoàn chỉnh.

- Đã cập nhật chuẩn tranh/chuyển động, brief từng pilot và nguồn asset; chụp hiện trạng đủ 22 mẫu dưới `test-results/remake/before/` (thư mục local không commit).
- Đã làm lại CSS và bố cục bìa/thân ba mẫu, tạo năm asset WebP mới; ảnh demo Mâm Quả/Hộp Nhẫn dùng lại có chủ đích bộ minh hoạ kiến trúc/thực vật Đầm Sen. Tên đôi trong ba demo khác nhau, đều hư cấu.
- Engine có tuỳ chọn DOM `data-album-layout="editorial"`, giữ ảnh lớn và viewer chung cho pilot, không đổi carousel các mẫu khác. Sửa ảnh hero Hộp Nhẫn trước đây không hiển thị.
- Kiểm tra: `npm test` đã đạt tại thời điểm trước sửa cuối Hộp Nhẫn; chạy lại 30 contract của ba pilot sau cập nhật đều đạt. Build, typecheck đạt. Preview từng pilot đều đạt 14/14 ca (bảng màu, viewport, form, lite, nhóm khách, nghi thức). Kết quả này không thay nghiệm thu bằng mắt.
- Còn lại: chạy `tests/remake-pilots.mjs` với server review mới; kiểm cover-fit, API/couple/media/smoke trên bản tích hợp; kiểm full-page/chuyển động và chữ dài sau sửa cuối; làm mới poster/xem trước; soi thiết bị thật/Zalo. Ảnh screenshot cũ trong `after/` có thể trước lần đổi tên demo/sửa cuối CSS.
- Tiếp tục bằng Node 24 đang có ở nvm (môi trường mặc định vẫn là Node 14); chạy `node tests/theme-review.mjs --serve` để xem ba mẫu. Chỉ mở rộng 19 mẫu sau phản hồi về ba pilot.

## 15/12/2026 — Đợt remake VIP: kết quả và chấm điểm thật

- **Đã làm lại:** Trầu Cau, Cổng Lá Dừa, Vườn Trắng (bỏ tranh vẽ máy, ảnh đôi là vai chính, mỗi mẫu một hành vi chạy xuyên thiệp: dây trầu mọc theo lướt, ghe trôi trên sóng, hoa leo hai trụ cổng vườn). Bìa mới cho Song Hỷ, Mâm Quả, Hộp Nhẫn. Thêu Tay bỏ vành tròn che người, ảnh dọc viền chỉ khâu. Thiệp Nổi bỏ nhân vật hoạt hình khi đã có ảnh thật. Thánh Đường ẩn khỏi trang chủ và trang tạo thiệp (`HIDDEN`), gói giữ để thiệp đã bán còn mở được.
- **Engine:** thêm `anhSang` (lớp ánh sáng theo con trỏ), `.sh-dolly` (zoom chậm), token chuyển cảnh `--sh-ease-*`, `--sh-dur-*`.
- **Chấm điểm (thang 10, VIP là 8+):** chưa mẫu nào đạt. Cao nhất 6,5 (Đầm Sen, Vườn Trắng, Trầu Cau); Lá Dừa, Biển Sớm 6; Thêu Tay 5,5; Mâm Quả/Hộp Nhẫn/Song Hỷ 5 đến 5,5; Hoa Giấy, Cửa Đông Dương, Mên Lam, Đường Rước Dâu, Ngọc Bích, Phong Thư khoảng 5; Thập Lý, Hỷ Khối 4,5; Thiệp Nổi, Sơn Mài 4. Ba lỗi chính: dùng chung một khuôn ở thân thiệp, hành vi theo chủ đề còn mỏng, chưa có ảnh vật liệu thật (giấy dó, lụa, nhung).
- **e2e (e2e7):** lỗi còn lại đều ở mẫu basic chưa đụng tới: `lua-nga-*` (nhóm khách `?n=khong-co` hiện ghi chú; tương phản), `hy-do` (tương phản nút bìa), hành trình khách Ấm Trà, Báo Chí, Hỷ Đỏ (nút sao chép số tài khoản không hiện). Chưa đối chiếu với HEAD nên chưa biết lỗi có sẵn hay không.
- **Chưa làm:** ảnh vật liệu thật; chuyển cảnh nối bìa với thân; Hỷ Khối và Sơn Mài (đỏ tràn cảnh); kiểm Zalo và thiết bị thật; chủ dự án duyệt.

### 15/12/2026 (tối) — Hỷ Khối, Sơn Mài và dọn lỗi e2e
- e2e đầy đủ 577/577 sau khi sửa: `lua-nga` (nhóm demo `khong-co` → `ban-be`), `am-tra`/`bao-chi`/`hy-do` (gắn `data-gift-open` cho nút mở phong bao), `hy-do` (tương phản nút bảng thông tin nhanh, nhãn album, lịch bảng Sơn Châu).
- Hỷ Khối: bìa hai cánh cửa son khép hờ, ảnh cổng nhà lộ ngay từ đầu thay vì bị cửa che kín; mở thì cánh trượt hẳn ra. Bỏ hoạt ảnh opacity của form để đo tương phản không bị lệch giữa chừng. 14/14 preview, contract 11/11. **Vẫn chấm 5/10**: khung thân trang chưa khác công thức chung.
- Sơn Mài (signature): đã có hành vi riêng (mài lớp sơn để lộ ảnh). Khi khách có ảnh, bìa đã ẩn tranh bóng người mặc định. Chưa làm lại; cần chụp trạng thái có ảnh thật rồi mới quyết định sửa gì. Giữ điểm 4/10.
- Thêu Tay: bỏ hoa thêu đỏ ở góc các nền đậm.

### 15/12/2026 (đêm) — Chủ dự án chốt xoá mẫu
- Xoá **Song Hỷ**, **Hoa Giấy** (gộp ý vào Cửa Đông Dương) và cả hạng **basic** (7 mẫu: Ấm Trà, Báo Chí, Cuộn Phim, Hỷ Đỏ, Lụa Ngà ×3). Còn **20 mẫu premium/signature**. `packages/themes-standard/` xoá; `packages/standard-kit/` giữ khung bố cục, `STANDARD_CATALOG` trống. Bản sao lưu ngoài repo: scratchpad `backup-basic/`; mọi thứ khác còn trong git HEAD.
- Thêm primitive `canhCuon` (cảnh điện ảnh theo cuộn) và áp cho Trầu Cau, Lá Dừa, Vườn Trắng.
- Chưa xác nhận: Thập Lý, Biển Sớm, Thánh Đường, Thiệp Nổi còn yếu, chờ chủ dự án quyết.
- Smoke test chạy trên server cũ báo "4 lỗi" chưa rõ chi tiết; cần chạy lại trên bản mới.
- **Hoàn lại ba pilot 14/12** (Hộp Nhẫn, Mâm Quả, Đầm Sen) về bản `d6c8440`. Bản pilot bỏ mất vật chủ đề (hộp nhẫn thành khung tròn, mâm quả thành áo dài trên mắc, đầm sen mất bông sen lớn) nên "xấu hơn standard, không liên quan chủ đề" (chủ dự án 15/12). Bài học: mẫu premium phải giữ vật chủ đề ở bìa; không thay vật bằng ảnh/khung chung.
- **Lọc còn 11 mẫu (giữ lại Sơn Mài theo lời chủ dự án sau đó) (chủ dự án, 15/12/2026):** giữ Giờ Lành 7.5, Khăn Voan 7, Phong Thư 7, Cửa Đông Dương 6.5, Hộp Nhẫn 6.5, Thập Lý 6.5, Đầm Sen 6.5, Biển Sớm 6, Mâm Quả 6, Trầu Cau 6. Xoá Mên Lam, Đường Rước Dâu, Vườn Trắng, Thêu Tay, Lá Dừa, Hỷ Khối, Sơn Mài, Ngọc Bích, Thiệp Nổi, Thánh Đường (5–5.5 và dưới). Sao lưu ngoài repo: scratchpad `backup-removed-10/`. ID dùng trong test thay `hy-khoi` → `gio-lanh`.
- **Xoá bảng màu/topic cringe:** Cánh gián (Hỷ Khối, Sơn Mài) và Huyết dụ (Hỷ Khối); cả hai mẫu này sau đó bị xoá.
- Hộp Nhẫn: đang dựng cảnh điện ảnh (camera vào hộp, tròng nhẫn mở thành ảnh) — **chưa hoàn tất**, ảnh tròng chưa hiện đúng khi cuộn.
- **Sơn Mài remake tiết chế (15/12):** giữ sơn then đen, đôi hạc vỏ trứng và cơ chế mài sơn; bỏ lá vàng nứt ở khung/lịch/đếm ngược, hoa góc, viền ngọc, ô lục giác. Lịch và đếm ngược dùng vỏ trứng, một nét vàng mảnh; nút gửi lời chúc màu vàng phẳng. 10/10 preview, contract 4/4. Chưa làm cảnh ghim điện ảnh cho mẫu này.
- **Kiểm tra 15/12 đêm (11 mẫu):** e2e đầy đủ **224/224** (server do e2e tự dựng), `npm test` (137/97/31), `lint`, `typecheck`, `npm run build` đạt; smoke 136 ca đạt (một lần Chromium crash giữa chừng ở son-mai lite, chạy lại 3 mẫu cuối đạt). Chưa kiểm Zalo/thiết bị thật, chưa commit.
- Sửa sau khi hoàn lại ba pilot: Hộp Nhẫn (màu chữ tên thẻ cảnh điện ảnh, nền bìa đặc), Đầm Sen (vòng đếm ngược nền đặc, nhãn bảng đêm, accent tím mận → hồng gạch), Mâm Quả (chữ 13px).
