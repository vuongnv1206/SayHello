# Remake 22 mẫu — kế hoạch hiện hành

Quyết định 14/12/2026: remake đủ 22 mẫu trong `packages/themes/`, gồm Ngọc Bích. Giữ bản sắc; được đổi bố cục/cách mở. Không đổi ID, dữ liệu, giá hay bộ engine chung. Bản 2/3 là tài liệu lịch sử, không còn quyết định phạm vi. Chưa coi các lần giảm độ bóng/đổi font trước là nghiệm thu remake này.

## Quy trình

1. Chụp hiện trạng 22 mẫu qua renderer: `node tests/theme-review.mjs --capture test-results/remake/before`.
2. Brief có palette, hai họ phông tiếng Việt, cấu trúc và nguồn tranh. Tự soi bằng frontend-design trước code.
3. Làm lần lượt Mâm Quả, Đầm Sen, Hộp Nhẫn; hoàn thiện cả bìa và thân, không thay mỗi poster. Review ba bản chạy được để chủ dự án chốt hướng trước 19 mẫu tiếp theo.
4. Mỗi mẫu còn lại đi đủ brief → tranh → toàn trang → tương tác → kiểm thử → ảnh trước/sau. Không mở hai mẫu dở cùng lúc. Không tự sinh nhiều mẫu cùng một khung.
5. Áp dụng design-critique, design-system, imagegen và accessibility-review theo kế hoạch đã duyệt. Tính năng dùng engine; phong cách riêng từng mẫu.

## Danh sách nghiệm thu

| # | ID | Hướng | Trạng thái |
|---|---|---|---|
| 1 | mam-qua | Tráp gouache, đỏ son và giấy dó; kéo khăn, tên rõ | Bản làm việc, chưa nghiệm thu |
| 2 | dam-sen | Sen màu nước, khoảng sương cho chữ; bỏ khung trăng | Bản làm việc, chưa nghiệm thu |
| 3 | hop-nhan | Tĩnh vật nhung/lụa, ánh kim ở nhẫn, bố cục lệch | Bản làm việc, chưa nghiệm thu |
| 4 | hy-khoi | Cổng gỗ sơn son, then và chữ chạm | Chờ pilot |
| 5 | song-hy | Giấy cắt, khoảng âm, mở theo đường tách | Chờ pilot |
| 6 | gio-lanh | Đồng khắc và thiệp in, ngày giờ dẫn mắt | Chờ pilot |
| 7 | son-mai | Then/son/vỏ trứng, mài hiện tranh, vùng chữ yên | Chờ pilot |
| 8 | duong-ruoc-dau | Bản đồ gấp nối sự kiện, địa chỉ thật dễ đọc | Chờ pilot |
| 9 | vuon-trang | Cổng sắt, thực vật tiết chế, ảnh lớn | Chờ pilot |
| 10 | cua-dong-duong | Cửa lá sách, tường vôi, nắng xiên | Chờ pilot |
| 11 | hoa-giay | Nhịp hiên nhà và hoa lệch tự nhiên | Chờ pilot |
| 12 | thanh-duong | Kiến trúc đá ấm, kính màu, chữ trang trọng | Chờ pilot |
| 13 | la-dua | Lá đan, xanh trầm, nước phù sa, vén rèm | Chờ pilot |
| 14 | bien-som | Ảnh và đường chân trời, cát ấm, sóng nhẹ | Chờ pilot |
| 15 | trau-cau | Cơi trầu nhìn gần, têm cánh phượng | Chờ pilot |
| 16 | men-lam | Bút lam/men rạn/khoảng trắng, xoay đĩa | Chờ pilot |
| 17 | theu-tay | Vải lanh và sợi chỉ, kéo kim | Chờ pilot |
| 18 | thap-ly | Letterpress/nơ lụa/nét khắc, rót ly tuỳ chọn | Chờ pilot |
| 19 | khan-voan | Voan ngà/ren một mép, vén mở ảnh | Chờ pilot |
| 20 | phong-thu | Tên khách trên phong bì, sáp tự nhiên, rút thiệp | Chờ pilot |
| 21 | thiep-noi | Giấy cắt và nếp gấp thống nhất, mở sách | Chờ pilot |
| 22 | ngoc-bich | Xanh khoáng, chữ rõ, ảnh cưới trung tâm | Chờ pilot |

## Sàn chất lượng

- Một điểm nhấn, ít trang trí có lý do; không hoa góc/nhũ/vầng sáng dùng chung. Chữ và ảnh có nhịp riêng, không dùng lại chuỗi tên → vật → hộp mời → nút ở mọi mẫu.
- Tạo ảnh tĩnh vật/chất liệu và minh hoạ được phép; không tạo người giống thật. Asset nằm trong package, không chỉ ở thư mục công cụ. Không có chữ dữ liệu cá nhân trong tranh.
- Giữ 3 bảng màu và dữ liệu cũ. Form, lịch, album/viewer, ảnh, lời chúc, QR, nhóm khách và các loại thiệp vẫn hoạt động; không giảm tính năng để làm tối giản.
- Mở nhanh ≤900ms; nghi thức dài có bỏ qua. Lite/reduced motion đầy đủ và tĩnh; chữ ≥16px, nhãn ≥13px, tương phản ≥4.5:1, vùng chạm ≥44px.
- Ảnh trước/sau ở 320/390/1440, toàn trang và palette. Kiểm tên dài/thiếu ảnh/ít ảnh/ảnh trùng/nhà gái trước/nhóm sự kiện. Xem ảnh thật, không coi bài kiểm tra xanh là bằng chứng đẹp.
- Mỗi mẫu chạy contract + preview; cover-fit và bộ kiểm tra repo trước đẩy. Kiểm Zalo/thiết bị thật phải ghi rõ đã/ chưa thực hiện. Chưa qua pilot thì không triển khai 19 mẫu còn lại.

## Bổ sung 14/12/2026: chuẩn VIP và phán quyết (kế hoạch đầy đủ trong phiên làm việc)

- **Phạm vi:** chuẩn VIP chỉ áp cho 22 mẫu premium. Mẫu standard chỉ cần mức https://thiepcuoithangtrang.web.app/ (cổng đôi + ấn 囍, ảnh đôi lớn, khối giấy/đỏ xen kẽ, khung vòm, hiệu ứng nhẹ).
- **Chẩn đoán:** cả 22 mẫu cùng công thức bìa (tên giữa → vật clip-art → hộp mời dán đáy → nút); nhãn HOA giãn chữ, pill đè vật, nhũ/gradient CSS; đỏ tràn cảnh, nút tím; chuyển cảnh chỉ là một cú bật.
- **Chuẩn VIP:** ảnh cặp đôi là vai chính; một ý, một vật liệu, một khoảnh khắc; mỗi mẫu một cấu trúc bìa riêng, không hộp dán đáy; 2 họ font + 4–6 màu đặt tên, một màu nhấn; vật liệu thật thay hoạt hình CSS; chuyển cảnh liền mạch từ bìa sang thân (≤900ms), mỗi mẫu một kiểu chuyển mục, dùng token `--sh-ease-*`/`--sh-dur-*`.
- **Phán quyết:** làm lại từ đầu Đầm Sen; làm lại bìa+thân Mâm Quả, Hộp Nhẫn, Hỷ Khối; làm lại bìa Biển Sớm, Thánh Đường (chữ thập chỉ tuỳ chọn). 16 mẫu còn lại chấm sau khi chụp `before`.
- **Pilot:** Đầm Sen, Mâm Quả, Hộp Nhẫn, thêm Biển Sớm. Chủ dự án duyệt bản chạy thật rồi mới làm tiếp.
- **Hoa rơi:** `ambient()` đã viết lại bằng canvas (gió chung, độ sâu, lật, con trỏ thổi) theo trang tham chiếu; luật `.sh-roi i` trong theme.css cũ không còn tác dụng, dọn khi remake từng mẫu.

### Đính chính cùng ngày (14/12/2026, sau khi chụp bản đang chạy)

Poster trong `apps/web/public/posters/` và bản build/sync cũ **không phản ánh** mã hiện tại. Bản làm việc của ba pilot (Đầm Sen sen màu nước trên nền sương, Mâm Quả tráp phủ khăn trên nền giấy dó sáng, Hộp Nhẫn ảnh nhung/lụa) đã khác hẳn poster: không còn đĩa trăng, nền đỏ sậm hay hộp CSS. Biển Sớm, Thánh Đường, Hỷ Khối vẫn là bản clip-art cũ (cổng vòm hoa, cửa nhà thờ, đèn lồng + huy chương) và là việc remake tiếp theo. Chưa chạy `npm run sync`/build và chưa chụp lại poster; mọi nhận xét về hình ảnh cần xem lại trên bản sync mới trước khi chủ dự án duyệt pilot.

## Tiến độ 14/12/2026 (cuối ngày)

- **Làm lại bìa + màn đầu:** Biển Sớm (đường chân trời, sóng quét), Thánh Đường (vòm + hai cánh gỗ), Hỷ Khối (ảnh sau hai cánh cửa sơn son). Chờ chủ dự án duyệt.
- **Cảnh ảnh xen giữa các mục (`canhAnh`, `chiaAnh().xen`):** cả 22 mẫu; tối đa 3 ảnh, bằng nửa số ảnh album, mỗi ảnh một chỗ. Đã đo ở 390px: không tràn ngang.
- **Hoa rơi:** `ambient.js` chuyển sang canvas (lắc, lật, gió, đẩy theo con trỏ); token chuyển động `--sh-ease-*`, `--sh-dur-*` trong `base.css`.
- **Chưa làm:** bìa Đầm Sen, Mâm Quả, Hộp Nhẫn và 16 mẫu còn lại theo chuẩn VIP; chụp 22 mẫu (bước 0); smoke/e2e; dọn CSS `.sh-roi i` chết; poster cũ.

### Bước 0 (chụp bìa 16 mẫu còn lại, 14/12/2026, bằng script Playwright riêng)

Cả 16 vẫn theo công thức cũ: vật minh hoạ ở giữa, hộp thông tin dán đáy, nhãn HOA giãn chữ, không có ảnh cặp đôi ở bìa.
- **Làm lại bìa (ưu tiên):** Song Hỷ (huy chương 囍 + đèn lồng, giống Hỷ Khối cũ), Giờ Lành (mâm vàng + đỏ tràn), Đường Rước Dâu (đỏ tràn, sổ thiệp), Lá Dừa (cổng lá dừa, hộp dán đáy), Trầu Cau (tráp, hộp dán đáy), Sơn Mài (tranh hạc cắt dán), Thêu Tay (khung thêu), Phong Thư (phong bì + sáp).
- **Giữ khung, thay ảnh làm vai chính:** Cửa Đông Dương, Hoa Giấy (cửa chớp), Vườn Trắng (cổng sắt), Khăn Voan, Men Lam (đĩa), Ngọc Bích, Thập Lý, Thiệp Nội (sổ).
- Cách làm thống nhất đã dùng cho 6 mẫu đầu: ảnh cặp đôi lớn ở trên, một vật liệu che rồi mở (cửa, sóng, khăn, sương, vòng nhẫn), tên căn trái, nút phẳng, mở ≤ 900ms.

### Đính chính Bước 0 (14/12/2026, sau khi đọc mã)

Trầu Cau, Lá Dừa, Giờ Lành đã có ảnh cặp đôi trong vật ở bìa và chuyển cảnh nối phần tử sang màn đầu (`noiCanh`, mống mắt). Ba mẫu này chỉ cần giảm hoạ tiết, bỏ nhãn HOA và hộp dán đáy, không đổi cấu trúc. Phải xem render thật mới quyết định, nên không viết lại trước khi chủ dự án duyệt hướng ở 7 mẫu đã đổi.

Đính chính thêm: Ngọc Bích cũng đã đặt ảnh hero trong khung vòm ở bìa và có `noiCanh` sang màn đầu; khung "trống" trong ảnh chụp là do ảnh minh hoạ demo. Ít nhất 4 mẫu trong bảng "giữ khung" (Ngọc Bích, Trầu Cau, Lá Dừa, Giờ Lành) không cần đổi cấu trúc bìa; việc còn lại là giảm hoạ tiết.

## Quyết định 14/12/2026 (chủ dự án xác nhận, sau thảo luận ba góc nhìn)

Bản gỡ bớt trang trí bằng khối override cuối `theme.css` bị chủ dự án chê "sơ sài, phèn". Chuẩn tham chiếu cho cảm giác "đơn giản mà đẹp" là thiepcuoithangtrang.web.app: nền đậm có chiều sâu, khung vàng mảnh, ấn vàng kim loại có quầng sáng, chữ thư pháp, nút vàng. Đơn giản không có nghĩa là trống; mỗi phần tử phải có ánh sáng và chất liệu.

1. Thu premium về khoảng 16–18 mẫu thật tốt. Song Hỷ và Hỷ Khối cùng khái niệm cửa son và 囍, gộp thành một.
2. Làm sâu từng mẫu một, viết lại bìa, thân và chuyển cảnh cùng nhau trong một lớp duy nhất (không chồng override, không `display:none` để dọn). Chủ dự án xem bản chạy thật rồi mới mở mẫu kế. Thứ tự ưu tiên: mẫu có ảnh vật liệu thật (Mâm Quả, Hộp Nhẫn, Trầu Cau).
3. Thêm ba primitive nhỏ vào engine, không cần ảnh mới: kiểu mở (tách đôi, vén rèm, quét ngang), lớp ánh sáng kèm hạt và viền tối, zoom chậm cho ảnh đôi. Đều có bản lite.
4. Thánh Đường: cứu một lần theo một ý (cửa vòm đá thật lộ ảnh đôi); không đạt thì bỏ. Bỏ nghĩa là chỉ ẩn khỏi trang chọn mẫu (`FEATURED`, chủ đề) và giữ package để thiệp đã bán còn mở được; cập nhật số 22 ở test và docs từ một nguồn.
5. Giới hạn đã biết: repo không có công cụ sinh ảnh; "sang" bị chặn ở mức tranh vẽ bằng script. Năm mẫu không có ảnh vật liệu (Song Hỷ, Hỷ Khối, Giờ Lành, Ngọc Bích, Khăn Voan) cần đổi khái niệm sang chữ hoặc canvas thay vì vẽ thêm.
6. Bản sao lưu toàn bộ thay đổi chưa commit ngày 14/12 nằm ngoài repo; các khối override trên mẫu chưa duyệt sẽ được hoàn tác từng mẫu khi mẫu đó được làm lại.
