# Kế hoạch remake 20 mẫu — bản v4 (15/12/2026)

Thay các bản v1–v3. Căn cứ: lời chủ dự án 15/12 ("quay về chả khác gì chưa remake", "Hộp Nhẫn sửa nát, không liên quan chủ đề", "Giờ Lành đẹp, premium được", "chỉ xứng tầm standard", chọn hướng **điện ảnh theo cuộn**). Chưa thực hiện gì trong tài liệu này cho tới khi chủ dự án duyệt.

## 1. Chẩn đoán: vì sao hai lần remake trước thất bại

| Lần | Làm gì | Hỏng ở đâu |
|---|---|---|
| Polish 9–13/12 | Đổi font, bỏ bóng, đổi màu | Chỉ đổi bề mặt, công thức vẫn một khuôn |
| Pilot 14/12 (Hộp Nhẫn, Mâm Quả, Đầm Sen) | Thay vật chủ đề bằng ảnh + khung chung | **Mất chủ đề**: hộp nhẫn thành khung tròn, mâm quả thành áo dài, sen biến mất. Xấu hơn standard |
| Remake 15/12 (Trầu Cau, Lá Dừa, Vườn Trắng, Thêu Tay) | Bố cục gọn, thêm hành vi cuộn nhỏ | Gọn nhưng "chỉ xứng standard": thiếu chiều sâu, vật liệu, khoảnh khắc điện ảnh |

**Bài học chốt**
1. Vật chủ đề ở bìa là tài sản, **không được bỏ**. Giờ Lành đẹp vì vật (đĩa vàng, hạc, đồng hồ giờ) chi tiết và đúng ý.
2. Remake nghĩa là **vật đó sống suốt thiệp**, không phải chỉ làm lại bìa.
3. Mẫu mới phải thắng bản cũ khi so cạnh nhau, nếu không thì không thay.

## 2. Chuẩn "VIP" cụ thể (kiểm được, không tính cảm giác)

Mỗi mẫu đạt đủ 6 mục mới được trình duyệt:

1. **Bài che tên:** che tên mẫu, nhìn bìa vẫn nói ra được chủ đề (hộp nhẫn, mâm quả, đầm sen...).
2. **Vật chủ đề là hành vi:** vật đó điều khiển được ít nhất hai chỗ sau bìa (tiến độ cuộn, đổi cảnh, mở thẻ).
3. **Bìa nối thẳng vào cảnh đầu:** mở bìa không "bật" sang trang khác; phần tử chung (vật, ánh sáng, ảnh) tiếp diễn qua cảnh đầu ≤ 900 ms.
4. **Một cảnh điện ảnh ghim** (`canhCuon`) có ít nhất ba lớp chuyển theo độ sâu: nền, ảnh đôi, vật/chữ.
5. **Ảnh đôi là vai chính** ở cảnh đầu; ảnh khách thay vào là đẹp ngay (mặc định chỉ là chỗ giữ chỗ).
6. **Không khuôn chung:** thân trang không dùng cùng bộ khung (thẻ + tiêu đề căn trái) với mẫu khác.

Giữ nguyên: ID, dữ liệu, giá, `defineTheme`, token `--sh-*`, 3 bảng màu mỗi mẫu, không tím, không đỏ tràn cảnh, mỗi ảnh một chỗ, lời thiệp thường.

## 3. Việc dùng chung (làm một lần, trước các mẫu)

| Việc | Nội dung | Kiểm |
|---|---|---|
| A. `canhCuon` v2 | Đã có khung ghim và `--cuon`. Thêm: nhiều mốc (`--c1`, `--c2`), lớp song song theo độ sâu, tương thích `?tier=lite` và `prefers-reduced-motion` | Test engine, 60 fps throttle |
| B. Bàn giao bìa → cảnh | Primitive giữ một phần tử chung (vật hoặc ảnh) từ bìa sang cảnh đầu bằng cùng toạ độ, không tạo lại | Mở ≤ 900 ms, `data-skip` |
| C. Ánh sáng và chiều sâu | Dùng lại `anhSang`, `depth25d`, `.sh-dolly`; thêm viền sáng theo con trỏ cho vật | Lite tắt |
| D. Cửa duyệt tự động | Script ghép **trước / sau** cạnh nhau cho từng mẫu ở 390 và 1440, kèm 4 mốc cuộn | Tôi tự xem trước khi gửi bạn |
| E. Mốc an toàn | Mỗi mẫu một nhánh/commit cục bộ trước khi sửa; không ghi đè bản cũ cho tới khi bạn duyệt | Hoàn lại trong một lệnh |

## 4. Từng mẫu: vật giữ lại → hành vi xuyên suốt → cảnh điện ảnh

Điểm hiện tại là tự chấm gắt (10 = VIP, 8+ mới đạt). Cột cuối là việc cụ thể.

### Đợt 1 — Gốc đã tốt, nâng chiều sâu (4 mẫu)
| Mẫu | Điểm | Vật giữ | Hành vi xuyên suốt | Cảnh đầu điện ảnh |
|---|---|---|---|---|
| Giờ Lành | 7 (chuẩn tham chiếu) | Đĩa vàng, hạc, đồng hồ giờ | Kim đồng hồ chạy theo cuộn, dừng đúng giờ lành ở mục lễ | Đĩa vàng xoay chậm lùi ra, lộ ảnh đôi phía sau |
| Hộp Nhẫn | 6 | Hộp nhung xanh, đôi nhẫn | Nhẫn là thanh tiến độ; mỗi mục là một ngăn nhung | Nắp bật, camera tiến vào, đôi nhẫn thành mặt nạ mở ra ảnh cưới |
| Mâm Quả | 6 | Tráp 囍, khăn đỏ | Năm tráp (đã có) làm mốc cuộn | Khăn kéo trượt khỏi tráp lộ ảnh đôi; **giảm đỏ**: nền giấy dó sáng, đỏ chỉ ở khăn |
| Đầm Sen | 6.5 | Sen lớn giữa đầm | Sen nở theo cuộn, sương tan | Sương mờ trên ảnh đôi tan khi búp sen nở; bỏ nút tím |

### Đợt 2 — Vật mạnh, thân trang còn khuôn chung (5 mẫu)
| Mẫu | Điểm | Vật giữ | Hành vi xuyên suốt | Cảnh đầu |
|---|---|---|---|---|
| Phong Thư | 5.5 | Phong bì, sáp niêm, hoa giấy | Thư rút dần ra khi cuộn; mỗi mục là một tờ | Sáp bóc, thư rút lên thành khung ảnh đôi |
| Cửa Đông Dương | 5.5 | Cửa chớp xanh, vòm (nhận ý Hoa Giấy: hoa giấy leo ở khung cửa) | Ánh nắng qua khe chớp đổi theo cuộn | Hai cánh cửa mở, hiên sau cửa chính là ảnh đôi |
| Mên Lam | 5 | Đĩa men lam | Hoa văn men lam vẽ dần theo cuộn | Đĩa **thu nhỏ về một góc**, không che ảnh (bạn không thích hình tròn che cô dâu chú rể) |
| Đường Rước Dâu | 5 | Tập thiệp đỏ, nút thắt | Đoàn rước đi dọc lề theo cuộn | Dây thắt mở, thiệp mở ra thành con đường tới ảnh |
| Hỷ Khối | 5 | Cổng nhà, hai cánh son | Hai cánh cửa khép hờ đã làm; thêm ánh đèn sân đổi theo cuộn | Cửa trượt hẳn, camera đi qua sân vào nhà |

### Đợt 3 — Đã có hành vi riêng, cần nâng vật liệu (5 mẫu)
| Mẫu | Điểm | Vật giữ | Việc |
|---|---|---|---|
| Trầu Cau | 6.5 | Dây trầu, lá | Đã có dây leo + cảnh ghim; thêm lớp lá song song, bìa nối thẳng vào cảnh ghim |
| Lá Dừa | 6 | Thuyền, sóng | Thuyền đi hết thiệp; cảnh ghim đã có; thêm sóng làm chuyển cảnh giữa các mục |
| Vườn Trắng | 6.5 | Giàn hoa, vòm | Hoa leo giàn đã có; thêm lớp sương và vòm mở dần |
| Thêu Tay | 5.5 | Kim chỉ, khung thêu | Mũi chỉ đỏ khâu dần theo cuộn nối các mục; giữ ảnh dọc, bỏ hoa thêu góc |
| Biển Sớm | 6 | Biển, bước chân | Cổng vòm hoa **đổi** thành đường chân trời + sóng quét làm chuyển cảnh; bỏ cổng clip-art |

### Đợt 4 — Yếu, làm lại khái niệm hoặc xoá (4 mẫu, chờ bạn quyết)
| Mẫu | Điểm | Đề xuất |
|---|---|---|
| Thập Lý | 4.5 | Làm lại hẳn: nền xanh ngọc, vòm với vài cành hoa đang trống. Dựng "đường thập lý": con đường dài trải ra theo cuộn, hoa mọc hai bên |
| Sơn Mài | 4 → 5 | Giữ cơ chế mài sơn (đã hay); bìa đen nhũ vàng cần ảnh nền thật, chưa kiểm với ảnh khách |
| Thánh Đường | 2 (đang ẩn) | Khuyến nghị **xoá** (cửa nhà thờ hoạt hình, chữ thập mặc định không hợp mọi cặp) |
| Thiệp Nổi | 4 | Cuốn sách với ngôi nhà nhỏ còn "quê". Làm lại thành **thiệp pop-up thật** (lớp giấy cắt dựng lên khi mở) hoặc xoá |
| Ngọc Bích | 5 | Bìa nền xanh ngọc với vòm: dựng vật chủ đề (ngọc bích) thay vì khung trống |

## 5. Thứ tự và quy trình

Mỗi mẫu một vòng đủ: **brief (palette, font, wireframe, tự phản biện) → dựng → test → so trước/sau → bạn xem bản chạy thật → mới tiếp.** Không mở hai mẫu dở cùng lúc.

1. Bước 0: e2e xanh, chốt mốc cục bộ (E). Việc dùng chung A–D.
2. Đợt 1 làm **hai mẫu đầu để bạn duyệt hướng** (Hộp Nhẫn, Phong Thư). Nếu sai hướng thì dừng trước khi làm tiếp.
3. Sau khi bạn gật: hoàn tất đợt 1, rồi đợt 2, 3. Đợt 4 theo quyết định xoá/làm lại.
4. Mỗi đợt: `npm test`, `lint`, `typecheck`, 14 kiểm tra `preview-theme` cho từng mẫu, e2e đầy đủ, rồi mới chụp poster.

## 6. Cổng kiểm cho mỗi mẫu

- Bài che tên đạt (mục 2.1); ảnh trước/sau cạnh nhau ở 320, 390, 1440.
- Tương phản ≥ 4.5:1, nhãn ≥ 13 px, thân ≥ 16 px, vùng chạm ≥ 44 px; tên dài; ít ảnh; 3 bảng màu; `bao-hy`.
- Mở ≤ 900 ms; `?tier=lite` và `prefers-reduced-motion` vẫn đủ nội dung; nút ✦ tắt được.
- Chỉ push khi bạn duyệt; xem CI Linux sau push (font rộng hơn Windows).

## 7. Điều tôi cam kết không làm

- Không thay vật chủ đề bằng ảnh hoặc khung chung.
- Không đổi nội dung mẫu đã duyệt (Giờ Lành) ngoài nâng cảnh.
- Không dùng công cụ sinh ảnh (theo bạn); chi tiết vật liệu dựng bằng ảnh có sẵn trong mẫu, SVG và CSS.
- Không tự coi "xong" khi chưa được bạn xem bản chạy thật.

## 8. Rủi ro

| Rủi ro | Cách xử lý |
|---|---|
| Không sinh ảnh nên vật liệu khó "thật" | Dùng lại ảnh `art/*.webp` sẵn có, tăng chiều sâu và ánh sáng; chấp nhận một số mẫu nâng vừa, không ép VIP |
| Cảnh ghim làm hỏng 5 giây đầu / tương phản | Đã gặp (thẻ chữ che ngày); luôn chạy `preview-theme` trước e2e |
| Khối lượng lớn, dễ lặp lỗi pilot | Hai mẫu đầu duyệt hướng; bản cũ luôn còn nhánh để hoàn lại |
| Điểm tự chấm lệch gu | Bạn là cổng cuối; bảng điểm chỉ để xếp thứ tự |
