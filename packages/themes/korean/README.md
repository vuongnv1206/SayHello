# M16 · Korean · Dấu Sáp

Standard tạm thời. Mã công khai `korean` · [Case 7](https://xitie.co/demo/korean/?to=An&case=7) · [Bố cục và tương tác](basic/theme.js) · [Mỹ thuật](basic/theme.css) · Demo `/demo/korean/?k=An`. Chờ chủ dự án xem ở bước ⑥.

## Căn cứ và chuyển thể

- **Bố cục.** [nguồn] Source Inspector ở 320, 390 và 1440 px, đối chiếu HTML, demo-cases.js và render.js. Xác nhận `data-cover="edge"`. Tháng, ngày và đường kẻ ở trên ảnh thẳng góc. Tên hai phía, dòng chữ Latin, ngày và thứ, đếm ngược, chữ ký. Desktop chia đôi từ 1024 px. Sau đó là bốn mốc, album, lịch tối, màu áo, địa điểm, dặn dò, thư cào, hồi âm và phong bì kết.
- **Chất liệu và chữ.** [nguồn] style.css dùng Xitie Serif, Cormorant Garamond, Noto Sans TC và Great Vibes. [bản Việt] Cormorant Garamond, EB Garamond và Great Vibes từ kho, Noto Sans cho tiếng Việt. Tên co theo độ dài, dòng thứ hai bỏ dấu. Bóng cửa, hạt giấy 280 px đổi 8 bước trong 840 ms và dấu sáp dựng riêng. Không chép ảnh, font riêng hoặc họa tiết nguồn.
- **Mở thư.** [nguồn] dress(), intro-drag.js, letter3d.js và wk-card-seq. Khổ dọc min(76vw, 46svh) × 1,25, khổ ngang min(44vw, 74svh, 672px) × 0,67. [bản Việt] bindCoverPull điều khiển nắp. Bản sao DOM đầu thiệp nằm trong hai lớp cắt ngược chiều. Nắp gập 980 ms từ 140 ms, xuống dưới ở 480 ms, rút và phóng thư từ 600 ms trong 2,2 giây. Three.js qua c.lib uốn lưới nắp, CSS gập dự phòng. Dấu chia hai nửa theo nắp và túi. Mười một vụn sáp rơi trong 550 ms. WebGL dựng mặt dấu có gờ nổi, chữ khắc, lớp phủ bóng và thớ giấy. Nửa dưới khi tách dấu, bụi và bóng cửa sổ dùng CSS. Khi thiếu WebGL, lớp CSS và SVG giữ thao tác kéo.
- **Cuộn.** [nguồn] planBook chia theo tỷ lệ, với từ 7 ảnh thì gom dải trên điện thoại. [bản Việt] 8 ảnh thay vì 6, desktop xếp hàng theo tỷ lệ cộng dồn 1,9. IntersectionObserver hiện ngày bằng mặt nạ trong 1,3 giây, tiêu đề và nội dung sau 300 ms. Ảnh hiện theo đường cắt xiên và chuyển từ sáng nhạt về màu thật. Ô cửa cuối mở theo 46% chiều cao màn hình. Khi mở hết, cuộn ngược vẫn giữ ảnh nguyên vẹn.
- **Tương tác.** Chạm trang đầu rải cánh, chạm “with love” để thấy tên khách. Giữ ảnh demo 550 ms để xem ghi chú, chạm lại để đóng. Ghi chú minh họa chỉ dùng cho demo. Bấm ảnh xem lớn, cào thư hoặc chọn Đọc thư ngay, giữ dấu 900 ms, mở P.S. Ảnh kết nằm trong P.S. Giữ biểu mẫu SayHello, các lễ của hai nhà và lời chúc khi bật. Đóng dấu chỉ là kỷ niệm tại chỗ. Tắt ✦ hoặc giảm chuyển động bỏ hiệu ứng và hiện thư. Không đưa công cụ quảng bá, AR và nhạc demo của nguồn vào thiệp.

## Đối chiếu

[đo] Chromium, cùng mốc sau chạm 620 / 1460 / 2130 ms và sau khi mở. Tọa độ CSS làm tròn của ảnh và dòng tên sau mở trùng nguồn.

| Khung | Ảnh x, y | Rộng × cao | Tên y | Ngày y |
| --- | --- | --- | --- | --- |
| 320 × 568 | 24, 112 | 272 × 320 | 448 | 527 |
| 390 × 844 | 24, 112 | 342 × 572 | 700 | 779 |
| 1440 × 900 | 756, 72 | 540 × 756 | 682 | 804 |

[đo] Kiểm tra từ đầu đến cuối, tên dài không tràn trang, 0/1/3/8/15 ảnh qua renderDocument. Đã thử hủy kéo, mở, bỏ qua, album, cào, giữ ngắn/dài, P.S., tắt ✦, mở thẳng, lite và giảm chuyển động. Cả hai bản đồ nhúng tải được qua link LAN, nút Hồi âm đi đến form với tên An. Chưa gửi hồi âm, mở ứng dụng bản đồ ngoài hoặc thử Safari iOS/Zalo trên máy thật. Nội dung tiếng Việt, ảnh và số lễ làm thay đổi chiều dài các phần sau.

## Đối chiếu chuyển động và phần mở rộng

[Tham chiếu M16](https://xitie.co/demo/korean/?to=An&case=7). So case 7, hạt nhiễu 840 ms, rút thiệp 2,2 giây và dấu cuối trang. Bổ sung vòng quanh dấu khi chờ giữ, phóng tới 1,09 trong chu kỳ 2,6 giây, dừng khi giữ hoặc đóng xong. Xem [phạm vi kiểm tra chung](../../../docs/STATUS.md#rà-28-mẫu).

**Bản Việt đang rà theo phản hồi** · Cửa sổ hiện trong 2,4 giây, bóng lá dao động theo chu kỳ đi và về 7 giây mỗi chiều. Bóng tờ giấy đạt đỉnh ở 58–66% của nhịp 1,9 giây. Mờ cả lớp mở trong 600 ms cuối để lộ trang thật. Bóng cửa và lá dựng lại bằng CSS, chưa khớp chất liệu ảnh nguồn.

### Phần sau bìa

Ở khổ ngang từ 1024 px, mốc chuyện xen trái phải, thư cào nằm ngang, đơn hồi âm và phong bì kết bên phải lời nhắn. Dưới 1024 px đọc theo một cột. Lịch có vệt sáng trỏ ngày cưới, mẫu vải đổi ánh khi cuộn. Khi nửa khung vào màn hình, sau 500 ms lớp sương tự mở một nét trong 1,15 giây. Nét mẫu và thao tác thật dùng chung năm vệt ngón tay, bề rộng 118 px hoặc 210 px khi khung rộng hơn 700 px. Chạm tay sẽ dừng nét mẫu. Đọc ngay vẫn có sẵn. Phong bì hồi âm của nguồn dùng ảnh chụp cảnh 3D. Bản Việt dựng lại bằng SVG có vân giấy, nếp gấp và bóng lá vì chưa xác minh được quyền phân phối ảnh nguồn. Chỉ dấu sáp bắt thao tác giữ để khách vẫn cuộn được trên giấy. Nhấn giữ dấu 900 ms, chày chạm sáp sau 270 ms và cánh hoa tỏa ra.

Khác biệt còn lại gồm hình chụp, loại chữ Việt, hoa văn, số lễ, số ảnh và biểu mẫu. Trong Studio → Ảnh, nhập “Ghi chú khi giữ ảnh” cho ảnh thuộc album. Bìa và ảnh kết có vai trò riêng. Ghi chú tối đa 160 ký tự theo ID ảnh trong bố cục của M16. Khách nhận thiệp có thể đọc nội dung này. Chuyển động trong chế độ thường có thể được engine giảm tự động trên máy chậm.
