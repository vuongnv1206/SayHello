# Quy trình thiết kế thiệp dùng chung giữa các máy

**Ảnh demo và ảnh thử** — Cấm dùng ảnh người do AI tạo hoặc chỉnh sinh trông như ảnh chụp người thật, kể cả fixture nội bộ, ảnh chụp màn hình và video bàn giao. Dùng ảnh thật có quyền sử dụng hoặc minh họa cách điệu rõ là tranh. Khi cần thử tỷ lệ hay bố cục, ưu tiên hình tĩnh vật hoặc khung giữ chỗ. Bộ Giấy Ngà đã bị loại, không khôi phục.

## Trước khi thiết kế và khi quay lại bản sửa

Dùng [hồ sơ Grill me từ góc nhìn người mua](GOC-NHIN-NGUOI-MUA.md). Trước khi code, điền phần người mua, ba hướng, dữ liệu và từng cảnh ở mục 9. Khi duyệt, bổ sung so sánh cùng ảnh, thử bỏ hiệu ứng, hành trình tạo và nhận thiệp, bằng chứng trước sau. Mỗi phản hồi cần một dòng theo dõi. Nếu chỉ đổi bìa hoặc kể tên hiệu ứng, quay lại so phần thân và kết trước khi đề xuất nâng hạng.

Bốn skill dưới đây nằm trong Git. Máy không tự nhận skill có thể mở trực tiếp SKILL.md tương ứng và thực hiện theo tài liệu này. Skill cá nhân, tài khoản dịch vụ, font cài riêng và công cụ tạo ảnh không tự đi theo Git. Ghi phần chưa thực hiện nếu thiếu tài nguyên hoặc chưa thể thử trên thiết bị.

## 1. Chọn chủ đề

Trước khi tạo tài sản, áp dụng [mục 5 của DESIGN](DESIGN.md#5-bộ-lọc-anti-cringe--thủ-công-mỹ-thuật). Bắt đầu từ trang chữ và ảnh trên giấy trơn, so thay ảnh và bỏ nền. Chỉ bổ sung chi tiết mỹ thuật đã giải thích được tác dụng. Không lấy ảnh dựng trọn trang bằng ImageGen làm chuẩn duyệt.

Dùng [wedding-theme-concept](../.agents/skills/wedding-theme-concept/SKILL.md). Có thể bổ trợ bằng user-research và research-synthesis.

- Viết một câu chọn mẫu từ góc nhìn đôi cưới. Nêu gu, kiểu ảnh, không gian, người nhận và việc khách cần làm sau khi mở thiệp. Tách lời khách thật khỏi giả thuyết của người thiết kế.
- So mẫu gần nhất trên tám trục gồm chủ đề, vật liệu, bìa, chữ, phần thân, vai trò ảnh, tương tác và nhịp chuyển cảnh. Thử che tên, chuyển ảnh chụp kiểm tra sang thang xám và bỏ bìa. Giữ màu gốc trên sản phẩm. Cần ba khác biệt có ý nghĩa, ít nhất một về bố cục, cách kể hoặc tương tác.
- Ghi hướng thử, biến thể hoặc gác lại. Không rút nhóm phổ thông B và C vì trùng phong cách. Giữ mã hiện tại khi làm bản nâng hạng. Xem [trường hợp Hai Miền](MOC-60.md).

## 2. Chọn hướng mỹ thuật

Dùng [wedding-art-direction](../.agents/skills/wedding-art-direction/SKILL.md). Khi có thể, bổ trợ bằng frontend-design, design-system, ux-copy và imagegen.

- Xem toàn trang [Minh Thắng và Linh Trang](https://thiepcuoithangtrang.web.app/) trên điện thoại khi đối chiếu Standard. Ghi rõ nếu chưa xem. Nghiên cứu thêm thiệp in, ảnh cưới, nghi lễ hoặc chất liệu liên quan. Ghi nguồn, quyền dùng, điều học, điều tránh và cách chuyển thành thiết kế riêng.
- So ba hướng bằng cùng ảnh, ngày và tên. Lập hồ sơ gồm người chọn, lý do, ảnh tham chiếu, bố cục, font và dấu Việt, tỷ lệ màu, chất liệu, cách cắt ảnh, nội dung, chuyển động, mẫu gần nhất và chi tiết cần tránh. Chọn hướng trước khi đầu tư code.
- Ưu tiên minh họa có nét cọ trên giấy như bộ sunrise của Giờ Lành. Đây là mô tả phong cách, chưa xác nhận công cụ tạo ảnh gốc. Tận dụng ảnh được phép dùng, kiểm tra hình khối, dấu chữ, ánh sáng, chất liệu tại kích thước thật và khi phóng lớn. Không phục hồi 89 ảnh đã dọn ở 6b85c42.
- Kiểm tra ảnh đôi, tên và ngày trước mọi trang trí. Tránh phủ đen, ép đơn sắc, ánh kim giả, bóng nhựa, tim bay, họa tiết gắn tùy tiện hoặc chuỗi thẻ như giao diện quản trị. Tên theme nằm trong danh mục. Dùng “Lịch cưới”, “Ảnh cưới” thay cho câu gán ý nghĩa như “Hẹn nhau dưới tán cây”.

## 3. Thiết kế toàn trang và chuyển động

Dùng [wedding-motion-design](../.agents/skills/wedding-motion-design/SKILL.md). Có thể bổ trợ bằng design-handoff. Vẽ toàn trang cùng sáu khung sau. Premium và VIP cần storyboard trước khi lập trình. Mỗi cảnh ghi tác nhân, phần tử nối, thời lượng, cách bỏ qua và trạng thái giảm chuyển động.

| Khung | Điều cần thấy |
|---|---|
| Bìa | Tên và ảnh đôi hoặc bố cục chữ hoàn chỉnh, kể cả khi thiếu ảnh |
| Mở | Một thao tác rõ ràng, mở nhanh được, thông tin thiết yếu không phụ thuộc hiệu ứng |
| Đôi cưới | Hai chân dung và ảnh chung khi có, tên dài vẫn đúng dấu |
| Hai họ và lịch | Ngày, bản đồ, đếm ngược, ngày âm và lời mời đúng nhóm khách nếu có |
| Album và phần riêng | Ảnh màu, trình xem vuốt, dải ảnh nhỏ khi phù hợp, không lặp ảnh kề nhau hoặc chèn trang trống |
| Hồi âm đến kết | RSVP, mừng cưới, QR có sao chép và dự phòng lỗi mạng, sổ chúc và cảm ơn theo loại thiệp |

Cần đủ không gian cho khách kể chuyện và thêm ảnh. Chỉ hiển thị điều họ cung cấp. Theo quy tắc engine cho báo hỷ và cảm ơn. Nhạc và cánh hoa có điều khiển ở mỗi mẫu, tiết chế theo chất liệu và tôn trọng giảm chuyển động. Không khóa thao tác tìm giờ. Thử cuộn ngược, mở nhanh hai lần, xoay máy, quay lại từ bản đồ và mạng chậm.

### Bài học từ các lần duyệt

- Giờ Lành giữ tinh thần cung giờ, mặt trời và từng mốc lễ. Giảm độ hừng. Không đưa lại con hạc nét mảnh đỏ vàng bị chê ở bản mở cũ. VIP cần khác biệt xuyên suốt, kể cả hồi âm đến cảm ơn. Ánh sáng chiều sâu và tương tác riêng là tùy chọn. So ba bản trên cùng ảnh theo [quyết định mới](ALBUM-VA-PHAN-HANG.md).
- Thiệp Nổi giữ ảnh đôi làm phần dựng và album gấp vuốt ngang. Tránh nhà giấy nhựa và vật thể đặt lên đế. Lễ Đường giữ cảnh mở đã được đánh giá ổn, chú ý phối cảnh vòm và album.
- Mâm Quả giữ hướng C, dùng lễ vật đúng lúc. Phong Thư giảm màu mè. Hộp Nhẫn từng bị chê gượng và quá gần Thêu Tay ở phần thân. Trước khi làm lại, bỏ vật thể ở bìa rồi kiểm tra xem còn nhận ra chủ đề không.
- Sắc Ảnh giữ nền sáng, ảnh màu và album vuốt, bỏ thanh kéo so màu. Không nhân mẫu chỉ bằng đổi sắc. Tông tối dùng có chủ đích ở đoạn ngắn, thử độ đọc ở màn hình tối.

## 4. Phản biện và bàn giao

Dùng [wedding-quality-review](../.agents/skills/wedding-quality-review/SKILL.md). Có thể bổ trợ bằng design-critique và accessibility-review.

1. So bản chạy, ảnh toàn trang trước và sau, video mở và cuộn. Thử 320, 390 và 1440 px, ảnh sáng tối, ngang dọc, ít và nhiều ảnh, tên và địa chỉ dài, buổi riêng, nhiều lễ khác ngày, thiếu tài khoản và QR lỗi. Kiểm tra lưu rồi mở lại, liên kết khách, Zalo và Safari iOS. Phân biệt Chromium giả lập và máy thật.
2. Ghi mẫu, trạng thái, bằng chứng, lỗi, ảnh hưởng, cách sửa, phép thử lại và phần chưa thử. Sửa cả phần thân và đoạn kết trước khi gửi xem. Để trống điểm chưa đủ bằng chứng.
3. Nếu chấm điểm, dùng thẩm mỹ 20, bố cục và chữ 15, bản sắc 15, hợp lễ cưới 10, đồng nhất 10, ảnh khách 10, chuyển động 10, khả năng sử dụng 5, hiệu năng 5. Ngưỡng tham khảo Standard 85, Premium 90, VIP 95. Sai thông tin cưới, khó thao tác, lỗi thẩm mỹ nghiêm trọng hoặc trùng thiết kế vẫn phải sửa. Không dùng điểm AI làm quyết định phát hành.
4. Theo [AGENTS.md](../AGENTS.md) khi phân hạng. Kiểm tra registry, tìm kiếm theo tên màu, trình tạo, giá, thanh toán và thiệp cũ nếu thay đổi liên quan. Ghi kết quả và giới hạn theo [mẫu bàn giao](BAN-GIAO.md).
