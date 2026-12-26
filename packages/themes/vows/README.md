# M01 · VOWS

## Rà lại bằng Source Inspector

[nguồn] wedding-editorial/fx.js kích hoạt lưới ở top 82%. Mỗi ngày hiện trong 320 ms, cách nhau 16 ms. Tim bắt đầu sớm 150 ms, xoay từ −28° và nảy trong 700 ms. Áp dụng riêng từng tháng, bỏ qua ô trống và thứ. [đo] Chrome 320/390/1440, opacity ngày đầu từ 0 về 1 sau cuộn. Bản Việt dùng tim CSS bọc số thay cho path riêng.

## Đối chiếu từng khung · 25/12/2026

[Xitie case 2](https://xitie.co/demo/?case=2&to=An), Chrome 390 × 844. Tại dấu cuối, khóa góc ngẫu nhiên −5° và lấy lúc xác nhận giữ làm mốc 0. Đối chiếu 34 mốc 0–550 ms ở 60 Hz. Ma trận 2D và độ mờ trùng ở từng mốc. Dấu thu từ 2,1 qua 0,94 lúc 62% rồi về 1. Lời cảm ơn hiện sau 250 ms, dịch 6 px trong 700 ms. Chạm ngắn dưới 250 ms nhắc giữ. Giữ họa tiết của bản Việt và nội dung theo tên khách. Chưa đo từng mảnh giấy ngẫu nhiên.

## Từ bìa đến cuối · lượt hoàn thiện sáu mẫu

Đã cuộn [case 2](https://xitie.co/demo/?case=2&to=An) và bản Việt từ bìa đến dấu cuối ở 390 px. Theo render.js và WK.press, giữ 750 ms, vòng tiến độ chạy quanh dấu, nhả sớm hủy, góc −9° đến −1°, 12 mảnh giấy khi in. Chrome 320/390/1440 xác nhận hủy ở 350 ms, giữ đủ hiện tên khách và hoa đã chọn. Giữ hoa của bản Việt và bố cục theo dữ liệu, không đồng nhất số trang, độ dài lời nhắn hoặc hình con dấu với nguồn.

## Đối chiếu chuyển động và cảm ứng · 25/12/2026

Đưa xử lý touchend của bìa VOWS vào bindCoverPull trong standard-kit để Stitch và Exhibit cũng chặn cú chạm xuyên xuống ảnh sau pointerup. Giữ lựa chọn kéo ngang về trái và hồi giấy riêng của VOWS. Đã kiểm tra mở bằng cảm ứng giả lập, xem [phạm vi kiểm thử](../../../docs/STATUS.md). Không thay đổi các thông số lật giấy trong lượt này.

## Chữ, khung ảnh và thư · 25/12/2026

Đọc [chuyển động Xitie](https://xitie.co/templates/wedding-editorial/fx.js), [dấu sáp](https://xitie.co/templates/wedding-editorial/render.js) và [lớp phủ](https://xitie.co/shared/utils.js). Xác nhận case 2 chạy album mặc định. Phép đo bìa bên dưới chỉ kiểm tên báo và giấy, chưa đánh giá tên đôi cưới hoặc thao tác chạm.

- [Mở bìa](review/motion-names.webp). Chrome cảm ứng từng phát sinh click vào ảnh phía dưới sau pointerup. Đã chặn click tổng hợp. Giấy dùng Web Animations, chữ trên ảnh dùng GSAP qua ctx.lib. Lời mời hiện từ 260 ms, tên từ 410 ms, mỗi ký tự cách 55 ms, lộ từ dưới lên trong 1,15 s. Tách cụm ký tự tiếng Việt bằng Intl.Segmenter, giữ từ khi xuống dòng. Tên dài khiến dấu & và ngày tới muộn hơn nguồn. Khi GSAP chưa sẵn sàng lúc chạm, dùng CSS dự phòng.
- [Album](review/motion-album.webp). Trước đây khung cùng trượt lên. ScrollTrigger mở ảnh đầu nhóm từ khe giữa 6% trong 1,5 s, các ảnh còn lại nới mép 9% trong 1,05 s khi tới 86% màn hình. Dịch ảnh theo cuộn ±3% trên cảm ứng và ±6% trên máy dùng chuột. Giữ trình xem ảnh chung của SayHello.
- [Thư](review/motion-rub.webp). Thay ngưỡng 9 ô bằng nét liên tục 44 px và ngưỡng 60% diện tích. Dấu sáp tự vẽ, chạm gỡ độc lập. Thử một nét ngang còn lớp phủ, gỡ sáp vẫn giữ vệt, chà tiếp thấy thư, giấy nhún và giấy vụn bung nhẹ. Không dùng tài sản trang trí của nguồn.

## Đối chiếu bìa từng khung · 25/12/2026

[Nguồn Xitie case 2](https://xitie.co/demo/?to=An&case=2) · [Mã bìa](basic/cover.js). Kéo lên hoặc sang trái để hé [góc gập](review/motion-drag.webp). Thả ngắn thì góc trở lại trong 600 ms. Khi mở, góc duỗi trong 200 ms. Giấy chia 58/21/21%, xoay quanh cạnh trái đến −118° trong 820 ms, phối cảnh 1300 px tại 50% 42%. Tại 34% hai khớp ngoài gập thêm 13° và 26°, còn 6° và 12° tại 72%, rồi thẳng lại. Vệt sáng, bóng gáy và mặt sau chạy riêng. Chữ trễ 40 ms, bay 800 ms tới vị trí đo trên ảnh. CSS 3D và Web Animations API cho phép điều khiển từng lớp.

Chrome 320×568, 390×844 và 1440×900. Từ giữa ngang, cao 66% màn hình, kéo lên 15,4% chiều cao trong 10 bước, giữ 460 ms. Lấy lúc thả làm 0. Tua từng bước 1000/60 ms làm tròn tới ms và thêm mốc chuyển pha. 58 mốc mỗi cỡ từ 0 đến 820 ms. Sai lệch lớn nhất của tọa độ Y mép trên chữ VOWS lần lượt 0,04 / 0,65 / 0,47 px, dòng nhỏ tối đa 0,05 px. Mép phải tính từ hộp DOM của ba phần giấy trùng tới 0,01 px, kể cả tọa độ ngoài màn hình. Đây là phép đo hình học. Khi lớp chữ nguồn biến mất, kiểm tra chữ trên ảnh bằng mở thật, loại 833 và 840 ms khỏi thống kê.

Ở [328 ms](review/motion-open.webp) trên 390 px, Y nguồn 227,03 px, bản cũ 137,24 px, bản mới 227,27 px. Mép giấy qua 369,5 → 223,5 → 28,9 px tại 200 → 328 → 410 ms. So thêm độ sáng trên hàng y=130 của 29 khung còn giấy rộng trên 20 px, bỏ 5 px hai biên. Chênh lệch tuyệt đối trung bình lớn nhất 16,1/255 tại 383 ms. Bóng và độ sáng chưa trùng hoàn toàn. Ảnh, lời Việt và mã vạch riêng. Đã thử chạm, kéo ngắn rồi vuốt trái, Enter, bỏ qua, lite, giảm chuyển động và tắt ✦ trên Chrome 390 px. Còn kiểm trên Safari iOS và Zalo thật.

## Lần rà toàn trang · 25/12/2026

Các dòng bìa hiện lệch nhịp, ảnh tiến gần nhẹ trong 14 giây. Khi cuộn, đầu mục, ảnh, lịch, địa điểm và phiếu hồi âm hiện theo vùng nhìn. Thử chuyển mốc năm, mở thư, chọn họa tiết và đóng dấu bằng Enter. Vẫn dùng mã vạch riêng, khung ảnh và độ cong giấy xấp xỉ. Địa chỉ dẫn ra bản đồ ngoài.

Chrome 390 × 844 · [Trong lúc mở](review/motion-open.webp) · [Sau mở](review/motion-hero.webp) · [Album](review/motion-album.webp) · [Hồi âm](review/motion-rsvp.webp) · [Cảm ơn](review/motion-cam-on.webp). Ảnh chụp bản Việt. [Phạm vi kiểm tra và giới hạn](../../../docs/STATUS.md). Các ghi chú dưới đây thuộc lần dựng trước.


[Demo tiếng Việt](http://127.0.0.1:3000/demo/vows/?k=An) · [Tạo thiệp](http://127.0.0.1:3000/tao-thiep/?mau=vows) · [Xitie](https://xitie.co/demo/?to=An) · [Case 2](https://xitie.co/demo/?to=An&case=2) · [Kho](../../../docs/san-xuat/KHO.md)

Đã đối chiếu lại ngày 24/12/2026 ở Chrome desktop và mô phỏng điện thoại. Mã công khai `vows`. Hạng `basic`, chủ dự án đã chốt bản chạy. [Mã nguồn](basic/theme.js) · [Bố cục và chuyển động](basic/theme.css) · [Dữ liệu demo](basic/demo.js) · [Kiểm thử](test/contract.test.js). Các ảnh trong thư mục review ghi lại vòng cũ trước khi làm lại desktop.

## Quan sát và lựa chọn

Trang nguồn chọn nội dung khác nhau giữa các lượt. Dùng case 2 để so cùng bố cục ở 390 × 844 và 1440 × 900, từ thao tác lật giấy, khung phóng ảnh đến dấu độc giả. Bản Việt giữ một bộ dữ liệu mẫu, tranh từ kho dự án, chữ Việt và SVG tự dựng. Không nhập ảnh hay mã của Xitie. Cùng một mặt bìa có ba cách đặt nội dung theo dữ liệu, gồm ảnh phủ trang, tách ảnh khỏi tên dài và nền ô liu khi thiếu ảnh.

| Phần | Bản Việt và cách thử |
|---|---|
| Bìa ngoài | Chạm, vuốt lên hoặc lăn chuột. Dải giấy nối theo góc xoay với bóng gáy. Kiểm chữ giữa trang, mã vạch góc phải và nút bỏ qua. Thời gian 820 ms. |
| Bìa ảnh | Tên báo ở giữa phía trên. Tên đôi cưới nằm dưới bên trái trên web, giữa màn hình trên điện thoại. Thông tin nhanh giữ đường tới lịch, chỉ đường và hồi âm. |
| Câu chuyện | Từ 760 px, tiêu đề bám bên trái. Thước năm bám đầu cột phải, đổi khi cuộn và cho chọn năm. Mốc cuối dùng chữ số lớn. Có thể nhập số ảnh cho từng mốc, tính từ 1. Ảnh bìa và kết ưu tiên, sau đó đến mốc đầu chọn ảnh ấy. Kiểm lại khi đổi thứ tự album. |
| Album | Khung đầu, khung lệch bên, ảnh giữa và ảnh tràn trang. Ở desktop đo được chiều rộng 572/398/657/1440 px so với nguồn 571/397/659/1440. Ở 390 px tương ứng 350/228/228/390, hai ảnh giữa chồng mép. Ảnh trượt nhẹ trong cửa sổ khi trình duyệt hỗ trợ. Chạm xem nguyên ảnh bằng engine. Demo có 8 ảnh trong chương và 3 ảnh ở các mốc. |
| Ngày cưới | Gom sự kiện cùng ngày vào một lịch có tim, giữ lọc nhóm khách. Google Calendar, tệp .ics, lịch trình bổ sung và hai gia đình theo dữ liệu. |
| Địa điểm và phụ lục | Mở chỉ đường ngoài trang. Lưu ý cho khách và giấy cào đóng sáp có nút mở ngay. Lời nhắn nằm trong HTML, ai có liên kết đều đọc được. Mẫu cũ có trường trang phục, vẫn đọc được dữ liệu cũ và ẩn phần đó trong demo. |
| Hồi âm | Nền ô liu, mép phiếu đục lỗ, hạn trả lời và câu hỏi thiệp giấy tùy chọn. Dùng chung cách ghi lựa chọn vào ghi chú của Exhibit. Không tự gửi khi khách chỉ chọn câu trả lời. |
| Kết | Lời chúc, cảm ơn, bó hoa, thông tin số báo, chọn một trong năm hình và giữ 650 ms để đóng dấu. Dùng bàn phím hoặc chế độ tĩnh có thể kích hoạt ngay. Liên hệ cuối trang chỉ xuất hiện khi chủ thiệp cung cấp. |

## Kiểm chứng

- Màn hình 320 × 568, 390 × 844 và 1440 × 900. Kiểm tra khung ảnh không tràn ngang, tên dài không ảnh, thước sáu năm, mở ảnh, mở thư và đóng dấu.
- Đã thử lite, giảm chuyển động và công tắc hiệu ứng. Bìa mở trực tiếp khi tắt hiệu ứng. Các mục vẫn đọc được khi không có chuyển động.
- Đã kiểm tra API xem thử và FormData thiệp giấy không gửi thật. Thử 0/1/3/8/15 ảnh trong kiểm thử hợp đồng. Cần kiểm tra tài khoản lưu thật, ảnh khách có chủ thể sát mép, Safari, Zalo và máy yếu trước phát hành.

## Đối chiếu chuyển động và phần mở rộng

[Tham chiếu M01](https://xitie.co/demo/?to=%E6%B7%91%E8%8A%AC%E9%98%BF%E5%A7%A8). Giữ bìa tạp chí, nhịp chữ 700–900 ms và ảnh phóng 14 giây. Đã xem phần vé cuối trang. Inspector quá hạn load ở 1440 px, lượt chạy riêng cuộn được đến kết. Xem [phạm vi kiểm tra chung](../../../docs/STATUS.md#rà-28-mẫu).
