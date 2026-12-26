# Heritage · M03

## Đối chiếu từng khung · 25/12/2026

[Heritage](https://weddingsbyuzair.pk/invitations/demo/heritage/). Engine phát open khi cửa vừa chuyển động. Nay chờ cửa thực sự ẩn rồi mới bắt đầu hiện dòng chữ theo thứ tự và từng tên, bỏ qua thì đi thẳng. Giữ tranh Việt, chuẩn hóa pathLength=1 cho nét cuối, stroke-dashoffset 1 → 0 trong 3,2 s theo cubic-bezier(.4,0,.2,1).

Chrome 390 × 844, so nét đầu có stroke ở cảnh cuối, cùng thời gian tính từ khi nhận lớp hiện. Cả 193 mốc cách nhau 1/60 giây có cùng dashoffset. Cửa trái 109 mốc mỗi kích thước 320/390/1440, lệch góc 0°, lệch mép dưới 0,001 px. Chưa đo từng đường của tranh khác hình, không đổi bảng màu đã chọn.

## Từ bìa đến cuối · lượt hoàn thiện sáu mẫu

Đã cuộn từ cửa đến kết ở 390 px trên nguồn và bản Việt. Theo .rv và .cdn b.tk của nguồn, vào một lần ở ngưỡng 25%, dịch 6vw tối đa 28,8 px, mờ 1 s, dịch 1,1 s, trễ theo bậc 150 ms. Số mới rơi từ −30% trong 500 ms. Giữ tranh, ảnh và các phần dữ liệu Việt, không ép số đoạn bằng nguồn. Đã mở, đóng hộp hồi âm ở 320/390/1440 trên Chrome.

## Đối chiếu chuyển động và cảm ứng · 25/12/2026

[Demo Heritage](https://weddingsbyuzair.pk/invitations/demo/heritage/) dùng bản lề cạnh ngoài. Giữ vòm xanh ngọc, đổi trượt ngang thành xoay Y ±112° trong 1,8 giây, cubic-bezier(.6,.05,.25,1), khung hai cánh rộng tối đa 480 px. Lớp giữa thu còn 70% và mờ khi chạm.

Tua CSS transition cánh trái từ 0 đến 1800 ms, 109 mốc mỗi cỡ 320, 390, 1440 px. Tại 390 px và 900 ms, bề rộng chiếu trước sửa là 195 px. Nguồn và bản mới cùng 50,40 px, góc −75,02°. Sai lệch lớn nhất sau sửa dưới 0,001 px ở bề rộng và mép phải tương đối với cạnh bản lề, góc bằng nhau khi đọc ma trận Chrome. Chỉ đo hình học cánh trái. Tranh, nền và chữ giữ bản Việt.

## Rà chuyển động từng đoạn · 25/12/2026

Nguồn có hai cánh cửa mở 1,8 giây và chữ gợi ý thay đổi độ mờ theo chu kỳ 2,4 giây. Đã chỉnh theo hai thời lượng này, nối nhịp xuất hiện của ảnh với lời mời và giảm biên độ chuyển động khi cuộn qua thư, đếm ngược, lịch, kỷ niệm, album và hồi âm. Đã thử mở và đóng hộp hồi âm. Theo quyết định riêng, giữ cửa vòm xanh ngọc tối giản, số lễ thực tế và tranh mặt nước cuối trang. Các phần mở rộng không có cảnh đối ứng trực tiếp ở nguồn.

Chrome 390 × 844 · [Trong lúc mở](review/motion-open.webp) · [Sau mở](review/motion-hero.webp) · [Album](review/motion-album.webp) · [Hồi âm](review/motion-rsvp.webp) · [Cảm ơn](review/motion-cam-on.webp). Ảnh chụp bản Việt. [Phạm vi kiểm tra và giới hạn](../../../docs/STATUS.md). Các ghi chú dưới đây thuộc lần dựng trước.


## Bản tối giản · 25/12/2026

[Demo](http://127.0.0.1:3000/demo/heritage/) · [Nguồn đã khảo sát](https://weddingsbyuzair.pk/invitations/demo/heritage/) · [Tạo hình của dự án](basic/art.js)

Nguồn có ba nghi lễ kèm mô tả ngắn và hạn hồi âm. Bản Việt theo số lễ thực tế. Bổ sung lời mời cá nhân, bốn mốc kỷ niệm trong demo, chương trình, trang phục, lưu ý và hạn hồi âm khi có dữ liệu. Để khách tra nhanh, vẫn giữ lối tắt tới lịch và hồi âm.

Chủ dự án giữ mẫu để đa dạng phong cách, không chọn kỹ thuật từ nguồn để đưa vào Kho sáng tạo. Đã so bìa giấy ngà thoáng, thẻ giấy nền son và cửa xanh ngọc cùng dữ liệu. Chọn cửa xanh ngọc với một đường vòm và tranh nét mảnh để liên kết bìa với nền lịch. Cửa mở trong 1,1 giây. Ảnh đôi đặt cạnh lời mời ở màn hình rộng, phía trên tên trên điện thoại. Thiếu ảnh bìa thì thu gọn. Lịch ưu tiên ngày giờ, nơi tổ chức và thao tác cho từng lễ. Album dùng tỷ lệ ảnh thật. Giữ toàn cảnh mặt nước ở kết thiệp.

Chrome trên build local đã mở bìa và biểu mẫu hồi âm tại 320 × 568, 390 × 844 và 1440 × 844, các cảnh vừa chiều rộng. Kiểm thêm bỏ qua và mở ảnh trong lite kèm giảm chuyển động. 345 bài kiểm, lint, typecheck và build đạt. Chưa thử gửi thật, Safari iOS hoặc Zalo. Chờ chủ dự án xem lại.

## Lịch sử trước khi tối giản

Ảnh và video cũ trong review ghi lại các vòng thiết kế trước.

Đối chiếu Chrome ở 390 × 844 và 1440 × 900. Nguồn giữ khổ thiệp đứng trên desktop, lịch lễ xanh ngọc và chỉ đường gần hồi âm. Bản Việt giữ bộ cửa son và kiến trúc riêng. Cửa và cột đọc rộng 560 px trên desktop. Lối chỉ đường gần hồi âm dùng lễ chính khi nhóm khách được mời tới lễ đó. Mỗi lễ vẫn có đường dẫn riêng.

Album tám ảnh dùng khung giấy viền kép và trình xem chung. Dữ liệu khách thiếu ảnh thu gọn toàn bộ chương. Hộp hồi âm giữ nội dung khi đổi lựa chọn tham dự. Đã thử bỏ qua bìa, chế độ lite, phóng ảnh và hồi âm trên Chrome ở 320, 390 và 1440 px. Chờ duyệt mỹ thuật, Safari, Zalo và luồng lưu hoặc gửi hồi âm thật.


Đôi cưới chọn mẫu này khi muốn lời mời trang trọng và các buổi lễ dễ phân biệt. Chạm triện tên để mở cửa, xem ngày giờ, chọn bản đồ từng lễ rồi xác nhận tham dự. Mẫu dùng nét vẽ cổng, mái đình và cầu. Chủ thiệp nhập tên và sự kiện tiếng Việt. Các nét vẽ là trang trí, không mô tả địa điểm thực tế.

Đã đối chiếu [bản tham khảo](https://weddingsbyuzair.pk/invitations/demo/heritage/) và bản chạy ở 390 × 844. Cửa mở 1,8 giây. Giấy sáng chuyển sang nền ngọc bích ở lịch lễ rồi trở lại giấy ở hồi âm. Đã mở form thật trong trình duyệt và đến lời cảm ơn. Sau đối chiếu đã tăng khoảng thở giữa các lễ và thêm khung cho phần kết. Nguồn có ba lễ, bản demo Việt có hai. Dùng bản đồ theo từng sự kiện. Chưa xác minh ghi dữ liệu hồi âm lên máy chủ hoặc Safari, Zalo.

## Đối chiếu lại trên Chrome

Ở 390 × 844, lịch lễ của cả hai bản bắt đầu tại 1.792 px. Đổi cửa thẳng thành cửa son lưới quả trám, núm đồng, dời nhịp hiện tên sau lúc cửa bắt đầu tách. Vẽ thêm tháp, mái vòm, cửa sổ và cầu. Hai họ được đặt trong vòm ngày cưới để tận dụng phần giấy trống, tiêu đề đếm ngược vì vậy thấp hơn nguồn 88 px. Demo hai lễ có hồi âm sớm hơn nguồn ba lễ. [Ảnh toàn trang](review/heritage.jpg).

Đã mở bìa, đi tới lịch, mở biểu mẫu ở 320, 390 và 1440 px, không tràn ngang. npm test qua 266 bài và npm run typecheck thành công. Chưa gửi dữ liệu thật. Chưa kiểm tra Safari iOS và Zalo.

## Phát triển mỹ thuật riêng

Chủ dự án muốn phát triển Heritage theo gu riêng vì bản tham khảo còn điểm yếu. Chọn cửa son chạm hoa tám cánh, lưới quả trám và núm đồng thay cho cửa nan thẳng hoặc lưới phẳng. Vòm giấy hai nét và chóp hình thoi. Cầu nhỏ ở lời mời dẫn tới hai mặt đứng khác nhau trong lịch lễ. Dành toàn cảnh có mặt nước cho cuối thiệp để tránh lặp tranh. Đây là kiến trúc trang trí do dự án tự vẽ, không gán cho địa điểm thực. Lễ thứ tư trở đi lặp theo chu kỳ ba tranh.

Đã sửa thành phố hiện quá sớm trong lúc cửa tách. Chrome 320 px giảm chuyển động, 390 và 1440 px chuyển động thường đều mở lịch và biểu mẫu được, không tràn ngang. 266 bài kiểm và typecheck qua. [Năm cảnh](review/heritage-scenes.jpg) · [Toàn trang](review/heritage.jpg).

## Cửa gỗ và cảnh kết bên hồ

Chọn vân mảnh và ánh xiên trên từng cánh cửa. Lần đầu vân đậm thành sọc, giảm độ phủ còn 12–14%. Lưới đổ bóng vào lòng cửa, hoa chạm và núm đồng nổi. Cảnh kết dùng hàng cây, lớp đồi, mặt trời và bóng công trình phản chiếu trên nước. Tên và ngày nằm riêng trên nền giấy. Giữ ảnh gốc của khách trong album. Rút khoảng cách giữa hai lựa chọn hồi âm, nâng độ tương phản nút nổi sau khi phát hiện chữ tối trên nền tối.

Chrome 320 px giảm chuyển động, 390 và 1440 px bình thường đều mở được form, lịch hai lễ, không tràn ngang. 266 bài kiểm và typecheck qua. [Video](review/heritage.mp4) · [Ảnh](review/heritage-scenes.jpg). Chưa thử iPhone, Zalo, gửi dữ liệu thật. Chờ chủ dự án duyệt mỹ thuật.

## Heritage · basic

Mã công khai `heritage`. [Kiểu trình bày](basic/theme.css).

## Kiểm chứng chuyển cấu trúc · 24/12/2026

Chrome desktop, chế độ lite và giảm chuyển động. Ảnh màn hình đầu ở 320, 390 và 1440 px khớp trước và sau chuyển. Chưa xác minh thiết bị thật hoặc chuyển động đầy đủ. [Phạm vi kiểm thử chung](../../../docs/STATUS.md).

## Đối chiếu chuyển động và phần mở rộng

[Tham chiếu M03](https://weddingsbyuzair.pk/invitations/demo/heritage/). Giữ cửa xanh ngọc theo lựa chọn riêng. Đối chiếu nhịp gõ 2,4 giây, mở bản lề và nét vẽ cuối trang. Khung ảnh sau cửa khác bản thư màu kem của nguồn. Xem [phạm vi kiểm tra chung](../../../docs/STATUS.md#rà-28-mẫu).
