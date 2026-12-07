# Danh mục 46 Mẫu Thiệp, Hệ Chủ đề & Chuẩn Chống Sến (`Anti-Cringe`)

> **Mục tiêu cốt lõi:** Mỗi mẫu thiệp trong SayHello có **chất liệu, khoảnh khắc mở thiệp chữ ký (`moment`) và nhịp trình bày riêng**, luôn lấy **Tấm thiệp cưới làm trung tâm** (*Card-as-Centerpiece*), tránh trùng lặp khuôn mẫu và tránh sến.

---

## 1. Danh mục 46 mẫu thiệp hiện hành (`packages/themes/`)

Toàn bộ 46 mẫu dưới đây đều được đồng bộ tự động qua `apps/web/scripts/sync-engine.mjs`, hỗ trợ đủ:
- **3 bảng màu / chủ đề** (`/demo/<id>/<topic>/`)
- **Thiệp báo hỷ** (`/demo/<id>/bao-hy/`, `/t/<slug>/bao-hy/`)
- **Hiệu ứng chạm, hoa rơi & nút bật/tắt ✦** (`touchFx`, `ambient`, `reveal`, `perform`, `dragOpen`)
- **Bản đứng yên hoàn chỉnh** cho `?tier=lite` và `prefers-reduced-motion`

| # | Mẫu (`id`) | Layout · `gateMs` | Khoảnh khắc chữ ký (`moment`) | Bảng màu / Chủ đề (`3`) | Đặc điểm thẩm mỹ & tương tác nổi bật |
|---|---|---|---|---|---|
| 1 | **Mâm Quả** `mam-qua` | `scroll` · `700ms` | Kéo khăn mở tráp | `ngoc-son`, `lam-trieu`, `luc-tram` | Tráp ăn hỏi phủ khăn đỏ mở ra giữa vòng lá, trầu cau dâng lên trong ánh vàng; đồ hoạ tráp đa lớp `art/*.webp`. |
| 2 | **Phong Thư** `phong-thu` | `scroll` · `700ms` | Bẻ dấu sáp mở thư | `lam-khoi`, `reu-sau`, `nau-tram` | Phong bì giấy ngà buộc lụa đóng dấu sáp; bẻ dấu, nắp phong bì lật mở và tờ thiệp rút lên giữa hoa. |
| 3 | **Đầm Sen** `dam-sen` | `scroll` · `450ms` | Đánh thức đoá sen | `som-mai`, `giay-nga`, `dem-luc` | Đầm sen sớm mai tông xanh ngọc; chạm mở, đoá sen nở từng lớp cánh (WebGL có card đồ hoạ, dự phòng tranh sen tĩnh khi không có GPU). |
| 4 | **Hỷ Khối** `hy-khoi` | `custom` · `520ms` | Mở cổng son thếp vàng | `son-son`, `huyet-du`, `canh-gian` | Hai cánh cổng sơn son thếp vàng ghép chữ Song Hỷ, mở 3D kèm ánh sáng ấm và hoa giấy rơi. |
| 5 | **Vườn Trắng** `vuon-trang` | `scroll` · `700ms` | Cổng vườn mở ra | `vuon-xanh`, `chieu-hong`, `dem-lam` | Cổng vườn sắt trắng uốn hoa mở 3D (`cong.js`), bảng lịch nối dây leo mềm mại. |
| 6 | **Tháp Ly** `thap-ly` | `scroll` · `650ms` | Tháo nơ, rót đầy tháp ly | `vang-do`, `xanh-ruou`, `hong-dao` | Thiệp ép kim thắt nơ lụa; tháo nơ, hai cánh mở ra, champagne rót đầy 4 tầng tháp ly pha lê. |
| 7 | **Khăn Voan** `khan-voan` | `scroll` · `540ms` | Vén voan cưới | `ngoc-trai`, `hong-dat`, `sam-panh` | Lớp voan ren WebGL2 (`voan.js`, dự phòng `voan-doc.webp`) khép trước ảnh cưới rồi lượn sóng vén sang hai bên. |
| 8 | **Đường Rước Dâu** `duong-ruoc-dau` | `scroll` · `700ms` | Bản đồ bung nếp, xe hoa chạy | `son-kem`, `reu-co`, `man-do` | Bản đồ vẽ tay gấp nếp (`duong.js`, `art/*.webp`); dây tơ tuột, bản đồ bung ra, xe hoa chạy dọc hành trình tới tiệc cưới. |
| 9 | **Giờ Lành** `gio-lanh` | `scroll` · `700ms` | Xoay mở mặt trời thếp vàng | `nang-mat`, `son-tham`, `dao-phai` | Đĩa mặt trời thếp vàng xoay mở trong cửa trăng, cung giờ mặt trời tương tác theo giờ lễ. |
| 10 | **Song Hỷ Gốc** `song-hy` | `custom` · `520ms` | Tách tấm thiệp đỏ làm đôi | `do-vang`, `ruou-vang`, `do-cam` | Phiên bản phục dựng mẫu thiệp lụa đỏ viền vàng đầu tiên của dự án: tách đôi chữ Song Hỷ để mở ra ánh sáng ấm và cánh hoa rơi. |
| 11 | **Sơn Mài** `son-mai` | `custom` · `700ms` | Mài sơn hiện tranh | `then-vang`, `son-do`, `canh-gian` | Mài lớp sơn then bằng chạm/lướt để tranh đôi hạc vỏ trứng và tên hai người hiện dần trên nền trăng thếp vàng. |
| 12 | **Thiệp Nổi** `thiep-noi` | `folio` · `600ms` | Lật bìa, cảnh cưới dựng nổi | `nang-mai`, `hong-gach`, `troi-trong` | Tông sáng kiểu sách giấy cắt nổi (pop-up): kéo mép lật bìa; một cuốn sách ở mép trên lật từng trang theo lượt lướt, mỗi mục dựng lên một cảnh cưới. |
| 13 | **Thêu Tay** `theu-tay` | `scroll` · `600ms` | Kéo kim, hoa thêu quanh khung | `lua-nga`, `lua-dao`, `lua-xanh` | Vải lanh và khung thêu gỗ: cầm kim kéo xuống, vòng hoa thêu đắp hiện dần quanh tên, chữ hỷ thêu chỉ, nhãn vải khâu viền cho từng buổi lễ. Mạch chuyện: một sợi chỉ liền khâu suốt thiệp, mỗi mục thêu ra một hình. |
| 14 | **Men Lam** `men-lam` | `scroll` · `600ms` | Xoay đĩa, nét lam loang dần | `lam-co`, `men-ngoc`, `men-nau` | Gốm sứ hoa lam: vuốt ngang cho đĩa xoay, nét men loang từ lòng đĩa ra quanh chữ hỷ; ảnh trong đĩa sứ và tấm vòm, mỗi buổi lễ một viên gạch men. |
| 15 | **Biển Sớm** `bien-som` | `scroll` · `600ms` | Chạm mở, sóng trào cuốn lời mời | `binh-minh`, `ngoc-bich`, `hoang-hon` | Chất riêng: sóng trào khi mở; bãi cát khắc tên đôi, khách vẽ lên rồi sóng cuốn đi; hai hàng dấu chân dọc thiệp chụm thành trái tim; lời chúc bỏ vào chai thả ra biển. |
| 16 | **Trầu Cau** `trau-cau` | `scroll` · `600ms` | Chạm mở cơi trầu | `ngoc-non`, `mam-dong`, `luc-kham` | Chất riêng: cả thiệp treo trên một thân cau có dây trầu quấn dần khi lướt; khách tự têm miếng trầu cánh phượng để nhận lời; cuối thiệp là gốc cau, đá vôi và dây trầu của tích xưa. |
| 17 | **Cổng Lá Dừa** `la-dua` | `scroll` · `600ms` | Chạm vén rèm lá dừa; ghe hoa trôi theo rạch | `dua-non`, `nuoc-lon`, `nang-vang` | Chất riêng: cổng lá dừa miền Tây, con rạch uốn dọc cả thiệp với ghe rước dâu trôi theo khi lướt, cầu khỉ và bến; mỗi lời chúc là một thuyền lá thả theo nước. |
| 18 | **Ô Cửa Đông Dương** `cua-dong-duong` | `scroll` · `600ms` | Chạm gạt then đồng, hai cánh lá sách mở ra ban công | `la-sach`, `nghe-vang`, `lam-kem` | Chất riêng: ô cửa Đông Dương; đôi uyên ương dắt tay nhau đi qua từng ô cửa trong ngôi nhà ngày cưới; lướt thiệp là một ngày trôi qua, nắng đi từ sớm mai tới lúc lên đèn; khách tự mở ô cửa lá sách để xem ngày cưới. |
| 19 | **Thánh Đường** `thanh-duong` | `scroll` · `600ms` | Chạm mở cửa thánh đường, chuông ngân, bồ câu bay | `troi-xanh`, `xo-thom`, `sam-panh` | Chất riêng: đôi bồ câu mang nhẫn cưới bay theo suốt thiệp, cuối thiệp trao nhẫn giữa cửa sổ hoa hồng; thánh đường kính màu; cửa sổ hoa hồng ghép từng ô theo bước lướt và đổ ánh sáng màu xuống thiệp; khách tự tay rung chuông, thắp nến cầu chúc. |
| 20 | **Hiên Hoa Giấy** `hoa-giay` | `scroll` · `600ms` | Kéo mở cửa hiên, giàn hoa giấy leo dọc thiệp | `nang-hoi-an`, `xom-hoa-cam`, `hien-hoa-trang` | Chất riêng: hiên nhà Hội An được trang hoàng dần theo lượt thiệp (dây hoa, lồng đèn, câu đối) tới lúc cả nhà lên đèn; giàn hoa giấy leo và nở dần dọc thiệp. |
| 21 | **Hộp Nhẫn Nhung** `hop-nhan` | `scroll` · `600ms` | Chạm bật nắp hộp nhung, đôi nhẫn hiện ra | `luc-bao`, `lam-dem`, `nau-tram` | Chất riêng: bàn thợ kim hoàn 3D đi suốt thiệp (uốn sợi vàng thành vòng, khắc tên, khắc ngày, đính đá, lồng đôi); lời chúc của khách được khắc lên lòng nhẫn. |
| 22 | **Ấm Trà** `am-tra` | `scroll` · `600ms` | Chạm nghiêng ấm rót trà vào hai chén | `tra-sen`, `bach-tra`, `hong-tra` | Chất riêng: bộ ấm chén ở bìa đi theo suốt thiệp, tới mỗi mục ấm nghiêng rót và chén đầy thêm, cuối thiệp hai chén chạm nhau và hoa trà bung ra. |
| 23 | **Thanh Lịch Ngọc Bích** `ngoc-bich` | `split` · `450ms` | Chạm mở khung đôi thanh lịch | `ngoc-bich`, `xanh-than`, `hong-tram` | Nhóm **Hiện đại & Thanh lịch** (`category: hien-dai`): bố cục chia đôi, ảnh một bên chữ một bên, khung viền mảnh vát góc; làm để khách tham khảo, không có mạch chuyện riêng. |
| 24 | **Hỷ Đỏ Truyền Thống** `hy-do` | `scroll` · `450ms` | Chạm mở thiệp đỏ, bìa trượt lên | `do-tham`, `kem-vang`, `xanh-ngoc` | Nhóm **Hiện đại & Thanh lịch**: bố cục cuộn dọc quen thuộc theo kiểu thiệp online phổ biến; ảnh đôi tràn sát mép như màn hình không viền (nửa trái trên máy tính); không có mạch chuyện riêng, dùng để khách tham khảo. |
| 25 | **Tà Áo Dài Gấm** `ao-dai` | `split` · `620ms` | Mở dải lụa áo dài | `gam-do`, `lua-ngoc`, `xanh-com` | Lụa gấm Việt Nam: mở dải lụa thắt eo tách hai tà áo dài, hoạ tiết gấm chìm và ánh lụa lướt qua ảnh. |
| 26 | **Nhật Báo Hỷ Sự** `bao-chi` | `folio` · `620ms` | Mở trang nhất nhật báo | `giay-bao`, `vogue-do`, `monochrome` | Số báo đặc biệt ngày cưới: lật trang nhất 3D, ảnh đen trắng tự nhuốm màu khi cuộn (sticky aperture) và cột báo editorial. |
| 27 | **Chuông Gió Tre** `chuong-gio` | `scroll` · `600ms` | Chạm chuông gió mở thiệp | `tre-truc`, `nau-dat`, `suong-som` | Làng quê thanh bình: chạm ống tre đung đưa phát vòng sóng âm mở khu vườn trúc an yên. |
| 28 | **Chuyện Tình Nhắn Gửi** `chuyen-nhan-gui` | `chat` · `550ms` | Mở khoá tin nhắn hỷ sự | `mint-sang`, `tim-pastel`, `dark-chat` | Màn hình khoá tin nhắn mới: mở khoá để đọc cuộc trò chuyện ngày cưới qua bong bóng chat và ảnh đính kèm. |
| 29 | **Cuộn Phim 35mm** `cuon-phim` | `pager` · `620ms` | Kéo cuộn phim 35mm | `kodak-gold`, `fuji-reu`, `bw-cine` | Kéo cuộn phim 35mm ra khỏi vỏ kim loại, lỗ đục phim chạy, dấu ngày cam, hiệu ứng lọt sáng và chế độ buồng tối. |
| 30 | **Đêm Hội An** `dem-hoi-an` | `scroll` · `650ms` | Thả hoa đăng sông Hoài | `song-hoai`, `tuong-vang`, `den-do` | Phố cổ đêm rằm: chạm thả hoa đăng xuống sông Hoài phát sáng, mặt nước gợn sóng và khung cửa gỗ Hội An. |
| 31 | **Đêm Tinh Vân** `dem-tinh-van` | `scroll` · `620ms` | Nối chòm sao mở thiệp | `dem-xanh`, `tim-tinh-van`, `den-vu-tru` | Bản đồ sao Canvas theo ngày cưới, nối chòm sao tên hai người và khung tròn thiên văn xoay nhẹ. |
| 32 | **Đĩa Than Tình Ca** `dia-than` | `stage` · `650ms` | Đặt kim đĩa than & phát nhạc | `vinyl-vang`, `nhung-do`, `kem-acoustic` | Máy quay đĩa vinyl 3D: chạm hạ cần kim để đĩa xoay & phát nhạc, bìa album trượt đĩa và sóng âm equalizer. |
| 33 | **Đồng Lúa Chín** `dong-lua-chin` | `scroll` · `600ms` | Rẽ sóng lúa chín mở thiệp | `vang-mua-gat`, `com-non`, `go-moc` | Mùa gặt vàng óng: rẽ hai hàng bông lúa chín trĩu hạt để mở thiệp, hạt nắng bay nhẹ và sắc vàng đồng quê. |
| 34 | **Hà Nội Mùa Thu** `ha-noi-mua-thu` | `folio` · `620ms` | Tan sương thu mở thiệp | `thu-vang`, `nau-pho-co`, `suong-trang` | Mùa thu Hồ Gươm: chạm làm tan làn sương sớm, hiện cầu Thê Húc đỏ son, lá vàng hoa sữa rơi nhẹ. |
| 35 | **Màu Nước Hoa Cỏ** `mau-nuoc` | `folio` · `600ms` | Loang màu nước mở thiệp | `hong-xo-thom`, `oai-huong`, `cuc-hoa-mi` | Giấy cotton màu nước: giọt màu loang thành vòng hoa, ảnh nở tròn mềm mại khi cuộn và sắc pastel dịu nhẹ. |
| 36 | **Lân Sư & Liễn Đỏ** `mua-lan` | `scroll` · `650ms` | Kéo dải liễn đỏ mở hội | `do-hy`, `cam-lan`, `luc-bao` | Tưng bừng đại hỷ: kéo hai dải liễn đỏ "Bách Niên Giai Lão" mở màn trống hội và pháo hoa rực rỡ. |
| 37 | **Xấp Ảnh Polaroid** `nhat-ky-polaroid` | `deck` · `600ms` | Tháo dây gai mở xấp ảnh | `go-soi`, `linen-xam`, `hong-phan` | Xấp ảnh Polaroid buộc dây gai: chạm tháo nút thắt, xáo xấp bài 3D, lật mặt sau đọc ghi chú viết tay. |
| 38 | **Nón Bài Thơ** `non-bai-tho` | `split` · `620ms` | Soi nắng nón bài thơ | `tim-hue`, `la-co`, `sen-hue` | Huế mộng mơ: nghiêng nón bài thơ dưới nắng để lộ câu thơ và tên hai người ẩn trong lớp lá cọ. |
| 39 | **Lăng Kính Pha Lê** `pha-le` | `lookbook` · `600ms` | Quét tia lăng kính mở thiệp | `bach-kim`, `ngoc-trai`, `xanh-bang` | Quét tia sáng lăng kính làm tan lớp kính mờ, sticky clip-path khe pha lê và ánh tán sắc cầu vồng theo con trỏ. |
| 40 | **Phin Cà Phê Sáng** `phin-ca-phe` | `split` · `600ms` | Nhỏ giọt cà phê mở thiệp | `rang-xay`, `giay-kraft`, `bac-xiu` | Quán quen buổi sáng: giọt cà phê rơi xuống ly mở câu chuyện hẹn hò, làn hơi ấm và ảnh sepia chuyển sắc. |
| 41 | **Sương Mù Đà Lạt** `suong-da-lat` | `stage` · `580ms` | Lau hơi sương mở cửa kính | `thong-suong`, `cam-tu-cau`, `da-quy` | Ô cửa kính đọng hơi sương: vuốt nhẹ để lau tan lớp sương Canvas, lộ rừng thông và thiệp cưới Đà Lạt. |
| 42 | **Tranh Đông Hồ** `tranh-dong-ho` | `folio` · `600ms` | Đóng mộc bản mở thiệp | `giay-diep`, `hoa-hoe`, `cham-co` | Nền giấy điệp lấp lánh: đóng dấu mộc bản dân gian, hiệu ứng chồng lớp màu đỏ son - vàng hoa hòe. |
| 43 | **Thiệp Cào Nhũ Vàng** `ve-cao` | `custom` · `550ms` | Cào lớp nhũ vàng mở thiệp | `nhu-vang`, `bac-ngoc-trai`, `hong-champagne` | Tấm vé mời ép kim tương tác: cào lớp nhũ vàng trên Canvas để lộ ngày cưới bí mật (có nút mở nhanh cho bản nhẹ). |
| 44 | **Trắng & Xanh Đá** `xanh-da` | `lookbook` · `450ms` | Mở thiệp tối giản | `xanh-da`, `xam-bac`, `reu-nhat` | Phong cách studio tối giản: nền trắng sứ phối xanh đá, đường nét mảnh và ảnh chữ nhật sắc nét. |

*(Tất cả 46 mẫu đều mặc định giọng `trang-trong`, nhưng cặp đôi có thể chuyển sang `than-mat` qua `invite.voice` trong trình tạo/sửa thiệp `/tao-thiep/`.)*

---

## 2. Nguyên tắc thiết kế & tương tác chung của các mẫu

- **Mở bìa rõ ràng và linh hoạt:** Khách có thể thực hiện động tác chữ ký (kéo, vuốt, bẻ dấu, mài, chạm), bấm nút `data-open`, hoặc bấm nút `data-skip` khi nghi thức mở có `data-ritual`. Bìa phải dùng tốt cả khi xoay ngang màn hình.
- **Thiệp báo hỷ (`announce`):** Mọi mẫu giữ nguyên bìa, cảnh mở và hình ảnh đặc trưng; đổi lời mời thành lời báo tin, chỉ giữ lễ thành hôn (hoặc lễ vu quy nếu thiệp chỉ có lễ vu quy), bỏ phiếu hồi âm, mừng cưới và `#sh-quick`, giữ lại sổ lời chúc.
- **Khác biệt giữa các bảng màu/chủ đề:** Không chọn tông màu phản cảm với thiệp cưới Việt (tránh nền đỏ sậm gây cảm giác u ám, tránh tím sến); ưu tiên bảng màu có độ tương phản chữ đạt WCAG AA (`>= 4.5:1`) trên cả nền sáng lẫn nền tối.

---

## 3. Tiêu chí Chống Sến (`Anti-Cringe`) & Rubric Nhị Phân 4 Tiêu Chí

### 3.1 Bộ lọc Chống Sến (Vi phạm bất kỳ mục nào = Chưa đạt)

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
