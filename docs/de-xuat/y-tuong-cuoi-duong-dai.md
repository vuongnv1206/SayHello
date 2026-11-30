# SayHello: 6 concept thiệp cưới đương đại

Ngày 30/11/2026. Tài liệu brainstorm, chưa sửa tệp nào trong repo. Wireframe chỉ diễn tả khung xương, không đúng tỷ lệ chữ.

## 0. Vì sao bộ hiện tại trông chung chung

Nhận xét từ ảnh tổng hợp 18 bìa và một số trang mobile/desktop:

1. Đa số bìa là một khối canh giữa: nhãn nhỏ, tên cỡ nhỏ, một nút. Đổi màu, đổi vật thể, nhưng bộ xương giống nhau.
2. Ở các trang đã xem, ý tưởng mạnh ở bìa rồi yếu dần: lịch lễ, đếm ngược, form và QR quay về khối quen thuộc.
3. Nhiều chữ nhỏ, nhiều hộp lồng hộp, khoảng trống không có chủ ý. Giao diện dựa vào hình minh hoạ, trong khi hình minh hoạ đang đơn giản.
4. Cần một desktop được thiết kế như một bố cục riêng, không phải cột điện thoại phóng to.

## Luật chung cho cả 6 concept

- Một hình khối chủ đạo, khổ lớn, tràn viền. Không có "tấm thẻ nằm giữa nền".
- Tên cô dâu chú rể từ 40px ở khổ 390 (khổ 320 từ 32px, tên dài xuống dòng, không cắt). Lời mời trang trọng luôn có mặt.
- Bìa đã đủ tên khách, tên đôi, ngày, nơi. Nút phụ "Giờ, nơi, hồi âm" luôn bấm được.
- Bộ xương đi tới tận RSVP, mừng cưới và lời cảm ơn. Không dán khối form chung vào cuối.
- Ảnh chỉ là một lớp: bỏ hết ảnh thì thiệp vẫn đẹp.
- Một khoảnh khắc đặc trưng, mở bìa không quá 900ms, có nút bấm thay cho vuốt/kéo. `?tier=lite` và reduced-motion hiện thẳng trạng thái cuối.
- Phông đã kiểm tra có subset `vietnamese` trên Google Fonts ngày 30/11/2026. Nhãn từ 13px, thân bài từ 16px.

---

## 1. HỶ KHỐI: chữ 囍 là kiến trúc của thiệp

**Ý tưởng:** chữ Song Hỷ dựng bằng khối hình học khổ lớn; các nét và ô "khẩu" là ngăn chứa nội dung; nửa nhà trai và nửa nhà gái trượt vào nhau mới thành chữ.

**Vì sao là đám cưới:** 囍 là dấu hiệu đám cưới mà người Việt nhận ra ngay, không cần ảnh hay hoa. Bản này bỏ vàng kim, đèn lồng, rồng phượng. Khác mẫu "Song Gia" (chia đôi và thẻ) và bản Song Hỷ cũ còn trong lịch sử git: ở đây chữ chính là lưới bố cục.

### Wireframe điện thoại
```text
[1. Bìa: hai nửa tách]       [2. Đã ghép: thiệp mời]   
┌────────────────────────┐   ┌────────────────────────┐
│ Trân trọng kính mời    │   │  LỄ THÀNH HÔN          │
│       CHỊ LAN          │   │                        │
│                        │   │▀▀▀██▀▀▀▀▀▀▀▀▀▀▀▀██▀▀▀  │
│▀▀██▀▀            ▀▀██▀▀│   │█▀▀▀▀▀▀▀▀▀█ █▀▀▀▀▀▀▀▀▀█ │
│▀▀▀▀▀▀            ▀▀▀▀▀▀│   │█  Nhật   █ █  Thanh  █ │
│█▀▀▀▀█            █▀▀▀▀█│   │█  Minh   █ █  Trúc   █ │
│█▄▄▄▄█            █▄▄▄▄█│   │█▄▄▄▄▄▄▄▄▄█ █▄▄▄▄▄▄▄▄▄█ │
│ NHẬT MINH              │   │██ 24 · 10 · 2027 █████ │
│            THANH TRÚC  │   │   âm lịch 25 tháng 9   │
│▀▄▄▄▀              ▀▄▄▄▀│   │█▀▀▀▀▀▀▀▀▀█ █▀▀▀▀▀▀▀▀▀█ │
│█▀▀▀▀█            █▀▀▀▀█│   │█  17:30  █ █ Bên Sông█ │
│█▄▄▄▄█            █▄▄▄▄█│   │█  tiệc   █ █ Huế     █ │
│                        │   │█▄▄▄▄▄▄▄▄▄█ █▄▄▄▄▄▄▄▄▄█ │
│ CN 24.10.2027 · Huế    │   │                        │
│   [ Ghép chữ Hỷ ]      │   │ [ Xác nhận tham dự ]   │
└────────────────────────┘   └────────────────────────┘
```
```text
[3. Hai nhà và lễ]           [4. Ảnh trong ô chữ]      
┌────────────────────────┐   ┌────────────────────────┐
│▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀│   │████████████████████████│
│ NHÀ TRAI  █ NHÀ GÁI    │   │██┌──────────────────┐██│
│ Ông Hải   █ Ông Phước  │   │██│                  │██│
│ Bà Tâm    █ Bà Lan     │   │██│    ảnh 1 (4:5)   │██│
│▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀│   │██│                  │██│
│██ 09:00 ███████████████│   │██└──────────────────┘██│
│   Lễ vu quy            │   │████████████████████████│
│   Tư gia nhà gái       │   │██┌───────┐████┌─────┐██│
│   Chỉ đường · Lưu lịch │   │██│ ảnh 2 │████│  3  │██│
│██ 17:30 ███████████████│   │██└───────┘████└─────┘██│
│   Tiệc cưới            │   │████████████████████████│
│   Nhà hàng Bên Sông    │   │  Ô cuối là form hồi âm │
│   Chỉ đường · Lưu lịch │   │  gửi xong: ô tô đặc    │
└────────────────────────┘   └────────────────────────┘
```

### Desktop 1440
```text
┌────────────────────────────────────────────────────────────────────────┐
│ LỄ THÀNH HÔN · kính mời Chị Lan                              [Hồi âm]  │
│                                                                        │
│ NHÀ TRAI     ▀▀▀▀▀██▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀██▀▀▀▀▀        NHÀ GÁI       │
│ Ông, Bà      █▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀█  █▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀█        Ông, Bà       │
│ địa chỉ      █   NHẬT MINH   █  █  THANH TRÚC   █        địa chỉ       │
│              █▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄█  █▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄█                      │
│ 17:30        ████████  CHỦ NHẬT · 24.10.2027  ██████        09:00      │
│ Tiệc cưới    █▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀█  █▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀█        Vu quy        │
│ Bên Sông     █   ảnh / giờ   █  █   ảnh / nơi   █        Tư gia        │
│ [bản đồ]     █▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄█  █▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄█        [bản đồ]      │
└────────────────────────────────────────────────────────────────────────┘
```

Ba cột: nhà trai bên trái, chữ Hỷ vuông khoảng 760px ở giữa, nhà gái bên phải. Cuộn trang thì chữ đứng yên (sticky), nội dung trong bốn ô đổi lần lượt (mời, ảnh, câu chuyện, hồi âm); hai cột bên giữ nguyên nên giờ và nơi luôn nhìn thấy. Màn thấp hơn 900px thì co chữ theo chiều cao.

**Màu:** son `#C4210F` (chữ ngà trên son đạt 5,5:1), ngà `#FFF6F0`, hồng phấn `#F6D3CB`, mận đậm `#3A0B12`. Trên nền hồng phấn chỉ dùng mận cho chữ.
**Phông:** Bricolage Grotesque (tên, giờ) + Be Vietnam Pro (thân bài).

**Ảnh:** nằm trong ô "khẩu", phủ duotone son/hồng để mọi nguồn ảnh (kể cả minh hoạ) đồng bộ; chạm vào ảnh thì trả màu gốc. Không có ảnh: ô hiện chữ cái đầu hai người dựng cùng hệ khối.

**Khoảnh khắc đặc trưng, "Ghép Hỷ":** hai nửa chữ trượt vào giữa, khớp nhau, một vệt sáng chạy đúng một lần dọc đường ghép, tên hai người vào hai ô trên. Làm bằng SVG hoặc CSS grid khoảng 24 hình chữ nhật, chỉ animate `transform`, `opacity` và `clip-path`, khoảng 600ms; kéo ngón tay cũng ghép được. Khi cuộn, một ô chữ nở thành khung nội dung bằng kỹ thuật FLIP. Không cần thư viện nặng.

### 3 biến thể khác cấu trúc
1. **Khối Đặc:** như trên. Lưới ô đầy, nội dung nằm trong ô, đọc dọc.
2. **Một Nét Rỗng:** chữ dựng bằng đường viền kiến trúc, nội dung nằm trong khoảng âm như mặt bằng các gian phòng; cuộn thì đường nét tự vẽ dẫn sang gian kế (`stroke-dashoffset`). Nền ngà, nhiều khoảng thở, hợp giọng mời hai họ.
3. **Hỷ Muôn Mảnh:** chữ ghép từ lưới ô vuông nhỏ; mỗi lời chúc thắp một ô, chạm ô để đọc. Trang là một bức tường chữ và ngăn đọc kéo từ dưới. Cần backend mới thấy ô của khách khác; bản đầu chỉ sáng ô của chính khách.

**Rủi ro bị chê:** (a) "quê, phông cưới hội trường" nếu dùng đỏ cờ hoặc thêm vàng, hoa văn; (b) chữ Hỷ sai tự dạng hoặc giống trò xếp gạch, cần vẽ tay SVG cho chuẩn; (c) ô hẹp trên 320px ép tên dài, khi tên quá khoảng 10 ký tự phải chuyển ra dải ngang; (d) có gia đình không muốn dùng chữ Hán; (e) tên mẫu dễ bị lẫn với bản Song Hỷ cũ.

---

## 2. GIỜ LÀNH: sắp đặt ánh sáng theo giờ cưới

**Ý tưởng:** cả thiệp là một tác phẩm ánh sáng; một khung mở lớn và đường chân trời đổi màu, đổi hình theo từng giờ của ngày cưới.

**Vì sao là đám cưới:** người Việt chọn ngày tốt, giờ lành. Lịch trình thật (vu quy, thành hôn, tiệc) trở thành trục đọc, giờ tiệc là điểm sáng nhất. Lời mời và tên đôi đặt trên đường chân trời.

### Wireframe điện thoại
```text
[1. Bìa: trước giờ lành]     [2. 09:00 Vu quy]         
┌────────────────────────┐   ┌────────────────────────┐
│ Trân trọng kính mời    │   │ LỄ VU QUY      ┃ ● 09h │
│       Chị Lan          │   │                ┃       │
│                        │   │    ┌──────┐    ┃       │
│        ▄▄████▄▄        │   │    │░░░░░░│    ┃ ○ 11h │
│     ▄██▓▓▓▓▓▓██▄       │   │    │░░░░░░│    ┃       │
│    ██▓▓ 17:30 ▓▓██     │   │    │░cửa░░│    ┃       │
│    ██▓▓▓▓▓▓▓▓▓▓▓██     │   │    │░sáng░│    ┃       │
│════════════════════════│   │════╧══════╧════╋═══════│
│ NHẬT MINH              │   │ Tư gia nhà gái ┃ ○ 17h │
│ & THANH TRÚC           │   │ Kim Long, Huế  ┃       │
│                        │   │ Ông Phước      ┃       │
│ Chủ Nhật 24.10.2027    │   │ Bà Ngọc Lan    ┃       │
│ Huế · âm lịch 25.09    │   │                        │
│                        │   │ Chỉ đường · Lưu lịch   │
│ ○━━━━━●  kéo tới giờ   │   │                        │
└────────────────────────┘   └────────────────────────┘
```
```text
[3. 17:30 Tiệc cưới]         [4. Đêm: ảnh và hồi âm]   
┌────────────────────────┐   ┌────────────────────────┐
│ TIỆC CƯỚI      ┃ ○ 09h │   │ ĐÊM VUI                │
│                ┃       │   │                        │
│     ▄████▄     ┃       │   │┌──────────────────────┐│
│   ▄████████▄   ┃ ○ 11h │   ││ ảnh toàn cảnh 16:9   ││
│  ████████████  ┃       │   │└──────────────────────┘│
│  ██ hoàng  ██  ┃       │   │┌──────┐┌──────┐┌──────┐│
│  ██ hôn    ██  ┃       │   ││cửa 2 ││cửa 3 ││cửa 4 ││
│════════════════╋═══════│   │└──────┘└──────┘└──────┘│
│ NHÀ HÀNG       ┃ ● 17h │   │                        │
│ BÊN SÔNG       ┃       │   │ Thắp một ngọn đèn:     │
│ 12 Lê Lợi      ┃       │   │ ( ) Mình sẽ đến        │
│                        │   │ ( ) Gửi lời chúc xa    │
│ [ Chỉ đường ]          │   │ [ Thắp đèn ]           │
│ [ Xác nhận tham dự ]   │   │════════════════════════│
└────────────────────────┘   └────────────────────────┘
```

### Desktop 1440
```text
┌────────────────────────────────────────────────────────────────────────┐
│ Trân trọng kính mời Chị Lan        09:00    11:00    17:30    [Hồi âm] │
│                                                                        │
│                    .  - ~ ~ ~ - .            ┌──────────────────────┐  │
│              .  ~                  ● 17:30   │ TIỆC CƯỚI            │  │
│          .                            ~ .    │ Nhà hàng Bên Sông    │  │
│       .                                   .  │ chỉ đường · lưu lịch │  │
│                                              └──────────────────────┘  │
│════════════════════════════════════════════════════════════════════════│
│  N H Ậ T   M I N H            &            T H A N H   T R Ú C         │
│  Chủ Nhật · 24.10.2027 · âm lịch 25.09 · Huế                           │
└────────────────────────────────────────────────────────────────────────┘
```

Toàn màn hình là bầu trời: tên trải ngang trên đường chân trời, mặt trời đi theo cung rộng cả 1440, thanh giờ nằm trên cùng. Mỗi mốc giờ là một cảnh đổi tại chỗ (bảng thông tin nằm phía đối diện hoặc ngay dưới mặt trời), ảnh hiện thành dãy cửa sáng dọc chân trời.

**Màu:** rạng đông `#FBE9DF` đến `#F6C4C0`; giờ vàng `#FF9A62` đến `#F1566F`; đêm `#4B3480` đến `#17133A`; mực `#231A3D`; chữ sáng `#FFF8F2`. Chữ nhỏ không đặt lên vùng chuyển màu giữa.
**Phông:** Epilogue (nét 200–300 cho giờ và tên) + Be Vietnam Pro.

**Ảnh:** cắt theo khung mở (cửa, tròn, dải ngang); ánh màu chỉ viền mép, không phủ lên mặt người. Không có ảnh thì khung là ánh sáng thuần, bố cục vẫn trọn.

**Khoảnh khắc đặc trưng, "Kéo mặt trời tới giờ lành":** khách kéo chấm sáng (hoặc bấm một lần), trời chuyển từ sáng sớm sang hoàng hôn trong 700ms, tới giờ tiệc thì quầng sáng nở quanh tên. Các tầng gradient vẽ sẵn, chỉ đổi `opacity`; mặt trời di chuyển bằng `transform` theo một biến `--p`; nhiễu hạt SVG tĩnh để giảm sọc màu. Không canvas, không vòng lặp.

### 3 biến thể khác cấu trúc
1. **Nhật Hành:** như trên. Cung tròn và trục giờ, đọc theo thời gian trong ngày.
2. **Tuần Trăng:** cho tiệc tối. Trục đọc là lịch âm: lưới các vầng trăng đếm tới ngày cưới, chạm vầng trăng ngày cưới để mở lễ. Bố cục lưới tròn, không có đường chân trời.
3. **Khe Sáng:** ba cột ánh sáng đứng (vu quy, thành hôn, tiệc) như sắp đặt trong sảnh; chạm một cột thì cột nở rộng, hai cột kia thu thành dải mang nhãn giờ. Thông tin chính nằm trong một màn.

**Rủi ro bị chê:** (a) giống app thời tiết hoặc app thiền, nên lời mời và hai họ phải xuất hiện sớm, chữ to; (b) gradient dễ thành "nền AI", cần khung mở sắc cạnh đối lại; (c) sọc màu, bệt trên màn rẻ; (d) đám cưới một buổi thì trục giờ mỏng, thay bằng đón khách, làm lễ, khai tiệc.

---

## 3. KHĂN VOAN: vén voan, đọc theo đường rủ

**Ý tưởng:** tên đôi được "thêu" trên lớp voan cô dâu khổ cả màn hình; khách vén voan, viền ren uốn cong trở thành khung xương của cả thiệp.

**Vì sao là đám cưới:** vén khăn voan là khoảnh khắc gắn riêng với lễ cưới. Chất liệu là thời trang cưới đương đại, không phải đạo cụ hoài niệm.

### Wireframe điện thoại
```text
[1. Bìa: voan đang phủ]      [2. Đã vén: chân dung]    
┌────────────────────────┐   ┌────────────────────────┐
│░░░░░░░░░░░░░░░░░░░░░░░░│   │◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡│
│░░ Trân trọng kính mời ░│   │  `-.__ 24.10 __.-`     │
│░░░░░░░ Chị Lan ░░░░░░░░│   │                        │
│░░░░░░░░░░░░░░░░░░░░░░░░│   │      ảnh tràn viền     │
│░░  NHẬT MINH  ░░░░░░░░░│   │      rõ nét dần        │
│░░░░░░░░   &   ░░░░░░░░░│   │                        │
│░░░░░░░  THANH TRÚC  ░░░│   │                        │
│░░░░░░░░░░░░░░░░░░░░░░░░│   │  `-.             .-`   │
│░░░░ (bóng người mờ) ░░░│   │      `--.___.--`       │
│░░░░░░░░░░░░░░░░░░░░░░░░│   │ Lễ Thành Hôn của       │
│◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡│   │ NHẬT MINH              │
│ CN 24.10.2027 · Huế    │   │ & THANH TRÚC           │
│                        │   │ 17:30 · Bên Sông       │
│    ↑ Vén khăn voan     │   │ [ Xác nhận tham dự ]   │
└────────────────────────┘   └────────────────────────┘
```
```text
[3. Lễ và tiệc: hai tà]      [4. Ảnh dưới lớp voan]    
┌────────────────────────┐   ┌────────────────────────┐
│╲                       │   │┌──────────────────────┐│
│ ╲  VU QUY              │   ││                      ││
│  ╲ 09:00 · CN 24.10    │   ││      ảnh 1 rõ        ││
│   ╲ Tư gia nhà gái     │   ││                      ││
│    ╲ Chỉ đường         │   │◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡│
│     ╲◡◡◡               │   │░░░░░░ ảnh 2 (phủ) ░░░░░│
│              ◡◡◡◡◡╱    │   │░░░░ cuộn tới thì ░░░░░░│
│    THÀNH HÔN & TIỆC╱   │   │░░░░░ voan nhấc lên ░░░░│
│          17:30    ╱    │   │◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡◡│
│   Nhà hàng Bên Sông╱   │   │ Gửi lời tới đôi mình   │
│      12 Lê Lợi    ╱    │   │ ( ) Sẽ đến  ( ) Bận    │
│        Chỉ đường ╱     │   │ [ Gửi hồi âm ]         │
│             ◡◡◡◡╱      │   │                        │
│                        │   │                        │
└────────────────────────┘   └────────────────────────┘
```

### Desktop 1440
```text
┌────────────────────────────────────────────────────────────────────────┐
│╲__                        __╱╲__                        __╱╲__         │
│   --.__  24.10.2027  __.--      --.__  kính mời  __.--       --.__ Huế │
│                                                                        │
│ ┌────────────┐                                        ┌────────────┐   │
│ │ ảnh dọc    │          NHẬT MINH                     │            │   │
│ │ chú rể     │               &                        │ ảnh dọc    │   │
│ │            │                    THANH TRÚC          │ cô dâu     │   │
│ └────────────┘                                        │            │   │
│                                                       └────────────┘   │
│ 09:00 Vu quy          17:30 Tiệc · Bên Sông · chỉ đường        [Hồi âm]│
└────────────────────────────────────────────────────────────────────────┘
```

Ba nhịp voan võng chạy ngang đỉnh màn hình, ngày, lời mời, nơi nằm ở đáy mỗi nhịp. Hai chân dung dọc kẹp hai bên tên, đặt lệch bậc. Cuộn xuống, ảnh là ba cột cao thấp, mỗi cột có viền rủ riêng.

**Màu:** đen satin `#131015` (nền bìa, làm voan nổi), voan ngà `#F7F2F3`, hồng khói `#E9C7C3`, mực `#2A2230`, mận nhấn `#7A2E45`. Thân trang chuyển sang nền ngà để đọc.
**Phông:** Noto Serif Display (Light và Light Italic, chỉ cho tên và tiêu đề) + Mulish. Dùng serif theo ngôn ngữ tạp chí thời trang, không theo kiểu thiệp giấy cổ.

**Ảnh:** lớp voan che bớt ảnh yếu; sau khi vén ảnh tràn viền. Chuẩn bị sẵn một bản ảnh mờ thu nhỏ rồi chuyển chồng sang bản nét, không animate `blur`.

**Khoảnh khắc đặc trưng, "Vén voan":** vuốt lên, voan chia khoảng 20 dải dọc nâng lệch pha thành nếp gợn, tên bay theo rồi hạ đúng vị trí trên thiệp. Canvas 2D (lưới tulle vẽ một lần vào pattern, viền ren là đường SVG), ngón tay điều khiển tiến độ, thả tay chạy nốt trong 700ms rồi dừng vòng vẽ. Bản lite: một lớp CSS trượt lên.

### 3 biến thể khác cấu trúc
1. **Voan Dài:** nâng thẳng đứng; đuôi voan chạy dọc mép trái làm sống trang, các mục treo dọc theo.
2. **Hai Tà:** hai vạt lụa tách chéo (gợi tà áo dài); mọi mục là mảng chéo bất đối xứng xen kẽ trái phải, cô dâu và chú rể cân vai.
3. **Voan Lưới:** voan lưới chấm bi ngắn kiểu mũ cưới; nội dung nằm trong các cửa elip lớn, chuyển từng cửa theo nấc, không dùng đường rủ.

**Rủi ro bị chê:** (a) voan thành "sương xám", chữ khó đọc, nên tên phải nằm trên voan với tương phản đủ; (b) ren vector giống clip-art, chỉ giữ viền vỏ sò và lỗ khoen; (c) giật trên máy tầm trung; (d) nghiêng về cô dâu; (e) gợi lại rèm mỏng của Photobooth, bản thử phải chứng minh khác.

---

## 4. VƯỜN TREO: sắp đặt hoa treo trần

**Ý tưởng:** màn hình là trần sảnh tiệc có hàng chục dây treo; thông tin là những thẻ treo ở các độ cao khác nhau; khách hồi âm thì treo thêm một đoá mang tên mình.

**Vì sao là đám cưới:** hoa treo là ngôn ngữ dàn dựng tiệc cưới đương đại; thẻ treo gợi thẻ chỗ ngồi và thẻ lời chúc tại tiệc.

### Wireframe điện thoại
```text
[1. Bìa: rèm dây hoa]        [2. Đã vén: thẻ theo giờ] 
┌────────────────────────┐   ┌────────────────────────┐
│ │  │ │  │  │ │  │ │ │  │   ││ │                 │ │ │
│ │  ● │  │  │ *  │ │ ●  │   │● │      │          │ * │
│ *    │  ●  │    │ *    │   │  *   ┌──┴─────┐    │   │
│      *     │    ●      │   │      │ 09:00  │    ●   │
│   Trân trọng kính mời  │   │      │ Vu quy │        │
│        Chị Lan         │   │      └────────┘  │     │
│                        │   │          ┌───────┴──┐  │
│      NHẬT MINH         │   │          │ 17:30    │  │
│          &             │   │          │ Tiệc     │  │
│      THANH TRÚC        │   │          │ Bên Sông │  │
│                        │   │          └──────────┘  │
│  ┆ 24.10.2027 · Huế ┆  │   │  Dây càng dài,         │
│                        │   │  giờ càng muộn         │
│  ← Vén dây hoa →       │   │ [ Xác nhận tham dự ]   │
└────────────────────────┘   └────────────────────────┘
```
```text
[3. Ảnh: đĩa treo]           [4. Treo đoá của bạn]     
┌────────────────────────┐   ┌────────────────────────┐
│     │            │     │   │  │  *  ●  │  *  │  ●   │
│     │            │     │   │  │ Lan  Hà │ Tú  │ Vy  │
│  .──┴──.         │     │   │  ●          *          │
│ (  ảnh  )        │     │   │                        │
│ (   1   )     .──┴──.  │   │ Chọn đoá hoa           │
│  '─────'     (  ảnh  ) │   │  (*)  (●)  (@)         │
│      │       (   2   ) │   │                        │
│      │        '─────'  │   │ Tên: Chị Lan           │
│   .──┴──.          │   │   │ ( ) Sẽ đến  ( ) Bận    │
│  (  ảnh  )         │   │   │ Lời chúc ___________   │
│  (   3   )      .──┴─. │   │                        │
│   '─────'      (  4   )│   │ [ Treo hoa ]           │
│                 '────' │   │                        │
└────────────────────────┘   └────────────────────────┘
```

### Desktop 1440
```text
┌────────────────────────────────────────────────────────────────────────┐
│ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │  │
│ * │ ● │ │ * │ ● │ │ │ * │ │ ● │ │ │ │ ● │ │ * │ │ │ ● │ * │ │ ● │ *    │
│   ●   * │   ●   │ │ │   * │   │ │ │ │   * │   ● * │   ●   │ ● *   ●    │
│         ●       * ●                       ● *       ●                  │
│  ┌────────┐          NHẬT MINH  &  THANH TRÚC            ┌────────┐    │
│  │ 09:00  │          Trân trọng kính mời Chị Lan         │ 17:30  │    │
│  │ Vu quy │              24.10.2027 · Huế                │ Tiệc   │    │
│  └────────┘                  [ Hồi âm ]                  └────────┘    │
└────────────────────────────────────────────────────────────────────────┘
```

Trần dây trải hết bề ngang, đường đáy hoa tạo vòm ôm lấy tên. Thông tin chính nằm trong màn đầu dưới dạng thẻ treo cân hai bên; cuộn xuống là hàng đĩa ảnh dài ngắn.

**Màu:** trắng sảnh `#F3EFE8`, mực `#17120F`, mận `#5B1A45`, san hô `#FF7556`, xanh chồi `#C9D872`.
**Phông:** Fraunces (trục mềm, cho tên) + Hanken Grotesk.

**Ảnh:** đĩa tròn và bầu dục treo lệch tầng; chạm để mở khung chữ nhật đầy đủ (tránh cắt mất mặt). Hoa là hình cắt phẳng khổ lớn, 5 dáng sinh theo thuật toán từ tên đôi nên mỗi cặp có vườn riêng.

**Khoảnh khắc đặc trưng:** vuốt ngang để rẽ rèm, dây lệch và đung đưa tắt dần (không quá ±5°) rồi đứng yên; gửi hồi âm thì một đoá trượt dọc dây xuống kèm tên. SVG hoặc canvas 2D, lò xo giảm chấn chỉ chạy khi đang tương tác.

### 3 biến thể khác cấu trúc
1. **Hoa Treo:** dây dọc, thẻ theo độ cao.
2. **Dải Lụa:** năm dải lụa bản rộng buông từ đỉnh, mỗi dải là một cột nội dung chữ lớn; chạm một dải để mở rộng thành trang.
3. **Cân Bằng:** vật treo kiểu đòn cân nhiều tầng; nhánh trái nhà trai, nhánh phải nhà gái, gốc chung mang tên đôi; đọc theo cây phân nhánh.

**Rủi ro bị chê:** (a) hoa vẽ máy thành sến hoặc trẻ con, rủi ro lớn nhất vì vẻ đẹp nằm ở nét vẽ; (b) dây cắt ngang chữ, rối trên 320px; (c) gợi lại "Tơ Hồng" (đường chỉ chạy dọc); (d) muốn thấy hoa của khách khác cần backend.

---

## 5. BÀN TIỆC DÀI: nhìn thẳng từ trên xuống

**Ý tưởng:** thiệp là mặt bàn tiệc do đôi dàn dựng; mỗi bộ đĩa là một mục và có một chỗ ghi sẵn tên khách.

**Vì sao là đám cưới:** bàn tiệc, thực đơn, thẻ tên, ly nâng chúc là hình ảnh tiệc cưới; lời mời theo nghĩa đen là "giữ cho bạn một chỗ".

### Wireframe điện thoại
```text
[1. Bìa: bàn đã dọn]         [2. Chương trình]         
┌────────────────────────┐   ┌────────────────────────┐
│▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒│   │▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒│
│▒ (o)    hoa       (o) ▒│   │▒ ┌──────────────────┐ ▒│
│▒    .-----------.     ▒│   │▒ │ CHƯƠNG TRÌNH     │ ▒│
│▒   /  NHẬT MINH  \    ▒│   │▒ │                  │ ▒│
│▒  |       &       |   ▒│   │▒ │ 09:00            │ ▒│
│▒   \ THANH TRÚC  /    ▒│   │▒ │ Lễ vu quy        │ ▒│
│▒    '-----------'     ▒│   │▒ │                  │ ▒│
│▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒│   │▒ │ 17:30            │ ▒│
│▒  Trân trọng kính mời ▒│   │▒ │ Tiệc cưới        │ ▒│
│▒   ┌─ CHỊ LAN ─┐      ▒│   │▒ │                  │ ▒│
│▒   └───────────┘      ▒│   │▒ │ Nhà hàng Bên Sông│ ▒│
│▒ 24.10 · 17:30 · Huế  ▒│   │▒ │ [ Chỉ đường ]    │ ▒│
│▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒│   │▒ └──────────────────┘ ▒│
│  [ Ngồi vào bàn ]      │   │▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒│
└────────────────────────┘   └────────────────────────┘
```
```text
[3. Ảnh trong lòng đĩa]      [4. Giữ chỗ]              
┌────────────────────────┐   ┌────────────────────────┐
│▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒│   │▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒│
│▒    .──────────.      ▒│   │▒  GIỮ CHỖ CHO BẠN     ▒│
│▒   (   ảnh 1    )  Y  ▒│   │▒ ┌──────────────────┐ ▒│
│▒    '──────────'      ▒│   │▒ │ Tên: Chị Lan     │ ▒│
│▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒│   │▒ └──────────────────┘ ▒│
│▒      .──────────.    ▒│   │▒  Đi mấy người?       ▒│
│▒  Y  (   ảnh 2    )   ▒│   │▒  (1)  (2)  (3)       ▒│
│▒      '──────────'    ▒│   │▒  Ăn chay ( )         ▒│
│▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒│   │▒ [ Đặt thẻ lên bàn ]  ▒│
│▒    .──────────.      ▒│   │▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒│
│▒   (   ảnh 3    )     ▒│   │▒ Mừng cưới: hai ly,   ▒│
│▒    '──────────'      ▒│   │▒ mỗi ly một mã QR     ▒│
└────────────────────────┘   └────────────────────────┘
```

### Desktop 1440
```text
┌────────────────────────────────────────────────────────────────────────┐
│        [ghế]         [ghế]         [ghế]         [ghế]         [ghế]   │
│▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒│
│▒ (thực đơn)     (ảnh)      ( NHẬT MINH   )      (ảnh)      (bản đồ)  ▒ │
│▒  09:00 lễ                 ( & THANH TRÚC)                 Bên Sông  ▒ │
│▒  17:30 tiệc      Y          24.10.2027           Y        chỉ đường ▒ │
│▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒│
│        [ghế]         [ghế]       [CHỊ LAN]       [ghế]         [ghế]   │
└────────────────────────────────────────────────────────────────────────┘
```

Cả bàn nằm ngang trong một màn 1440x900: tên ở đĩa trung tâm, chương trình bên trái, bản đồ bên phải, ghế của khách sáng ở mép dưới. Bấm một bộ đĩa thì mục đó mở lớn tại chỗ. Không cần cuộn để biết giờ và nơi.

**Màu:** khăn bơ `#F2E8CB`, sứ `#FFFDF7`, anh đào `#9E1430`, ô liu `#46522A`, mực `#241A10`.
**Phông:** Prata (tên) + Commissioner.

**Ảnh:** đặt trong lòng đĩa tròn hoặc bầu dục, vành đĩa là hoạ tiết hình học sinh từ chữ cái đầu của đôi.

**Khoảnh khắc đặc trưng, "Đặt thẻ tên":** kéo (hoặc bấm) thẻ mang tên khách vào chỗ trống, hai ly chạm nhau một lần, đĩa lật mở lời mời. SVG và CSS transform khoảng 650ms; bóng đổ vẽ sẵn.

### 3 biến thể khác cấu trúc
1. **Bàn Dài:** trục thẳng, đọc dọc trên điện thoại.
2. **Mâm Tròn:** bàn tiệc tròn mười chỗ kiểu Việt; mâm xoay giữa đưa từng mục về trước mặt khách theo nấc (bấm hoặc vuốt). Bố cục hướng tâm, một màn.
3. **Sơ Đồ Sảnh:** mặt bằng sảnh với sân khấu, lối đi, các bàn; chạm bàn nhà trai, nhà gái, bạn bè để mở mục tương ứng.

**Rủi ro bị chê:** (a) giống thực đơn nhà hàng; (b) đồ vật vẽ vector thành clip-art; (c) trùng chủ đề với mẫu "Thiệp Bàn Tiệc" đang có, chỉ nên làm nếu thay hẳn mẫu đó; (d) hình tròn phí chỗ trên 320px.

---

## 6. KHẮC TRONG NHẪN: editorial trang sức

**Ý tưởng:** hai chiếc nhẫn khổ khổng lồ lồng nhau, tên đôi khắc chạy theo vành; mỗi mục là một cung của vòng.

**Vì sao là đám cưới:** nhẫn là biểu tượng cưới phổ quát; khắc tên và ngày trong lòng nhẫn là việc các đôi thật sự làm.

### Wireframe điện thoại
```text
[1. Bìa: hai vòng]           [2. Cung ngày cưới]       
┌────────────────────────┐   ┌────────────────────────┐
│  Trân trọng kính mời   │   │╲                       │
│        Chị Lan         │   │ ╲╲   THIỆP MỜI         │
│                        │   │  ╲╲  LỄ THÀNH HÔN      │
│     .─~~~~~─.          │   │   ││                   │
│   ╱  NHẬT     ╲        │   │   ││   24              │
│  │   MINH      │       │   │   ││   tháng 10        │
│  │       .─~~~─┼─.     │   │   ││   2027            │
│   ╲     ╱      │  ╲    │   │   ││   Chủ Nhật        │
│     '─~~┼~~~'  ╱    │  │   │   ││   âm lịch 25.09   │
│        │  THANH     │  │   │  ╱╱                    │
│         ╲  TRÚC     ╱  │   │  ╱╱  Nhật Minh         │
│           '─~~~~~─'    │   │ ╱╱   & Thanh Trúc      │
│ 24.10.2027 · Huế       │   │╱                       │
│    [ Lồng nhẫn ]       │   │ [ Xác nhận tham dự ]   │
└────────────────────────┘   └────────────────────────┘
```
```text
[3. Lễ theo cung]            [4. Ảnh và lời đồng ý]    
┌────────────────────────┐   ┌────────────────────────┐
│                     ╲╲ │   │      .─~~~~~~─.        │
│  09:00 ●─────────────│││   │    ╱   ảnh 1    ╲      │
│  Vu quy              │││   │   │    (tròn)    │     │
│  Tư gia nhà gái      │││   │    ╲            ╱      │
│                      │││   │      '─~~~~~~─'        │
│  11:00 ●─────────────│││   │   ┌───────┐ ┌───────┐  │
│  Thành hôn           │││   │   │ ảnh 2 │ │ ảnh 3 │  │
│                      │││   │   └───────┘ └───────┘  │
│  17:30 ●─────────────│││   │                        │
│  Nhà hàng Bên Sông   │││   │ Giữ nút để khép vòng   │
│  Chỉ đường          ╱╱ │   │        (    )          │
│                    ╱╱  │   │ "Mình sẽ đến"          │
└────────────────────────┘   └────────────────────────┘
```

### Desktop 1440
```text
┌────────────────────────────────────────────────────────────────────────┐
│       .─~~~~~~~~~~~─.                   Trân trọng kính mời Chị Lan    │
│    ╱ N H Ậ T   M I N H ╲                ───────────────────────────    │
│  ╱                       ╲              NHẬT MINH & THANH TRÚC         │
│ │               .─~~~~~~~─┼──.          24.10.2027 · âm lịch 25.09     │
│ │             ╱           │    ╲                                       │
│  ╲           │           ╱      │       09:00  Vu quy      [bản đồ]    │
│    '─~~~~~~~~┼~~~~~~~~~~'       │       17:30  Tiệc cưới   [bản đồ]    │
│               ╲ THANH  TRÚC    ╱                                       │
│                 '─~~~~~~~~~~─'          [ Xác nhận tham dự ]           │
└────────────────────────────────────────────────────────────────────────┘
```

Hai vòng đường kính khoảng 700px chiếm 58% bên trái, tràn mép; cột phải 42% chứa toàn bộ thông tin chính. Cuộn cột phải thì cung tương ứng được bắt sáng.

**Màu:** sứ `#F5F5F1`, than `#12151A`, bạch kim `#C6CAD1`, lục bảo `#0D4F41`, sâm panh `#E2C59B` (chỉ trên nền lục bảo).
**Phông:** Gideon Roman (chữ khắc, cỡ lớn) + Manrope.

**Ảnh:** khung tròn và vòm theo tỷ lệ vòng; không cần ảnh vì vật liệu kim loại là nhân vật phụ cho tên.

**Khoảnh khắc đặc trưng, "Lồng nhẫn":** hai vòng lăn vào, móc nhau, một dải sáng quét đúng một lần, chữ khắc hiện dần (700ms). SVG `textPath` và gradient nhiều điểm dừng; cảm giác lồng nhau bằng một cung phủ cắt `clip-path`. Máy mạnh có thể nạp torus 3D qua `ctx.lib()` chỉ để có chất kim loại, camera đứng yên.

### 3 biến thể khác cấu trúc
1. **Hai Vòng:** bố cục cung.
2. **Giác Cắt:** màn hình chia thành các giác đá hình đa giác, mỗi giác một mục, chạm để giác mở rộng.
3. **Vòng Trải Phẳng:** vành nhẫn trải thành dải ngang vuốt qua từng đoạn khắc, chữ rất lớn.

**Rủi ro bị chê:** (a) giống quảng cáo tiệm trang sức; (b) kim loại dựng bằng CSS trông rẻ, tông vàng lại quê; (c) chữ cong khó đọc, dấu tiếng Việt dính nhau trên `textPath` (chỉ uốn cong tên cỡ lớn, thông tin để thẳng); (d) gợi lại bản thử "vòng lịch" đã bị chê.

---

## Xếp hạng

Điểm 1–5, là đánh giá chủ quan, chưa qua người dùng hay thử trên máy thật.

| Hạng | Concept | Nhận ra thiệp cưới | Đẹp khi không có ảnh | Cấu trúc mới | Dễ đọc | Khả thi và hiệu năng | Tổng |
|---|---|---|---|---|---|---|---|
| 1 | Hỷ Khối | 5 | 5 | 5 | 4 | 5 | 24 |
| 2 | Giờ Lành | 4 | 5 | 4 | 4 | 5 | 22 |
| 3 | Khăn Voan | 5 | 4 | 4 | 4 | 3 | 20 |
| 4 | Vườn Treo | 4 | 3 | 4 | 3 | 3 | 17 |
| 5 | Bàn Tiệc Dài | 4 | 3 | 4 | 3 | 3 | 17 |
| 6 | Khắc Trong Nhẫn | 5 | 3 | 3 | 3 | 3 | 17 |

Hạng 4–6 bằng điểm, xếp theo rủi ro: Vườn Treo còn khoảnh khắc đáng nhớ; Bàn Tiệc trùng mẫu đang có; Nhẫn gần bản đã bị chê.

## Ba concept nên dựng

1. **Hỷ Khối.** Khác biệt nhất, nhận ra tức thì, chỉ cần tên và ngày, kỹ thuật nhẹ. Dựng đầu tiên.
2. **Giờ Lành.** Đối trọng hiện đại, không chữ Hán, không hoa; đẹp bằng màu và hình; giờ giấc trở thành cấu trúc.
3. **Khăn Voan.** Tiềm năng cảm xúc mạnh nhất cho gu lãng mạn thời trang. Phải thử hiệu năng trên máy Android tầm trung trong Zalo trước khi cam kết.

Ba bản phủ ba gu: nghi lễ đương đại (khối, son), sắp đặt nghệ thuật (ánh sáng), thời trang (chất liệu mềm, đen và ngà).

## Cách duyệt trước khi dựng

1. Mỗi concept trong nhóm ba: chỉ làm bìa và màn thứ hai, HTML tĩnh, ở 390x844 và 1440x900, kèm ca tên dài và ca 320x568.
2. Chủ dự án chọn hướng nhìn. Đứng yên chưa đẹp thì chưa thêm chuyển động.
3. Sau khi duyệt mới làm khoảnh khắc đặc trưng và một topic đầu tiên, rồi mới tới biến thể.
4. Phép thử: làm mờ 8px, chuyển đen trắng, đặt cạnh 18 bìa cũ; không nhận ra khung xương riêng thì làm lại.
