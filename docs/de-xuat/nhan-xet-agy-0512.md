# Claude soát hoa-giay, hop-nhan, am-tra (05/12/2026): chưa đưa vào web

Cả ba đạt kiểm tra máy (14/14, hợp đồng 4/4) nhưng chưa đạt mắt nhìn. Mở ảnh so sánh trước khi sửa:
- Chuẩn cần đạt: C:/Users/admin/AppData/Local/Temp/claude/s/279029945884/scratchpad/shots/soi-trau-cau-dt.png, soi-thuong-dang-dt.png, soi-la-dua-dt.png, soi-cua-dong-duong-dt.png
- Bài của bạn: C:/Users/admin/AppData/Local/Temp/claude/s/279029945884/scratchpad/shots/soi-hoa-giay-dt.png, soi-hop-nhan-dt.png, soi-am-tra-dt.png

Việc chung cho cả ba:
1. Nền xanh rêu tối phủ cả trang làm ba mẫu giống nhau và nặng. Chủ dự án thích tông sáng (đã chê bản xanh tối của Biển Sớm). Mỗi mẫu cần nền sáng làm chủ, mỗi mẫu một gam riêng.
2. Hình vẽ phải có khối và chi tiết như ảnh chuẩn: đổ bóng nhiều lớp, ánh kim, hàng trăm nét nhỏ, hạt giống cố định. Không dùng hình phẳng.
3. Chân dung chú rể và cô dâu: cặp ảnh phải đẹp và khớp nhau. Được chép bộ của packages/themes/thiep-noi/images (anh4, anh5) nếu không vẽ được đẹp hơn.
4. Tiêu đề phần là lời thiệp cưới thông thường (không "Kỷ vật vàng", "Rót trà gửi lời chúc" làm tiêu đề).

hoa-giay: cửa sổ trong bìa nên có ảnh đôi uyên ương thay vì chỉ cặp nhẫn; hoa giấy cần mọc dài dọc trang, dày và nhiều tầng hơn dải mảnh bên trái; thêm ground sáng (tường vàng Hội An) xuyên suốt.

hop-nhan: hộp nhung và nhẫn cần chất liệu thật hơn (nhung có tuyết, vàng có phản quang), hộp to gấp rưỡi trên điện thoại; bớt các phần chỉ là chữ trên nền trơn.

am-tra (yếu nhất): ấm và chén quá nhỏ giữa màn trống; phải là vật chính chiếm trên nửa màn bìa, vẽ sứ men có bóng, hoa văn, khay gỗ chạm. Dòng trà rót phải thấy rõ và chén đầy dần. Chân dung hiện là hình phẳng thô. Album đang là hình khay trà lặp lại trên nền tối. Tên đôi bị gãy dòng giữa chừng ("Thanh / Trúc").

Cách làm: sửa từng mẫu một, bắt đầu từ hoa-giay. Xong mẫu nào tự chụp, tự mở ảnh đặt cạnh ảnh chuẩn, rồi mới báo.

## Lượt 2

hoa-giay và hop-nhan: đạt, Claude đã đưa vào web (mẫu 21, 22). Không sửa hai thư mục đó nữa. Ảnh xem trước của bạn chụp khi chặn Google Fonts nên chữ bị thay phông; lần sau chụp có phông thật.

am-tra: chưa đạt, sửa tiếp (chỉ trong packages/themes-wip/am-tra):
1. Album và lời cảm ơn gần như trống: khung lớn chỉ có vài hình bé xíu, nhìn như ảnh lỗi. Mỗi ảnh phải là một tĩnh vật đầy khung, vật chính chiếm ít nhất hai phần ba, có nền, bóng đổ, hoa văn (so với packages/themes/thanh-duong/images và trau-cau/images).
2. Bìa: ấm, chén, khay phải chiếm ít nhất một nửa chiều cao màn 390x844; ấm không lệch sát mép trái; khi rót, tên đôi không được trôi đè lên ấm (khung 1300ms đang đè).
3. Màn đầu sau khi mở chỉ có chữ trên nền trơn: phải giữ ấm chén đã rót (liền mạch với bìa).
4. Bỏ đường chỉ cam mảnh bên phải nếu không làm nó thành vật có hình (ví dụ cành trà thật mọc dọc thiệp).
5. Các phần còn lại cần hoa văn và chất liệu riêng của trà (gỗ, sứ men, lá trà), không chỉ thẻ trắng.
Chụp xong tự mở ảnh, đặt cạnh ảnh chuẩn, rồi mới báo.

## Lượt 3

am-tra: Claude tự sửa tiếp, bạn KHÔNG sửa packages/themes-wip/am-tra nữa.

Việc mới của bạn: mẫu cuon-lua (Cuốn Lụa) trong packages/themes-wip/cuon-lua.
- Chất riêng: bìa là cuộn lụa buộc dây, khách tự tay kéo dây rồi cuộn lụa mở dọc xuống; cả thiệp nằm trên một dải lụa liền, hai trục gỗ; thư pháp và hoa thêu hiện dần theo lượt lướt; khách đóng dấu son tên mình khi xác nhận.
- Nền sáng (lụa ngà), gam riêng không trùng mẫu đã có (xem Trầu Cau, Thánh Đường, Hiên Hoa Giấy, Hộp Nhẫn).
- Hình phải dày chi tiết, có khối, bóng đổ như packages/themes/thanh-duong. Vật chính trên bìa chiếm ít nhất nửa màn 390x844. Ảnh album là tĩnh vật đầy khung.
- Tiêu đề phần là lời thiệp cưới thông thường.
- Chỉ viết trong packages/themes-wip/ và prototypes/. Không git, không sửa apps/web, packages/engine, package-lock.
