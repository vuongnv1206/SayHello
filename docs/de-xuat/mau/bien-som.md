# Biển Sớm — brief remake VIP (14/12/2026, chờ duyệt)

**Hiện trạng (xem bản chạy thật):** cổng vòm hoa clip-art đứng trên biển; chữ HOA giãn; pill "CHẠM ĐỂ MỞ" đè vật; hộp mời dán đáy; ấn 囍 trên thiệp biển (lệch chủ đề); thân trang dùng tranh vest/váy treo mắc áo và dấu chân sticker; tên căn giữa mọi nơi. Công thức giống cả bộ.

**Một ý:** đường chân trời. Biển và trời là hai mặt phẳng; ảnh cặp đôi nằm trên đường chân trời, cả thiệp đọc theo một ngày từ bình minh tới hoàng hôn. Không vật trang trí; không cổng, không hoa.

**Palette (giữ ID `binh-minh`, `ngoc-bich`, `hoang-hon`):** cát sáng `#F3EBDD`, nước xám xanh `#5E8591`, mực biển `#16313B`, san hô `#D9765B` (màu nhấn duy nhất), bọt sóng `#FFFFFF`.

**Chữ:** Fraunces (tên, tiêu đề; có subset vietnamese) + Be Vietnam Pro. Không chữ HOA giãn; nút "Mở thiệp" là chữ gạch chân kèm vòng tròn nhỏ, không pill.

**Bìa (bỏ công thức tên-vật-hộp-nút):**
```
┌──────────────┐
│ ảnh cưới tràn │  ← ảnh đôi tràn khung, 62% chiều cao
│ khung (hero)  │
│~~~~~~~~~~~~~~│  ← đường sóng làm mép dưới ảnh
│ Nhật Minh     │  ← tên lệch trái, serif lớn, đè mép sóng
│    & Thanh Trúc
│ 24.10.2027  Huế│
│ Mở thiệp (—)   │
└──────────────┘
```
Thông tin khách là một dòng nhỏ, không hộp.

**Chữ ký mở thiệp (≤900ms):** một con sóng quét từ dưới lên, kéo theo đường chân trời; sóng rút đi thì ảnh bìa trở thành ảnh đầu thân trang (cùng phần tử, không bật cảnh mới). Skip mở ngay.

**Thân trang:** mỗi mục nối bằng đường chân trời hạ thấp dần (bình minh → hoàng hôn đổi nền theo cuộn, scroll-linked, dự phòng tĩnh); chân dung so le, không mắc áo/ảnh vest; lễ trên dải ngang mảnh; album từng tấm lớn dùng viewer engine.

**Hoa rơi:** bỏ; thay bằng bọt/cát bay rất nhẹ qua `ambient` (shape `bot`), có ✦ tắt.

**Tự phản biện:** ảnh tràn + tên đè + sóng là công thức "editorial" quen thuộc nếu dùng cho mọi mẫu, nên chỉ Biển Sớm dùng đường chân trời làm trục; ảnh minh hoạ mặc định hiện là tranh kiến trúc nên cần bộ ảnh đôi (nhờ imagegen/ảnh khách) để cover có ý nghĩa.
