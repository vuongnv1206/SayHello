# SayHello: phê bình mỹ thuật và hướng nâng cấp (30/11/2026)

Cơ sở: ảnh chụp 18 mẫu (390×844, 1440×900), trang chủ, đối chiếu mã nguồn. Không sửa tệp nào trong repo.
Đường dẫn dưới đây tính từ `D:\MyCode\SayHello\`; `themes/` là `packages/themes/`, `engine/` là `packages/engine/src/`.

**Kết luận một câu:** 18 mẫu thực chất là khoảng 5 thiết kế. Phần còn lại là một giao diện web quản trị được dán nhãn ẩn dụ. Đề xuất giữ 1, làm lại 5, xoá 12.

---

## 1. Bảy nguyên nhân gốc

### 1.1. Một công thức sản xuất duy nhất
- Khung chung: bìa là thẻ nhỏ giữa khoảng trống, một "thẻ thông tin" lớn, thẻ lịch lễ, ảnh xếp dọc, biểu mẫu, lời chúc, QR.
- 8 mẫu có bìa gần như trùng nhau (thẻ giữa màn hình, nút bo tròn, câu "Chạm để..."): `ban-soi-anh-sang`, `bang-phim-tiep-xuc`, `hanh-lang-trien-lam-ngang`, `hop-ky-uc`, `chieu-sau`, `thiep-ban-tiec`, `thiep-gap-doi`, `song-gia`. Ở 1440×900 thẻ rộng chừng 400-900px trôi giữa nền trống.
- Mã sao chép: sau khi chuẩn hoá tiền tố lớp, số dòng `theme.js` (dài hơn 25 ký tự) trùng nhau là `chieu-sau`/`hop-ky-uc` 34%, `chieu-sau`/`song-gia` 32%, `song-gia`/`thiep-gap-doi` 32%.
- Nguồn lây: `docs/TAO-MAU-MOI.md:32` bảo người viết mẫu tham khảo đúng bốn mẫu thuộc nhóm này.

### 1.2. Khối dùng chung xuất hiện "trần", chiếm nửa sau của mọi thiệp
- `rsvpForm` (`engine/blocks.js:9-33`): 7 nhóm trường và nút gửi, trái chính tiêu chí H4 "tối đa 3 trường". Ngay dưới là `wishForm` (`blocks.js:35-44`) hỏi lại tên và lời chúc. 18/18 mẫu dùng.
- `.sh-btn`, ô nhập, chip (`engine/base.css:38-61`): viên thuốc bo 999px, ô bo 10px. Hai buổi lễ được chọn sẵn hiện thành hai nút đặc màu nhấn, trông như hai nút gửi.
- `countdown` (`blocks.js:50-53`, `base.css:67-70`): 4 ô "327 / 18 / 35 / 56" ở 17/18 mẫu, thường nổi hơn ngày cưới.
- QR: `engine/model.js:34` dùng mẫu `compact2` nên ảnh mang logo VietQR, napas, ngân hàng, tên và số lặp lại chữ của thiệp. Khối "QR, vai, ngân hàng, số, Chép số tài khoản" được viết lại gần y hệt ở 12 mẫu.
- Hai nút nổi (`base.css:77-81,110`) đè nội dung: đếm ngược (`chieu-sau`), nút xác nhận (`hanh-lang`), ngày cưới (`an-ban-kho-lon`), tên phụ huynh (`to-hong`).
- Hệ quả: cuộn 5-7 của `ban-soi`, `chieu-sau`, `hop-ky-uc`, `song-gia`, `thiep-gap-doi`, `thiep-ban-tiec` gần như một trang đổi màu.

### 1.3. Topic chỉ là màu và bo góc, ẩn dụ nằm trong chữ chứ không trong hình
- `themes/chieu-sau/theme.css:290,314,329`: ba "topic" khác nhau ở `border-radius` và độ dày viền của cùng danh sách hộp. `themes/thiep-ban-tiec/theme.css:539,554,582` cũng vậy.
- Ý tưởng được "kể" bằng nhãn kỹ thuật: "5000K · Chế độ chờ", "Khay bạc 20°C · Khẩu f/2.8", "Tọa độ 21.0246,105.8562", "Trạm 01", "Hiện vật số 02", "Ghi nhận số 01". Khách dự cưới không cần những thứ này.
- Thanh tab và nút điều hướng trong thiệp (`an-ban-kho-lon`, `hop-ky-uc`, `hanh-lang` có cả "Trước/Tiếp", `binh-phong`) làm thiệp thành phần mềm.
- Khoảng 60 topic: khối lượng này không thể mỗi cái là một ý tưởng.

### 1.4. Tên cô dâu chú rể không phải nhân vật chính, chữ vỡ
- **Lỗi engine nghiêm trọng:** `engine/html.js:34` bọc từng ký tự, `base.css:35` đặt `inline-block`, nên trình duyệt được ngắt dòng giữa từ. Bìa desktop `ban-soi` hiện **"Trung Kiê / n & Hải Yến"** (`themes/ban-soi-anh-sang/theme.js:167`). Mọi mẫu dùng `splitText` đều có nguy cơ.
- Họ tên đầy đủ chảy như đoạn văn: "Ngô Hà / Phương", "Bùi / Ngọc Diệp", "Vũ / Minh Khuê".
- Tên bìa chỉ 30-48px (`ban-soi/theme.css:87`, `thiep-ban-tiec/theme.css:102`); Photobooth khoảng 22px trên điện thoại.
- Một giọng chữ: Be Vietnam Pro 17/18 mẫu, Newsreader 10, Cormorant Garamond 9 (cũng là mặc định ở `base.css:8` và ở trang chủ). Nhãn xám 13-14px phủ khắp nơi.

### 1.5. Ảnh minh hoạ mặc định kéo mọi thứ xuống
- Trong `assets/anh-minh-hoa/`, 4/10 bộ (`den-long`, `khoa-tinh`, `song-hy`, `ve-may-bay`) là cùng một bố cục: hai hình nhân như quân cờ đứng trên đồi, đổi màu nền. Thêm `cuon-phim` và `tin-nhan` cũng chỉ là một cặp bóng đen đổi phông. Không đọc ra cô dâu chú rể.
- Ảnh nướng sẵn chữ "Ảnh minh hoạ N · thay bằng ảnh cưới"; có cả "Hết", "Đã xem". Chữ này lộ trên hero và đè chú thích bìa Photobooth.
- Lặp ở khổ toàn chiều ngang: `binh-phong` cuộn 4-5, `thiep-ban-tiec` cuộn 4-6 là nhiều màn liền một hình.
- `chieu-sau` và `phong-trien-lam` trông khá hơn chủ yếu nhờ ảnh chụp (có vẻ ảnh AI, trái điều đã chốt trong `docs/CHI-DAO.md`). Không nên tính đó là công của giao diện.

### 1.6. Cổng duyệt chỉ chấm kỹ thuật, không chấm đẹp
- H1-H7 (`docs/DESIGN.md:70-80`) và rubric nhị phân (`docs/TEMPLATES-AND-TOPICS.md:154`) đo cỡ chữ, tràn ngang, thời gian mở. Mẫu xoàng vẫn đạt đủ.
- H7 đòi "khác ít nhất 3 trục", khuyến khích bịa thêm ẩn dụ (bàn soi, hành lang, bình phong) thay vì làm cho đẹp.
- Nhiều mẫu làm song song, không có bước đặt cạnh nhau và loại bớt.

### 1.7. Lỗi nhìn thấy ngay
| Mẫu | Lỗi | Căn cứ |
|---|---|---|
| `cuon-phim` | Mở bìa xong chỉ thấy rèm đỏ và một dấu "&"; tên chỉ hiện khi cuộn hết đoạn ghim 110% | Ảnh và `theme.js:165-172` |
| `hanh-lang` | Desktop cuộn dọc ra trang trắng; đường ray ngang kéo mọi trạm cao bằng trạm cao nhất | Ảnh; `theme.css:224-247` (suy luận từ CSS) |
| `ban-soi` | Tên vỡ giữa từ | Ảnh, mục 1.4 |
| `phong-trien-lam` | Bìa gần như đen, không nhận ra thiệp cưới | Ảnh |
| `photobooth` | Lời mời đè chữ trong ảnh, rèm thò ra ngoài khung | Ảnh |
| `to-hong` | Desktop: cột nội dung lệch trái, chừa dải trống bên phải | Ảnh (có thể là chủ ý nhưng trông như lỗi) |
| `thiep-ban-tiec` | Chân thẻ để bàn (`.pc-tent-fold`) chỉ là mảnh be thò ra, đọc như lỗi dựng hình | Ảnh |

---

## 2. Chấm 18 mẫu

Chấm giao diện, không cộng điểm cho ảnh chụp. 8 điểm trở lên mới là "bán được": hiện không mẫu nào đạt.

| Mẫu | /10 | Quyết định | Lý do |
|---|---|---|---|
| `photobooth` | 6,5 | **GIỮ** | Dấu hiệu tiệc cưới và khoảnh khắc in ảnh rõ; phải sửa tên nhỏ, chữ đè, nửa sau chung chung. |
| `an-ban-kho-lon` | 5,5 | **LÀM LẠI** | Trang đôi desktop là chữ đẹp nhất bộ; bỏ bìa sách và thanh tab, thành "tạp chí cưới". |
| `so-tay-nien-lich` | 5,5 | **LÀM LẠI** | Số ngày khổng lồ mạnh; bỏ vỏ lịch bloc đã bị chê và hoa thêu, thành "Ngày Lành" thuần chữ số. |
| `to-hong` | 5,5 | **LÀM LẠI** | Chữ bìa tự tin, màu sạch; sợi chỉ mảnh như vạch kẻ, chưa thành vật thể. |
| `the-len-may-bay` | 5 | **LÀM LẠI** | Ý tưởng nhất quán, tấm vé rõ; bìa bảng lật bé tí giữa nền đen, phải đậm dấu hiệu cưới. |
| `album-nhac` | 4,5 | **LÀM LẠI** | Ý tưởng tốt nhưng đĩa than gần như vô hình, trang mận tối phẳng. Chỉ làm tiếp nếu chủ dự án duyệt bìa tĩnh mới. |
| `chieu-sau` | 4,5 | **XOÁ** | Hộp xám xanh bo tròn, viền ảnh nhoè, số mờ đè ảnh; đẹp nhờ ảnh. Giữ kỹ thuật `imgPair` để tái dùng. |
| `giay-can-xep-lop` | 4,5 | **XOÁ** | Hiệu ứng giấy can chỉ ra hộp trắng mờ; giữ lại hệ chữ Noto Serif Display. |
| `thiep-gap-doi` | 3,5 | **XOÁ** | Đỏ mận, vàng, khung lồng khung, niêm phong: đúng kiểu cũ đã bị chê. |
| `binh-phong-tam-boi` | 3,5 | **XOÁ** | Vân giấy gỗ giả, sepia, serif, cắt nghiêng: "quê mùa" đủ bộ. |
| `phong-trien-lam` | 3,5 | **XOÁ** | Bìa đen; bên trong là danh sách ảnh có khung. |
| `song-gia` | 3 | **XOÁ** | Hai cột và vạch chia không thành ý tưởng; khối "hai nhà" nên là thành phần chung. |
| `hop-ky-uc` | 3 | **XOÁ** | Không thấy cái hộp nào; chỉ là thẻ kem trong thẻ kem với tab. |
| `cuon-phim` | 2,5 | **XOÁ** | Máy chiếu vẽ CSS như clip-art, rèm sọc, tên bị giấu. |
| `bang-phim-tiep-xuc` | 2,5 | **XOÁ** | Phòng tối kỹ thuật, đã bị chê rẻ tiền; không giống thiệp cưới. |
| `thiep-ban-tiec` | 2,5 | **XOÁ** | Biểu mẫu be; không có bàn, không có tiệc. |
| `ban-soi-anh-sang` | 2 | **XOÁ** | Trông như màn hình đăng nhập, vỡ cả tên. |
| `hanh-lang-trien-lam-ngang` | 2 | **XOÁ** | Giao diện quản trị 5 tab, trùng ý phòng tranh, vỡ desktop. |

Xoá cần chủ dự án đồng ý. Có tham chiếu phải gỡ cùng: `apps/web/src/app/page.tsx` (FEATURED), `tests/e2e/specs/tier2-bounds.mjs`, `tests/e2e/specs/tier4-journeys.mjs`, `packages/engine/test/`, `render.js`, README engine. Mã vẫn còn trong git nếu đã commit; **8 mẫu mới đang chưa được theo dõi (untracked), xoá là mất**.

### Ba ý tưởng bù vào (cùng công thức đã được duyệt: dấu hiệu tiệc cưới và một khoảnh khắc mạnh)
| Ý tưởng | Trạng thái tĩnh (phải đẹp trước) | Khoảnh khắc | Bốn phần sau biến thành |
|---|---|---|---|
| **Tháp Ly** | Tháp ly champagne vector chiếm 70% màn, tên cỡ lớn phía trên, nền màu đậm phẳng | Chạm rót: ba tầng đầy lần lượt trong chưa tới 900ms | Mỗi tầng một mốc giờ; hồi âm là "nâng ly cùng chúng mình" |
| **Bánh Cưới** | Bánh ba tầng hình khối phẳng, tên viết trên tầng giữa | Kéo dao cắt, lát bánh trượt ra thành tờ thiệp | Mỗi lát: lễ, đường đi, hồi âm |
| **Cổng Đón Khách** | Cổng hoa và bảng tên như ở sảnh tiệc, "Trân trọng kính mời" cùng tên khách | Hoa vẽ nét nở quanh cổng một lần | Bảng sơ đồ: giờ, nơi; phong thẻ tên để hồi âm |

---

## 3. Quy tắc hệ thiết kế áp dụng ngay

### 3.1. Chữ
| Cấp | 320 | 390 | 1440 |
|---|---|---|---|
| Tên (hiển thị) | tối thiểu 44px | 56-72px | 104-168px |
| Tiêu đề phần | 30px | 36px | 56px |
| Ngày, giờ chính | 28px | 34px | 48px |
| Thân bài | 16px | 17px | 18px |
| Nhãn | 13px | 14px | 14px |

- Tối đa 4 cấp trên một màn. Tên lớn ít nhất gấp 2,2 lần chữ lớn thứ hai; khối tên chiếm ít nhất 25% chiều cao bìa.
- Bìa dùng tên ngắn, mỗi người một dòng, không bao giờ ngắt trong tên. Họ tên đầy đủ đặt ở khối hai gia đình.
- `font-size: clamp(44px, 16cqi, 72px)` trong vùng `container-type: inline-size`; kiểm thử thêm với tên dài ("Nguyễn Hoàng Phương Thảo").
- Chữ hiển thị tiếng Việt: `line-height >= 1.12`, giãn chữ không âm quá -0.01em, không viết hoa toàn bộ chữ script.
- Sửa `splitText`: bọc mỗi từ bằng `<span class="w">` có `white-space: nowrap`, ký tự nằm trong; `--i` vẫn đánh số liên tục.

### 3.2. Cặp font (đã kiểm tra Google Fonts có subset `vietnamese`)
Mỗi mẫu một cặp riêng, không dùng lại.

| Mẫu | Hiển thị | Thân bài |
|---|---|---|
| Photobooth | Noto Serif Display (script Pinyon chỉ cho dòng phụ) | Be Vietnam Pro |
| Tạp chí cưới | Prata | Plus Jakarta Sans |
| Ngày Lành | Fraunces (opsz lớn) | Lexend |
| Tơ Hồng | Bricolage Grotesque 800 | Newsreader |
| Thẻ Lên Máy Bay | Barlow Condensed 700 (bỏ Playfair) | Manrope |
| Album Nhạc | Anton | Montserrat |
| Ý tưởng mới | Unbounded, Big Shoulders Display, Phudu | chọn theo mẫu |

Không dùng: Bodoni Moda, Instrument Serif, DM Serif Display, Italiana (API không trả subset `vietnamese`). Đổi mặc định `base.css:8` khỏi Cormorant.

### 3.3. Bố cục
- Bìa chỉ có 5 thứ: "Lễ thành hôn", tên, ngày, "Trân trọng kính mời [khách]", một nút (56px, vùng ngón cái, tối đa 3 từ). Âm lịch và địa chỉ để sau khi mở. Bỏ câu hướng dẫn "Chạm để...".
- Mỗi mẫu có một vật thể chủ đạo rộng ít nhất 70% màn điện thoại, tràn mép được. Cấm thẻ nhỏ trôi giữa nền trống.
- Desktop dựng riêng (tỉ lệ 5/7 hoặc áp phích toàn màn), phủ ít nhất 80% chiều ngang, không kéo giãn cột điện thoại.
- Tối đa 5 phần: Thiệp, Lễ và đường đi, Ảnh (không quá 1,5 màn, vuốt ngang), Hồi âm kèm lời chúc, Quà và cảm ơn. "Câu chuyện" tắt mặc định.
- Nhịp: mảng màu tràn viền xen kẽ; mỗi phần một cấu trúc (áp phích, bảng giờ, lưới). Nhịp khoảng cách 8 / 24 / 48 / 96.
- Cấm: thanh tab trong thiệp, nhãn kỹ thuật, khung lồng khung, quá một kiểu viền mỗi mẫu, viền ảnh nhoè, vân giấy gỗ giả, vật thể kiểu clip-art, chữ bị khoá sau cuộn ghim.
- Màn đầu sau khi mở: tên, ngày, giờ, nơi, nút hồi âm, hiện ngay không chờ hiệu ứng.

### 3.4. Màu
Ba vai: nền 60, chữ 30, nhấn 10. Cho phép nền đậm bão hoà. Bỏ mặc định kem, be, sepia, nâu vàng.

| Bộ | Nền / chữ | Nhấn | Tương phản |
|---|---|---|---|
| Son tươi | `#B3122E` / `#FFF8F4` | `#FFD9A0` | 6,57 và 5,15 |
| Coban | `#2239C4` / `#FFFFFF` | `#FFE3EA` | 8,57 và 7,11 |
| Hồng rượu | `#F6C6D2` / `#4A0E24` | dùng chính màu chữ | 10,10 |
| Rừng | `#103D2F` / `#F2F7EC` | `#E8F28C` | 11,15 và 10,12 |
| Trắng son | `#FFFFFF` / `#14161A` | `#D63A1F` | 18,11 và 4,68 |

Topic phải đổi ít nhất ba thứ: vật thể chủ đạo, bố cục bìa, cặp chữ hoặc khoảnh khắc. Chỉ đổi màu thì gọi là "bảng màu" và không quảng cáo là topic. Mỗi mẫu làm lại chỉ ra mắt 1 topic thật đẹp trước.

### 3.5. Ảnh minh hoạ (cần chủ dự án duyệt vì đổi bộ mặc định đã chốt)
- Một bộ SVG vẽ tay bằng mã, không ảnh AI: cô dâu áo dài hoặc váy và chú rể vest nhận ra được, 5 dáng, thêm hoa và vật tiệc. Dùng `currentColor` và biến `--sh-*` để theo màu mẫu.
- Không chữ trong ảnh. Ghi chú "ảnh mẫu" nếu cần thì là HTML nhỏ ở bản demo.
- Mỗi minh hoạ chỉ xuất hiện một lần; demo không cần album 6 ảnh giống nhau. Bố cục phải đẹp khi **không có ảnh** (chữ làm hero).

### 3.6. Hồi âm, QR, đếm ngược
**Hồi âm** (sửa ở engine, mẫu chọn biến thể hình thức):
1. Hai ô lớn: "Mình sẽ đến" / "Tiếc quá, mình bận".
2. Chọn xong mới mở: tên (điền sẵn), bộ đếm số người (- 2 +), nút gửi.
3. Buổi lễ là danh sách có dấu chọn, không phải viên thuốc đặc. Khách nhà ai lấy từ nhóm khách `?n=` nếu có; ghi chú nằm trong "Thêm chi tiết".
4. Một ô lời chúc duy nhất. Không dựng `wishForm` riêng khi đã có hồi âm. Danh sách lời chúc trống thì ẩn.
- `rsvpForm` nhận `variant` (cuống vé, dải ảnh, thẻ, sổ). Mỗi mẫu bắt buộc tự thiết kế ô nhập và nút gửi.

**QR:** một nút "Gửi quà mừng" mở ngăn kéo hai tab Chú rể / Cô dâu; đổi `compact2` thành `qr_only` (`model.js:34`); QR 220px trên nền trắng, số tài khoản và nút chép do mẫu trình bày. Kiểm tra quét được bằng app ngân hàng.

**Đếm ngược:** mặc định một dòng "Còn 327 ngày", số theo font hiển thị; bỏ giây. Bốn ô chỉ khi là một phần của ý tưởng.

**Nút nổi:** gộp thành một thanh đáy mảnh, chỉ hiện sau màn đầu, chừa khoảng đệm đáy để không che nội dung.

### 3.7. Cổng thẩm mỹ mới (trước khi viết hiệu ứng)
Ba khung tĩnh (bìa, đã mở, hồi âm) ở 390 và 1440, đặt cạnh Photobooth. Đạt cả năm mới code tiếp:
1. Thu còn 25% vẫn đọc được tên và biết là thiệp cưới.
2. Chuyển đen trắng, làm mờ vẫn phân biệt với các mẫu khác.
3. Thứ to nhất màn hình là tên hoặc vật thể chủ đạo.
4. Không khối chung nào giữ nguyên hình mặc định.
5. Chủ dự án nói "đẹp".

---

## 4. Trang chủ

Vấn đề:
- Nền `#14110F` và vàng `#D9A86C` (`apps/web/src/app/page.tsx`) trái `docs/DESIGN.md:14` và đúng thứ mà bộ lọc chống sến cấm (`docs/TEMPLATES-AND-TOPICS.md:139`).
- Ba điện thoại hero chồng nhau, tên bé không đọc được; bìa nền tối chìm vào nền tối.
- Poster chụp màn bìa nên nhiều ô gần như trống. (Ba hàng cuối trống trong ảnh chụp có thể do tải lười; tệp poster có tồn tại.)
- Mỗi thẻ có "MẪU 01", tên, động từ viết hoa, mô tả, tới 4 viên topic cao thấp lệch nhau, 2 liên kết, "Bản nhẹ cho máy yếu". 18 thẻ thành trang cao khoảng 8.500px.
- Ô thử tên đứng riêng, ngày hiện "mm/dd/yyyy" trong ảnh chụp (theo ngôn ngữ trình duyệt).

Đề xuất:
1. Nền trắng `#FFFFFF`, chữ `#14161A`, nhấn `#B3122E`. Màu sắc đến từ thiệp.
2. Hero: một thiệp lớn (Photobooth) cạnh ba ô tên và ngày; gõ đến đâu tên đổi đến đó. Tiêu đề không chân, tối đa hai dòng: "Thiệp cưới mang tên hai bạn". Nút "Xem thử".
3. Bộ sưu tập chỉ 4-6 mẫu đã duyệt. Mỗi mẫu là một mảng màu riêng, poster 4:5 chụp **mặt thiệp đã mở** (tên to), không viền điện thoại; chạm hoặc rê đổi sang khoảnh khắc đặc trưng. Điện thoại 1 cột, desktop 2-3 cột.
4. Dưới poster: tên mẫu, một câu tối đa 60 ký tự, chấm màu 44px vùng chạm (đổi poster tại chỗ), một nút. Bỏ "Bản nhẹ", số thứ tự, nghiêng 1.6 độ, quầng sáng.
5. Bỏ bộ lọc giọng lời mời khi còn dưới 8 mẫu.
6. Thêm chế độ poster tĩnh cho từng mẫu; sửa `tests/make-posters.mjs` chụp mặt đã mở ở 2x.
7. Ô ngày nhập dạng ngày/tháng/năm. Quy trình 4 bước thu thành một dải ngắn, kết bằng nút hành động.

---

## Thứ tự làm đề nghị
1. Chủ dự án chốt danh sách giữ, làm lại, xoá và việc vẽ lại minh hoạ.
2. Sửa engine: ngắt chữ, hồi âm, QR, đếm ngược, nút nổi.
3. Nâng Photobooth lên 8/10 làm mẫu chuẩn.
4. Làm từng mẫu một qua cổng 3.7. Không làm song song 8 mẫu.
5. Sửa trang chủ khi đã có ít nhất 3 mẫu đạt.
6. Cập nhật `docs/DESIGN.md`, `TAO-MAU-MOI.md` (đổi mẫu tham khảo).
