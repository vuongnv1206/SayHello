# M13 · Stitch · 25/12/2026

## Rà lại bằng Source Inspector

[nguồn] .stitch-rule svg chạy 16 bước trong 1,2 giây sau 200 ms. .timeline-item chạy 9 bước trong 1 giây sau 350 ms. Chuyển nhịp tương ứng sang đường chỉ tiêu đề và đường dọc sự kiện. [đo] Chrome 320/390/1440 mở và cuộn đến cuối, có RSVP. Chưa đo từng mũi chỉ.

## Đối chiếu từng khung · 25/12/2026

[Xitie Stitch](https://xitie.co/demo/stitch/?to=An), Chrome 390 × 844. Tên An dùng cùng phông hệ thống, lấy mẫu ô 8 × 8 trên canvas rồi dựng mũi chéo SVG theo hàng. Đối chiếu tọa độ trong viewBox của cả 208 mũi đều khớp. Mũi mới thu từ 1,7 về 1 trong 280 ms, độ mờ và ma trận khớp 18 mốc. Kim dừng ở mũi vừa khâu. Thả trước 1,8 giây sẽ tháo chỉ.

Đo từ khi thêu xong, dùng Web Animations tua hai bản 0–1900 ms mỗi 1/60 giây. Nút, vòng và đuôi chỉ có độ mờ, ma trận cục bộ trùng cả 115 mốc. Nút xoay quanh (5,12), độ phóng 0 → 3,6 → 2,6. Giữ tên Việt dài hơn giới hạn sáu ký tự của nguồn và khung riêng. Tọa độ mũi phụ thuộc phông trên máy. Các ghi chú về dấu tim bên dưới là bản cũ.

## Từ bìa đến cuối · lượt hoàn thiện sáu mẫu

Đối chiếu nguồn ?to=An và bản Việt ?k=An từ kéo chỉ qua chuyện, album, ngày, trang phục, địa điểm, cào, hồi âm, thêu và hộp kim. Bổ sung giữ 550 ms lật nhãn ngày, hai mặt đổi ở 300 ms rồi hoàn tất sau 600 ms. Trình duyệt Chrome 320, 390, 1440 đã thử giữ 590 ms rồi Enter lật về, mở và đóng ảnh, có 8 ảnh và các ô hồi âm. Chỉnh khung ảnh và chữ thêu, cho lịch nhận hiệu ứng khi vào vùng nhìn thấy. Trên desktop album lặp nhóm sáu ảnh, xử lý riêng đuôi lẻ.

Ở 390 × 844, năm khung ảnh đầu nguồn lần lượt 340×420, 161×161, 161×208, 161×134, 161×196 px. Bản Việt 342×423, 162×162, 162×210, 162×133, 162×198 px. Cào bằng đầu chổi 44 px, đo diện tích 60%. Thử năm nét ngang dài gần hết chiều rộng ở các cao độ 1/6 đến 5/6. Cả hai mở sau nét thứ tư. Đã mở sổ lời chúc, thêu bằng bàn phím, mở hộp và sửa nhịp rơi của đê khâu 900 ms. Giữ dữ liệu lễ và tiện ích Việt. Chưa gửi form, chưa đo mọi khung của nút chỉ cuối, chưa kiểm máy thật.

## Đối chiếu chuyển động và cảm ứng · 25/12/2026

Chrome 390 × 844, [nguồn](https://xitie.co/demo/stitch/?to=An) và bản Việt. Từ (190,420) kéo lên 5 bước đều, nghỉ 75 ms mỗi bước. Kéo 25 px cho 0, 1, 2, 2, 3 mũi rồi trả về 0 khi buông. Kéo 105 px cho 2, 5, 8, 9, 10 mũi ở cả hai bản. Sai lệch lớn nhất tại 10 mẫu là 0 mũi. Đây là mốc thao tác, chưa xác nhận độ trễ từng khung trong lúc di tay.

Giữ thêu 1,8 giây. Ở 700 ms đã thấy kim dao động theo chu kỳ nửa nhịp 180 ms. Tại khoảng 1,9 giây, bản cũ ẩn kim ngay, nay cả hai bản đang rút kim. Sau khi thêu, kim đi sang phải 14 px và lên 24 px, mờ từ 200 đến 700 ms. Khung vải căng lại trong 600 ms sau trễ 100 ms. Nhãn tên đợi 1,5 giây thay vì 160 ms. Kiểm ở khoảng 2,65 giây nhãn còn ẩn và 3,65 giây đã hiện. Dấu tim Việt vẫn thay nút chỉ của nguồn. Chưa đo từng nét thêu và phần cào.

[Bản nguồn](https://xitie.co/demo/stitch/?to=An) · [Demo local](http://127.0.0.1:3000/demo/stitch/?k=An) · [Tạo thiệp](http://127.0.0.1:3000/tao-thiep/?mau=stitch)

Chrome 390 × 844, bìa nguồn có lề chỉ đỏ khoảng 17 px, bốn nhành hoa chữ thập, ngày và tên phía trên chữ cái lớn, chỉ kéo lên ở giữa. Đã thử kéo mở, xem ảnh xếp lệch, lời nhắn dưới lớp cào, hồi âm, giữ thêu tên và mở hộp kim chỉ ở nguồn. Kiểm tra thêm bố cục rộng 1440 px. Nội dung nguồn thay đổi theo lượt xem. Vẽ lại hoa bằng SVG, dệt nền bằng CSS, dùng bộ ảnh có sẵn trong dự án như demo VOWS. Không đưa tài sản nguồn vào ứng dụng.

Bản Việt giữ lịch và hồi âm dễ tìm. Sau lời mời là kỷ niệm, album so le, lịch và hướng dẫn dự tiệc. Có thể nhập riêng lời nhắn để cào hoặc mở ngay, liên hệ và tùy chọn nhận thiệp giấy.

Nhịp tương tác gồm sáu bước. Bìa khép, kéo chỉ lên hoặc chạm, mũi chỉ rút dần, hai vạt tách, nội dung ổn định, cuối trang giữ để thêu tên và mở hộp kim chỉ. Thả tay để tạm dừng rồi giữ tiếp. Canvas lấy mẫu chữ trên lưới và vẽ các mũi chéo. Tên quá dài hoặc khi tắt hiệu ứng dùng chữ tĩnh. [Ảnh kết quả](../../../apps/web/public/creative/stitch-cam-on.webp).

## Đối chiếu trọn lượt trên Chrome 390 × 844

Quan sát từ lúc tải lại, kéo và chạm mở, cuộn từng phần tới hộp kim chỉ. Mẫu gốc thay đổi dữ liệu mỗi lượt. Tất cả ảnh dưới đây chụp từ bản Việt. Ảnh cũ và thông số ở các mục sau là tư liệu lịch sử.

| Đoạn | Thay đổi và cách kiểm |
|---|---|
| [Bìa](review/front.webp) → [rút chỉ](review/opening.webp) | Trước đây kéo 80 px mở ngay và vải nhảy góc. Nay lấy quãng kéo theo chiều cao màn hình, làm mượt theo thời gian 45 ms. Khi thả, tiến độ trên 35% mở từ góc hiện tại. Kéo ngắn rồi thả sẽ khép lại. Chạm, Enter hoặc bỏ qua vẫn dùng được. |
| [Chữ lồng](review/landing.webp) → [ảnh](review/portrait.webp) | Vải xoay 260 ms, tách trong 700 ms, mờ dần. Chữ lồng bay tới góc khung trong lúc vải tách. Viền khâu chữ V và tên vào lần lượt. Giữ trọn ảnh chính trong khung đứng. |
| [Chuyện](review/story.webp) → [album](review/gallery.webp) | Cúc nhỏ, không kéo chỉ quá mốc cuối. Đường chỉ lượn dưới tiêu đề, ảnh lớn mở album, các cặp ảnh nghiêng, nhãn chú thích khi có dữ liệu. |
| [Lịch](review/day.webp) → [trang phục](review/spools.webp) | Ngày cưới trên miếng vải son, ống chỉ hạ lần lượt. Giữ đường dẫn bản đồ theo lễ thay cho bản đồ nhúng của nguồn. |
| [Lời nhắn](review/patch.webp) → [hồi âm](review/reply.webp) | Vải có chỉ viền và chấm hướng dẫn. Thử cào và mở ngay. Nút hồi âm và đường kẻ ô nhập cùng chất liệu, giữ form dùng chung. |
| [Kết](review/finish.webp) → [hộp kim](review/box.webp) | Thử giữ thêu, nhả và mở hộp. Nắp bật, đê khâu hiện cùng lời nhắn. |

Chrome máy tính 320, 390, 1440 px đã kiểm mở, album và thêu tới hết. Ở 390 px đã thử thêm cảm ứng giả lập, kéo ngắn, giữ tay trước khi thả, cào, lite và giảm chuyển động. Một lượt đo rAF trên bản dev có 198 mốc, khoảng cách lớn nhất 30 ms. Chưa đo trên điện thoại thật. Chưa xác nhận các biến thể nguồn, gửi hồi âm, mạng chậm và Safari/Zalo. Không thêm thư viện.

## Mở bìa và kết thiệp · đối chiếu lần hai

Ở 390 × 844, bấm giữa đường chỉ rồi xem từng khung từ 0,21 giây đến khi mở xong. Trang gốc tải GSAP và ScrollTrigger. Mã công khai ở trang điều phối mở, [intro-drag.js](https://xitie.co/shared/intro-drag.js) xử lý kéo và [render.js](https://xitie.co/templates/wedding-stitch/render.js) nối thao tác giữ với tiến độ thêu. Không cần cài thêm thư viện để dựng hai đoạn này.

- Chạm hoặc kéo làm 18 mũi rút từ dưới lên. Hai vạt xoay rồi tách. Đo đích trước khi mở để chữ thu nhỏ về nhãn góc ảnh. Kết thúc sau khoảng 1,5 giây. [Khung mở giữa chừng](review/opening.webp).
- Giữ 1,8 giây, kim chỉ đi theo từng hàng dấu chéo. Kết thúc có dấu son và nhãn tên kèm ngày. SayHello dùng Canvas, kim SVG, dấu tim và lời cảm ơn tiếng Việt. Xem [kết quả](../../../apps/web/public/creative/stitch-cam-on.webp).
- Khác biệt còn lại gồm quỹ đạo kéo, nét thêu theo phông chữ, hình dấu son, thông tin liên hệ và cách mở hộp kim chỉ. Không suy rộng cách làm của Stitch cho tất cả nguồn khác.

## Chuyển động tự diễn ra

Đối chiếu khi tải lại và đọc CSS công khai ở 390 px. Nguồn dùng các bước cắt dần lớp chỉ. Album có nhiều biến thể. Bản Việt chọn ảnh nghiêng lệch nhịp. [Bìa giữa lúc thêu](review/sewing.png).

1. Tải trang → hai nửa viền tiến vào giữa trong 1 giây.
2. Sau 150 ms chữ lồng hiện theo 22 bước, đường khâu dọc đi xuống, hoa góc bắt đầu sau 400 ms.
3. Chạm ngay hoặc kéo → chỉ rút, hai vạt mở. Bỏ qua để vào thẳng.
4. Ảnh chính hạ xuống, viền hiện trong 1,35 giây. Hai tên cách nhau 450 ms.
5. Cuộn → cúc xoay, đường chỉ nối mốc chạy xuống. Album đặt ảnh hai bên cách nhau 130 ms rồi thêu viền. Cuộn lại giữ nguyên.
6. Khung cuối hiện khi vào màn hình, khách có thể giữ để thêu. Tắt hiệu ứng, lite và giảm chuyển động hiển thị nội dung tĩnh.

Chrome 320, 390, 1440 px kiểm giữa chuyển động và cuộn ngược. Đã thử chạm đúp, lite và giảm chuyển động. Chưa kiểm riêng mạng chậm, trở về từ bản đồ hoặc máy thật.

## Ảnh trước đợt chỉnh · 24/12/2026

| Chrome | Bìa | Sau mở |
|---|---|---|
| 320 giảm chuyển động | [Bìa](review/320-gate.jpg) | [Trang](review/320.jpg) |
| 390 kéo lên bằng chuột | [Bìa](review/390-gate.jpg) | [Trang](review/390.jpg) |
| 1440 | [Bìa](review/1440-gate.jpg) | [Trang](review/1440.jpg) |

Xem [kiểm chứng hiện tại](../../../docs/STATUS.md).

## Đo lại nghi thức mở · 25/12/2026

Đọc [trang demo](https://xitie.co/demo/stitch/?to=An), [CSS](https://xitie.co/templates/wedding-stitch/style.css) và [xử lý kéo](https://xitie.co/shared/intro-drag.js). Đo Chrome qua Playwright, lấy mốc 0 ở pointerup sau cú bấm tại giữa chiều ngang, y = 350 px. Mỗi khung đọc tâm chữ, đích, góc và tâm xoay vạt trái. Chỉ dùng thông số để dựng lại, không đưa bundle hay ảnh nguồn vào thiệp.

- Chờ mở, đuôi chỉ đung đưa −5° đến 6° trong chu kỳ 2,8 s rồi dừng khi chạm. Kéo theo 28% chiều cao, lọc 45 ms, ngưỡng mở 0,35. Lấy phần nguyên số mũi đã tháo. Trục xoay đi lên theo từng mũi, bóng vạt mở rộng và đậm dần.
- Khi mở, rút hết 18 mũi trong 260 ms. Hai vạt tách trong 700 ms theo cubic-bezier(.5,0,.3,1). Lớp lót mờ từ 510 đến 1060 ms. Chữ nhấc 8 px, phóng 1,06 lần rồi bay từ 360 đến 1280 ms theo cubic-bezier(.45,0,.25,1). Đỉnh cung ở 32% chặng bay. Bóng tăng rồi tan, nền nhãn hiện trước khi chuyển chữ ở 1500 ms. Dùng CSS và vòng lặp sẵn có. Nguồn dùng transition riêng cho nhịp nhấc, bản Việt gộp vào keyframes.

Tâm chữ (x, y) theo px CSS, mỗi ô ghi nguồn → bản Việt. Lấy khung đầu tiên từ mốc yêu cầu, trễ tối đa 9 ms trong bảng.

| Khung | 0 ms | 650 ms | 1280 ms |
|---|---|---|---|
| 320 × 568 | (160,213) → (160,212) | (93,146) → (94,147) | (74,171) → (76,173) |
| 390 × 844 | (195,329) → (195,330) | (108,176) → (108,176) | (83,176) → (83,176) |
| 1440 × 900 | (720,271) → (720,270) | (966,224) → (966,223) | (1036,226) → (1036,225) |

Ở 390, trước sửa tại 653 ms chữ ở (113,218), trục vạt cố định y = 346 px. Sau sửa trục đi từ 632 đến 430 px như nguồn. Vẫn có lệch khi tăng tốc, nguồn (140,231) tại 507 ms và bản Việt (135,221) tại 506 ms. Ở 1440, chuyển nhãn từ góc ảnh bên trái (279,75) sang cột tên bên phải. Nét chữ, vải và bóng vẫn là bản dựng riêng.

Đã thử kéo lên 20 px rồi thả và kéo 130 px để mở ở ba kích thước trên bản Việt. Kiểm thêm bỏ qua, lite và giảm chuyển động tại 390. Chưa đo đồng bộ các cử chỉ kéo với nguồn, các cảnh sau bìa, tên dài, thiếu ảnh hoặc Safari/Zalo thật trong lượt này. Chờ chủ dự án xem lại.

## Stitch · basic

Mã công khai `stitch`. [Kiểu trình bày](basic/theme.css).

## Kiểm chứng chuyển cấu trúc · 24/12/2026

Chrome desktop, chế độ lite và giảm chuyển động. Ảnh màn hình đầu ở 320, 390 và 1440 px khớp trước và sau chuyển. Chưa xác minh thiết bị thật hoặc chuyển động đầy đủ. [Phạm vi kiểm thử chung](../../../docs/STATUS.md).

## Đối chiếu chuyển động và phần mở rộng

[Tham chiếu M13](https://xitie.co/demo/stitch/?to=%E6%B7%91%E8%8A%AC%E9%98%BF%E5%A7%A8). So đường thêu, thao tác chạm mở, ảnh đóng khung và nhãn thêu ở kết. Giữ chữ Việt và cách cá nhân hóa sẵn có. Lượt này chưa đo lại thao tác kéo dở. Xem [phạm vi kiểm tra chung](../../../docs/STATUS.md#rà-28-mẫu).
