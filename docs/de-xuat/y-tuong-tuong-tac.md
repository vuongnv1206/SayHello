# SayHello: sáu ý tưởng mới về chủ đề, bố cục và tương tác

Ngày 30/11/2026. Tài liệu brainstorm, chưa sửa gì trong repo. Điểm số là đánh giá chủ quan của người đề xuất, chưa thử với chủ dự án hay khách mời; wireframe chỉ diễn đạt bố cục.

## Chẩn đoán 18 bìa hiện có

Phần lớn bìa theo cùng một công thức: một thẻ chữ nhật canh giữa, ảnh ở trên, vài dòng chữ cỡ gần bằng nhau, một nút. Đổi ẩn dụ nhưng khung không đổi nên nhìn "chung chung". Sáu ý dưới đây theo bốn luật:

1. **Bìa không phải cái thẻ.** Hình chính tràn màn hình và chính nó là điều khiển (tháp ly, dấu vân, bản đồ, chữ lồng, bó hoa, bàn tiệc).
2. **Đẹp khi không có ảnh.** Hình sinh từ tên, ngày, nơi; ảnh chỉ làm giàu thêm.
3. **Một khung xương riêng cho mỗi ý:** kim tự tháp, đối xứng ba cột, bản đồ lộ trình, kiến trúc chữ, toả tròn thực vật, đĩa xoay.
4. **Ba giây là biết:** bìa luôn có lời mời, hai tên, ngày, nơi; ngày giờ nơi hồi âm không bị khoá sau tương tác; mọi cử chỉ có nút thay thế.

Ràng buộc chung cho cả sáu: SVG, CSS, JS thuần (không cần WebGL); mở bìa trong 900ms hoặc dùng `data-ritual` kèm `data-skip`; `prefers-reduced-motion` và `?tier=lite` hiện trạng thái cuối; không vòng lặp vô hạn. Font trong tài liệu đã kiểm là có subset `vietnamese` trên Google Fonts ngày 30/11/2026.

## 1. Tháp Ly

**Ý tưởng:** Tấm thiệp là một tháp ly mừng cưới: khách giữ tay để rót, rượu tràn từ đỉnh xuống, mỗi tầng ly đầy lên làm sáng một lớp lời mời (tên, ngày, nơi, hồi âm).

**Vì sao là đám cưới:** Rót rượu tháp ly và nâng ly là khoảnh khắc ai đi tiệc cưới Việt cũng nhớ. Hai ly ở đỉnh là cô dâu chú rể; mỗi khách hồi âm là thêm một ly vào tầng đáy. Cùng công thức đã được duyệt ở Photobooth: một nghi thức tiệc, một cú chạm lớn, kết quả chính là thiệp.

### Wireframe điện thoại (bìa và 3 màn)

```text
[Bìa]                               [2] Tháp đầy = lời mời
+-------------------------------+   +-------------------------------+
| Trân trọng kính mời           |   |          \#/ \#/              |
|         CHỊ LAN               |   | Lễ Thành Hôn của              |
|      N H Ậ T  M I N H         |   | NHẬT MINH & THANH TRÚC        |
|             và                |   | ------------------------------|
|    T H A N H  T R Ú C         |   |       \#/ \#/ \#/             |
|          \_/ \_/              |   |     24      Chủ Nhật          |
|           |   |               |   |             Tháng 10 · 2027   |
|        \_/ \_/ \_/            |   |             Nhằm 25.9 Đinh Mùi|
|         |   |   |             |   | ------------------------------|
|     \_/ \_/ \_/ \_/           |   |   \#/ \#/ \#/ \#/             |
|      |   |   |   |            |   | Nhà hàng Bên Sông · 17:30     |
| ------------------------------|   | 12 Lê Lợi, Huế                |
| CN 24.10.2027 · 17:30 · Huế   |   | [Chỉ đường]      [Lưu lịch]   |
|   (( GIỮ ĐỂ RÓT MỪNG ))       |   | [ Hồi âm ]                    |
|       Xem thiệp ngay          |   |                               |
+-------------------------------+   +-------------------------------+

[3] Hai họ, hai buổi lễ             [4] Nâng ly = hồi âm
+-------------------------------+   +-------------------------------+
|   NHÀ TRAI    |    NHÀ GÁI    |   | Bạn nâng ly cùng chúng mình?  |
|   Ông Hải     |    Ông Phước  |   | [ Sẽ đến ]     [ Rất tiếc ]   |
|   Bà Tâm      |    Bà Lan     |   | Đi mấy người?                 |
|         \_/   |   \_/         |   |     (1) (2) (3) (4)           |
|          \    |    /          |   | Mỗi người thêm một ly:        |
| 09:00 ----o  Lễ Vu Quy        |   |   \#/ \#/ \#/ \#/  \+/ \+/    |
|           |  Tư gia nhà gái   |   |                     Chị Lan   |
|           |  [Chỉ đường]      |   | Lời chúc ______________       |
| 17:30 ----o  Tiệc cưới        |   | [   GỬI LỜI HẸN   ]           |
|           |  NH Bên Sông      |   | ------------------------------|
|           Y  [Chỉ đường]      |   | Mừng cưới  [Mã QR hai bên]    |
| ------------------------------|   | 14 ly đã nâng cho đôi bạn     |
| [ảnh khung vòm, 1 lớn 2 nhỏ]  |   |                               |
+-------------------------------+   +-------------------------------+
```

### Bố cục desktop 1440

```text
+----------------------------------------------------------------------------+
|  NHẬT MINH                        và                      THANH TRÚC       |
| ---------------------------------------------------------------------------|
|                                              |  Trân trọng kính mời CHỊ LAN|
|            \_/ \_/                           |                             |
|          \_/ \_/ \_/             <- tên      |  24.10.2027 · 17:30         |
|        \_/ \_/ \_/ \_/           <- ngày     |  Nhà hàng Bên Sông, Huế     |
|      \_/ \_/ \_/ \_/ \_/         <- nơi      |  [Chỉ đường] [Lưu lịch]     |
|    \_/ \_/ \_/ \_/ \_/ \_/       <- khách    |  [       HỒI ÂM       ]     |
|    ========= mặt bàn phủ lụa =========       |  (cột phải cuộn xuống)      |
+----------------------------------------------------------------------------+
```

Tên chạy hết bề ngang. Trái 60% là tháp cao gần trọn màn hình, đứng yên; phải 40% là cột chữ cuộn. Cuộn tới mục nào thì tầng ly tương ứng sáng lên, bấm tầng ly cũng nhảy tới mục đó.

### Màu và chữ

| Vai trò | Hex |
|---|---|
| Nền lục bảo đêm | `#0F2B25` |
| Chữ ngà | `#F5EFE2` |
| Nét ly champagne | `#D8B26A` |
| Rượu | `#F0CF8A` |
| Nhấn đỏ son (nơ, nút phụ) | `#A8323A` |

Tương phản đã tính: ngà/lục 13.2:1; champagne/lục 7.5:1; lục/rượu (chữ trên nút) 10.1:1; ngà/son 5.8:1.

**Font:** Playfair Display (tên, số ngày khổ lớn) + Be Vietnam Pro (thân bài).

### Tương tác đặc trưng và cách làm

- Giữ để rót: `pointerdown` tăng biến tiến độ 0 đến 1 bằng `requestAnimationFrame`, thả tay thì dừng. Rót đủ tầng 1 là rượu tự tràn xuống các tầng dưới (phần "đã"). Chạm một lần thì tự rót trong 900ms.
- Mỗi ly là SVG dùng chung `<symbol>`; mực rượu là `rect` trong `clipPath`, đẩy lên bằng `transform`. Dòng rót là `path` chạy `stroke-dashoffset`. Mặt sóng chỉ động khi đang rót rồi đứng yên.
- Đầy tháp: một vệt sáng quét qua đúng một lần, các tầng giãn ra theo chiều dọc để thành màn 2 (cùng phần tử, không đổi trang).
- Khai báo `data-ritual` + `data-skip`; "Xem thiệp ngay" mở trong 900ms. Reduced motion và `?tier=lite`: tháp đầy sẵn. Không cần WebGL.
- Chữ nằm sẵn trong DOM, ban đầu ngày và nơi đã đọc được ở dải đáy bìa.

### 3 biến thể topic (khác cấu trúc)

1. **Tháp Ly** (kim tự tháp, giữ để rót, nền tối sang trọng).
2. **Bánh Tầng** (khối ngang xếp chồng full bề rộng, vuốt ngang để cắt; lát bánh trượt ra, mặt cắt là từng mục. Cấu trúc dạng ngăn xếp mở từng tầng, nền sáng hồng sứ).
3. **Khay Trà Gia Tiên** (nhìn từ trên, lưới chén sứ hai bên nhà trai và nhà gái; nghiêng ấm kéo qua từng chén để mở mục. Giọng trang trọng, cho lễ hai họ).

### Rủi ro bị chê và cách chặn

- Nhìn như quảng cáo quán bar: giữ lời mời trang trọng ở đỉnh, không bọt bia, không chai nhãn, thêm khăn bàn và hoa trắng ở chân tháp.
- Ly vẽ phẳng trông như icon: đây là chỗ quyết định đẹp xấu. Cần nét mảnh hai lớp, gradient phản quang, bóng đổ trên khăn.
- Ở 320x568 tháp 4 tầng bị nhỏ: dùng 3 tầng (6 ly), chữ không đặt trong ly.
- Giữ lâu trong webview gọi menu chọn chữ: `user-select:none`, `-webkit-touch-callout:none`, `touch-action:none` chỉ trên nút rót.
- Khách không uống rượu hoặc gia đình kiêng: biến thể Khay Trà thay thế.

---

## 2. Hai Dấu Vân

**Ý tưởng:** Hai dấu vân tay sinh từ chính tên cô dâu chú rể chồng lên nhau thành trái tim; khách hồi âm bằng cách ấn giữ để đóng dấu của mình vào tranh chung.

**Vì sao là đám cưới:** Bàn ký tên với tranh dấu vân tay là hoạt động quen thuộc ở tiệc cưới; hai vân tay ghép tim là dấu hiệu cưới rõ ràng. Mỗi cặp có một hình riêng không trùng ai, không cần tấm ảnh nào.

### Wireframe điện thoại (bìa và 3 màn)

```text
[Bìa]                               [2] Lời mời
+-------------------------------+   +-------------------------------+
|   Thiệp mời Lễ Thành Hôn      |   | )))                       ((( |
|                               |   | ))      Trân trọng          ((|
|      .-~~~-.     .-~~~-.      |   | )       kính mời             (|
|    /  .---.  \ /  .---.  \    |   |          CHỊ LAN              |
|   |  ( (@) )  X  ( (@) )  |   |   |   đến chung vui lễ thành hôn  |
|    \  '---'  / \  '---'  /    |   |                               |
|      \      /   \      /      |   |        Nhật Minh              |
|        \                /     |   |            &                  |
|           \          /        |   |        Thanh Trúc             |
|              \    /           |   | ------------------------------|
|                \/             |   |  CHỦ NHẬT   |  24   |  17:30  |
|   Nhật Minh   và   Thanh Trúc |   |  tháng 10   |       |  2027   |
|   24.10.2027 · Huế            |   |  Nhà hàng Bên Sông, Huế       |
|   (  Chạm dấu để mở  )        |   |  [Chỉ đường]  [Lưu lịch]      |
|                               |   |  [        HỒI ÂM        ]     |
+-------------------------------+   +-------------------------------+

[3] Một đường vân dẫn lối           [4] Đóng dấu hồi âm
+-------------------------------+   +-------------------------------+
|    \                          |   | Để lại dấu của bạn            |
|     \   Nhà trai · Nhà gái    |   |       .  (Lan)    . (Huy)     |
|      )  Ông Hải  | Ông Phước  |   |   (Tú) \  |  .(Vy)/           |
|     /                         |   |      .  \ | /   .  (An)       |
|    o----  09:00 Lễ Vu Quy     |   |          \|/                  |
|     \     Tư gia nhà gái      |   |           |   Cây chung vui   |
|      \    [Chỉ đường]         |   |           |   38 dấu          |
|       )                       |   | ------------------------------|
|      o--- 17:30 Tiệc cưới     |   | Tên: Chị Lan     [1 người v]  |
|     /     NH Bên Sông         |   | [ Sẽ đến ]     [ Rất tiếc ]   |
|    (      [Chỉ đường]         |   | Lời chúc ______________       |
|     \                         |   |          .------.             |
|      \   [ảnh lồng trong khung|   |         (  GIỮ   )            |
|       )    hình dấu vân]      |   |          '------'             |
|      /                        |   |                               |
+-------------------------------+   +-------------------------------+
```

### Bố cục desktop 1440

```text
+----------------------------------------------------------------------------+
|  NHÀ TRAI              .-~~~~~-.      .-~~~~~-.                 NHÀ GÁI    |
|  Ông Đoàn Quang Hải  /  .----.  \  /  .----.  \      Ông Huỳnh Văn Phước   |
|  Bà Tôn Nữ Minh Tâm |  ( (@@) )  \/  ( (@@) )  |         Bà Lê Thị Ngọc Lan|
|                      \  '----'    /\    '----'  /                          |
|  NHẬT MINH             \         trái tim      /              THANH TRÚC   |
|                           \                 /                              |
|  24.10.2027 · 17:30          \           /          Nhà hàng Bên Sông, Huế |
|  [Lưu lịch]                     \     /                [Chỉ đường] [Hồi âm]|
|                                    \/                                      |
+----------------------------------------------------------------------------+
```

Đối xứng ba cột: hình tim vân khổng lồ ở giữa (cao 85% màn hình), mỗi bên là một nhà, một tên. Màn đầu đã đủ mọi thông tin. Cuộn xuống: đường vân tách khỏi tim thành đường dẫn lịch lễ; cuối trang là tranh dấu của khách trải hết bề ngang.

### Màu và chữ

| Vai trò | Hex |
|---|---|
| Giấy sữa | `#F7F2EA` |
| Mực chàm | `#1E2440` |
| Son (cô dâu) | `#B52E48` |
| Lá (dấu khách) | `#2F5D50` |
| Hồng phấn nền phụ | `#F0D3CB` |

Tương phản đã tính: chàm/giấy 13.6:1; son/giấy 5.5:1; lá/giấy 6.7:1; chàm/hồng 10.8:1.

**Font:** Fraunces (tên, chữ nghiêng mềm) + Be Vietnam Pro.

### Tương tác đặc trưng và cách làm

- Sinh vân: số ngẫu nhiên có hạt giống từ tên; 18 đến 24 đường đồng tâm méo bằng tổng vài sóng sin, thêm chỗ đứt và chẻ đôi; mỗi người một kiểu tâm (xoáy hoặc móc).
- SVG hai nhóm nét, `mix-blend-mode:multiply` để phần giao ra màu thứ ba. Bìa vẽ nét bằng `stroke-dashoffset` trong 700ms, chạm là mở.
- Đóng dấu: giữ 600ms, mực lan bằng mặt nạ tròn lớn dần, nhả ra dấu của khách (sinh từ tên khách) bay ngắn tới cành cây. Có nút "Gửi" thường để thay thế cử chỉ giữ.
- Ghi rõ trên giao diện "hình vẽ từ tên, không lấy vân tay thật". Tranh chung cần nơi lưu (việc Supabase chưa làm); bản mẫu dùng dữ liệu giả.

### 3 biến thể topic (khác cấu trúc)

1. **Tim Hai Dấu** (đối xứng, giao thoa ở giữa, cuộn dọc).
2. **Cây Chung Vui** (thân cây là trục xuyên suốt trang, mỗi mục mọc ra so le như cành, khách thành lá).
3. **Vòng Đồng Tâm** (toàn màn hình là vòng tròn lồng nhau, đọc từ vành ngoài vào tâm: ngoài là lời mời, giữa là giờ lễ, tâm là tên và nút hồi âm; cuộn để làm vòng ngoài giãn ra).

### Rủi ro bị chê và cách chặn

- Gợi cảm giác chấm công, bảo mật: tuyệt đối không có đường quét, chữ "quét" hay màu công nghệ; dùng giấy ấm, mực, serif.
- Thành vệt bẩn trên màn nhỏ: nét tối thiểu 1.25px, ít đường, chừa khoảng thở; thử trước ở 320px.
- Thuật toán cho ra hình xấu với một số tên: khoá khoảng tham số, kiểm 50 cặp tên bằng ảnh tự động.
- Trái tim bị coi là sến: nét tim chỉ hiện qua hình ghép, không vẽ viền tim, không rải tim nhỏ.

---

## 3. Đường Rước Dâu

**Ý tưởng:** Cả thiệp là một tấm bản đồ cưới vẽ tay: đường chỉ đỏ đi từ nhà gái sang nhà trai tới tiệc, khách cuộn để đoàn rước dâu tiến qua từng trạm.

**Vì sao là đám cưới:** Rước dâu là hành trình đặc trưng nhất của ngày cưới Việt; hai nhà là hai địa danh. Khách cần đúng ba thứ bản đồ đưa ra: đâu, lúc nào, đi thế nào.

### Wireframe điện thoại (bìa và 3 màn)

```text
[Bìa]                               [2] Trạm 1
+-------------------------------+   +-------------------------------+
|  .------ Hôn lễ của -------.  |   |  ^^      [nhà gái]            |
|  |  NHẬT MINH & THANH TRÚC |  |   |        >=[xe hoa]= (1)        |
|  |   Chủ Nhật 24.10.2027   |  |   |   ^^        .                 |
|  '-------------------------'  |   |              . . .            |
|    ^^  [nhà gái]              |   | ~~~~~~~~~~~~~~~~~~.~~~~       |
|     ^^    (1)                 |   | ==============================|
|             \ . . .           |   | (1)-----(2)-----(3)           |
|   ~~~~~~~~~~~=\=~~~~~~~~~     |   | LỄ VU QUY            09:00    |
|   ~~sông~~~~~=.=~~~~~~~~~     |   | Tư gia nhà gái                |
|          . . .   [nhà trai]   |   | Phường Kim Long, Huế          |
|         .            (2)      |   | Ông Phước · Bà Lan            |
|     (3) . . . . . . . .       |   | Nhằm 25.9 Đinh Mùi            |
|   [sảnh tiệc]   ^^ ^^         |   | [Chỉ đường]      [Lưu lịch]   |
| Mời CHỊ LAN                   |   |                               |
| [ THEO ĐOÀN RƯỚC DÂU ]        |   |                               |
+-------------------------------+   +-------------------------------+

[3] Trạm 3: tiệc                    [4] Nhập đoàn
+-------------------------------+   +-------------------------------+
|          . . .                |   | Bạn đi cùng đoàn chứ, Lan?    |
|         .      ^^             |   | Chọn trạm bạn tới:            |
|  [sảnh tiệc có đèn dây]       |   | [ ](1) Vu Quy       09:00     |
|    >=[xe hoa]= (3)            |   | [ ](2) Thành Hôn    11:00     |
| [ảnh cưới trong khung biển]   |   | [x](3) Tiệc cưới    17:30     |
| ==============================|   | Số người   (1)(2)(3)(4)       |
| (1)-----(2)-----(3)           |   | Lời chúc ______________       |
| TIỆC CƯỚI            17:30    |   | [      NHẬP ĐOÀN      ]       |
| Nhà hàng Bên Sông             |   | ------------------------------|
| 12 Lê Lợi, Huế                |   | Toàn cảnh hành trình          |
| Đón khách 17:00               |   |  (1). . .(2). . .(3) cờ "Lan" |
| [Chỉ đường]      [Lưu lịch]   |   | Mừng cưới [QR]   [Chép số]    |
| [    TÔI SẼ TỚI TRẠM NÀY    ] |   |                               |
+-------------------------------+   +-------------------------------+
```

### Bố cục desktop 1440

```text
+----------------------------------------------------------------------------+
| +--------------------------------------------+  LỊCH NGÀY CƯỚI             |
| | NHẬT MINH & THANH TRÚC   (khung đề tựa)    |  Mời CHỊ LAN                |
| |   ^^        [nhà gái] (1)                  |                             |
| |      ^^          . . . . .                 |  (1) 09:00 Lễ Vu Quy        |
| |  ~~~~~~~~~~~~~~~~~~~~~=.=~~~~~~~~~~~~~~~~  |      Tư gia nhà gái  [đường]|
| |                        . . .  [nhà trai]   |  (2) 11:00 Lễ Thành Hôn     |
| |        >=[xe hoa]= . . . . . . . (2)       |      Tư gia nhà trai [đường]|
| |   [sảnh tiệc] (3) . .              ^^ ^^   |  (3) 17:30 Tiệc cưới        |
| |      ^^                                    |      NH Bên Sông     [đường]|
| +--------------------------------------------+  [          HỒI ÂM         ]|
+----------------------------------------------------------------------------+
```

Trái 64%: bản đồ in như áp phích, thấy trọn cả hành trình, không cần cuộn. Phải 36%: lịch trình luôn hiện. Rê vào mốc nào thì trạm đó sáng và xe hoa lướt tới. Cuộn phần dưới mới đến hai họ, ảnh, hồi âm.

### Màu và chữ

| Vai trò | Hex |
|---|---|
| Nền kem bản đồ | `#F4EEDF` |
| Rêu (mực chữ) | `#2C4234` |
| Đỏ son (lộ trình) | `#A92F29` |
| Xanh sông | `#A9CBD3` |
| Đất nung (mái) | `#C9835A` |

Tương phản đã tính: rêu/kem 9.4:1; son/kem 5.8:1; kem/rêu 9.4:1; rêu/sông 6.3:1.

**Font:** Alegreya (tên, địa danh) + Alegreya Sans (nhãn, giờ).

### Tương tác đặc trưng và cách làm

- Một SVG ghép từ bộ khối minh hoạ (nhà, mái, cây, cầu, sông, xe hoa, sảnh tiệc), bố cục theo hạt giống; số trạm bằng số buổi lễ cặp đôi nhập.
- Vị trí xe: tiến độ cuộn đưa vào `path.getPointAtLength()`; đường đỏ hiện dần bằng `stroke-dashoffset`.
- Điện thoại: nửa trên là bản đồ `position:sticky`, chỉ `translate` ngang dọc êm (không phóng to, không xoay); nửa dưới là phiếu trạm. Ba chấm trạm bấm nhảy thẳng.
- Bản đồ là sơ đồ minh hoạ, có ghi chú; "Chỉ đường" mở ứng dụng bản đồ bằng địa chỉ thật. Reduced motion: bản đồ tĩnh có số, kèm danh sách.

### 3 biến thể topic (khác cấu trúc)

1. **Đường Rước Dâu** (lộ trình dọc, cuộn làm xe chạy).
2. **Hai Bến Sông** (vuốt ngang xuôi dòng; bờ trên nhà trai, bờ dưới nhà gái; hai thuyền nhập một ở bến tiệc).
3. **Mặt Bằng Ngày Vui** (một buổi tiệc nhìn từ trên: cổng, bàn ký tên, lối đi, sân khấu; bấm từng khu để mở mục; dùng khi chỉ có một địa điểm).

### Rủi ro bị chê và cách chặn

- Giống ứng dụng gọi xe: không ghim giọt nước, chấm xanh, thanh tìm kiếm; vẽ kiểu khắc in có khung đề tựa và viền.
- Giống bản đồ du lịch hoặc tranh thiếu nhi: bảng màu ít, nét thống nhất, chi tiết cưới (cổng hoa, đèn, xe hoa) ở mọi trạm.
- Tốn công vẽ nhất trong sáu ý (khoảng 15 khối SVG). Làm xấu bộ khối thì hỏng cả mẫu.
- Chỉ có một buổi tiệc: hành trình quá ngắn, phải chuyển sang biến thể Mặt Bằng.
- Khách tưởng sơ đồ đúng tỉ lệ rồi đi lạc: nút chỉ đường to, ghi "sơ đồ minh hoạ".

---

## 4. Lồng Tên

**Ý tưởng:** Hai chữ cái đầu tên cao hơn cả màn hình đan vào nhau thành kiến trúc của trang; khách kéo cho chúng lồng khít, nét chữ trở thành cột và dầm chứa lời mời.

**Vì sao là đám cưới:** Chữ lồng đôi tân hôn là dấu nhận diện của đám cưới (cổng, phông nền, bánh, thiệp). Động tác lồng hai chữ nói đúng chuyện nên đôi. Đây là phương án kinetic typography.

### Wireframe điện thoại (bìa và 3 màn)

```text
[Bìa]                               [2] Đã lồng
+-------------------------------+   +-------------------------------+
| NN        NN                  |   |     Trân trọng kính mời       |
| NNN       NN   Nhật Minh      |   |          CHỊ LAN              |
| NN NN     NN                  |   |  NN      TTTTTTTTTTT  NN      |
| NN   NN   NN                  |   |  NNN         TT       NN      |
| NN     NN NN        v kéo     |   |  NN NN       TT       NN      |
| NN       NNN                  |   |  NN   NNNNNNNTTNN     NN      |
|             ^ kéo             |   |  NN          TT NN    NN      |
|      và       TTTTTTTTTTTT    |   |  NN          TT   NN  NN      |
|                    TT         |   |  NN          TT      NNN      |
|      Thanh Trúc    TT         |   |      NHẬT MINH & THANH TRÚC   |
|                    TT         |   | ------------------------------|
|                    TT         |   | 24.10.2027 | 17:30 | CN       |
| Mời CHỊ LAN · 24.10 · Huế     |   | Nhà hàng Bên Sông, Huế        |
| [      LỒNG HAI TÊN      ]    |   | [Chỉ đường]     [ Hồi âm ]    |
+-------------------------------+   +-------------------------------+

[3] Nét chữ là cột lịch             [4] Hồi âm trong nét ngang
+-------------------------------+   +-------------------------------+
| ##|                           |   | ##############################|
| ##| 09:00                     |   | ## BẠN SẼ ĐẾN CHỨ, LAN?    ## |
| ##| Lễ Vu Quy                 |   | ##############################|
| ##| Tư gia nhà gái            |   |            |####|             |
| ##| [Chỉ đường]               |   |            |####|             |
| ##|                           |   | [ Sẽ đến ] |####| [ Bận ]     |
| ##| 17:30                     |   | Số người   |####|  [2 v]      |
| ##| Tiệc cưới                 |   | Lời chúc   |####|  _______    |
| ##| NH Bên Sông               |   |            |####|             |
| ##| [Chỉ đường]               |   | [        GỬI HỒI ÂM        ]  |
| ##|___________________________|   | ------------------------------|
| ##############################|   | Khách: L H V A T P  (bức chữ) |
|   NHÀ TRAI     |    NHÀ GÁI   |   | Mừng cưới [QR hai bên]        |
|   Ông Hải      |    Ông Phước |   |                               |
+-------------------------------+   +-------------------------------+
```

### Bố cục desktop 1440

```text
+----------------------------------------------------------------------------+
|  Trân trọng      NN          TTTTTTTTTTTTTTTT          NN       24         |
|  kính mời        NNNN               TTTT               NN       tháng 10   |
|  CHỊ LAN         NN NNN             TTTT               NN       2027       |
|                  NN    NNN          TTTT               NN                  |
|  Lễ Thành Hôn    NN       NNNNNNNNNNTTTTNNN            NN       17:30      |
|  của             NN                 TTTT  NNNN         NN       Bên Sông   |
|                  NN                 TTTT      NNNN     NN       Huế        |
|  NHẬT MINH       NN                 TTTT          NNNN NN       [Hồi âm]   |
|  THANH TRÚC      NN                 TTTT             NNNN       [Đường]    |
+----------------------------------------------------------------------------+
```

Bố cục trang đôi: chữ lồng chiếm giữa (cao 90%), lời mời dóng theo mép nét trái, ngày giờ dóng mép phải. Cuộn xuống, nét ngang của chữ T kéo dài thành dầm xuyên trang, các mục treo dưới dầm theo ba cột.

### Màu và chữ

| Vai trò | Hex |
|---|---|
| Nền mận | `#4E0F24` |
| Chữ ngà | `#FBF3EA` |
| Chữ lồng thứ nhất (hồng sứ) | `#F0C4BB` |
| Chữ lồng thứ hai (cam son) | `#EE7A52` |
| Mực trên nền sáng | `#23080F` |

Tương phản đã tính: ngà/mận 13.5:1; hồng/mận 9.4:1; mực/cam son 6.8:1; mực/hồng 12.0:1.

**Font:** Noto Serif Display (có trục độ rộng và độ đậm, dùng cho chữ lồng và tên) + Be Vietnam Pro.

### Tương tác đặc trưng và cách làm

- Hai chữ cái là SVG `<text>` khổ lớn. Đan trên dưới: vẽ A, vẽ B, rồi vẽ lại A bị cắt bằng `clipPath` ở nửa vùng giao.
- Kéo bằng pointer, hít vào vị trí khớp trong 450ms; nút bấm làm việc tương tự.
- Khi hai chữ lại gần, tên đầy đủ co giãn bằng `font-variation-settings` (chỉ áp lên vài phần tử).
- Nét thẳng ở màn 3, 4 là khối CSS Grid nối tiếp hình chữ, không phụ thuộc hình glyph nên đúng với mọi chữ cái.

### 3 biến thể topic (khác cấu trúc)

1. **Đan Dầm** (hai chữ đan chéo, nét kéo dài thành khung lưới dọc).
2. **Chữ Và** (một dấu & khổng lồ là con đường: vuốt theo nét cong, mỗi vòng lượn chứa một mục).
3. **Giao Chữ** (hai tên đặt ngang và dọc cắt nhau ở chữ chung; bốn cánh chữ thập là bốn hướng: lễ, tiệc, ảnh, hồi âm. Tên không có chữ chung thì giao ở dấu và).

### Rủi ro bị chê và cách chặn

- Chủ dự án từng chê áp phích chữ là "quá tệ" (24/11): phải đi hướng chữ serif sang trọng, nhiều khoảng thở, không in chồng màu chói. Cần duyệt ảnh tĩnh trước.
- Cặp chữ khó (Đ, I, hai chữ trùng nhau, chữ có dấu): chữ lồng bỏ dấu, tên đầy đủ giữ dấu; chỉnh tay khoảng lệch theo nhóm hình chữ.
- Giống thương hiệu thời trang: lời mời trang trọng phải nằm ngay trên bìa.
- Đoạn chữ nhỏ đặt trên nét có hoa văn sẽ khó đọc: chỉ đặt trên mảng đặc.

---

## 5. Bó Hoa Trao Tay

**Ý tưởng:** Bìa là bó hoa cưới buộc nơ có tên đôi bạn; kéo dải nơ, hoa bung ra, mỗi bông giữ một thông tin, và khách hồi âm bằng cách cài thêm bông của mình.

**Vì sao là đám cưới:** Hoa cầm tay, trao hoa và tung hoa là hình ảnh cưới không ai nhầm được.

### Wireframe điện thoại (bìa và 3 màn)

```text
[Bìa]                               [2] Hoa bung quanh tên
+-------------------------------+   +-------------------------------+
|   Trân trọng kính mời Chị Lan |   |          (%) Ngày             |
|        @@   (%)    @@         |   |         24.10 · CN            |
|     (%)  @@@@  &&    (%)      |   |    @@                  &&     |
|    @@  &&  (%)   @@@@  &&     |   |  Nơi        NHẬT MINH     Giờ |
|      (%)  @@@@  &&  (%)       |   | Bên Sông         &       17:30|
|          \\ \\ | // //        |   |            THANH TRÚC         |
|             \\\|///           |   |    (%)                 @@     |
|          ==(  NƠ  )==         |   |  Hai họ               Ảnh     |
|          /   ||||   \         |   |           && Hồi âm           |
|    Nhật Minh ||||  và         |   | ------------------------------|
|             /    \ Thanh Trúc |   | Lễ Thành Hôn · 25.9 Đinh Mùi  |
|   24.10.2027 · Huế            |   | [Chỉ đường]     [Lưu lịch]    |
|   [ kéo nơ xuống để mở ]      |   | chạm một bông để xem          |
+-------------------------------+   +-------------------------------+

[3] Cuống hoa, thẻ nơ               [4] Cài hoa hồi âm
+-------------------------------+   +-------------------------------+
|          |                    |   | Chọn bông hoa của bạn         |
|          |---o [09:00 Vu Quy] |   |   [@@]  [(%)]  [&&]  [**]     |
|          |     [Tư gia gái  ] |   | [ Sẽ đến ]     [ Rất tiếc ]   |
|    @@----|                    |   | Số cành = số người  (2)       |
|          |---o [17:30 Tiệc  ] |   | Lời chúc buộc vào nơ          |
|          |     [NH Bên Sông ] |   | ______________________        |
|   (%)----|                    |   | [      CÀI VÀO BÓ      ]      |
|          |   .--------------. |   | ------------------------------|
|          |   | ảnh khung vòm| |   |     @@ (%) && @@ (Lan)        |
|          |   '--------------' |   |       \\ | | | //             |
|    &&----|                    |   |          ==( )==              |
|          |---o Nhà trai       |   | Bó hoa chung: 52 bông         |
|          |---o Nhà gái        |   |                               |
+-------------------------------+   +-------------------------------+
```

### Bố cục desktop 1440

```text
+----------------------------------------------------------------------------+
|   NHẬT MINH ..........  @@   (%)    @@  .............. 24.10.2027 · 17:30  |
|                      (%)  @@@@  &&    (%)                                  |
|   Hai họ ..........  @@  &&  (%)   @@@@  &&  ........ Nhà hàng Bên Sông    |
|                         (%)  @@@@  &&  (%)                                 |
|   Lịch lễ ..............   \\ \\ | // //   ............... [Chỉ đường]     |
|                               \\\|///                                      |
|   THANH TRÚC ............  ==(  NƠ  )==  ................. [Hồi âm]        |
|                            /   ||||   \                                    |
+----------------------------------------------------------------------------+
```

Dạng bảng thực vật học: bó hoa lớn ở tâm, đường chú dẫn mảnh nối từng bông ra nhãn hai bên. Bấm nhãn thì bông nở to và nội dung mở ngay cạnh.

### Màu và chữ

| Vai trò | Hex |
|---|---|
| Nền xanh khói | `#E3E9E0` |
| Rêu đậm (chữ) | `#203528` |
| Mận (nơ, nút) | `#8D2F45` |
| Đào | `#EC9F87` |
| Mơ | `#F3C57C` |

Tương phản đã tính: rêu/khói 10.6:1; mận/khói 6.5:1; khói/mận 6.5:1; rêu/đào 6.2:1.

**Font:** Cormorant (tên) + Be Vietnam Pro; Ephesis chỉ cho chữ "và".

### Tương tác đặc trưng và cách làm

- Hoa sinh bằng SVG: vài lớp cánh xoay quanh tâm, 5 loài, mảng màu phẳng kiểu màu bột; dựng một lần rồi đứng yên.
- Kéo nơ: đổi `d` của dải lụa theo ngón tay; vượt ngưỡng thì các bông `transform` ra vị trí tròn, so le, tổng 700ms.
- Màn tròn chuyển sang cuống dọc bằng kỹ thuật FLIP (cùng phần tử bay về chỗ mới).
- Giảm chuyển động: hiện sẵn danh sách dọc có hoa trang trí.

### 3 biến thể topic (khác cấu trúc)

1. **Bó Hoa** (bố cục toả tròn quanh tên).
2. **Tung Hoa** (vuốt lên ném bó, hoa rơi xuống thành dải dọc; mỗi bông đậu ở một mục).
3. **Cổng Hoa** (khung hoa ôm viền màn hình cố định, nội dung thay trong lòng cổng; đi qua mục nào cổng nở thêm mảng đó).

### Rủi ro bị chê và cách chặn

- Nguy cơ "sến" và "ảnh dán" cao nhất: thiếu hoạ sĩ thì hoa sinh bằng mã dễ thành hoa giấy trẻ con.
- Nhiều node SVG làm giật trong Zalo: gộp bó hoa thành một ảnh tĩnh, chỉ tách 6 bông tương tác.
- Hoa lấn chữ ở 320px: chữ có vùng riêng, hoa không chồng lên.
- Bố cục toả tròn khó quét nhanh: dải ngày, nơi, hồi âm cố định ngay dưới.

---

## 6. Mâm Xoay

**Ý tưởng:** Nhìn từ trên xuống bàn tiệc cưới: ngón cái xoay mâm kính, món nào quay tới trước mặt thì phần tương ứng của lời mời hiện ra.

**Vì sao là đám cưới:** "Đi ăn cưới" là ngồi bàn tròn mười người, đọc thực đơn, thấy hoa giữa bàn và thẻ tên của mình.

### Wireframe điện thoại (bìa và 3 màn)

```text
[Bìa]                               [2] Lời mời trước mặt
+-------------------------------+   +-------------------------------+
|  Thiệp mời Lễ Thành Hôn       |   |  Trân trọng kính mời          |
|          o    o    o          |   |         CHỊ LAN               |
|      o    .------.     o      |   |   tới chung bàn tiệc cưới     |
|         /  NHẬT    \          |   |  NHẬT MINH & THANH TRÚC       |
|     o  |   MINH     |   o     |   |  Chủ Nhật 24.10 · 17:30       |
|        |  (hoa) &   |         |   |  Nhà hàng Bên Sông            |
|     o  |  THANH     |   o     |   |  [Chỉ đường]     [ Hồi âm ]   |
|         \  TRÚC    /          |   | ------------------------------|
|      o    '------'     o      |   |         [ LỜI MỜI ]           |
|          o  [LAN]  o          |   |        .-'''''''-.            |
|              ^ ghế của bạn    |   |   Ảnh /     v     \  Giờ lễ   |
|  24.10.2027 · 17:30 · Huế     |   |      /   (  hoa  ) \          |
|  [      NGỒI VÀO BÀN      ]   |   |     |   xoay mâm    |         |
|                               |   |      \             /          |
+-------------------------------+   +-------------------------------+

[3] Xoay tới "Giờ lễ"               [4] Giữ ghế
+-------------------------------+   +-------------------------------+
|  THỰC ĐƠN NGÀY VUI            |   |  Giữ ghế cho bạn              |
|   09:00 .......... Vu Quy     |   |          o    o    o          |
|   11:00 ...... Thành Hôn      |   |      o    .------.     o      |
|   17:00 ........ Đón khách    |   |         /          \          |
|   17:30 .......... Khai tiệc  |   |    [LAN]   (hoa)    o         |
|   19:00 ...... Cắt bánh       |   |         \          /          |
|  [Chỉ đường]     [Lưu lịch]   |   |   [+1]    '------'     o      |
|                               |   |          o    o    o          |
| ------------------------------|   | Chạm ghế trống để thêm người  |
|         [ GIỜ LỄ ]            |   | [ Sẽ đến ]     [ Rất tiếc ]   |
|        .-'''''''-.            |   | Lời chúc ______________       |
| Mời   /     v     \  Hai họ   |   | [       GIỮ GHẾ       ]       |
|      /   (  hoa  ) \          |   | Mừng cưới [QR]                |
|     |               |         |   |                               |
|      \             /          |   |                               |
+-------------------------------+   +-------------------------------+
```

### Bố cục desktop 1440

```text
+----------------------------------------------------------------------------+
|                 o     o     o                  Trân trọng kính mời         |
|            o      .---------.      o           CHỊ LAN                     |
|                 /   Lời mời   \                                            |
|          o     |      v        |     o         NHẬT MINH                   |
|        Ảnh  <--|   (  hoa  )   |--> Giờ lễ       & THANH TRÚC              |
|          o     |               |     o                                     |
|                 \   Hai họ    /                24.10.2027 · 17:30          |
|            o      '---------'      o           Nhà hàng Bên Sông, Huế      |
|                 o     o     o                  [Chỉ đường]  [Hồi âm]       |
+----------------------------------------------------------------------------+
```

Trái 58% là bàn tiệc tròn trọn vẹn, xoay bằng kéo, bấm hoặc phím mũi tên; phải 42% là tờ thực đơn đổi nội dung. Dòng tên, ngày, nơi ở cột phải không bao giờ mất.

### Màu và chữ

| Vai trò | Hex |
|---|---|
| Khăn bàn | `#EDE6DA` |
| Lam men sứ | `#1C466E` |
| Gạch đỏ | `#9F3828` |
| Đồng | `#B08A45` |
| Mực | `#1F2023` |

Tương phản đã tính: mực/khăn 13.1:1; lam/khăn 7.9:1; gạch/khăn 5.5:1; khăn/lam 7.9:1.

**Font:** Prata (tên, tiêu đề thực đơn) + Be Vietnam Pro.

### Tương tác đặc trưng và cách làm

- Mâm là một khối `transform:rotate()`; góc lấy từ `atan2` của con trỏ, thả tay có quán tính ngắn rồi hít vào nấc.
- Năm nấc cũng là hàng tab thật (`role="tablist"`) cho ai không biết xoay; cuộn dọc cũng đẩy mâm sang nấc kế.
- Sứ, kính, bóng đổ vẽ bằng gradient và SVG; một vệt phản quang đứng yên trong khi mâm quay tạo cảm giác kính.
- Ghế là nút bấm thật, tên khách ghi lên thẻ chỗ ngồi.

### 3 biến thể topic (khác cấu trúc)

1. **Mâm Xoay** (điều hướng tròn, nội dung đứng trên).
2. **Bàn Dài Tiệc Vườn** (một bàn dài nhìn từ trên, vuốt ngang; mỗi chỗ ngồi là một mục).
3. **Sơ Đồ Sảnh** (lưới nhiều bàn tròn, gõ tên để tìm bàn mình, bàn mở ra thành mục).

### Rủi ro bị chê và cách chặn

- Vẽ món ăn dễ rẻ tiền: không vẽ món, chỉ sứ trắng, hoa, thực đơn chữ.
- Phải học cách xoay, giống menu ứng dụng: nội dung chính đọc được mà không cần xoay.
- Trùng cảm giác với mẫu Thiệp Bàn Tiệc đang có: nếu dựng thì nên thay thế mẫu đó.
- 320x568 chật (nửa trên chữ, nửa dưới mâm): thu mâm còn một cung thấp.

---

## Xếp hạng

Thang 1 đến 5. Trọng số: nhận ra thiệp cưới x3; đẹp khi không có ảnh x2; khoảnh khắc đáng nhớ, hiểu ngay x2; khác biệt cấu trúc x2; dễ làm cho đẹp x1. Tối đa 50.

| Hạng | Ý tưởng | Thiệp cưới | Đẹp không ảnh | Khoảnh khắc | Cấu trúc | Dễ làm đẹp | Tổng |
|---|---|---|---|---|---|---|---|
| 1 | Tháp Ly | 5 | 4 | 5 | 4 | 4 | 45 |
| 2 | Hai Dấu Vân | 4 | 5 | 4 | 4 | 4 | 42 |
| 3 | Đường Rước Dâu | 5 | 4 | 3 | 5 | 2 | 41 |
| 4 | Lồng Tên | 4 | 4 | 4 | 4 | 3 | 39 |
| 5 | Bó Hoa Trao Tay | 5 | 3 | 4 | 3 | 2 | 37 |
| 6 | Mâm Xoay | 4 | 3 | 3 | 5 | 2 | 36 |

## Ba ý đáng dựng nhất

1. **Tháp Ly.** Gần công thức Photobooth đã được duyệt nhất: nghi thức tiệc thật, một cú chạm có phần thưởng lớn, nhìn là biết đám cưới. Rủi ro tập trung ở một chỗ (vẽ ly cho sang) nên kiểm chứng được sớm.
2. **Hai Dấu Vân.** Đẹp nhờ đường nét và chữ, mỗi cặp một hình riêng, hồi âm trở thành món quà. Làm rẻ, nhẹ máy. Tranh chung chỉ trọn giá trị khi có nơi lưu hồi âm.
3. **Đường Rước Dâu.** Khác cấu trúc rõ nhất, desktop mạnh nhất, thông tin đi lại thành nội dung chính. Tốn công minh hoạ; chỉ dựng đủ sau khi duyệt được phong cách của một trạm.

Dự bị: **Lồng Tên** nếu chủ dự án muốn hướng chữ chuyển động.

## Bước tiếp theo đề xuất

Theo kinh nghiệm các lần bị loại trước (dựng trọn mẫu rồi mới bị chê), chỉ làm trong `prototypes/` cho mỗi ý được chọn: bìa, khoảnh khắc chữ ký và màn lời mời, ở 390x844 và 1440x900. Chủ dự án duyệt rồi mới viết thành mẫu trong `packages/themes/`.

Cổng duyệt cho từng bản thử:

- **Tháp Ly:** ảnh tĩnh tháp đã đủ sang chưa; rót có đã tay trên máy tầm trung trong Zalo không.
- **Hai Dấu Vân:** thử 50 cặp tên, không cặp nào ra hình xấu; ở 320px vẫn đọc được là dấu vân.
- **Đường Rước Dâu:** một trạm hoàn chỉnh không bị nhìn thành ứng dụng bản đồ hay tranh thiếu nhi.
