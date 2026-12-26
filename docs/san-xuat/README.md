# Sản xuất mẫu tham khảo

[Tiến độ](../STATUS.md) · [Sổ nguồn](../thu-vien-thiep/MAU-DA-UNG.md) · [Quy trình kỹ thuật & 5 lớp chuẩn](../THEMES.md) · [Phiếu đối chiếu](PHIEU.md)

## Sản phẩm và phạm vi

- **Bám sát nguồn trước, sáng tạo sau.** Vừa khảo sát vừa dựng từng sản phẩm theo đúng quy trình Source-First trong [THEMES.md](../THEMES.md#quy-tắc-bắt-buộc-khi-làm-hoặc-rà-mẫu-có-nguồn). Bám sát tỷ lệ, chữ, vật liệu, thứ tự, cơ chế tương tác và nhịp nguồn bằng mã và tài sản có quyền dùng. Sau đối chiếu mới Việt hóa tiện ích và đề xuất sáng tạo riêng. Kho dành cho nội bộ trước; khi đủ phong phú mới mở tùy chỉnh có chọn lọc theo theme.
- **Đầy đủ thông tin lễ cưới.** Theo thứ tự trong [STATUS.md](../STATUS.md). Tên đôi cưới, giờ, địa điểm và lối vào bản đồ, RSVP dễ tìm khi có sự kiện và nhận hồi âm. Đặt tiện ích trong vật thể, thân thiệp, hộp thoại hoặc menu theo thiết kế. Hai họ, âm lịch, nhiều lễ, chuyện tình, video theo dữ liệu. Lịch tháng và đếm ngược theo mẫu. QR, lời chúc, nhạc theo lựa chọn. Không yêu cầu trang phục hay ký tên. Giữ dữ liệu cũ.
- **Độc lập với phân hạng.** [Album và tier](../ALBUM-VA-PHAN-HANG.md), [ràng buộc kỹ thuật & `data-fx`](../AGENT-NOTES.md) độc lập với giá. Không cắt nghi thức mở chỉ để đạt mốc thời gian; luôn có `data-skip` dễ tìm.
- **Ảnh thật & tách lớp dữ liệu.** Chọn bộ ảnh thật có quyền dùng theo phong cách (có thể dùng bộ riêng), thử thêm bộ ảnh thường. Phối HTML, CSS, SVG, đồ họa, ảnh thật, AI tạo vật liệu hoặc họa tiết. Tách chữ và ảnh thay được. Cấm ảnh người do AI tạo trông như ảnh chụp thật trong demo và fixture.

## Vòng làm một mẫu

1. **Đọc mã nguồn công khai & khảo sát (`[nguồn]`).** Đọc trực tiếp HTML/DOM, CSS, `@keyframes`, JS, SVG, shader và thư viện công khai trước để lấy đúng cơ chế và thông số. Xem case chính từ đầu tới cuối (mở thường và bỏ qua), khảo sát thêm case công khai nếu có kỹ thuật khác. Ghi kích thước, ngày, URL, cử chỉ, bằng chứng và quyền dùng trong README theme. Nếu nguồn bị chặn, tìm demo hoặc video công khai liên quan; phân biệt rõ `[nguồn]`, `[đo]`, `[ước lượng]` và phần chưa xác minh.
2. **Dựng đúng cơ chế.** Triển khai theo phạm vi đã duyệt: chứng minh cơ chế đặc trưng trước, sau đó hoàn thiện mở bìa, chuyển cảnh, album, thân và tiện ích. Thay đổi lớn về sáng tạo trình riêng.
3. **Kiểm chứng & đối chiếu (`[đo]`).** Chạy bản Việt cạnh nguồn cùng kích thước và thao tác, thử dữ liệu dài và thiếu theo [nghiệm thu ba lớp](NGHIEM-THU.md). Sửa sai khác đã xác minh, giữ bằng chứng cần thiết, ghi rõ đặc điểm bắt buộc và phần còn khác.
4. **Tích lũy có chọn lọc.** Ngay khi một trải nghiệm đạt, tách kỹ thuật có ích, giữ tạo hình riêng trong theme. Hợp nhất code trùng, kiểm hồi quy. Chỉ bổ sung kỹ thuật đạt [tiêu chí chọn lọc](KHO.md). Không chờ mẫu thứ hai, không tạo tùy chọn giả định, chỉ tái cấu trúc phần liên quan.
5. **Bàn giao.** Ghi chi tiết tại README theme và mốc tổng quan tại [STATUS.md](../STATUS.md) theo [quy tắc bàn giao](../../AGENTS.md). Ưu tiên an toàn dữ liệu và lỗi chặn thiệp, sản phẩm hiện tại, tích lũy, cải tiến mẫu cũ rồi biến thể. Bảo toàn mẫu cũ khi đồng bộ docs, code và test.

## Sau bộ mẫu tham khảo

Tổng kết kho và phân hạng, sáng tạo bộ riêng SayHello đồng thời tiếp tục chọn lọc kỹ thuật mới. Sau đó mở nhiều case và tùy chỉnh cho khách, đánh giá nâng cấp mẫu cũ riêng. Giữ nguồn Nhật, Thái và tương tác I01, I02 trong sổ tham khảo.
