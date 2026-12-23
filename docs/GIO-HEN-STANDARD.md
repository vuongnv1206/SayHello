# Giờ Hẹn · Thiết kế Standard từ bìa đến lời cảm ơn

Tiếp nối [mốc 1C, 2D](GIO-LANH-MOC-1C-2D.md). Chủ dự án muốn đi sâu Standard trước và cho phép thử code. Tài liệu này là đề xuất chưa duyệt, chưa thay mẫu. Nguồn đối chiếu là [đánh giá ba bản](GIO-LANH-GOC-NHIN-NGUOI-MUA.md), standard.js và theme.js trong packages/themes/gio-lanh. Không lấy vòng thử sau làm cơ sở.

## Chọn hướng

Giả thuyết người mua có một ảnh đôi yêu thích và muốn gửi cùng mẫu cho bạn bè lẫn họ hàng. Lần đầu người nhận muốn thấy hai người và lời mời. Lần sau họ đang đứng ngoài đường cần đúng địa chỉ. Thử ba cách tổ chức cùng dữ liệu.

- Đồng hồ phủ bìa dễ nhớ nhưng mất khoảng đẹp nhất cho ảnh, dễ giống ứng dụng xem giờ. Giữ để thử khi không có ảnh.
- Ảnh tràn nền, chữ đặt trên ảnh gây ấn tượng với ảnh studio nhưng dễ che mặt, khó dùng với ảnh ngang hoặc áo trắng. Gác.
- Ảnh trong cửa vòm trên giấy, giờ đặt ở chân bìa, mở ra cung giờ và lời mời. Chọn hướng này vì mỗi phần có một việc riêng. Đường cong nối khung ảnh, mặt số và đường chân trời cuối thiệp.

So với Standard cũ trên tám mặt. Giữ chủ đề thời khắc, màu giấy Nắng mật, Son thắm và Đào phai. Bìa đưa giờ thành lối mở đúng buổi. Chữ giữ từng tên thành nhóm. Thân gộp hai lần giới thiệu thành một lời mời. Ảnh chỉ xuất hiện khi thêm giá trị. Chọn buổi đồng bộ lịch và đường đi. Chuyển cảnh đi từ vòm ảnh tới cung giờ. Thử bỏ bìa và màu để kiểm ba khác biệt chính là lời mời liền lịch, tra từng buổi và cách phân ảnh.

## Storyboard dự kiến trên điện thoại

| Cảnh | Bố cục, ảnh và điều người xem nhận được | Chuyển động đề xuất và trạng thái tĩnh | Phản biện và cách thu gọn |
| --- | --- | --- | --- |
| Bìa | Trên giấy kem, nhãn Thiệp mời nhỏ, ảnh vòm rộng khoảng 84% màn hình, mỗi tên trọn một dòng, thứ ngày, giờ kèm tên lễ, mở thiệp. Dùng tên người nhận ở lời mời để dành khoảng cho ảnh. | Ảnh và tên có ngay. Chạm mở chuyển vòm thành cung trong 350 ms, nội dung hiện ngay. Giảm chuyển động chuyển thẳng. | 320 px hạ chiều cao ảnh, cho phép cuộn, giữ cỡ chữ. Ảnh ngang sát mép dùng khung ngang, vẽ cung trên giấy ngoài ảnh. Không ảnh dùng tên và cung lớn. |
| Lời mời | Kính mời người nhận, lời mời theo dữ liệu, tên đôi gọn. Đưa thẳng xuống buổi đang xem và lối hồi âm. | Một lần hiện nhẹ 180 ms. Cuộn nhanh không phải chờ. | Không lặp ảnh bìa, không thêm trang báo tin trùng. Không có tên dùng Quý khách. Không đoán xưng hô. |
| Cung giờ | Nền mực nâu gọn, vạch vàng dịu, giờ và tên buổi ở tâm. Dưới ba mốc là địa chỉ đúng buổi và Chỉ đường, Lưu lịch. | Đổi chữ, địa chỉ và liên kết ngay, mặt trời đi 300 ms từ vị trí hiện tại. Tĩnh đặt dấu đúng giờ. | Với 17:30 tuyệt đối không hiện địa chỉ lễ 09:00 trước. Một lễ bỏ bộ chọn. Nhiều ngày ghi ngày trên từng mốc. Chỉ hiện lễ được mời. Thiếu giờ bỏ kim. |
| Ngày cưới | Ngày chọn đánh dấu trên lịch tháng, âm lịch có nguồn, một dòng đếm ngược theo buổi. | Chuyển tháng cùng lựa chọn, không lật trang tự động. | Không nhắc lại cả địa chỉ. Qua giờ bỏ đếm ngược. Nếu giờ trùng khác ngày phải phân biệt rõ. |
| Hai người và hai họ | Hai hàng so le, ảnh riêng khoảng một phần ba chiều ngang, tên và cha mẹ đúng thứ tự. | Hai hàng hiện nhẹ một lần, không trượt ngang. | Không lấy ảnh album tự gán người. Thiếu một chân dung dùng bố cục chữ cân bằng cho cả hai. Không để tiêu đề rỗng. |
| Ảnh chuyển nhịp | Một ảnh đôi khác bìa, giữ màu và tỷ lệ. Có chú thích thật thì in dưới ảnh. | Ảnh đứng yên, không zoom. | Nếu không còn ảnh mới thì bỏ. Không lấy cảnh vật minh họa để kéo dài. |
| Album | Một ảnh lớn, hàng ảnh nhỏ, mở toàn màn hình tại chỗ. Bắt đầu bằng ảnh chưa xuất hiện sát trước. | Tự trôi chậm khi thấy dải, dừng khi chạm, chỉ tiếp tục khi ra rồi vào lại hoặc chủ động bật. Kéo qua 8 và 1 cả hai chiều. Giảm chuyển động chỉ điều khiển tay. | Một ảnh đứng yên, không đếm bản sao. Đóng về đúng ảnh. Khi ảnh nhỏ vừa đủ, chỉ đổi dấu chọn. |
| Hồi âm | Tên, dự hoặc vắng, buổi, số người và ghi chú phù hợp. Thành công nhắc đúng buổi đã xác nhận, có đường đi. | Cập nhật tại chỗ, lỗi giữ dữ liệu. | Xem giờ khác không tự thay lựa chọn dự. Không tự đánh dấu dự tất cả. Nếu vắng bỏ thông tin thừa và lời hẹn gặp. |
| Mừng cưới và chúc | Người nhận tiền rõ trước QR, sao chép có phản hồi. Tên và nội dung chúc là chính, đọc được lời dài. | Mở tại chỗ. Không hoa hay hạt ở vùng nhập và QR. | Tôn trọng cài đặt từng mục. Không có lời chúc thì mời viết dòng đầu, bỏ vùng trống. Không ép ký. |
| Cảm ơn | Ảnh kết được chọn hoặc tranh chiều nhỏ tách khỏi chữ trên mực nâu. Tên, câu cảm ơn, ngày và lối xem lịch. | Đường cung hạ thành nửa mặt trời tĩnh bên đường chân trời, không chớp sáng. | Không ảnh vẫn kết bằng chữ đẹp. Không lấy ảnh cuối album tùy tiện. Lối tra lịch đủ gọn để trang kết vẫn đáng chụp. |

## Phép thử trước khi duyệt

Dùng Nhật Minh và Thanh Trúc, Chủ nhật 24.10.2027, lần lượt 09:00 Vu quy, 11:00 Thành hôn, 17:30 Tiệc cưới. Khách chỉ dự tối phải đi thẳng tới Nhà hàng Bên Sông. Thử lại với một ảnh ngang sát mép, tên dài, một lễ tối, thiếu QR và không chân dung. Thử không ảnh, hai lễ cùng giờ khác ngày, liên kết khách riêng, chuyển giờ liên tục, quay lại từ bản đồ và hồi âm vắng. Không buộc nhập thêm để tạo bản đẹp.

Bản hiện hành cần lưu ý standard.js còn dùng lại hero ở trang mở và theme.js có cơ chế dự phòng theo vị trí album cho chân dung và ảnh cảm ơn. Đây là rủi ro cần kiểm bằng dữ liệu thật trước khi sửa. Chưa dựng giao diện, chưa kiểm 320, 390, 1440, điện thoại, video, ảnh thường và người dùng cho phương án này. Không tự duyệt.
