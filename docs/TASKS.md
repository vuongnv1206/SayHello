# TASKS · SayHello

**Ưu tiên hiện tại · [Giờ Lành 1C, 2D](GIO-LANH-MOC-1C-2D.md)** — Tạm giữ Giờ Hẹn và Ngày Hai Nhà. Premium kết hợp hai họ và ảnh thật. VIP kết hợp khoảnh khắc mở, ảnh thật và giá trị lưu giữ. Câu 3 chỉ ghi để sau, không mở thêm nhánh. Gác các vòng thảo luận và bản thử sau mốc này, kể cả chỉ dẫn ưu tiên vòng 2 bên dưới. Chủ dự án đã yêu cầu triển khai. Xem [bản chạy 1C, 2D](GIO-LANH-MOC-1C-2D.md#ban-chay). Chưa phát hành.

**Giờ Lành cả ba hạng** — Lấy độ dài VIP làm mốc khi cùng dữ liệu. Tách trang ảnh biên tập “Khoảnh khắc” khỏi “Album ảnh cưới”. Luôn dùng dải ngang nối vòng, ảnh nhỏ và trình xem khi có từ hai ảnh khác nhau. Bỏ nút “Xem tất cả ảnh”. Thiếu ảnh thì thu gọn. Bản xem mới dùng cổng 46377, tham số ?lanh=1.

**Giờ Lành · chờ duyệt bản chạy thử** — [Ba hạng và cách kiểm tra](GIO-LANH-THU-02.md). Chỉ mở lại triển khai trong luồng review `?study=1`. So cùng ảnh, kiểm lịch và phần thân trước khi quyết định phát hành. Bình Phong Hỷ tách riêng, ưu tiên B hé ảnh sau Giờ Lành.

**Mốc cũ** — **Sau vòng xem hình** — Loại hẳn ý tưởng Ngày In Dấu. Bỏ bản Bức Họa hiện tại vì nền AI lấn ảnh. Bình Phong Hỷ là mốc tham khảo, Đồng Hồ chưa duyệt. ImageGen chỉ phụ trợ. [Lý do và điều cần kiểm](visuals/gio-lanh-vip-01/README.md). Các đề xuất trước đây bên dưới là lịch sử. Chưa code.

## Tạm dừng code · Giữ các câu hỏi chưa giải quyết

Đọc [hồ sơ Grill me từ góc nhìn người mua](GOC-NHIN-NGUOI-MUA.md) mục 8–9 khi có yêu cầu tiếp tục. Cần chứng minh hai đoạn thân riêng của Premium, giá trị VIP khi bỏ bìa và QR, khả năng tự làm với bộ ảnh thường và thao tác qua mối nối trên điện thoại thật. Giữ bản thử cho đến khi có bằng chứng và quyết định duyệt.

## Đang mở · Kiểm chứng album và duyệt thử Giờ Lành

Xem [Album, thư viện ảnh và phân hạng](ALBUM-VA-PHAN-HANG.md). VIP được phép tối giản khi thiết kế và trải nghiệm vượt Premium. Đã tinh chỉnh bản thử Giờ Lành (`?study=1`) bỏ ảnh AI lấn át khi mở bìa và tách rõ bìa 3 hạng; chờ chủ dự án duyệt bản thử mới và nghiệm thu trên thiết bị thật. Chưa thay giá hay danh mục.

> **Mục đích tài liệu:** Chỉ giữ các đầu việc đang mở và tiêu chí hoàn thành rõ ràng.

---

## 1. Ưu tiên hiện tại

Ba mẫu ở [đợt 34–36](THU-34-36.md) đã tích hợp vào trình tạo. Theo dõi thay ảnh, sắp xếp album, hồi âm và mừng cưới trên thiết bị thật.

Theo [lộ trình 30 → 60](MOC-60.md). Các bảng từ mốc 17 và 20 ở cuối tài liệu chỉ lưu lịch sử.

| # | Việc | Trạng thái | Tiêu chí hoàn thành |
|---|---|---|---|
| 1 | [Theo dõi lượt tạo 31–33](THU-31-33.md) | Đã tích hợp trong mã | Kiểm tra chọn đúng buổi, giữ chương sau khi đổi ảnh và cách khách hiểu báo hỷ trước đợt kế |
| 2 | Kiểm thử thực tế 36 lựa chọn cho thiệp mới trên thiết bị thật (Safari iOS, Zalo WebView) với ảnh cưới thật, tên dài và địa chỉ dài | Mở | Không tràn ngang, mở bìa mượt, không che mặt người, lịch/bản đồ/RSVP rõ ràng |
| 3 | Xác nhận triển khai migration thứ 6 (`wedding-photos`, `invitation_contacts`, `photo_cleanup`) lên Supabase production | Mở | Chạy thử upload/xoá ảnh, lưu danh sách đa thiết bị và `npm run photos:gc` trên môi trường thật |
| 4 | Đánh giá từng mã trong 12 mã lưu trữ theo chuẩn [DESIGN.md](DESIGN.md) nếu muốn đưa trở lại mở bán | Chờ quyết định | Đạt ngưỡng điểm hạng tương ứng (`85` / `90` / `95`) và được chủ dự án duyệt |

---

## 2. Backlog giai đoạn sau

- **Thanh toán VietQR tự động qua Webhook** (SePay / PayOS) thay cho duyệt đơn thủ công ở `/admin/`.
- **Nâng cấp trải nghiệm trình tạo thiệp (`/tao-thiep/`):** nối dữ liệu từ `TryNames` ở trang chủ sang `/tao-thiep/`.
- **Hệ thống đối tác / cộng tác viên** (Studio ảnh cưới, Wedding Planner).
- **Mở rộng thêm mẫu mới** theo quy trình [TAO-MAU-MOI.md](TAO-MAU-MOI.md) theo các đợt dưới đây. Kiểm thử thiết bị thật và nghiệm thu từng mẫu trước khi tính vào mốc phát hành.

## Lịch sử · Lộ trình đề xuất lên 30

Sau đợt ba mẫu tiếp theo Biển Sớm. Đối chiếu activeThemeIds ở apps/web/src/lib/themes.ts với themes.generated.ts và tests/couple-flow.mjs. Có 24 ID, 7 lưu trữ và 17 lựa chọn tạo mới (7 Standard, 7 Premium, 3 VIP). Gộp ba hạng Giờ Lành còn 15 chủ đề. Đây là số trong mã nguồn, chưa xác nhận triển khai hoặc nghiệm thu toàn bộ.

Ưu tiên 30 chủ đề độc lập. Còn 15 hướng nếu giữ 15 chủ đề hiện có. Đổi màu, ảnh hoặc thêm hạng không tăng số chủ đề. Danh sách dưới đây để sàng lọc, phân hạng sau khi xem thiết kế. Nếu hướng yếu, thay trước khi sản xuất.

| Mốc chủ đề | Ứng viên | Câu hỏi để duyệt |
|---|---|---|
| 12 → 15 | Trắng Ngà, Cuộn Phim, Tiệc Dưới Tán Cây | Thiệp ít ảnh, bộ ảnh phóng sự và tiệc sân vườn có ba cách đọc riêng không? |
| 15 → 20 | Áo Dài, Bưu Thiếp Quê Nhà, Hồng Trắng, Đen Trắng, Lễ Đường | Che bìa và bỏ màu, có còn khác Mâm Quả, Phong Thư, Linh Lan, Tạp Chí Cưới và Dạ Yến không? |
| 20 → 25 | Vườn Cam, Thêu Tay, Gốm Men Lam, Rừng Thông, Sổ Lưu Niệm | Chất liệu, không gian và lời khách gửi có định hình phần thân không? Thêu Tay chỉ thử lại từ đầu. |
| 25 → 30 | Thiệp Nổi, Bản Đồ Hẹn Ước, Sân Nhà, Voan Lụa, Kính Màu | Dùng dữ liệu chọn mẫu và tạo thiệp để thay các hướng trùng hoặc thiếu nhu cầu. |

Duyệt ba mẫu mới bằng ảnh của các đôi khác nhau. Hỏi đôi cưới xem thiệp có đúng lễ của họ, ảnh có đẹp và họ có tự hào khi gửi cho gia đình không. Trắng Ngà cần đứng vững khi thiếu ảnh. Cuộn Phim giữ nền sáng, khung tối chỉ dùng để tôn ảnh. Tiệc Dưới Tán Cây đi từ đón khách ban ngày đến lời cảm ơn dưới đèn tối.

Đã tinh chỉnh hồi âm và lời chúc cho ba mẫu. Trắng Ngà dùng khung giấy đôi và dòng viết thư, Cuộn Phim dùng số mục cùng đường mực, Tiệc Dưới Tán Cây dùng nền xanh nhạt và khoảng viết rộng. Đã xem ảnh toàn trang Chromium, kiểm tra không tràn ngang ở 390px và 7 kiểm thử liên quan đạt. Chưa nghiệm thu Safari iOS và Zalo trên thiết bị thật.
Đợt Áo Dài, Hồng Trắng, Lễ Đường đang chờ duyệt trực quan. Có 20 lựa chọn tạo mới thuộc 18 chủ đề, 7 mã lưu trữ. Tạm phân Áo Dài và Lễ Đường Premium, Hồng Trắng Standard. Tái sử dụng ảnh theo yêu cầu. Tag bảng màu có tên hiện trên thẻ mẫu và tham gia tìm kiếm. Hiểu Anh Đào là Đào Xuân trong mã hiện tại, giảm hoa rơi từ 10 xuống 5 và nhánh che bìa trên điện thoại. Màu tím tối dành cho tiệc tối nếu phù hợp ảnh. Ba mẫu mới ưu tiên nền sáng.

Hoàn thiện đợt Áo Dài, Hồng Trắng, Lễ Đường. Lễ Đường dùng hai cánh mở trước ảnh, trục dọc nối nghi lễ, lịch đánh số, album vòm và phần kết cùng trục. Không thêm biểu tượng tôn giáo hoặc nội dung nghi lễ tự bịa. Áo Dài thêm phần lời chúc theo giấy in và chuyển động thông tin mừng cưới. Hồng Trắng giữ nét hoa và chuyển động mềm. Đã xem toàn trang Chromium 320/390/1440, kiểm thử liên quan đạt. Chưa nghiệm thu Safari iOS và Zalo thiết bị thật. Phân khúc vẫn là đề xuất trước khi khách duyệt.

Đợt tiếp theo đã dựng Bưu Thiếp Quê Nhà và Đen Trắng, xem hồ sơ REVIEW-POSTCARD-MONO.md. Tổng 22 lựa chọn từ 20 chủ đề trong mã, còn 10 hướng để đạt 30 chủ đề. Quyết định mới nhất thay các hạng thử nghiệm ở trên. Năm bản gần nhất đều Standard. Tổng 12 Standard, 7 Premium và 3 VIP. Xem AGENTS.md trước đợt tiếp theo.

## Lịch sử · Rà soát từ 20 lên 30 chủ đề

Danh mục trong code sau đợt này có 24 lựa chọn, 22 chủ đề nếu hai mẫu mới được duyệt. Có 14 Standard, 7 Premium, 3 VIP và 7 mã lưu trữ. Chưa có dữ liệu chuyển đổi. Đây là thứ tự thử nghiệm theo nhu cầu giả định.

- Sổ Lưu Niệm dành cho khách muốn giữ lời chúc cùng ảnh. So với Thư Tay và Cuộn Phim, khách lật trang, nhảy đến sổ và để lại lời ngay sau album. Bìa mở từ gáy trong 900 ms, trang lật 520 ms, phần cuối đóng lại bằng màu bìa. Khi giảm chuyển động vẫn có nút chuyển và chỉ số trang. Hướng sổ ký tên được chọn thay cho ảnh ghép hoặc thư dài.
- Bản Đồ Hẹn Ước dành cho nhiều buổi ở nhiều nơi. So với Bưu Thiếp Quê Nhà, lịch tương tác đứng trước hai họ, khách chọn giờ và địa chỉ, mở bản đồ và hồi âm ngay. Chọn danh sách điểm hẹn có chỉ đường, gác bản đồ địa lý tự vẽ và câu chuyện hành trình thiếu dữ liệu. Đường nét trên bìa mở trong 900 ms, nối các ảnh đánh số và trở lại ở cuối. Đây là ký hiệu trang trí. Chỉ liên kết bản đồ sử dụng vị trí thật. Việc xem địa điểm độc lập với xác nhận sẽ tham dự.
- Hai bản ở Standard. Đã kiểm tra Chromium, lật trang, chọn lễ, nhóm khách một lễ, album, RSVP, mở thông tin mừng cưới và lời chúc demo. Chưa nghiệm thu thiết bị thật. Thử lại với bộ ảnh khách, đặc biệt kích thước ảnh ngang trong sổ.

| Ưu tiên thử cho 8 chỗ còn lại | Điều kiện giữ |
|---|---|
| Thiệp Nổi | Mô hình giấy dựng được không gian lễ và mở tiếp vào phần thân. Cần storyboard trước khi chọn VIP. |
| Thêu Tay | Mũi chỉ tạo chữ, đường nối hai họ và hoàn tất ở chữ ký, làm mới hoàn toàn. |
| Rừng Thông | Thể hiện được tiệc trên đồi và cách tới nơi, kiểm tra trùng Tiệc Dưới Tán Cây. |
| Gốm Men Lam | Thử minh họa nét cọ riêng cho từng đoạn, loại nếu chỉ còn viền xanh. |
| Kính Màu | Ánh sáng dẫn nhịp đọc, thử với nhiều sắc da và nền ảnh. |
| Voan Lụa | So với Khăn Voan lưu trữ, loại nếu lớp voan chỉ có ở bìa. |
| Vườn Cam | Ưu tiên thấp vì trùng tiệc vườn. Cần lý do gắn với lễ cưới thực. |
| Sân Nhà | Dễ trùng Bưu Thiếp Quê Nhà. Nếu trùng, thay bằng hướng báo hỷ riêng cho đôi tổ chức xa quê. |

### Năm chủ đề đã có Standard

Giữ nguyên mã và giá các bản hiện tại. Đề xuất dưới đây chưa triển khai, không cộng vào số chủ đề.

| Chủ đề | Hạng đáng thử | Khác biệt phải chứng minh |
|---|---|---|
| Lễ Đường | Premium trước, VIP sau | Cùng một trục không gian qua cửa, hàng ghế, nơi làm lễ, bàn ký tên. VIP cần dựng phối cảnh và ánh sáng có chiều sâu, kèm bản tĩnh. |
| Đen Trắng | Premium | Đôi cưới chọn các cặp ảnh đối thoại, có trang đôi và chú thích, chuyển ảnh giữ điểm nhìn. |
| Áo Dài | Premium | Hai tà áo định hình bố cục hai gia đình, đường may nối lịch lễ tới lời cảm ơn. So với Thêu Tay trước khi tách sản phẩm. |
| Bưu Thiếp Quê Nhà | Có điều kiện | Ảnh và ghi chú thực của từng nhà. Gộp nếu chỉ thêm chỉ đường giống Bản Đồ Hẹn Ước. |
| Hồng Trắng | Giữ Standard | Cần bộ minh họa hoa riêng có ý nghĩa gắn với đôi cưới trước khi thử thêm hạng. |

## Đợt ba phiên bản nghi lễ

Đã dựng Lễ Đường Premium, Lễ Đường VIP và Thiệp Nổi VIP. Giữ Lễ Đường Standard. Xem docs/CEREMONY-STORYBOARD.md. Có 27 lựa chọn ở mã local, gồm 14 Standard, 8 Premium, 5 VIP. Tính theo chủ đề độc lập là 23, còn 7 tới mốc 30. Đang chờ duyệt, chưa kiểm tra thiết bị thật và thanh toán production.
