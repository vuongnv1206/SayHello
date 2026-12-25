# M13 · Stitch · 25/12/2026

[Bản nguồn](https://xitie.co/demo/stitch/?to=An) · [Demo local](http://127.0.0.1:3000/demo/stitch/?k=An) · [Tạo thiệp](http://127.0.0.1:3000/tao-thiep/?mau=stitch)

Chrome 390 × 844, bìa nguồn có lề chỉ đỏ khoảng 17 px, bốn nhành hoa chữ thập, ngày và tên phía trên chữ cái lớn, chỉ kéo lên ở giữa. Đã thử kéo mở, xem ảnh xếp lệch, lời nhắn dưới lớp cào, hồi âm, giữ thêu tên và mở hộp kim chỉ ở nguồn. Kiểm tra thêm bố cục rộng 1440 px. Nội dung nguồn thay đổi theo lượt xem. Vẽ lại hoa bằng SVG, dệt nền bằng CSS, dùng bộ ảnh có sẵn trong dự án như demo VOWS. Không đưa tài sản nguồn vào ứng dụng.

Bản Việt giữ lịch và hồi âm dễ tìm. Sau lời mời là kỷ niệm, album so le, lịch và hướng dẫn dự tiệc. Có thể nhập riêng lời nhắn để cào hoặc mở ngay, liên hệ và tùy chọn nhận thiệp giấy.

Nhịp tương tác gồm sáu bước. Bìa khép, kéo chỉ lên hoặc chạm, mũi chỉ rút dần, hai vạt tách, nội dung ổn định, cuối trang giữ để thêu tên và mở hộp kim chỉ. Thả tay để tạm dừng rồi giữ tiếp. Canvas lấy mẫu chữ trên lưới và vẽ các mũi chéo. Tên quá dài hoặc khi tắt hiệu ứng dùng chữ tĩnh. [Ảnh kết quả](../../../apps/web/public/creative/stitch-cam-on.webp).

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

## Stitch · basic

Mã công khai `stitch`. [Kiểu trình bày](basic/theme.css).

## Kiểm chứng chuyển cấu trúc · 24/12/2026

Chrome desktop, chế độ lite và giảm chuyển động. Ảnh màn hình đầu ở 320, 390 và 1440 px khớp trước và sau chuyển. Chưa xác minh thiết bị thật hoặc chuyển động đầy đủ. [Phạm vi kiểm thử chung](../../../docs/STATUS.md).
