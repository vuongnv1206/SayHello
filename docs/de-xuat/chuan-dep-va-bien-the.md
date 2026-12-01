# Chuẩn đẹp và công thức để nhiều mẫu không lặp nhau

Ngày 30/11/2026. Chủ dự án gửi `https://thiepcuoithangtrang.web.app/` làm ví dụ **một mẫu đẹp**, và nhắc: đó mới là một mẫu, còn SayHello phải làm **nhiều mẫu, sáng tạo, không lặp lại**. Trang đó chỉ dùng để học mức chất lượng, **không sao chép** hình, chữ hay bố cục của nó.

## 1. Vì sao mẫu tham khảo đẹp (rút thành nguyên tắc)

| Điều làm nên cái đẹp | Mẫu SayHello hiện nay |
|---|---|
| Nhìn giây đầu đã ra đám cưới: mảng màu đậm, vật trang trí, một nút | Nhiều bìa là thẻ nhỏ trên nền trống |
| Mở ra là ảnh hai người tràn màn hình, tên đặt trên ảnh | Ảnh nhỏ, đóng khung, đến muộn |
| Chữ tên bay bổng, to, là điểm nhấn | Tên cỡ nhỏ, ít cá tính |
| Mỗi phần một mảng màu, đậm nhạt xen kẽ, cuộn thấy nhịp | Một nền kéo dài, phần nào cũng giống phần nào |
| Có sự sống: cánh hoa rơi, nhạc, lời chúc hiện lên | Gần như đứng yên |
| Phần tiện ích cũng được thiết kế: thẻ lễ có khối ngày, lịch đánh dấu ngày cưới, hộp quà | Form, QR, đếm ngược dùng khối chung để trần |
| Tiêu đề là lời cưới quen thuộc | Đã sửa ngày 30/11 |

## 2. Công thức không lặp: mỗi mẫu chọn một giá trị riêng ở bảy trục

Phần nội dung giữ cố định cho mọi mẫu (bìa, lời mời, chú rể, cô dâu, thời gian và địa điểm, album, xác nhận, mừng cưới, cảm ơn). Cái thay đổi là bảy trục dưới. **Hai mẫu bất kỳ phải khác nhau ít nhất 5 trục, và không được trùng trục 1.**

1. **Hình chủ đạo của bìa** (vật thể hoặc cấu trúc chiếm trên 60% màn).
2. **Bảng màu và chất liệu** (một màu nền chủ, một màu nhấn).
3. **Cặp chữ** (không dùng lại giữa các mẫu).
4. **Cách đặt ảnh** (tràn viền, vòm, khuôn tròn, cửa sổ theo nét chữ…; luôn mỗi ảnh một chỗ).
5. **Chuyển động khi mở và đợt rơi** (rót, ghép, kéo, vén…; hình rơi riêng).
6. **Cách trình bày ngày giờ** (khối số, lịch tháng, cung mặt trời, trục dọc…).
7. **Nhịp chuyển phần** (mảng màu xen kẽ, lưới ô, dải chân trời, đường kẻ…).

## 3. Bảng phân bổ (tám mẫu, không ô nào trùng)

Sáu dòng đầu đã thành mẫu thật trong `packages/themes/` (01/12/2026). Hai dòng cuối mới là ý, chưa dựng.

| Mẫu | Hình bìa | Màu | Chữ | Ảnh | Mở và rơi | Ngày giờ | Nhịp |
|---|---|---|---|---|---|---|---|
| Tháp Ly | Tháp ly | Xanh coban, vàng champagne | Noto Serif Display, Manrope | Vòm | Rót; bọt bay lên | Số lớn theo hàng | Coban và ngà xen kẽ |
| Hỷ Khối | Chữ Song Hỷ | Son, ngà | Bricolage Grotesque, Be Vietnam Pro | Khung nét chữ | Ghép; mảnh giấy đỏ | Ô khối | Lưới ô |
| Giờ Lành | Mặt trời trên cung | Dải trời theo giờ | Epilogue, Be Vietnam Pro | Cửa tròn đỉnh theo giờ | Kéo mặt trời; cánh hoa | Đĩa tròn theo giờ | Dải ngang |
| Khăn Voan | Lớp voan rủ | Xanh lá đậm, ngà, hồng ngọc | Italianno, Mulish | Tràn viền sau voan | Vén; đốm sáng | Ngày viết bằng chữ | Viền ren |
| Đường Rước Dâu | Bản đồ vẽ | Giấy cát, rêu, đỏ son | Alegreya, Alegreya Sans | Bưu thiếp ở trạm | Xe hoa chạy; lá | Lộ trình đánh số buổi | Theo con đường |
| Vườn Trắng | Cổng hoa | Trắng, xanh rừng, hồng phấn | Fraunces, Lexend | Khung bầu dục | Hoa nở; cánh trắng | Thẻ treo so le | Nhánh lá, khoảng trắng |
| Lụa Đỏ | Dải lụa chéo, đèn lồng đơn sắc | Đỏ thắm, vàng nhạt | Chữ viết tay có tiếng Việt | Toàn màn hình, tên đè ảnh | Lụa trượt; cánh đào | Lịch tháng | Mảng đỏ và kem |
| Hai Dấu Vân | Hai vân tay ghép tim | Sữa, chàm, son | Fraunces, Mulish | Trong nét vân | Ấn giữ; chấm mực | Con dấu | Nét vẽ nối |

## 4. Đã đưa vào bản thử

`prototypes/huong-moi/song-dong.js`: lịch tháng đánh dấu ngày cưới và một đợt rơi khi mở thiệp (thêm một đợt ở lời cảm ơn), mỗi mẫu một hình và màu.

## 5. Cần chủ dự án quyết

- **Rơi liên tục:** mẫu tham khảo cho cánh hoa rơi suốt. Ràng buộc 2 trong `CLAUDE.md` cấm hiệu ứng lặp vô hạn phủ lớn, nên bản thử chỉ rơi từng đợt. Muốn rơi liên tục thì cần nới luật (đề xuất: tối đa 12 hạt nhỏ, tắt khi máy yếu hoặc bật giảm chuyển động).
- **Ảnh thật:** phần lớn vẻ đẹp của mẫu tham khảo đến từ ảnh cưới thật. Bản thử để ô trống; khi duyệt nên hình dung có ảnh.
