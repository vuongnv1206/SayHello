# Wild Stems · M22

## Nếp thư và hoa ở viền

[nguồn] Preview 76411 trong iframe composition. Đọc CSS .scenario và ghi transform các mặt .scene từ khi tờ thiệp nằm ngang. Dùng phối cảnh theo chiều cao, đồng bộ đường gấp với Botanical, đưa lót trắng xuống bên trong túi xanh nhạt. Bản Việt thêm nhịp lắng của hai nhóm cành hoa xen kẽ từ 1,55 và 1,72 giây. Tắt ✦, lite hoặc giảm chuyển động sẽ bỏ nhịp hoa.

[đo] Chrome 390 px, lấy mép trên thẻ khi dừng làm chuẩn vì iframe thấp hơn trang thiệp. Tại 1.200 ms, thẻ nguồn 389 × 278 px, hạ 233 px, bản Việt 390 × 278 px, hạ 234 px. Gần điểm xoay 1.500 ms nguồn còn 439 × 313 px, bản Việt đã bắt đầu xoay ở 445 × 323 px. Giữ chung nhịp mở để hai mẫu dùng cùng cơ chế. Đã thử mở, bỏ qua, phát lại và hộp hồi âm. Chưa đo trên Safari iOS hoặc Zalo.

Mã công khai `wild-stems`. Hạng kỹ thuật tạm `basic`; dùng chung nền giấy và nghi thức phong bì từ [paper-invitation.js](../../standard-kit/src/paper-invitation.js). [Mã](basic/theme.js) · [CSS](basic/theme.css).

[Nguồn · Paperless Post variant 76411](https://www.paperlesspost.com/card/wild-stems?group=wedding-invitations&variant=76411) · [Quy trình Source-First](../../../docs/THEMES.md) · [Tiến độ](../../../docs/STATUS.md)

## Đối chiếu ngày 25/12/2026

Đã dựng, đang kiểm bước ④–⑤. Chưa duyệt ⑥ hay phát hành.

| Lớp | Nguồn và bản Việt |
|---|---|
| Cơ chế | [nguồn] Preview người nhận của Paperless Post có các mặt giấy xếp trong `.scenario` và `.scene`, nút phát lại. Bản Việt chờ chạm để mở, dùng cùng tờ thiệp cho hoạt cảnh và trạng thái đọc, có Bỏ qua. |
| Chuyển động | [nguồn] CSS công khai đặt phối cảnh 100vh và tâm mặt giấy 50% 50%. [đo] Nắp mở, túi hạ xuống, thiệp nằm ngang rồi xoay đứng. Bản Việt dùng keyframe trong standard-kit, phối cảnh 100svh, nắp xoay ở mép trên, các lớp chạy đồng thời 2400 ms, kết thúc sau 2450 ms. Chưa xác nhận thư viện điều khiển và easing gốc. |
| Chất liệu | [đo] Nền lanh, giấy trắng, hoa nhỏ rải ở lề, tên giữa giấy. Túi xanh nhạt và lót in nhành hoa lặp lại thay phong bì xám. Dời nhành hoa ở hai bên ra ngoài vùng tên. SVG và CSS trong mẫu do dự án dựng. Không nhập tranh, ảnh nền hay mã của nhà cung cấp. Vân, bóng và nét vẽ chỉ gần đúng. |
| Bố cục | [đo] Nguồn đặt hai lựa chọn dự tiệc gần đầu, tiếp theo có lời mời, ngày, địa chỉ, quà và lưu trú. Bản Việt có lối tắt thông tin nhanh, hai lựa chọn mở form, lịch và bản đồ theo sự kiện. Ảnh đôi, album, hồi âm, lời chúc và kết phụ thuộc dữ liệu. Không đưa tên khách hay nội dung mẫu của nguồn sang thiệp thật. |
| Trang trí | Tắt ✦ vẫn mở và phát lại được. Chế độ nhẹ và giảm chuyển động dùng trạng thái cuối. Không thêm hoa rơi. |

### Đo chuyển động và kiểm sản phẩm

- [đo] Chrome, mở Preview từ trang 390 × 844, đo trong iframe 390 × 672 và đặt bản Việt cùng kích thước iframe. Lấy mốc chung khi thiệp xoay qua −45° bằng nội suy giữa hai khung nguồn. Tua CSS bản Việt theo 169 mẫu trong khoảng 450–2399 ms của hoạt cảnh Việt. Sai lệch tuyệt đối lớn nhất x / y / rộng / cao lần lượt 5,91 / 12,59 / 11,80 / 18,19 px (làm tròn lên). Khi dừng, tờ giấy Việt x=28, y=80, rộng 334, cao 467 px. Phép so này không đo trễ trước khi mở, nắp, bóng hoặc toàn trang.
- [đo] Chrome 320 × 568, 390 × 844, 1440 × 900, mở bằng chạm, cuộn xuống rồi lên và phát lại. Không tràn ngang, không tự bật hộp thoại. Bộ preview qua cả ba cỡ và bản nhẹ. Đo tương phản khi chữ đã hiện xong. Ảnh bìa, thiệp, toàn trang và video cục bộ tại `test-results/paper-2512/wild-stems/`, không đưa vào Git.
- [đo] 320 px, lite, tên Nguyễn Hoàng Phương Thảo và Trần Minh Khôi. Với 0/1/2/3/8/15 ảnh đầu vào không có ảnh đôi riêng, ảnh đầu lên đầu trang nếu có, dải ảnh còn 0/0/1/2/7/14 ảnh khác nhau. Không tràn ngang. Demo có 8 ảnh album.
- [đo] Mở trực tiếp trang Preview, phát lại và so như trên. 320 × 568 có 145 khung, 3,36 / 11,42 / 6,68 / 7,95 px. 1440 × 900 có 96 khung, 3,36 / 7,82 / 6,72 / 9,85 px. Trên desktop, giấy bắt đầu ở khoảng 0,908 lần kích thước cuối rồi đạt 1,041 lần trước khi dừng. Bản Việt tách đường phóng desktop, giữ cơ chế xoay chung. Mốc chuyển 960 px là [ước lượng] của bản Việt, chưa xác định điểm chuyển chính xác của nguồn. Trước khi tách nhịp, sai lệch chiều rộng lớn nhất trên desktop là 162 px.
- [đo] Đã lưu Wild Stems → Wisteria Canopy → Wild Stems trong cơ sở dữ liệu tạm, mở lại trang khách từng lần ở 320 px giảm chuyển động. Đã sửa lỗi thiếu họ tên đầy đủ trong lời mời. Kiểm lại tên, thông tin gia đình, ngày âm, lời cảm ơn và chiều rộng. Chưa kiểm chuyển ảnh qua lại trong trình tạo.
- Còn kiểm dữ liệu dài nhiều lễ, quay về từ bản đồ thật, Safari iOS và Zalo. Chưa chấm mỹ thuật.

## Hoàn thiện chủ đề hoa (25/12/2026)

Đã hoàn thiện thành chủ đề hoa hoàn chỉnh của SayHello: bổ sung cảnh tùy chọn `chuong-trinh` (lịch trình tiệc tối, lưu ý, bảng màu mận – xô thơm), `loi-nhan` khung kép vải lanh, `deadline`, `contacts`, cùng câu chuyện 4 mốc riêng. Dữ liệu trống trên thiệp thật tự ẩn và chặn lọt demo. Giữ `#anh-doi` tách khỏi họa tiết SVG.

## Đối chiếu chuyển động và phần mở rộng

[Tham chiếu M22](https://www.paperlesspost.com/card/wild-stems?group=wedding-invitations&variant=76411). Đối chiếu Preview 76411 trong iframe composition. Giữ hoa bao viền, dùng cành lá nối các mốc chuyện và nền lanh cho phiếu hồi âm. Ở 320 px có khung xem trước nhưng lần lấy mẫu chưa ghi được animation trong iframe. Xem [phạm vi kiểm tra chung](../../../docs/STATUS.md#rà-28-mẫu).

**Bản Việt đang rà theo phản hồi** · Mở từ phong bì xanh nhạt. Sau phần viền hoa và trục cành, người xem vuốt từng ảnh rời có mép giấy, ảnh chẵn đặt nghiêng. Đây là phần mở rộng ngoài thẻ gốc.
