# Wisteria Canopy · M23

Mã công khai `wisteria-canopy`. Hạng kỹ thuật tạm `basic`; dùng chung nền giấy và nghi thức phong bì từ [paper-invitation.js](../../standard-kit/src/paper-invitation.js). [Mã](basic/theme.js) · [CSS](basic/theme.css).

[Nguồn · Paperless Post variant 35544](https://www.paperlesspost.com/card/wisteria-canopy-invitation?group=wedding-invitations&variant=35544) · [Quy trình Source-First](../../../docs/THEMES.md) · [Tiến độ](../../../docs/STATUS.md)

## Đối chiếu ngày 25/12/2026

Đã dựng, đang kiểm bước ④–⑤. Chưa duyệt ⑥ hay phát hành.

| Lớp | Nguồn và bản Việt |
|---|---|
| Cơ chế | [nguồn] Preview người nhận của Paperless Post có các mặt giấy xếp trong `.scenario` và `.scene`, nút phát lại. Bản Việt chờ chạm để mở, dùng cùng tờ thiệp cho hoạt cảnh và trạng thái đọc, có Bỏ qua. |
| Chuyển động | [nguồn] CSS công khai đặt phối cảnh 100vh và tâm mặt giấy 50% 50%. [đo] Nắp mở, túi hạ xuống, thiệp nằm ngang rồi xoay đứng. Dùng lại keyframe trong standard-kit, phối cảnh 1500px, nắp xoay ở mép trên, các lớp chạy đồng thời 2400 ms, kết thúc sau 2450 ms. Đây là thông số triển khai. Chưa xác nhận thư viện điều khiển và easing gốc. |
| Chất liệu | [đo] Mặt gỗ ấm, giấy ngà, cành ngang với chùm hoa xanh rủ. Giữ khoảng trống phía dưới tán cho tên, cho phép tên xuống dòng. Túi trắng lót xanh thay phong bì xám. Đặt nền giấy trực tiếp trên vùng chữ bìa và bỏ nền gỗ của lớp chặn khi mở. SVG và CSS trong mẫu do dự án dựng. Không nhập tranh, ảnh nền hay mã của nhà cung cấp. Vân, bóng và nét vẽ chỉ gần đúng. |
| Bố cục | [đo] Nguồn đặt hai lựa chọn dự tiệc gần đầu, tiếp theo có lời mời, ngày, địa chỉ, quà và lưu trú. Bản Việt có lối tắt thông tin nhanh, hai lựa chọn mở form, lịch và bản đồ theo sự kiện. Ảnh đôi, album, hồi âm, lời chúc và kết phụ thuộc dữ liệu. Không đưa tên khách hay nội dung mẫu của nguồn sang thiệp thật. |
| Trang trí | Tắt ✦ vẫn mở và phát lại được. Chế độ nhẹ và giảm chuyển động dùng trạng thái cuối. Không thêm hoa rơi. |

### Đo chuyển động và kiểm sản phẩm

- [đo] Chrome, mở Preview từ trang 390 × 844, đo trong iframe 390 × 687 và đặt bản Việt cùng kích thước iframe. Lấy mốc chung khi thiệp xoay qua −45° bằng nội suy giữa hai khung nguồn. Tua CSS bản Việt theo 163 mẫu trong khoảng 450–2399 ms của hoạt cảnh Việt. Sai lệch tuyệt đối lớn nhất x / y / rộng / cao lần lượt 3,55 / 9,35 / 7,08 / 13,04 px (làm tròn lên). Khi dừng, tờ giấy Việt x=28, y=88, rộng 334, cao 467 px. Phép so này không đo trễ trước khi mở, nắp, bóng hoặc toàn trang.
- [đo] Chrome 320 × 568, 390 × 844, 1440 × 900, mở bằng chạm, cuộn xuống rồi lên và phát lại. Không tràn ngang, không tự bật hộp thoại. Bộ preview qua cả ba cỡ và bản nhẹ. Đo tương phản khi chữ đã hiện xong. Ảnh bìa, thiệp, toàn trang và video cục bộ tại `test-results/paper-2512/wisteria-canopy/`, không đưa vào Git.
- [đo] 320 px, lite, tên Nguyễn Hoàng Phương Thảo và Trần Minh Khôi. Với 0/1/2/3/8/15 ảnh đầu vào không có ảnh đôi riêng, ảnh đầu lên đầu trang nếu có, dải ảnh còn 0/0/1/2/7/14 ảnh khác nhau. Không tràn ngang. Demo có 8 ảnh album.
- [đo] Mở trực tiếp trang Preview, phát lại và so như trên. 320 × 568 có 152 khung, 3,53 / 6,52 / 7,08 / 11,33 px. 1440 × 900 có 109 khung, 26,06 / 9,13 / 52,13 / 21,54 px. Trên desktop, giấy bắt đầu ở khoảng 0,908 lần kích thước cuối rồi đạt 1,041 lần trước khi dừng. Bản Việt tách đường phóng desktop, giữ cơ chế xoay chung. Mốc chuyển 960 px là [ước lượng] của bản Việt, chưa xác định điểm chuyển chính xác của nguồn. Khung lệch chiều rộng nhất ở khoảng 1754 ms trên timeline Việt. Đo lặp từ Preview trực tiếp ở 1440 × 900, 231 khung cho sai lệch lớn nhất 1,35 / 7,54 / 2,68 / 3,59 px. Chưa xác định nguyên nhân chênh giữa hai lượt nên giữ cả hai kết quả và chưa chỉnh riêng đường xoay.
- [đo] Đã lưu Wild Stems → Wisteria Canopy → Wild Stems trong cơ sở dữ liệu tạm, mở lại trang khách từng lần ở 320 px giảm chuyển động. Đã sửa lỗi thiếu họ tên đầy đủ trong lời mời. Kiểm lại tên, thông tin gia đình, ngày âm, lời cảm ơn và chiều rộng. Chưa kiểm chuyển ảnh qua lại trong trình tạo.
- Còn kiểm dữ liệu dài nhiều lễ, quay về từ bản đồ thật, Safari iOS và Zalo. Chưa chấm mỹ thuật.

## Hoàn thiện chủ đề hoa (25/12/2026)

Đã hoàn thiện thành chủ đề hoa hoàn chỉnh của SayHello: bổ sung `canopyArt` giàn tử đằng rủ trên đầu `su-kien` và `cam-on`, cảnh tùy chọn `chuong-trinh` (lịch trình tiệc trưa, lưu ý, bảng màu xanh tử đằng – gỗ mật), `loi-nhan`, `deadline`, `contacts` và câu chuyện 4 mốc riêng. Dữ liệu trống trên thiệp thật tự ẩn và chặn lọt demo. Giữ `#anh-doi` tách khỏi họa tiết SVG.
