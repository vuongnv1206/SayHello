# Hộp Nhẫn — nhung, lụa, ánh cửa sổ

Khách mục tiêu: cặp đôi thích thiệp có chất liệu như ảnh chi tiết ngày cưới. Bìa là ảnh tĩnh vật chân thực; bỏ hộp vẽ CSS, hoa giấy, tia sáng và viền kim ở mọi mục.

Palette: nhung lục `#173B2D`, mực `#203128`, lụa `#F4ECDD`, đồng `#B69455`, chữ sáng `#FFF6E8`. Giữ ID `luc-bao`, `lam-dem`, `nau-tram` và tier hiện có; vật thể không bị đổi hue, mảng nền/chữ theo bảng màu. Phông Spectral (display), Be Vietnam Pro (thân), tiếng Việt.

Bìa mobile: tên trên nhung đậm → chi tiết hộp nhung chụp gần trên lụa → ngày, lời mời, nút mở. Desktop: ảnh gần tràn nửa trái, tên/lời mời bên phải, tránh cùng bố cục với hai pilot tranh bên phải. Khách bấm mở để hộp chuyển sang trạng thái mở; kéo lên là lối phụ, bỏ qua luôn có.

Thân: ảnh hero hiện thực sự một lần (bản cũ lấy khỏi album nhưng không hiển thị). Hai họ in trên lụa, chân dung không khung đá, lịch/form không viền kim; mở đầu và kết có nền nhung đậm. Giữ bản xem trước lời chúc bằng chữ, bỏ bàn 3D cố định che trang và nhẫn lăn theo cuộn. Đọc được mọi nội dung khi GPU/thư viện ngoài không sẵn sàng.

Asset mới: imagegen built-in, tĩnh vật không người, cùng góc máy cho trạng thái đóng/mở, WebP trong `art/`. Bộ minh hoạ kiến trúc/thực vật đang có trong repo là dữ liệu demo so sánh vị trí ảnh, không thay ảnh cưới thật của khách và không dùng ảnh AI người giống thật.
