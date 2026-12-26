# M02 · Hiyori B

## Rà lại bằng Source Inspector

[nguồn] .intro-hint dùng blink 2,4 giây với ease-in-out. Đã sửa đường cong mặc định ease của lời nhắc. [đo] Chrome 320/390/1440 có hy-hint ở bìa, tắt ✦ dừng nhịp.

## Đối chiếu từng khung · 25/12/2026

[Hiyori B](https://wedding.knittinghiyori.com/b/). Thay các phần tử CSS bằng Canvas 2D như nguồn. Dùng 9 hoặc 14 cánh, bảng ba màu theo chủ đề, giới hạn mật độ điểm ảnh 2. Khi giảm chuyển động, tắt ✦ hoặc ẩn tab, dừng vòng vẽ. Chuẩn hóa vận tốc theo thời gian lấy 60 Hz làm mốc.

Chrome 390 × 844, cố định giá trị ngẫu nhiên 0,45 và cùng đồng hồ, so thông số ellipse, vị trí, xoay và độ co trên 120 khung liên tiếp. Sai số các hệ số ma trận dưới 1e-12. Đây là phép thử cùng đầu vào, không phải cam kết hai lần mở ngẫu nhiên giống nhau. Đối chiếu 97 khung cửa mỗi kích thước 320/390/1440, lệch mép tối đa 0,016 px. Ghi chú CSS bên dưới là bản cũ.

## Từ bìa đến cuối · lượt hoàn thiện sáu mẫu

Đã cuộn nguồn và bản Việt từ cửa đến lời cảm ơn ở 390 px. Lấy vận tốc cánh hoa từ vòng lặp nguồn ở 60 fps, 7,2–18,2 px/s. Giữ lớp CSS riêng, tách rơi, nghiêng, xoay và gập. Không đồng nhất quỹ đạo ngẫu nhiên với canvas nguồn. Chỉnh tên, nhịp hiện chữ và nét vẽ. Chrome cảm ứng giả lập 320/390/1440 có 9/9/14 cánh, đổi màu, mở và đóng hộp hồi âm được.

## Đối chiếu chuyển động và cảm ứng · 25/12/2026

[Hiyori B](https://wedding.knittinghiyori.com/b/) trượt mỗi cửa 102% bề rộng cánh, mỗi cánh rộng 50,5% màn hình. Giữ 1,6 giây và cubic-bezier(.7,0,.2,1), nhịp lời mời bắt đầu sau 700 ms, gỡ bìa ở 1900 ms.

Tua CSS transition cánh trái từ 0 đến 1600 ms ở Chrome, 97 mốc mỗi cỡ 320, 390, 1440 px. Tại 390 px và 800 ms, mép phải theo trục x từ 71,02 về 69,23 px, nguồn 69,23 px. Sai lệch mép lớn nhất ở desktop từ 14,54 xuống dưới 0,02 px, bề rộng cũng lệch dưới 0,02 px ở cả ba cỡ. Đây là tọa độ hình học gồm cả phần ngoài màn hình. Chưa đo từng cánh hoa hoặc độ trễ từng nét vẽ.

## Rà chuyển động từng đoạn · 25/12/2026

Nguồn Knitting Hiyori B dùng hai cửa trượt 1,6 giây, cánh hoa nhiều màu, nét vẽ và con dấu xuất hiện ở các thời điểm riêng. Giữ hai cửa, đổi nhịp lời mở và tên, thêm nhịp đung đưa của cành, vạch hai bên dấu, luân phiên màu biểu tượng câu chuyện và lịch. Trang phục hiện lần lượt, ảnh album hiện khi cuộn và triện đáp xuống góc phiếu hồi âm. Đã thử đổi màu và mở hộp hồi âm. Bản Việt vẫn ưu tiên ảnh thật của đôi cưới thay cho nhân vật minh họa. Album và sổ lời chúc là phần mở rộng.

Chrome 390 × 844 · [Trong lúc mở](review/motion-open.webp) · [Sau mở](review/motion-hero.webp) · [Album](review/motion-album.webp) · [Hồi âm](review/motion-rsvp.webp) · [Cảm ơn](review/motion-cam-on.webp). Ảnh chụp bản Việt. [Phạm vi kiểm tra và giới hạn](../../../docs/STATUS.md). Các ghi chú dưới đây thuộc lần dựng trước.


Mã công khai `hiyori-b`. Hạng Standard. Chủ dự án đã chốt bản chạy. [Demo](http://127.0.0.1:3000/demo/hiyori-b/) · [Trình tạo](http://127.0.0.1:3000/tao-thiep/?mau=hiyori-b) · [Nguồn Hiyori B](https://wedding.knittinghiyori.com/b/) · [Mã](basic/theme.js) · [CSS](basic/theme.css).

Đối chiếu Chrome tại 1440 × 900 và 390 × 844 từ cửa mở đến lời cảm ơn. Nguồn giữ cột đọc hẹp trên desktop, có cành và cánh hoa ngoài lề, lời mời đứng giữa, triện chữ và bảng đổi bốn màu. Các cảnh gồm ngày cưới, chuyện đôi mình, lịch trình, trang phục, lưu ý, địa điểm, hồi âm và cảm ơn. Nút hồi âm nguồn dẫn ra Google Forms.

- Giữ tranh minh họa có sẵn của SayHello và hai cửa giấy mở 1,6 giây. Thêm nút bỏ qua, khung cửa mảnh và cành cây ngoài cột đọc trên desktop. Ảnh khách dùng mép ảnh nguyên vẹn. Chế độ tĩnh dừng cánh hoa và hiệu ứng mở.
- Bảng đổi màu có vùng chạm 44 px và nằm trên cụm nút dưới màn hình. Cột đọc giữ một trục từ lời mời đến cuối thiệp.
- Bản Việt bổ sung album tám ảnh theo nhịp khung giấy lệch hàng. Chạm xem ảnh gốc qua engine. Ảnh bìa hoặc ảnh kết đã dùng được lọc khỏi album. Khi album trống thì bỏ cảnh.
- Hồi âm dùng một biểu mẫu trong hộp thoại, giữ nội dung khi đổi lựa chọn. Chỉ đường mở bên ngoài. Vẫn đọc được mục trang phục từ dữ liệu cũ. Không thêm trải nghiệm ký tên.
- Cần kiểm Safari, Zalo, ảnh và lưu thiệp bằng tài khoản thật trước phát hành. [Kho kỹ thuật](../../../docs/san-xuat/KHO.md)

## Đối chiếu chuyển động và phần mở rộng

[Tham chiếu M02](https://wedding.knittinghiyori.com/b/). Giữ cửa giấy, lời nhắc 2,4 giây và cành đung đưa 7 giây. Giữ ảnh đôi thay cho minh họa trong khung hoa, kiểm lại cảnh địa điểm và lời kết. Xem [phạm vi kiểm tra chung](../../../docs/STATUS.md#rà-28-mẫu).
