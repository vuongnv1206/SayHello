# Remake 22 mẫu Claude, bản 3: làm sâu từng mẫu, vẽ mới toàn bộ tranh chủ đạo

> **Lịch sử:** từ 14/12/2026 dùng [kế hoạch hiện hành](remake-22-mau.md). Chủ dự án chốt đủ 22 mẫu gồm Ngọc Bích, được đổi bố cục/cách mở và duyệt ba pilot trước khi mở rộng. Các yêu cầu trái quyết định này bên dưới không còn áp dụng.

> Viết 11/12/2026 sau khi quét mã 22 mẫu trong `packages/themes/` và soi từng poster trong `apps/web/public/posters/`.
> Thay cho `remake-22-mau-v2.md` ở hai điểm: (1) không đổi ý tưởng, chất liệu, moment và bố cục riêng của mẫu, chỉ làm lại cách thể hiện; (2) không làm theo đợt hàng loạt, mỗi lần một mẫu, làm tới nơi.
> Đây là kế hoạch, chưa mẫu nào được sửa theo nó.

## 1. Giữ gì, làm lại gì

**Giữ nguyên ở cả 22 mẫu:** ý tưởng, chất liệu gốc, khoảnh khắc mở thiệp (`moment`), mạch chuyện dọc thiệp, việc khách tự tay làm, hợp đồng engine (`gateMs`, `data-skip`, `?tier=lite`, nút ✦, báo hỷ, 3 bảng màu, mỗi ảnh một chỗ).

**Làm lại:** tranh chủ đạo (vẽ mới từ đầu, không sơn lại tệp cũ), lớp trang trí quanh nó, màu, chữ, và lượng chuyển động.

## 2. Chẩn đoán từ poster và mã

Vì sao nhìn "ảo, màu mè, cringe" dù ý tưởng đúng:

1. **Vật chính là đồ render, không phải đồ thật.** Tráp (`mam-qua`), cơi trầu (`trau-cau`), hộp nhẫn (`hop-nhan`), nơ (`thap-ly`), lồng đèn (`hy-khoi`, `song-hy`): khối bóng mượt, viền sáng đều, đối xứng tuyệt đối. Nguồn gốc là cách vẽ: canvas sinh tự động trong `tools/hinh.mjs` hoặc CSS gradient thuần (`gio-lanh` 85 gradient, 0 tệp tranh; `dam-sen` 58; `hy-khoi` 43).
2. **Vầng sáng sau mọi thứ.** Vòng chấm vàng phát sáng sau tráp, quầng sáng sau cổng vườn, hào quang quanh hộp nhẫn, 23 `text-shadow` ở `dam-sen`. Đây là dấu "ảo" rõ nhất.
3. **Nhũ vàng ở khắp nơi.** Chữ vàng chuyển sắc, nút vàng chuyển sắc, viền vàng, con dấu vàng. Vàng dùng cho mọi thứ nên không còn sang.
4. **Một bộ đạo cụ dùng chung.** Cụm hồng giấy trắng xuất hiện ở 7 bìa (`phong-thu`, `vuon-trang`, `thap-ly`, `khan-voan`, `hop-nhan`, `thanh-duong`, `cua-dong-duong`). Huy hiệu 囍 tròn đóng lên 12 bìa. Con dấu răng cưa vàng gần như y hệt ở `hy-khoi`, `song-hy`, `son-mai`. Nhãn nổi "Chạm để mở" dán đè lên vật ở 9 bìa.
5. **Nền là giấy dán tường.** Hoạ tiết mây, đồng tiền, lá lặp đều phía sau (`duong-ruoc-dau`, `song-hy`, `vuon-trang`, `trau-cau`, `mam-qua`).
6. **Màu chói hoặc lạnh.** `la-dua` xanh lá neon với xanh hồ bơi; `bien-som` ngọc lam bão hoà; `thanh-duong` xám xanh lạnh; `khan-voan` hồng chồng hồng; `hop-nhan` nền bạc phếch. Màu thiệp cưới phải ấm và đậm đà.
7. **Một kiểu chữ.** Cormorant Garamond nghiêng ở khoảng 77 khai báo, Playfair 20; nhãn chữ hoa giãn rộng "THIỆP MỜI CƯỚI" ở 20/22 bìa.
8. **Chuyển động thừa.** 20/22 mẫu rải 9 đến 16 cánh hoa rơi liên tục; `phong-thu` 54 keyframes, `mam-qua` 48; `la-dua` 17 hoạt ảnh lặp vô hạn. Cái gì cũng động nên moment chính bị chìm.
9. **Bìa na ná nhau theo nhóm.** Bộ đỏ vàng 囍 (`hy-khoi`, `song-hy`, `gio-lanh`, `duong-ruoc-dau`) và bộ cửa/cổng chính diện (`vuon-trang`, `cua-dong-duong`, `thanh-duong`, `hoa-giay`, `la-dua`, `bien-som`) đổi chỗ cho nhau khó nhận ra.

**Gốc rễ nằm trong tài liệu của chính dự án.** `docs/HOC-THIET-KE.md` mục 3 yêu cầu mỗi vật phải có "gradient, bóng đổ, viền sáng, vầng sáng, hoa góc, hàng trăm chi tiết lệch ngẫu nhiên", mục 6 yêu cầu "lúc nào cũng có thứ đang sống". Đó chính là công thức ra slop. Năm đợt khử slop trước chỉ hạ bão hoà trên cùng bức tranh nên không đổi được gì (bản thử `Claude outputs/mam-qua-covers.png`, `dam-sen-covers2.png` hôm nay cũng vậy: vẫn tranh cũ). **Phải sửa hai mục này trước khi làm mẫu đầu tiên**, nếu không mẫu nào làm lại cũng trượt về chỗ cũ.

## 3. Chuẩn tranh mới (áp cho mọi mẫu)

1. **Mỗi mẫu một chất vẽ**, chọn theo chất liệu của chính nó (bảng mục 5). Không dùng chung một phong cách cho cả 22.
2. **Vẽ như người vẽ, không như máy dựng**: nét có đậm nhạt, hình hơi lệch, màu loang không đều, có chỗ bỏ lửng. Ánh sáng từ một hướng, bóng đổ có hình, không viền sáng quanh vật.
3. **Không vầng sáng, không lấp lánh, không chữ vàng chuyển sắc.** Vàng chỉ dùng ở chỗ vật thật có vàng (thếp vàng trên cổng, chỉ kim tuyến, nhẫn), và là vàng lá có vết, không phải gradient.
4. **Mỗi mẫu tự vẽ hoa lá của mình**, đúng loài của chủ đề (sen, hoa giấy, hoa cau, hồng leo). Bỏ hẳn cụm hồng giấy dùng chung.
5. **囍 chỉ xuất hiện ở dạng vật thật của mẫu đó**: giấy cắt, chạm gỗ, thêu, vẽ men. Không còn huy hiệu tròn đóng lên.
6. **Nền là bề mặt thật** (giấy dó, lụa, vôi tường, gỗ, vải lanh) có thớ, thay cho hoạ tiết lặp.
7. **Màu ấm và đậm**, mỗi mẫu một màu chủ, một màu nhấn. Ba bảng màu khác nhau về sáng tối và độ ấm, mỗi bảng có tranh riêng chứ không đổi hue.
8. **Chữ theo chất liệu**: mỗi mẫu một cặp phông riêng, có subset `vietnamese`. Cormorant nghiêng không còn là mặc định. Nhãn chữ hoa giãn rộng chỉ giữ khi nó là chữ in trên vật.
9. **Lời nhắc thao tác** ("Chạm để mở") là một dòng chữ nhỏ dưới vật, không phải hộp dán đè lên tranh.
10. **Chuyển động: một moment chính, còn lại gần như đứng yên.** Hoa rơi mặc định tắt, chỉ bật ở mẫu mà nó thuộc về chuyện (hoa giấy rụng ở `hoa-giay`, cánh sen ở `dam-sen`), tối đa 4 đến 5 cánh.

## 4. Quy trình làm sâu một mẫu

Mỗi mẫu đi đủ 6 bước, có hai lần chủ dự án duyệt. Không mở mẫu thứ hai khi mẫu đang làm chưa xong.

| Bước | Việc | Kết quả |
|---|---|---|
| 1. Bản thiết kế | Một trang: giữ gì, bỏ gì; chất vẽ; bảng màu (5 màu, có mã); cặp phông; phác bố cục bìa và 2 màn trong; danh sách tranh phải vẽ | `docs/de-xuat/mau/<id>.md` |
| 2. Tranh chủ đạo | Vẽ mới vật chính và các lớp tách (để moment còn chạy được), cả 3 bảng màu. Soi ở 200% | **Duyệt lần 1**: chỉ xem tranh, chưa có mã |
| 3. Bìa | Dựng bìa với tranh mới, chữ mới; bỏ hộp trắng, vầng sáng, nhãn dán | Ảnh 390×844, 320×568, 1440×900 |
| 4. Các màn trong | Vẽ lại hình phụ cùng nét với tranh chính; các khối chung (hồi âm, lời chúc, đếm ngược, lịch) mặc đúng chất của mẫu | Ảnh toàn trang |
| 5. Chuyển động | Giữ moment, cắt phần thừa; kiểm bản `lite` và `prefers-reduced-motion` | Khung hình 350/800/1300/2000ms |
| 6. Kiểm và chốt | Contract test, `preview-theme`, chụp lại poster, ảnh trước/sau đặt cạnh nhau | **Duyệt lần 2**, rồi commit riêng mẫu đó |

Tiêu chí xong một mẫu (thêm vào rubric 4 tiêu chí hiện có):
- Phóng 200% vào vật chính không còn gradient mượt, viền sáng, bóng đều.
- Đặt cạnh ảnh chụp đồ thật cùng loại không ra đồ chơi.
- Che tên mẫu, đặt cạnh các mẫu cùng nhóm (mục 6) không đổi chỗ được.
- Không còn món nào trong danh sách đạo cụ dùng chung ở mục 2.4.
- Đếm hoạt ảnh lặp vô hạn: chỉ còn những cái có lý do ghi trong bản thiết kế.

## 5. Từng mẫu: giữ gì, lỗi gì, vẽ mới ra sao

| Mẫu | Giữ (moment) | Lỗi thấy trên poster | Tranh mới |
|---|---|---|---|
| `mam-qua` | Kéo khăn mở tráp, trầu cau dâng lên | Tráp như đồ chơi 3D, vòng chấm phát sáng, cụm hoa clip-art, nền xanh hoạ tiết | Gouache trên giấy dó đỏ (bảng màu đã duyệt): tráp sơn son nhìn hơi từ trên, khăn nhiễu có nếp gấp và tua thật, buồng cau lá trầu cùng một nét; bỏ vòng sáng |
| `dam-sen` | Chạm cho đoá sen nở từng lớp | Sen tô kiểu airbrush, đĩa trắng chứa tên, hộp trắng đáy, liễu và viền góc | Màu nước trên lụa: sen có cánh úa, lá rách mép, mặt nước chỉ vài nét; tên đặt trên khoảng sương trống; cánh sen 3D lấy vân từ tranh mới |
| `hop-nhan` | Bật nắp hộp nhung, bàn thợ kim hoàn | Hộp phẳng vẽ CSS, hào quang, hồng giấy, nền bạc | Tĩnh vật theo moodboard: hộp nhung thấy sợi, bản lề đồng xỉn, đặt trên lụa mauve có nếp; nhẫn vàng là chỗ duy nhất có ánh kim |
| `phong-thu` | Bẻ dấu sáp, rút thiệp | Bố cục gốc đã ổn. Còn: hồng giấy dùng chung, sáp và ruy băng quá bóng, 54 keyframes | Nhẹ tay nhất: giữ bố cục, vẽ lại riêng hoa (cẩm tú cầu, thanh liễu ép khô), sáp có vết nứt, cắt chuyển động |
| `hy-khoi` | Mở cổng son thếp vàng | Cổng vector phẳng, con dấu răng cưa trùng `song-hy`, lồng đèn clip-art | Cổng gỗ thật: vân gỗ dưới lớp sơn son, đinh đồng, thếp vàng mòn ở mép; chữ hỷ chạm trên hai cánh; bỏ lồng đèn |
| `song-hy` | Tách tấm thiệp đỏ làm đôi | Đỏ phẳng, con dấu vàng, hoạ tiết đồng tiền; gần trùng `hy-khoi` | Giấy cắt: chữ song hỷ cắt giấy đỏ đặt trên giấy điều, thấy mép cắt và bóng giấy; tách đôi theo đường cắt |
| `gio-lanh` | Xoay mở đĩa mặt trời, cung giờ | Đĩa vàng toàn gradient CSS, hạc và mây dán | Nhật quỹ đồng khắc: nét khắc, vàng lá có vết rạn, hạc khắc chìm; toàn bộ thay CSS bằng tranh |
| `duong-ruoc-dau` | Bản đồ bung nếp, xe hoa chạy | Bìa là cuốn sổ đỏ tua rua, không thấy bản đồ; nền mây lặp | Bìa chính là tấm bản đồ gấp buộc dây tơ; bản đồ vẽ mực và màu nước kiểu bản đồ minh hoạ tay |
| `son-mai` | Mài sơn hiện tranh | Con dấu răng cưa lần ba, nền khói nâu đục | Sơn mài thật: nền then, hạc cẩn vỏ trứng, trăng thếp vàng lá, son; lớp mài có vệt tay |
| `vuon-trang` | Cổng vườn sắt mở | Quầng sáng sau cổng, hồng giấy, nền lá lặp | Bút mực và màu nước: sắt uốn có chỗ tróc sơn, hồng leo vẽ kiểu thực vật, sau cổng thấp thoáng vườn thay cho ánh sáng |
| `cua-dong-duong` | Gạt then, mở cửa lá sách | Khá nhất nhóm cửa. Còn: hộp trắng đáy, bó hồng giấy | Tường vôi vàng loang, cửa lá sách tróc sơn, gạch bông; đổ bóng lá thật qua một hướng nắng |
| `hoa-giay` | Kéo cửa hiên, hoa giấy leo dọc thiệp | Hoa đều như dập khuôn, nền be nhạt | Vàng Hội An đậm, mái ngói âm dương, hoa giấy vẽ thưa dày tự nhiên, có cánh rụng |
| `thanh-duong` | Mở cửa thánh đường, chuông, bồ câu | Tông xám xanh lạnh, nhà thờ như mô hình | Mặt tiền đá trong nắng chiều ấm, kính màu là điểm màu duy nhất, bồ câu vẽ nét |
| `la-dua` | Vén rèm lá dừa, ghe trôi theo rạch | Xanh neon, nước xanh hồ bơi, phong cảnh hoạt hình | Gouache miền Tây: lá dừa non vàng chanh trầm, nước phù sa, cổng đan thấy từng nan; bớt chi tiết |
| `bien-som` | Sóng trào, vẽ lên cát | Ngọc lam chói; bản dang dở "resort editorial" trong working tree bỏ | Màu nước biển sớm tông ấm: cát, hồng đào, xanh ngọc trầm; cổng hoa mộc, ít hoa |
| `trau-cau` | Mở cơi trầu, têm trầu | Cơi trầu 3D bóng, nền hoạ tiết lá | Tĩnh vật gouache: cơi sơn khảm, lá trầu têm cánh phượng, buồng cau, bình vôi |
| `men-lam` | Xoay đĩa, nét lam loang | Khá. Đĩa quá hoàn hảo, nền navy phẳng | Nét bút lông đậm nhạt, men rạn, vành đĩa hơi méo; đặt trên mặt gỗ hoặc vải |
| `theu-tay` | Kéo kim, hoa thêu hiện | Khá. Hoa là hình vẽ số, vải phẳng | Mũi thêu thấy từng sợi chỉ, vải lanh có thớ, khung gỗ có vân |
| `thap-ly` | Tháo nơ, rót tháp ly | Nơ satin 3D, thiệp vàng art-deco | Thiệp in letterpress, nơ lụa có nếp; tháp ly vẽ nét khắc |
| `khan-voan` | Vén voan cưới | Hồng chồng hồng, dây ngọc trai, viền đăng-ten | Voan tulle ngà ấm, một dải ren Chantilly ở mép, một màu nhấn; bỏ ngọc trai |
| `thiep-noi` | Lật bìa, cảnh dựng nổi | Mẫu đang tốt. Hoa hai góc khác nét với sách | Nhẹ tay: vẽ lại hoa và phố cùng một nét giấy cắt |
| `ngoc-bich` | (mẫu tham khảo, không mạch chuyện) | Ngoài phạm vi như đã chốt | Để sau cùng, nếu làm |

## 6. Thứ tự

Một mẫu một lần. Nhóm lại để các mẫu dễ lẫn được làm liền nhau và tách bạch hẳn.

1. **Mở đầu, chốt quy trình:** `mam-qua` (đã có hướng màu duyệt), rồi `dam-sen`, `hop-nhan`.
2. **Bộ đỏ:** `hy-khoi`, `song-hy`, `gio-lanh`, `son-mai`, `duong-ruoc-dau`.
3. **Bộ cửa và cảnh:** `vuon-trang`, `cua-dong-duong`, `hoa-giay`, `thanh-duong`, `la-dua`, `bien-som`.
4. **Bộ đồ thủ công:** `trau-cau`, `men-lam`, `theu-tay`, `thap-ly`, `khan-voan`.
5. **Nhẹ tay:** `phong-thu`, `thiep-noi`.

Trước mẫu đầu tiên:
- Sửa `docs/HOC-THIET-KE.md` mục 3 và 6, `docs/TEMPLATES-AND-TOPICS.md` mục 3.1 theo chuẩn ở mục 3 trên.
- Quyết phần đang dang dở trong working tree (`bien-som`, `dam-sen`, `mam-qua`, `phong-thu` đang sửa chưa commit): giữ hay bỏ.
- Đổi tên đôi và ngày demo cho khác nhau giữa các mẫu (hiện 19 bìa cùng "Nhật Minh & Thanh Trúc").

## 7. Việc cần chủ dự án quyết

**Tranh chủ đạo vẽ bằng gì.** Đây là quyết định lớn nhất vì nó định trần chất lượng.
- Claude vẽ bằng mã (SVG, canvas): làm tốt tranh minh hoạ có nét (gouache phẳng, khắc gỗ, giấy cắt, bút mực), tách lớp và chuyển động dễ. Không ra được chất ảnh tĩnh vật như moodboard.
- Tranh từ công cụ tạo ảnh hoặc hoạ sĩ: ra được chất tranh vẽ tay và tĩnh vật. Claude viết đề bài từng bức, tách lớp, ghép vào mẫu.
- Ảnh chụp thật: hợp nhất với `hop-nhan`, `theu-tay`, `men-lam`, `khan-voan`.
Có thể chọn khác nhau theo từng mẫu.
