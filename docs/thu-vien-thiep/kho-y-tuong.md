# Kho ý tưởng SayHello · Từ chủ đề đến trải nghiệm

**Hồ sơ lịch sử.** Ưu tiên mới xem [Mẫu đã ưng và kế hoạch triển khai](MAU-DA-UNG.md). Gác mở rộng, loại Blueprint, giữ tương tác Duo.

**Chủ dự án muốn học cả chủ đề gốc**, kể cả khi cách triển khai của một mẫu chưa tốt. Ưu tiên thiệp đẹp, nhiều lựa chọn, tự tạo từ thông tin và ảnh. Tiếp tục khảo sát hướng mới ngoài gu đã xác nhận. Gác vé tàu, trò chơi, truyện tranh, quản lý đám cưới và giá bán.

[Gu ban đầu](bay-mau.md) · [Phản hồi bổ sung](mo-rong-05.md) · [18 nguồn ngoài ngành](lien-nganh.md) · [24 nguồn và bản xem đợt 6](chu-de-06.md)

Các tên làm việc, câu chọn mẫu và đề xuất dưới đây là giả thuyết thiết kế. Chưa duyệt sản xuất, chưa gán hạng. Đối chiếu [danh sách đang mở](../../apps/web/src/lib/themes.ts), [registry sinh tự động](../../apps/web/src/lib/themes.generated.ts) và [mốc đối chiếu](../MOC-60.md). Kho này không làm tăng số mẫu bán. Mỗi hàng chứa một lý do chọn từ góc nhìn đôi cưới, một việc khách mời cần làm và phép thử trùng mẫu.

## 1 · Giữ đề tài mới để thử

| Tên làm việc và nguồn gợi ý | Vì sao đôi cưới chọn | Khách cần làm | Mốc so và điểm phải chứng minh |
|---|---|---|---|
| Ô Cửa Ngày Vui · Oldhouse, AT02 | Muốn mời người thân bằng cảm giác thân quen của nắng trong nhà. | Tìm đúng lễ của mỗi nhà. | Bưu Thiếp Quê Nhà thiên về nơi chốn. Cửa phải dẫn từ ảnh riêng sang ảnh chung, không chỉ là khung trang trí. |
| Phòng Ảnh · Exhibit, Quiet, Alec Soth | Muốn người thân xem ảnh đúng tỷ lệ, kể cả ảnh nhóm. | Chọn một tấm rồi quay lại đúng vị trí. | Phóng Sự Cưới dùng nhóm ảnh. Thử mục lục thị giác cho từng tấm, không bắt viết chuyện. |
| Trăng Tròn · TC31, Eclipse | Muốn một lời mời nhẹ và riêng tư cho buổi tối. | Xem giờ và lưu đúng ngày. | Dạ Yến nhấn không khí tiệc. Cần nhịp từ khuyết đến tròn ở cả lịch và kết. |
| Lời Mời Cắt Giấy · Peony Paper-cut | Thích giấy đỏ có chiều sâu nhưng vẫn muốn ảnh mình sáng rõ. | Mở nhanh và đọc tên hai họ. | Hồng Thiệp. Dùng khoảng cắt làm thay đổi bố cục tên, lịch và ảnh, không chỉ thêm viền. |
| Vườn Kính · Briolette, Tropical Palms | Thích ánh sáng trong và hình học cùng ảnh ngoài trời. | Thấy ngày và nơi ngay cạnh nhau. | Tiệc Dưới Tán Cây. Phân biệt bằng các ô sáng có nội dung, không phụ thuộc ảnh cưới chụp ở nhà kính. |
| Khung Cửi · Stitch, Eloise, TC29 | Muốn nét thủ công gắn với hai gia đình. | Chọn một mốc giờ để đọc địa chỉ. | Thêu Tay và Áo Dài. Thử hai dải ảnh xen nhau, một đường chỉ nối các buổi. Gộp nếu chỉ khác chất liệu. |

## 2 · Bảng so tám trục cho ba hướng đầu

So trên cùng ảnh đôi, ngày và hai buổi. Khi cần, thêm ảnh ngang nhiều người, tên dài và ảnh đời thường có quyền dùng. Đây là dự kiến cần thử, chưa có quan sát bản chạy mới.

| Trục | Ô Cửa Ngày Vui | Phòng Ảnh | Trăng Tròn |
|---|---|---|---|
| Chủ đề | Hai góc riêng gặp nhau | Triển lãm nhỏ của đôi cưới | Từ khuyết tới tròn |
| Vật liệu | Giấy sáng, bóng song cửa | Giấy in ảnh và nhãn mảnh | Mực xanh đêm, giấy ngà |
| Bìa | Ánh sáng ở lề hé một ảnh | Một ảnh và mã số tấm | Cung mảnh ôm ngày |
| Chữ | Hai tên theo mép cửa | Số ảnh và chú thích thật | Ngày cỡ lớn, tên trên nền trống |
| Thân | Hai họ cạnh ảnh riêng rồi tới một lịch chung | Lịch ngắn, ảnh chủ đạo, mục lục ảnh, lời chúc | Lịch trong khoảng khuyết, hai họ và cặp ảnh mở rộng dần |
| Vai trò ảnh | Giữ nguyên ảnh nhóm khi hai cánh mở | Tỷ lệ gốc, không ép cắt vuông | Ảnh ở vùng giấy sáng, không phủ ánh sao |
| Tương tác | Chọn buổi ở tên lễ, tra đường | Chạm nhãn tới ảnh lớn, đóng về vị trí cũ | Chọn giờ thật, không buộc kéo trăng |
| Nhịp | Hé lề, mở rộng, kết bằng bóng cửa nhỏ | Xen ảnh tràn ngang và ảnh nhỏ, kết bằng một bản in | Cung đổi ở ranh giới chương, tròn ở lời cảm ơn |

**Kiểm tra khi bỏ bìa.** Với Ô Cửa, bỏ song cửa và xem cặp chân dung, lịch, ảnh chung còn tạo thành một mạch không. Với Phòng Ảnh, bỏ số thứ tự và thử tìm ảnh số 6. Nếu chỉ khác cách xem, chuyển thành lựa chọn album. Với Trăng Tròn, tắt toàn bộ hiệu ứng và so với Dạ Yến. Không tuyên bố pha trăng trùng ngày thật.

**Một ảnh hoặc thiếu dữ liệu.** Ô Cửa mở một ảnh nguyên vẹn, hai họ chỉ dùng chữ. Phòng Ảnh bỏ mục lục, không tạo album giả. Trăng Tròn chỉ dùng cung mở và vòng kết. Không có ảnh thì bỏ khung, không dùng người mẫu demo. Một lễ thì bỏ bộ chọn. Khi giảm chuyển động, hiển thị ngay khung hoàn chỉnh và thông tin chính.

## 3 · Giữ chủ đề, thay cách triển khai

| Hướng gốc | Nơi thử trước | Học và bỏ |
|---|---|---|
| Film, điện ảnh | Cuộn Phim | Giữ nhịp khung, dấu cảnh và lời kết. Đưa chữ ra ngoài ảnh, bỏ ảnh ngược và chi tiết lấn mặt. |
| VOWS, Magazine | Tạp Chí Cưới, Tạp Chí Ấn Phẩm | Đã có hai mã trong danh mục. Thử ngày ở cột riêng và chú thích ảnh, không cộng thêm chủ đề tạp chí. |
| Đồng hồ, tờ ngày | Giờ Lành | Giữ cung, giờ và đường tắt. Lấy cách AT02 thu rồi mở khung cho ảnh yêu thích, giữ dải ngang. |
| Mộc bản, dấu son | Hồng Thiệp, Trầu Cau | Thử nét khắc tĩnh, chữ rõ trên giấy. Album xếp quạt là tùy chọn riêng. |
| Ký ức, dây ảnh | Sổ Lưu Niệm | Chỉ treo mốc do đôi cưới nhập. Không có mốc thì chuyển sang dải ảnh. |
| Nguyệt thực, chòm sao | Dạ Yến | Tối đa một hình dẫn mắt trong mỗi cảnh thử. Bỏ hiệu ứng nếu ảnh chìm. |
| Tiêu bản, in xanh | Hoa Ép | Dùng màu in cho lá và nhãn. Không đổi màu ảnh người. |
| Gấm, lụa gấp, ren | Áo Dài, Thư Tay | Nếp gấp phân tách hai họ, để vùng ảnh và chữ sạch. |
| Thư dán tem | Bưu Thiếp Quê Nhà | Chân dung ghép cặp. Một ảnh dùng nguyên khung. |
| Dáng biển, cồn cát | Biển Sớm | Dùng đường bờ dẫn tới lịch. Giữ địa chỉ do khách cung cấp. |

## 4 · Kho chi tiết dùng lại

- **Album** · So quạt TC26, đổi số cột Quiet và một ảnh lớn sau ba ảnh nhỏ AT02. Thử chạm tấm khuất, vuốt, đóng và trở lại vị trí. Giữ album Giờ Lành theo quyết định hiện hành.
- **Mở thiệp** · So giấy mờ, vải chéo, lụa cuộn. Nếu sau khi mở không còn khác biệt, giữ thành lựa chọn mở theo mẫu.
- **Vật liệu** · Men lam, ren dập, đá terrazzo, mây đan, bóng lá. Mỗi lần thử một vật liệu. Không tính màu hay họa tiết thành chủ đề.
- **Gác** · Hộp nhung nếu lặp Hộp Nhẫn, bình phong nếu phải phục hồi nhánh đã gác, chủ đề nghề nghiệp nếu buộc khách nhập nội dung giả.

## 5 · Cách mở rộng kho

Mỗi nguồn mới ghi hai dòng riêng về chủ đề và cách làm. Ghi rõ đã xem bìa, thân, cuối hay mới đọc giới thiệu. Giữ URL và lý do loại. Khi chuyển một ý tưởng sang hồ sơ thử, dùng [phiếu phản biện](../GOC-NHIN-NGUOI-MUA.md#9-phiếu-phản-biện-dùng-cho-từng-mẫu-và-từng-lần-sửa). Kiểm ảnh thật được phép dùng, 320/390/1440 px, bật và tắt hiệu ứng. Chưa thử trên người dùng hoặc thiết bị thật.
