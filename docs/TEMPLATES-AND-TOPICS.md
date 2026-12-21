# Danh mục 11 Mẫu Thiệp, Hệ Chủ đề & Chuẩn Chống Sến (`Anti-Cringe`)

> **Mục tiêu cốt lõi:** Mỗi mẫu thiệp trong SayHello có **chất liệu, khoảnh khắc mở thiệp chữ ký (`moment`) và nhịp trình bày riêng**, luôn lấy **Tấm thiệp cưới làm trung tâm** (*Card-as-Centerpiece*), tránh trùng lặp khuôn mẫu và tránh sến.

---

## 1. Danh mục 15 mẫu thiệp hiện hành

Bốn mẫu Standard trong `packages/standard-kit` gồm `hong-thiep`, `thu-tay`, `linh-lan` và `tap-chi-cuoi`. Bộ chọn mới còn có Biển Sớm, Giờ Lành, Mâm Quả và Phong Thư. Bảy mẫu khác vẫn phục vụ thiệp cũ.

Toàn bộ 25 mẫu dưới đây đều được đồng bộ tự động qua `apps/web/scripts/sync-engine.mjs`, hỗ trợ đủ:
- **3 bảng màu / chủ đề** (`/demo/<id>/<topic>/`)
- **Thiệp báo hỷ** (`/demo/<id>/bao-hy/`, `/t/<slug>/bao-hy/`)
- **Hiệu ứng chạm, hoa rơi & nút bật/tắt ✦** (`touchFx`, `ambient`, `reveal`, `perform`, `dragOpen`)
- **Bản đứng yên hoàn chỉnh** cho `?tier=lite` và `prefers-reduced-motion`

| # | Mẫu (`id`) | Layout · `gateMs` | Khoảnh khắc chữ ký (`moment`) | Bảng màu / Chủ đề (`3`) | Đặc điểm thẩm mỹ & tương tác nổi bật |
|---|---|---|---|---|---|
| 29 | **Cuộn Phim** `cuon-phim` | `pager` · `620ms` | Kéo cuộn phim 35mm | `ho-phach`, `re-oliu`, `den-trang` | Tệp phim 35mm, minh hoạ cưới tông hổ phách/rêu, hai cảnh ảnh lớn trước album và trình xem ảnh engine chung. |
| 25 | **Thiệp Cưới Giấy Ngà** `bao-chi` | `folio` · `160ms` sau mở nếp | Mở nếp thiệp trong 620ms | `giay-bao`, `vogue-do`, `monochrome` | Ấn phẩm cưới giấy ngà, ảnh lớn từng nhịp, phong bao mở được; album/viewer và hiệu ứng engine chung. |
| 24 | **Hỷ Đỏ** `hy-do` | `scroll` · `140ms` sau nối cảnh | Mở thiệp song hỷ trong 620ms | `hy-do`, `ruou-vang`, `son-chau` | Lụa đỏ, hoa nét vàng, chân dung tràn khung khi có cutout và phong bao mừng cưới; album/viewer/hiệu ứng chung. |
| 23 | **Ấm Trà** `am-tra` | `split` · `140ms` sau nối cảnh | Nghiêng ấm, mở lời mời trong 620ms | `tra-sen`, `bach-tra`, `hong-tra` | Giấy nhiều lớp, khung men ngọc, ảnh đôi lớn và phong bao mừng cưới; dùng album và hiệu ứng chung. |
| 1 | **Mâm Quả** `mam-qua` | `scroll` · `700ms` | Kéo khăn mở tráp | `ngoc-son`, `lam-trieu`, `luc-tram` | Tráp ăn hỏi phủ khăn đỏ mở ra giữa vòng lá, trầu cau dâng lên trong ánh vàng; đồ hoạ tráp đa lớp `art/*.webp`. |
| 17 | **Cổng Lá Dừa** `la-dua` | `scroll` · `600ms` | Chạm mở thiệp | `dua-non`, `nuoc-lon`, `nang-vang` | Chất riêng: ảnh đôi trọn màn hình dưới bầu trời, đường sóng nước mảnh tự vẽ ở bìa, nét sóng vàng ngăn các mục, ảnh khung hình thuyền. Không dùng tranh vẽ máy. |
| 16 | **Trầu Cau** `trau-cau` | `scroll` · `600ms` | Chạm mở thiệp; ảnh đôi trọn màn hình, dây trầu mảnh mọc theo trang | Chất riêng: ảnh đôi trọn màn hình ở bìa, dây trầu đồng mảnh tự vẽ rồi mọc dần theo từng mục, ảnh khung hình lá trầu, nền xen ngà và xanh lá. Không dùng tranh vẽ máy. | Chất riêng: cả thiệp treo trên một thân cau có dây trầu quấn dần khi lướt; khách tự têm miếng trầu cánh phượng để nhận lời; cuối thiệp là gốc cau, đá vôi và dây trầu của tích xưa. |
| 2 | **Phong Thư** `phong-thu` | `scroll` · `700ms` | Bẻ dấu sáp mở thư | `lam-khoi`, `reu-sau`, `nau-tram` | Phong bì giấy ngà buộc lụa đóng dấu sáp; bẻ dấu, nắp phong bì lật mở và tờ thiệp rút lên giữa hoa. |
| 3 | **Đầm Sen** `dam-sen` | `scroll` · `450ms` | Đánh thức đoá sen | `som-mai`, `giay-nga`, `dem-luc` | Đầm sen sớm mai tông xanh ngọc; chạm mở, đoá sen nở từng lớp cánh (WebGL có card đồ hoạ, dự phòng tranh sen tĩnh khi không có GPU). |
| 4 | **Hỷ Khối** `hy-khoi` | `custom` · `520ms` | Mở cổng son thếp vàng | `son-son` | Hai cánh cổng sơn son thếp vàng ghép chữ Song Hỷ, mở 3D kèm ánh sáng ấm và hoa giấy rơi. |
| 5 | **Vườn Trắng** `vuon-trang` | `scroll` · `600ms` | Chạm mở thiệp; ảnh đôi bước vào khung vòm | `vuon-xanh`, `chieu-hong`, `dem-lam` | Chất riêng: ảnh đôi trong khung vòm cổng vườn trên nền xanh rêu, nét vàng mảnh vẽ dần quanh khung, tiêu đề mục có vòm nhỏ. Bỏ cổng sắt vẽ máy. |
| 6 | **Tháp Ly** `thap-ly` | `scroll` · `650ms` | Tháo nơ, rót đầy tháp ly | `vang-do`, `xanh-ruou`, `hong-dao` | Thiệp ép kim thắt nơ lụa; tháo nơ, hai cánh mở ra, champagne rót đầy 4 tầng tháp ly pha lê. |
| 7 | **Khăn Voan** `khan-voan` | `scroll` · `540ms` | Vén voan cưới | `ngoc-trai`, `hong-dat`, `sam-panh` | Lớp voan ren WebGL2 (`voan.js`, dự phòng `voan-doc.webp`) khép trước ảnh cưới rồi lượn sóng vén sang hai bên. |
| 8 | **Đường Rước Dâu** `duong-ruoc-dau` | `scroll` · `700ms` | Bản đồ bung nếp, xe hoa chạy | `son-kem`, `reu-co`, `man-do` | Bản đồ vẽ tay gấp nếp (`duong.js`, `art/*.webp`); dây tơ tuột, bản đồ bung ra, xe hoa chạy dọc hành trình tới tiệc cưới. |
| 9 | **Giờ Lành** `gio-lanh` | `scroll` · `700ms` | Xoay mở mặt trời thếp vàng | `nang-mat`, `son-tham`, `dao-phai` | Đĩa mặt trời thếp vàng xoay mở trong cửa trăng, cung giờ mặt trời tương tác theo giờ lễ. |
| 11 | **Sơn Mài** `son-mai` | `custom` · `700ms` | Mài sơn hiện tranh | `then-vang`, `son-do` | Mài lớp sơn then bằng chạm/lướt để tranh đôi hạc vỏ trứng và tên hai người hiện dần trên nền trăng thếp vàng. |
| 10 | **Song Hỷ Gốc** `song-hy` | `custom` · `520ms` | Tách tấm thiệp đỏ làm đôi | `do-vang`, `ruou-vang`, `do-cam` | Phiên bản phục dựng mẫu thiệp lụa đỏ viền vàng đầu tiên của dự án: tách đôi chữ Song Hỷ để mở ra ánh sáng ấm và cánh hoa rơi. |
| 11 | **Sơn Mài** `son-mai` | `custom` · `700ms` | Mài sơn hiện tranh | `then-vang`, `son-do` | Mài lớp sơn then bằng chạm/lướt để tranh đôi hạc vỏ trứng và tên hai người hiện dần trên nền trăng thếp vàng. |
| 12 | **Thiệp Nổi** `thiep-noi` | `folio` · `600ms` | Lật bìa, cảnh cưới dựng nổi | `nang-mai`, `hong-gach`, `troi-trong` | Tông sáng kiểu sách giấy cắt nổi (pop-up): kéo mép lật bìa; một cuốn sách ở mép trên lật từng trang theo lượt lướt, mỗi mục dựng lên một cảnh cưới. |
| 13 | **Thêu Tay** `theu-tay` | `scroll` · `600ms` | Kéo kim, hoa thêu quanh khung | `lua-nga`, `lua-dao`, `lua-xanh` | Vải lanh và khung thêu gỗ: cầm kim kéo xuống, vòng hoa thêu đắp hiện dần quanh tên, chữ hỷ thêu chỉ, nhãn vải khâu viền cho từng buổi lễ. Mạch chuyện: một sợi chỉ liền khâu suốt thiệp, mỗi mục thêu ra một hình. |
| 14 | **Men Lam** `men-lam` | `scroll` · `600ms` | Xoay đĩa, nét lam loang dần | `lam-co`, `men-ngoc`, `men-nau` | Gốm sứ hoa lam: vuốt ngang cho đĩa xoay, nét men loang từ lòng đĩa ra quanh chữ hỷ; ảnh trong đĩa sứ và tấm vòm, mỗi buổi lễ một viên gạch men. |
| 15 | **Biển Sớm** `bien-som` | `scroll` · `600ms` | Chạm mở, sóng trào cuốn lời mời | `binh-minh`, `ngoc-bich`, `hoang-hon` | Chất riêng: sóng trào khi mở; bãi cát khắc tên đôi, khách vẽ lên rồi sóng cuốn đi; hai hàng dấu chân dọc thiệp chụm thành trái tim; lời chúc bỏ vào chai thả ra biển. |
| 18 | **Ô Cửa Đông Dương** `cua-dong-duong` | `scroll` · `600ms` | Chạm gạt then đồng, hai cánh lá sách mở ra ban công | `la-sach`, `nghe-vang`, `lam-kem` | Chất riêng: ô cửa Đông Dương; đôi uyên ương dắt tay nhau đi qua từng ô cửa trong ngôi nhà ngày cưới; lướt thiệp là một ngày trôi qua, nắng đi từ sớm mai tới lúc lên đèn; khách tự mở ô cửa lá sách để xem ngày cưới. |
| 19 | **Thánh Đường** `thanh-duong` | `scroll` · `600ms` | Chạm mở cửa thánh đường, chuông ngân, bồ câu bay | `troi-xanh`, `xo-thom`, `sam-panh` | Chất riêng: đôi bồ câu mang nhẫn cưới bay theo suốt thiệp, cuối thiệp trao nhẫn giữa cửa sổ hoa hồng; thánh đường kính màu; cửa sổ hoa hồng ghép từng ô theo bước lướt và đổ ánh sáng màu xuống thiệp; khách tự tay rung chuông, thắp nến cầu chúc. |
| 20 | **Hiên Hoa Giấy** `hoa-giay` | `scroll` · `600ms` | Kéo mở cửa hiên, giàn hoa giấy leo dọc thiệp | `nang-hoi-an`, `xom-hoa-cam`, `hien-hoa-trang` | Chất riêng: hiên nhà Hội An được trang hoàng dần theo lượt thiệp (dây hoa, lồng đèn, câu đối) tới lúc cả nhà lên đèn; giàn hoa giấy leo và nở dần dọc thiệp. |
| 21 | **Hộp Nhẫn Nhung** `hop-nhan` | `scroll` · `600ms` | Chạm bật nắp hộp nhung, đôi nhẫn hiện ra | `luc-bao`, `lam-dem`, `nau-tram` | Chất riêng: bàn thợ kim hoàn 3D đi suốt thiệp (uốn sợi vàng thành vòng, khắc tên, khắc ngày, đính đá, lồng đôi); lời chúc của khách được khắc lên lòng nhẫn. |
| 22 | **Thanh Lịch Ngọc Bích** `ngoc-bich` | `split` · `450ms` | Chạm mở khung đôi thanh lịch | `ngoc-bich`, `xanh-than`, `hong-tram` | Nhóm **Hiện đại & Thanh lịch** (`category: hien-dai`): bố cục chia đôi, ảnh một bên chữ một bên, khung viền mảnh vát góc; làm để khách tham khảo, không có mạch chuyện riêng. |
| 26 | **Lụa Ngà · Tạp Chí** `lua-nga-tap-chi` | `lookbook` · `520ms` | Mở trang bìa tạp chí | `lua-nga`, `xanh-da`, `than-chi` | Bộ **Standard Kit (`Layout × Topic`)**: ảnh đôi tràn viền kiểu tạp chí, chữ serif bất đối xứng và nhịp sáng tối. |
| 27 | **Lụa Ngà · Cổ Điển** `lua-nga-co-dien` | `folio` · `550ms` | Mở hai cánh thiệp | `lua-nga`, `xanh-da`, `than-chi` | Bộ **Standard Kit (`Layout × Topic`)**: khung vòm viền chỉ đôi ép kim cân xứng, trang trọng cho hai gia đình. |
| 28 | **Lụa Ngà · Thanh Lịch** `lua-nga-thanh-lich` | `split` · `480ms` | Mở khung đôi thanh lịch | `lua-nga`, `xanh-da`, `than-chi` | Bộ **Standard Kit (`Layout × Topic`)**: bố cục chia đôi ảnh và chữ sắc nét trên mọi màn hình. |

*(Tất cả 25 mẫu đều mặc định giọng `trang-trong`, nhưng cặp đôi có thể chuyển sang `than-mat` qua `invite.voice` trong trình tạo/sửa thiệp `/tao-thiep/`. 18 mẫu chưa tích hợp đang được thiết kế lại trong `packages/themes-wip/` (thư mục này còn giữ bản làm việc Ấm Trà/Hỷ Đỏ/Báo Chí; ba ứng viên không phù hợp đã xoá) theo chuẩn [HOC-THIET-KE.md](HOC-THIET-KE.md).)*

---

## 2. Nguyên tắc thiết kế & tương tác chung của các mẫu

- **Mở bìa rõ ràng và linh hoạt:** Khách có thể thực hiện động tác chữ ký (kéo, vuốt, bẻ dấu, mài, chạm), bấm nút `data-open`, hoặc bấm nút `data-skip` khi nghi thức mở có `data-ritual`. Bìa phải dùng tốt cả khi xoay ngang màn hình.
- **Thiệp báo hỷ (`announce`):** Mọi mẫu giữ nguyên bìa, cảnh mở và hình ảnh đặc trưng; đổi lời mời thành lời báo tin, chỉ giữ lễ thành hôn (hoặc lễ vu quy nếu thiệp chỉ có lễ vu quy), bỏ phiếu hồi âm, mừng cưới và `#sh-quick`, giữ lại sổ lời chúc.
- **Khác biệt giữa các bảng màu/chủ đề:** Không chọn tông màu phản cảm với thiệp cưới Việt (tránh nền đỏ sậm gây cảm giác u ám, tránh tím sến); ưu tiên bảng màu có độ tương phản chữ đạt WCAG AA (`>= 4.5:1`) trên cả nền sáng lẫn nền tối.

---

## 3. Tiêu chí Chống Sến (`Anti-Cringe`) & Rubric Nhị Phân 4 Tiêu Chí

### 3.1 Bộ lọc Chống Sến (Vi phạm bất kỳ mục nào = Chưa đạt)

Remake 14/12/2026 theo [kế hoạch hiện hành](de-xuat/remake-22-mau.md): giữ bản sắc, được đổi cấu trúc/cách mở, gồm Ngọc Bích. Không lấy gradient, vầng sáng, nhũ vàng, hoa góc và hoạt ảnh liên tục làm công thức. Kiểm cả bìa và toàn trang; che tên vẫn phân biệt mẫu cùng nhóm.

- **Thẩm mỹ & Vật liệu:**
  - Không vẽ đồ vật minh hoạ kiểu clip-art bằng CSS gradient đơn sơ. Dùng ảnh chụp thật, tranh đồ hoạ vẽ chỉn chu (`art/*.webp`), chất liệu giấy/vải/sơn mài, đường kẻ mảnh `hairline` hoặc shader vật lý.
  - **Mỗi ảnh một chỗ** (`docs/RULES.md` luật 7): không ghép lưới ảnh, không dải ảnh nhỏ, không đặt hai ảnh sát nhau; mỗi khung nhìn một ảnh lớn đặt đúng ngữ cảnh.
  - Không lạm dụng hộp bo góc đổ bóng chồng tầng (`box-in-box`) trên tấm thiệp cưới; tách bạch màu chủ đề tấm thiệp với khung vỏ nền tối của ứng dụng web.
  - **Phép thử Bịt logo & Hai giây:** Đặt 3 màn hình thiệp cạnh nhau ở chế độ đen trắng mờ nhẹ — vẫn nhận ra từng mẫu nhờ cấu trúc khung hình và vật liệu.
  - **Phép thử ảnh tĩnh (Still-frame):** Chụp ảnh màn hình ở bất kỳ điểm cuộn nào đều cân đối, không bị cắt dở chữ hay đè nút.
- **Ngôn từ & Văn hóa Việt:**
  - **Tiêu đề và nút là lời thiệp cưới thông thường** (`docs/RULES.md` luật 8): *Mở thiệp, Lễ thành hôn, Thời gian và địa điểm, Album ảnh cưới, Chuyện của chúng mình, Xác nhận tham dự, Gửi xác nhận, Mừng cưới, Sổ lời chúc, Lời cảm ơn*. Không đóng vai (như rạp phim, sân bay) hay gắn mã số kỹ thuật trang trí.
  - Cấm sáo ngữ mặc định (*"hạnh phúc mãi mãi"*, *"hai đầu thương nhớ"*, *"ngày đầu tiên của mãi mãi"*) và cấm chèn chữ Anh vô nghĩa (*"SAVE THE DATE"*, *"OUR LOVE STORY"*) làm nhãn chính trên thiệp thuần Việt.
  - Không dùng emoji (`💌`, `📌`, `📅`, `🥰`) trong giao diện thiệp trang trọng.
  - Mục **Câu chuyện (`story`)** luôn là tuỳ chọn (`optional`).
- **Chuyển động (khuyến khích từ 01/12/2026):**
  - Màn mở bìa giải phóng nội dung trong **`<= 900ms`** (hoặc có `data-skip` mở trong `<= 900ms` nếu dùng `data-ritual`).
  - Hiệu ứng chạm và hoa rơi phải tinh tế (không rung lắc hoạ tiết gây rối mắt), có nút ✦ bật/tắt và tôn trọng `ctx.data.effects === false`.
  - Âm thanh tắt mặc định, chỉ phát khi khách bấm bật; bản tĩnh `?tier=lite` và `prefers-reduced-motion` phải giữ nguyên 100% nội dung và thao tác.

### 3.2 Rubric Nhị Phân 4 Tiêu Chí (`Đạt / Chưa đạt`)

Mỗi mẫu muốn đưa vào `packages/themes/` phải đạt **4/4 tiêu chí** trên desktop (`1440×900`) và mobile (`390×844` & `320×568`):

| # | Tiêu chí | Yêu cầu kiểm chứng bắt buộc | Kết quả |
|---|---|---|---|
| **1** | **Tấm thiệp là trung tâm (Card-as-Centerpiece)** | Ngay sau khi mở bìa và ở trạng thái nghỉ, tấm thiệp (Tên cặp đôi, Ngày dương + âm, Địa điểm, Nút RSVP) hiển thị trong `<= 5s` làm trọng tâm; hỗ trợ đủ cả bản thiệp báo hỷ (`bao-hy`) không sót lời mời. | `Đạt / Chưa đạt` |
| **2** | **Bản đứng yên & Bật/tắt hiệu ứng** | `?tier=lite`, `prefers-reduced-motion` và trạng thái tắt hiệu ứng (nút ✦ / `effects: false`) không còn hiệu ứng lặp hay WebGL, nội dung hiển thị rõ ngay lập tức và không bị ẩn. | `Đạt / Chưa đạt` |
| **3** | **Chủ đề tinh tế, chống sến & chuẩn chữ Việt** | Bản sắc chất liệu rõ ràng, 0 sáo ngữ/clip-art rẻ tiền, mỗi ảnh một chỗ, chữ thân `>= 16px`, nhãn tiếng Việt `>= 13px`, tương phản văn bản `>= 4.5:1`, không tràn ngang `docOverflow = 0` ở cả `320px` lẫn xoay ngang. | `Đạt / Chưa đạt` |
| **4** | **Khoảnh khắc chữ ký kiểm chứng được & `tier=lite` tương đương** | Ảnh chụp và kiểm thử Playwright chứng minh rõ khoảnh khắc chữ ký (mở cổng, kéo khăn, bẻ sáp, nở sen, xoay đèn, mài sơn, lật sách nổi...) và lớp diễn `reveal`/`perform`, đồng thời chế độ `?tier=lite` thao tác RSVP/Quà/Lời chúc bình thường. | `Đạt / Chưa đạt` |

> **14/12/2026:** Trầu Cau, Cổng Lá Dừa và Vườn Trắng làm lại hoàn toàn (ảnh đôi trọn màn hình, bỏ tranh vẽ máy), chờ chủ dự án duyệt.

> Thánh Đường (`thanh-duong`) đã ẩn khỏi trang chủ và trang tạo thiệp (`HIDDEN` trong `apps/web/src/app/page.tsx`, `tao-thiep/page.tsx`); gói vẫn giữ để thiệp đã bán còn mở được.
