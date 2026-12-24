# Kho kỹ thuật và kiến thức thiết kế

Tra theo mở thiệp, chuyển động, album, bố cục, chữ, vật liệu, tương tác, kể chuyện, trang trí và UX. Mỗi mục ghi nguồn, mẫu đầu tiên, nơi dùng, cách thử, phần điều chỉnh được, bản tĩnh, giới hạn và mức kiểm chứng. Liên kết mã dùng chung hoặc bài học trong README, tránh chép lại triển khai.

## Album

- [Mộc Bản](../thu-vien-thiep/MAU-DA-UNG.md) · Đã quan sát, chưa tích hợp. Quạt để lộ từng phần ảnh cho phép chọn trực tiếp. Một ảnh bỏ quạt. Cần thử cách chọn ảnh khuất và trả focus sau khi đóng.

- [Exhibit](../../packages/themes/exhibit/README.md) · Đã thử Chrome. Với album dài, phân ảnh dư theo mốc chuyện, giữ tám ảnh trở lên trên tường khi đủ dữ liệu. Hai khung lớn rồi một cặp lệch trục, ảnh lẻ cuối chiếm cả hàng. Dùng bố cục editorial với lightbox của engine, kiểm bằng cách mở ảnh trong cặp, đóng và kiểm tra focus. Không tự gán ký ức bằng chữ cho ảnh khách.

## Mở thiệp và tương tác

- [Exhibit case 2](https://xitie.co/demo/exhibit/?to=An&case=2) · [M14](../../packages/themes/exhibit/basic/theme.js). Giữ nguyên ảnh thật ở bên dưới suốt quá trình mở. Canh tấm phủ theo chiều cao nhãn sau khi font tải xong. Chạm để rơi, bỏ qua để xem ngay. Dùng Canvas vẽ thớ vải, tách chuyển động của hai góc và gấu vải. CSS điều khiển bóng và độ sáng. Thử cả khung ngang lẫn dọc.
- [Vé hồi âm M14](../../packages/themes/exhibit/basic/theme.js) · Tách thao tác khám phá, lựa chọn và gửi. Xé chỉ hé hai lựa chọn ngay trong kích thước cuống. Lựa chọn mở hộp thoại dùng chính form bên dưới. Đóng trả form về chỗ cũ, bảo toàn nội dung. Không cuộn hay gửi tự động. Khi tắt hiệu ứng hiện lựa chọn ngay. Chỉ giữ tương tác xé vé trong Exhibit.
## Tường ảnh theo cuộn dọc

- Học từ [Exhibit case 2](https://xitie.co/demo/exhibit/?to=An&case=2), dùng đầu tiên tại [M14](../../packages/themes/exhibit/basic/theme.js). Đã thử Chrome 1440 × 900. Mở album, cuộn xuôi và ngược, chọn ảnh và đóng, tắt rồi bật ✦.
- [pinGallery](../../packages/engine/src/canh-cuon.js) dùng canhCuon. Truyền ngữ cảnh, cảnh, dải chứa các figure và điều kiện media. Bề rộng dư quyết định quãng đường ghim. CSS của theme đặt khung sticky khi có sh-gallery-pinned, dịch dải theo âm của --travel nhân --cuon. Không chặn bánh xe, không nhân bản ảnh. Khi gỡ cảnh gọi hàm dọn dẹp trả về nếu có.
- Cách chọn tỷ lệ khung và bố trí nhãn thuộc từng thiết kế. Exhibit đặt tên phòng theo trục đứng, xen ảnh đơn lớn với hai khung nhỏ. Điện thoại xếp dọc. Màn hình rộng ở chế độ tĩnh dùng lưới. Luôn có bố cục đọc được khi không ghim.

## Chất liệu, chạm và lời nhắn

Đã quan sát [Exhibit case 2](https://xitie.co/demo/exhibit/?to=An&case=2) trên Chrome desktop và điện thoại mô phỏng. [Bản Việt M14](../../packages/themes/exhibit/README.md) dùng những kỹ thuật sau.

- **Gió trên vải**. Giữ mép trên, tăng biên độ theo khoảng cách tới điểm treo. Vẽ thớ một lần, lấy các dải ngang từ bản lưu. Lệch pha để chân vải nhận gió muộn, có nhịp nghỉ. Di chuột tạo thêm lực, thả tay thì giảm dần. Trước khi thả màn, dừng gió, giải phóng listener và trả lại bề mặt. [Cách triển khai](../../packages/themes/exhibit/basic/theme.js) còn phụ thuộc cách treo tranh của Exhibit. Bản tĩnh giữ nếp vải.
- **Bụi giấy**. [touchFx](../../packages/engine/src/touch.js) nhận mode dust, shape tron và bảng màu. Chạm tỏa tám chấm nhỏ, không vẽ vòng hoặc rắc theo đường di chuyển. Tắt khi lite, giảm chuyển động hoặc tắt ✦. Chọn data-no-zoom cho ảnh minh họa chuyện. Ảnh thuộc tường dùng lightbox với nút ở hai cạnh. Kiểm chạm cả hai loại ảnh.
- **Cào để đọc**. [bindScratch](../../packages/engine/src/touch.js) tách từ [VOWS](../../packages/themes/vows/basic/theme.js), tái sử dụng trong [Exhibit](../../packages/themes/exhibit/basic/visit.js). Theme vẽ lớp phủ, bộ máy đổi tọa độ con trỏ theo tỷ lệ canvas và đếm ô đã đi qua. VOWS mở ở 9 ô, Exhibit ở 16. Có nút mở trực tiếp và phương án tĩnh. Thông điệp nằm trong HTML và mọi khách có liên kết đều đọc được.
- **Thông tin sau album**. Mỗi ngày một tờ lịch, mỗi buổi một cặp liên kết lịch, mỗi địa điểm một khung bản đồ. Khi gộp địa điểm hoặc ngày phải giữ đủ chỉ số sự kiện cho lọc khách. Bản đồ thiệp khách chỉ tải sau khi bấm, luôn giữ chỉ đường độc lập. Kiểm hai nhóm khách khi cùng ngày nhưng khác địa điểm.
- **Phiếu hồi âm**. Đặt hạn và tiêu đề cạnh tờ giấy trên desktop, phía trên ở mobile. Chỉ có một form dù mở từ vé hay cuối trang. Tùy chọn thiệp giấy dùng phần ghi chú của phản hồi, dành chỗ cho câu trả lời trong giới hạn 160 ký tự. Đây là cách lưu của Exhibit, chưa có trường thống kê riêng.
