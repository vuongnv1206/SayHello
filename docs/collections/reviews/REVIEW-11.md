# Rà lại 11 mẫu cũ · 21/12/2026

Quyết định cho bộ chọn mới thay cho đề xuất ở BASELINE.md. Lý do chọn dưới đây là giả thuyết của người rà (Codex), chưa có dữ liệu chuyển đổi hay phỏng vấn. Giữ nghĩa là tiếp tục cho chọn ở hạng hiện tại, chưa nghiệm thu theo QUALITY-GATES.

| Mẫu | Quyết định | Vì sao đôi cưới chọn hoặc bỏ qua | Quan sát và phép thử quyết định |
|---|---|---|---|
| Giờ Lành | Giữ | “Nhà mình có ba lễ, muốn ông bà nhìn ra ngay phải đi lúc nào.” | So với Trầu Cau, cổng đỏ mở vào trục ngày, mặt trời chạy theo giờ và nút chọn từng lễ dẫn tới địa chỉ. Giữ cung cũ. Thử hai ngày có cùng giờ, đo khách chọn đúng nơi. |
| Phong Thư | Giữ | “Mình gửi riêng từng người ở xa, muốn họ có cảm giác nhận thư tay.” | Khác Hộp Nhẫn, động tác mở có người nhận, lịch chia thành bưu thiếp có tem, phần hồi âm và phong bì kết nối lại hành động gửi. Bóng đôi lặp, chữ hiện dần dễ hụt khi cuộn nhanh. Kiểm tra tên khách dài và hồi âm ngay khi tắt chuyển động. |
| Mâm Quả | Làm lại trước | “Hai nhà đón khách riêng, mình muốn họ hàng nhận ra bên mình được mời.” | Bản cũ dùng bóng đôi, khung tối và thẻ xếp dọc gần Sơn Mài. Đổi tráp vẫn ra cùng thiệp. Thử đặt tên cha mẹ và chân dung theo nhà, nối từng nhà với giờ, bản đồ, ảnh và RSVP tương ứng. Chỉ phân nhà khi dữ liệu có căn cứ. Nếu một tiệc chung thì gộp lịch. |
| Biển Sớm | Làm lại có điều kiện | “Khách đi xa dự lễ ngoài trời cần nhận ra bãi lễ và đường đến tiệc.” | Bó hoa, nhẫn, ngọc trai gần Khăn Voan, sóng ở cuối quá muộn. Chỉ thử với ảnh ngang địa điểm thật, liên kết ảnh toàn cảnh với điểm hẹn và giờ di chuyển. Nếu chỉ có ảnh cưới đẹp, dùng Tạp Chí Cưới. |
| Đầm Sen | Gác | Muốn thiệp Việt nhẹ nhàng nhưng chưa có lý do bỏ Linh Lan. | Bông sen lặp trên từng thẻ, ảnh nhà và áo rời nhau. Thay hoa không đổi cách xem gia đình và lịch. |
| Khăn Voan | Gác | Đôi có ảnh váy đẹp cần chỗ phô ảnh. | Vòm ren bó khung chân dung, bó hoa và nhẫn trùng Biển Sớm. Tạp Chí Cưới giữ được toàn khung váy. |
| Sơn Mài | Gác | Người thích khảm có thể thích tranh cuối, khó thấy mình trong thân thiệp. | Bóng đôi lặp qua chân dung và album, lịch gần Mâm Quả. Bỏ thao tác mài thì chất khảm đến quá muộn. |
| Tháp Ly | Gác | Đôi tổ chức tiệc tối có thể muốn mời bạn bè cùng nâng ly. | Nơ mở, hoa ở thân, tháp ở đếm ngược, hai ly ở kết. Khách không có giờ nâng ly riêng để theo dõi. |
| Trầu Cau | Gác | Mời họ hàng theo lễ Việt đã có Giờ Lành. | Cổng, áo dài và lịch chữ không kể được chuyện trầu cau. Thay cổng vẫn giữ nguyên trải nghiệm. |
| Cửa Đông Dương | Gác | Chỉ hợp khi ngôi nhà có ý nghĩa thật với gia đình. | Cửa, vòm và gạch xuyên suốt nhưng album kiến trúc lấn đôi cưới. Chưa có bộ ảnh tại gia chứng minh nhu cầu. |
| Hộp Nhẫn | Tiếp tục gác | Nhẫn có ý nghĩa với đôi cưới nhưng khách nhận lời mời không phải người được cầu hôn. | Hộp chiếm tâm bìa, lịch thành thẻ tối và kết đổi sang bàn tiệc. Mở hộp không giúp khách hiểu thêm lời mời. |

## Bằng chứng cục bộ

Chrome trên Windows, bản mẫu thật từ registry tại 9d1c63f, dữ liệu demo từng mẫu khác nhau. [Ảnh thân đen trắng](../../../test-results/board11.jpg) theo thứ tự thư mục từ bien-som đến trau-cau. [So với vòng trước](../../../test-results/review11/index.html) có nút ẩn bìa và tên. Chụp 320, 390, 1440 giảm chuyển động. [Video hai mẫu giữ](../../../test-results/keep11.mp4) mở tự động và cuộn ở 390px. Chưa xác nhận thao tác tay, ảnh khách, Safari, Zalo hoặc phản ứng người thật.

Trang chủ và trình tạo còn Linh Lan, Tạp Chí Cưới, Giờ Lành và Phong Thư. Ẩn bộ lọc hạng trống. Không đổi giá, API, ID hoặc liên kết cũ. Build Node 24.19 và 17 bước E2E với DB tạm đã qua, gồm kiểm tra danh sách và mở sửa Mâm Quả, Tháp Ly.

## Sau khi làm lại Mâm Quả và chỉnh Phong Thư

Danh sách bốn mẫu ở đoạn trên là mốc trước khi tích hợp. Trong 11 mẫu cũ hiện cho chọn Giờ Lành, Mâm Quả và Phong Thư. Giữ ID tám mẫu còn lại để đọc thiệp đã tạo. Biển Sớm chờ bộ ảnh địa điểm.

Phong Thư rút thời gian viết tên, giảm phóng ảnh, giữ trọn ảnh xen cùng lời ghi và thêm đường quay lại lịch, hồi âm ở cuối thư. Chrome 390px giảm chuyển động, cả hai liên kết đưa đúng mục lên đầu màn hình. Đã thử tên dài 320px. [Thân trước](../../../test-results/phong-thu.jpg) · [Thân sau](../../../test-results/phong-thu_390.jpg) · [Mâm Quả](../../../test-results/mam-qua_390.jpg) · [Giờ Lành](../../../test-results/gio-lanh_390.jpg).

Chưa duyệt cuối. Phong Thư vẫn dùng bóng người mô phỏng, cần thay bằng ảnh có quyền sử dụng để thử khung vòm. Mâm Quả và Giờ Lành còn giống ở album, cách nhập lời chúc và bộ ảnh minh họa. Chưa thử lại trên Safari và Zalo.
