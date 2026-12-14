# Remake 22 mẫu Claude, đợt 6: bỏ "khung xương chung", làm theo 3 bậc giá

> **Lịch sử:** dùng [kế hoạch remake hiện hành](remake-22-mau.md) từ quyết định 14/12/2026; không tự đổi giá/phân khúc theo bản đề xuất này.

> Viết 11/12/2026 sau buổi hỏi đáp với chủ dự án. Đây là kế hoạch, chưa có mẫu nào được sửa theo nó.

## 1. Chẩn đoán: vì sao năm đợt "khử AI-slop" trước vẫn còn slop

Nhìn 22 poster đặt cạnh nhau (bìa 390x844), chủ dự án chỉ ra hai điểm. Soát thêm cho thấy điểm thứ ba.

1. **Cùng một khung xương.** Cả 22 bìa đều: nhãn chữ hoa giãn rộng "THIỆP MỜI CƯỚI" -> tên đôi serif nghiêng -> một vật minh hoạ giữa bìa -> hộp trắng/ngà "Trân trọng kính mời / Khách mời / Tiệc cưới lúc..." -> nút "Mở thiệp" -> "Xem thiệp ngay". Đổi vật và đổi màu không đổi được cảm giác "cùng một cái máy in ra".
2. **Vật thể bóng, kiểu render.** Tráp, đĩa, hộp nhẫn, cổng, đồng hồ mặt trời: gradient mượt, bóng đổ và viền sáng quá hoàn hảo, như đồ chơi 3D. Các đợt trước chỉ giảm độ bão hoà và độ sáng của tệp webp, tức là sơn lại cùng một bức tranh.
3. **Những thứ chủ dự án không chọn nhưng cũng là dấu hiệu** (cần xác nhận bằng ảnh toàn trang, chưa kiểm hết bằng mã):
   - Bảng màu lặp: đỏ sậm/xanh lục/xanh navy + nhũ vàng; mỗi mẫu "3 bảng màu" thực chất là 3 lần đổi màu.
   - Tên giả "Nhật Minh & Thanh Trúc" cùng kiểu chữ Cormorant/Playfair nghiêng ở hầu hết mẫu.
   - Hoa trắng góc khung, viền chỉ đôi, vignette, đối xứng tuyệt đối ở mọi bìa.
   - Câu chữ bìa gần như giống nhau ("Trân trọng kính mời" ở mọi `theme.js`).
   - Sửa lẻ từng thuộc tính (đổi font, hạ bão hoà, bỏ sparkle) không chạm tới cấu trúc nên lần nào cũng "xong" mà nhìn vẫn thế.

Kết luận: phải đổi **cấu trúc bìa, cách dùng hình và bảng màu**, không đổi thêm lớp sơn.

## 2. Ba bậc giá đã có sẵn trong mã (`theme.tier`)

| Bậc | Hiện có | Ngôn ngữ thiết kế mới |
|---|---|---|
| `basic` | 6 mẫu (`themes-standard`, `standard-kit`) | **A. Giấy in thật, tiết chế** và **C. Ảnh cưới làm trung tâm**. Gần như không vật minh hoạ; chữ là nhân vật chính. Ngoài phạm vi đợt này, dùng làm mốc đối chiếu. |
| `premium` | 17 mẫu | Mỗi mẫu chọn **một** trong A, B, C (bảng 3). Chuyển động vừa phải, một khoảnh khắc chữ ký. |
| `signature` | 5 mẫu (`hop-nhan`, `khan-voan`, `son-mai`, `thap-ly`, `theu-tay`) | **D. Vật liệu giàu, nhưng như chất liệu thật chụp lại**: có chiều sâu, hạt, lệch và lỗi nhỏ của đồ thủ công. Mỗi mẫu một bố cục bìa riêng. |

Bốn hướng chủ dự án đều muốn dùng: A giấy in thật tiết chế; B dân gian Việt thủ công (khắc gỗ, Đông Hồ, gouache/risograph, bảng màu hạn chế, nét lệch tay); C ảnh cưới làm trung tâm, chữ kiểu tạp chí; D giữ vật liệu giàu nhưng tinh lại.

## 3. Phân hướng đề xuất cho 22 mẫu (có thể đổi sau khi xem pilot)

| Hướng | Mẫu |
|---|---|
| A giấy in | `phong-thu`, `ngoc-bich`, `thiep-noi`, `gio-lanh` |
| B dân gian thủ công | `la-dua`, `trau-cau`, `dam-sen`, `hoa-giay`, `duong-ruoc-dau`, `men-lam`, `cua-dong-duong` |
| C ảnh làm trung tâm | `bien-som`, `vuon-trang`, `thanh-duong` |
| D vật liệu giàu (signature) | `hop-nhan`, `khan-voan`, `son-mai`, `thap-ly`, `theu-tay` |
| Đỏ truyền thống, cần chọn A hay D | `mam-qua`, `hy-khoi`, `song-hy` |

## 4. Quy tắc phá khung xương (áp cho mọi mẫu)

1. **Mỗi mẫu một "ngữ pháp bìa" riêng**: tên đôi đặt ở đâu, vật chính ở đâu, nút mở là gì. Hai mẫu không được trùng thứ tự khối. Không mẫu nào được dùng lại chuỗi "nhãn caps -> tên -> vật -> hộp thông tin -> nút".
2. **Bỏ hộp trắng "Trân trọng kính mời" dưới bìa**. Lời mời và tên khách chuyển vào chính vật chữ ký (mặt phong bì, tờ giấy, khung thêu...) hoặc xuống màn sau.
3. **Nhãn chữ hoa giãn rộng chỉ giữ khi chất liệu có thật** (con dấu, tem, nhãn in), không làm "eyebrow" mặc định.
4. **Tối đa một vật chính, một điểm nhấn màu.** Bảng màu chọn theo chất liệu của mẫu, không theo bộ "đỏ/lục/navy + vàng". Ba bảng màu phải khác nhau về giá trị sáng tối và độ ấm, không chỉ đổi hue.
5. **Chữ**: mỗi mẫu một cặp font chọn theo chất liệu (chữ khắc gỗ, chữ in typewriter, chữ sans kiểu tạp chí, serif chữ in sách). Hết Cormorant/Playfair nghiêng làm mặc định. Subset `vietnamese` bắt buộc, thân >= 16px, nhãn >= 13px.
6. **Hình vật chính**: ưu tiên SVG/hình vẽ phẳng có nét in, hạt giấy, lệch màu; không gradient bóng và không viền sáng. Tệp `art/*.webp` cũ chỉ giữ khi đã qua phép thử "đặt cạnh ảnh chụp đồ thật còn ra đồ chơi không".
7. **Bất đối xứng có chủ đích** ở ít nhất một nửa số mẫu (tên lệch trái, vật cắt mép màn hình).
8. Giữ nguyên hợp đồng engine: `gateMs`, `data-skip`, `?tier=lite`, nút ✦, `prefers-reduced-motion`, 3 bảng màu, báo hỷ, mỗi ảnh một chỗ, 320/390/1440.

## 5. Kiểm "AI-slop" trước khi báo xong một mẫu (thêm vào rubric 4 tiêu chí)

- Che nhãn tên mẫu, đặt 6 bìa cạnh nhau ở 390x844: bìa này có đổi được chỗ với bìa khác mà không ai nhận ra không? Nếu có, chưa đạt.
- Phóng 200% vào vật chính: còn thấy gradient mượt, viền sáng, bóng đều thì chưa đạt.
- Đọc to mọi chữ trên bìa: câu nào có thể dán vào mẫu khác mà vẫn đúng thì viết lại.
- Chụp ảnh toàn trang (không chỉ bìa) ở 3 cỡ màn; xem phần giữa và cuối, nơi khối dùng chung (`rsvpForm`, `wishForm`, `countdown`) dễ lộ trần.

## 6. Cách làm

1. **Pilot 3 mẫu**, mỗi mẫu một hướng: `phong-thu` (A), `la-dua` (B), `hop-nhan` (D signature). Chụp ảnh trước/sau ở 390x844 và 1440x900 để chủ dự án duyệt.
2. Chốt hệ (font, bảng màu, ngữ pháp bìa, bộ SVG) từ phản hồi, rồi làm 19 mẫu còn lại theo từng nhóm hướng, commit theo nhóm.
3. Thay đổi dang dở ở `bien-som` (kiểu "Coastal Resort Editorial": nhãn caps, nút vuông chữ hoa, Playfair) **không dùng làm nền**; làm lại từ đầu theo hướng C khi tới lượt.
4. Sau mỗi nhóm: `npm test`, `lint`, `typecheck`, chụp lại poster `apps/web/public/posters/`, `smoke.mjs`.

## 7. Câu hỏi còn mở
- Có muốn đổi cả tên đôi demo ("Nhật Minh & Thanh Trúc") và ngày demo để poster đỡ giống nhau không?
- Hạ bậc hay nâng bậc mẫu nào sau remake (ví dụ `song-hy` về `basic`) thì chủ dự án quyết, vì liên quan giá bán.
