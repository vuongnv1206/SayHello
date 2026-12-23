# Danh mục thiệp và bảng màu

> **Mục tiêu cốt lõi:** Mỗi mẫu thiệp trong SayHello có **chất liệu, khoảnh khắc mở thiệp chữ ký (`moment`) và nhịp trình bày riêng**, lấy **Tấm thiệp cưới làm trung tâm** (*Card-as-Centerpiece*).

---

## 1. Danh mục 42 mẫu thiệp hiện hành trong mã nguồn

Số 42 tính 12 mẫu gốc và 30 mục từ STANDARD_CATALOG theo cách đếm của README. Sáu phiên bản sinh thêm đưa tổng số mã lên 48, trong đó 12 mã chỉ phục vụ thiệp cũ.

Sau đợt 31–33 có 36 lựa chọn tạo mới thuộc 29 chủ đề, gồm 17 Standard, 14 Premium và 5 VIP. Registry gồm 12 mẫu gốc, 6 phiên bản xuất thêm và 30 mã từ standard-kit. Danh sách activeThemeIds trong apps/web/src/lib/themes.ts quyết định mã nào được tạo mới.

[Tiến độ](PROGRESS.md) · [Kiểm tra 30 lựa chọn](AUDIT-30.md) · [Kế hoạch đến 60](MOC-60.md)

- **36 lựa chọn trong trình tạo** (từ 29 chủ đề): `hong-thiep-premium`, `trau-cau-premium`, `ao-dai-premium`, `hai-mien`, `phong-su-cuoi`, `tin-hy`, `le-duong-premium`, `le-duong-vip`, `thiep-noi-anh-vip`, `lich-ban`, `hoa-ep`, `so-luu-niem`, `ban-do-hen-uoc`, `buu-thiep-que-nha`, `den-trang-bac`, `ao-dai`, `hong-trang`, `le-duong`, `trang-nga`, `cuon-phim-am-ban`, `tan-cay-chang-vang`, `hong-thiep`, `linh-lan`, `tap-chi-cuoi`, `tap-chi-an-pham`, `thu-tay`, `dao-xuan`, `gio-lanh-standard`, `bien-som`, `gio-lanh`, `mam-qua`, `phong-thu`, `gio-lanh-nhat-quang`, `son-mai-vip`, `dam-sen-v2`, `da-yen`.
- **12 mẫu lưu trữ (`archived: true`)** vẫn giữ trong registry để phục vụ thiệp cũ: `gio-lanh-vip`, `thiep-noi-vip`, `den-trang`, `cuon-phim`, `tiec-duoi-tan-cay`, `cua-dong-duong`, `dam-sen`, `hop-nhan`, `khan-voan`, `son-mai`, `thap-ly`, `trau-cau`.

Mọi mẫu đều hỗ trợ:
- **3 bảng màu / chủ đề** (riêng `son-mai` có 2 bảng màu) tại `/demo/<id>/<topic>/`
- **Thiệp báo hỷ** (`/demo/<id>/bao-hy/`), **ăn hỏi** (`/t/<slug>/an-hoi/`), **cảm ơn** (`/t/<slug>/cam-on/`)
- **Hiệu ứng chạm, hoa rơi & nút bật/tắt `✦`** (`touchFx`, `ambient`, `reveal`, `perform`, `dragOpen`)
- **Bản đứng yên hoàn chỉnh** cho `?tier=lite` và `prefers-reduced-motion`

### 1.1. Nhóm trong trình tạo (36 lựa chọn)

| Mẫu (`id`) | Nguồn · Hạng | `gateMs` | Khoảnh khắc mở (`moment`) | Bảng màu / Chủ đề | Ghi chú nổi bật |
|---|---|---|---|---|---|
| Hồng Thiệp · Bản in `hong-thiep-premium` | `standard-kit` · `premium` | 900ms | Lật thiệp in | Đỏ son, Mận chín, Đồng đỏ | Album vuốt ngang, lịch theo tờ thiệp. |
| Trầu Cau `trau-cau-premium` | `standard-kit` · `premium` | 900ms | Mở hai lớp | Đỏ son, Mận chín, Đồng đỏ | Hai họ, lịch và ảnh theo bố cục đôi. |
| Áo Dài · Lụa `ao-dai-premium` | `standard-kit` · `premium` | 900ms | Vén lớp lụa | Lụa Đỏ, Ngọc Trai, Rêu Cổ | Nền sợi dệt, lịch dọc và album ngang. |
| Hai Miền `hai-mien` | `standard-kit` · `premium` | 950ms | Mở hai cánh | Mận Đỏ, Hồ Thu, Mật Ong | Lịch riêng theo buổi và nhóm khách. |
| Phóng Sự Cưới `phong-su-cuoi` | `standard-kit` · `premium` | 790ms | Mở trang ảnh | Ngà ấm, Mực bạc, Đỏ rượu | Chương ảnh theo thứ tự khách chọn. |
| Tin Hỷ `tin-hy` | `standard-kit` · `basic` | 710ms | Nhấc tờ tin | Ngọc Trai, Hồng Phấn, Rêu Cổ | Thiệp báo hỷ, chỉ nhận lời chúc. |
| Lễ Đường Premium `le-duong-premium` | `standard-kit` · `premium` | 890ms | Mở chương trình lễ | Vòm Đá, Rêu Cổ, Vải lanh | Lịch theo chương trình lễ. |
| Lễ Đường VIP `le-duong-vip` | `standard-kit` · `signature` | 1190ms | Bước vào lễ đường | Lam Chiều, Xanh sông, Đỏ rượu | Chuyển cảnh qua hàng vòm. |
| Thiệp Nổi · Ảnh đôi `thiep-noi-anh-vip` | `standard-kit` · `signature` | `1620ms` | Dựng ảnh đôi, vuốt trang | brick, la-vuon, blue | Hai cánh giấy, trang ảnh gấp và phiếu hồi âm. |
| Lịch Bàn `lich-ban` | standard-kit · basic | 1000ms | Lật tờ lịch | man-do, ho-thu, mat-ong | Chọn buổi, lịch tháng, bản đồ và đếm ngược |
| Hoa Ép `hoa-ep` | standard-kit · basic | 1110ms | Mở giấy can | hong-tra, tu-dinh-huong, mo-vang | Ảnh vòm, cánh hoa ép và hai trang ảnh |
| Sổ Lưu Niệm `so-luu-niem` | `standard-kit` · `basic` | 930ms | Mở sổ lưu niệm | Vải lanh, Rêu Cổ, Mực lam | Album theo trang và sổ chúc. |
| Bản Đồ Hẹn Ước `ban-do-hen-uoc` | `standard-kit` · `basic` | 930ms | Theo lối hẹn | Xanh sông, Ngói Cũ, Lá Vườn | Chọn buổi và tìm địa điểm. |
| Bưu Thiếp Quê Nhà `buu-thiep-que-nha` | `standard-kit` · `basic` | 930ms | Lật bưu thiếp | Giấy Quê, Lá Vườn, Ngói Cũ | Hai họ và địa chỉ trên bưu thiếp. |
| Sắc Ảnh `den-trang-bac` | standard-kit · basic | chuẩn | Album vuốt ngang | ngoc-trai, hong-phan, la-oi, su-xanh |
| Áo Dài `ao-dai` | `standard-kit` · `basic` | 880ms | Mở lời mời hai họ | Lụa Đỏ, Ngọc Trai, Rêu Cổ | Chân dung và lời mời hai họ. |
| Hồng Trắng `hong-trang` | `standard-kit` · `basic` | 830ms | Mở thiệp hoa | Ngọc Trai, Hồng Phấn, Rêu Cổ | Chân dung oval, nét hoa ở phần hồi âm và sổ chúc. |
| Lễ Đường `le-duong` | `standard-kit` · `basic` | 1030ms | Mở lối vào lễ | Đá Vôi, Ngọc Trai, Rêu Cổ | Vòm ảnh và thông tin nghi lễ. |
| Trắng Ngà `trang-nga` | `standard-kit` · `basic` | chuẩn | Mở nếp giấy | ivory, silver, wine | Tên đôi và lịch lễ trên giấy ngà |
| Cuộn Phim · Bản in `cuon-phim-am-ban` | `standard-kit` · `premium` | chuẩn | Mở màn trập | silver, sand, ink | Album theo nhịp ảnh phóng sự |
| Tiệc Dưới Tán Cây · Chạng vạng `tan-cay-chang-vang` | `standard-kit` · `premium` | chuẩn | Vén tán lá | grove, blue, copper | Đón khách trong vườn đến tiệc tối |
| **Hồng Thiệp** `hong-thiep` | `standard-kit` · `basic` | chuẩn | Mở nếp thiệp son | `son`, `plum`, `copper` | Hai họ đứng tên trên tờ mời in son, ngày thành hôn ở giữa hai nếp gấp. |
| **Linh Lan** `linh-lan` | `standard-kit` · `basic` | chuẩn | Mở cánh thiệp hoa linh lan | `garden`, `ink`, `wine` | Nhành linh lan trắng dẫn qua lời mời của hai nhà và ngày hẹn. |
| **Tạp Chí Cưới** `tap-chi-cuoi` | `standard-kit` · `basic` | chuẩn | Mở bìa tạp chí | `wine`, `ink`, `garden` | Ảnh bìa tràn trang, chân dung đôi và bộ ảnh cưới theo nhịp trang tạp chí. |
| Tạp Chí Cưới · Ấn phẩm `tap-chi-an-pham` | standard-kit · premium | chuẩn | Mục lục và trang ảnh | wine, ink, garden |
| **Thư Tay** `thu-tay` | `standard-kit` · `basic` | chuẩn | Mở phong thư giấy kẻ dòng | `blue`, `garden`, `wine` | Lời mời trên giấy kẻ dòng, giọng `than-mat`, kèm ảnh và chữ ký. |
| **Đào Xuân** `dao-xuan` | `packages/themes/` · `basic` | `800ms` | Mở cửa chớp giấy dó hai mặt | `giay-do`, `moc-thanh`, `chu-sa` | Bố cục sách mở hai mặt (`split`), tranh sơn dầu đổi theo chương đọc, album vuốt ngang. |
| **Giờ Lành · Standard** `gio-lanh-standard` | `packages/themes/gio-lanh` · `basic` | `700ms` | Mở thiệp | `nang-mat`, `son-tham`, `dao-phai` | Bìa giấy sáng, lịch sớm ngay sau lời mời và album lưới. |
| **Biển Sớm** `bien-som` | `packages/themes/` · `premium` | `600ms` | Chạm để mở, sóng quét lên rồi rút | `binh-minh`, `ngoc-bich`, `hoang-hon` | Tranh buồm mở sang ảnh đôi, lịch trình và chỉ đường theo từng điểm hẹn. |
| **Đầm Sen · Bình minh** `dam-sen-v2` | `packages/themes/dam-sen` · `premium` | `360ms` | Gợn nước | Bình minh | Lịch tuần, đèn sen mừng cưới và sổ lời chúc. |
| **Giờ Lành** `gio-lanh` | `packages/themes/` · `premium` | `700ms` | Xoay mở mặt trời thếp vàng | `nang-mat`, `son-tham`, `dao-phai` | Đĩa mặt trời thếp vàng xoay mở trong cửa trăng, cung giờ mặt trời chọn giờ lễ. |
| **Mâm Quả** `mam-qua` | `packages/themes/` · `premium` | `700ms` | Mở thiệp mâm quả | `ngoc-son`, `lam-trieu`, `luc-tram` | Tráp ăn hỏi đỏ mở ra giữa vòng lá, đồ hoạ tráp đa lớp `art/*.webp`, trọng tâm ảnh đôi. |
| **Phong Thư** `phong-thu` | `packages/themes/` · `premium` | `700ms` | Bẻ dấu sáp mở thư | `lam-khoi`, `reu-sau`, `nau-tram` | Phong bì giấy ngà niêm dấu sáp; bẻ dấu, lật nắp và rút tờ thiệp giữa hoa. |
| **Giờ Lành · VIP** `gio-lanh-nhat-quang` | `packages/themes/gio-lanh` · `signature` | `1350ms` | Chân dung thu về giờ lễ | `nang-mat`, `son-tham`, `dao-phai` | Chân dung tròn, cung giờ, lịch theo từng buổi, album vuốt ngang và lời hẹn theo nhóm khách. |
| **Sơn Mài · VIP** `son-mai-vip` | `packages/themes/son-mai` · `signature` | `420ms` | Mở tranh dưới trăng | Son và vàng | Lịch tuần, album và song ngư, phong bao, sổ ký tên. |
| **Dạ Yến** `da-yen` | `packages/themes/thap-ly` · `signature` | `380ms` | Ánh đèn pha lê | Nhung đỏ | Chân dung, lịch lễ, bàn tiệc và thiệp ghi tên khách. |

### 1.2. Nhóm lưu trữ phục vụ thiệp cũ (12 mẫu)

| Mẫu (`id`) | Nguồn · Hạng | `gateMs` | Khoảnh khắc mở (`moment`) | Bảng màu / Chủ đề | Ghi chú nổi bật |
|---|---|---|---|---|---|
| **Ô Cửa Đông Dương** `cua-dong-duong` | `packages/themes/` · `premium` | `600ms` | Chạm để gạt then, mở hai cánh cửa | `la-sach`, `nghe-vang`, `lam-kem` | Hai cánh lá sách mở ra ban công, nắng đổi theo buổi lễ. |
| **Đầm Sen** `dam-sen` | `packages/themes/` · `premium` | `450ms` | Đánh thức đoá sen | `som-mai`, `giay-nga`, `dem-luc` | Đầm sen sớm mai, đoá sen nở từng lớp cánh (WebGL có dự phòng tranh tĩnh). |
| **Hộp Nhẫn Nhung** `hop-nhan` | `packages/themes/` · `signature` | `600ms` | Bật nắp hộp nhẫn | `luc-bao`, `lam-dem`, `nau-tram` | Hộp nhẫn nhung 3D bật nắp, bàn thợ kim hoàn và lời chúc. |
| **Khăn Voan** `khan-voan` | `packages/themes/` · `signature` | `540ms` | Vén voan cưới | `ngoc-trai`, `hong-dat`, `sam-panh` | Lớp voan ren WebGL2 khép trước ảnh cưới rồi lượn sóng vén sang hai bên. |
| **Sơn Mài** `son-mai` | `packages/themes/` · `signature` | `700ms` | Mài sơn hiện tranh | `then-vang`, `son-do` | Mài lớp sơn then/son đỏ để tranh đôi hạc vỏ trứng và tên hai người hiện dần. |
| **Tháp Ly** `thap-ly` | `packages/themes/` · `signature` | `650ms` | Tháo nơ, rót đầy tháp ly | `vang-do`, `xanh-ruou`, `hong-dao` | Thiệp ép kim thắt nơ lụa; tháo nơ, mở cánh, rót champagne 4 tầng ly pha lê. |
| **Trầu Cau** `trau-cau` | `packages/themes/` · `premium` | `600ms` | Chạm để mở thiệp | `ngoc-non`, `mam-dong`, `luc-kham` | Ảnh đôi trọn màn hình, dây trầu đồng mảnh mọc theo từng mục. |
| Giờ Lành · VIP `gio-lanh-vip` | `packages/themes/gio-lanh` · `signature` | 550ms | Mở thiệp | Nắng mật, Son thắm, Đào phai | Giữ để đọc và sửa thiệp đã tạo. |
| Thiệp Nổi VIP `thiep-noi-vip` | `standard-kit` · `signature` | 1490ms | Mở thiệp hoa | Mái Ngói, Lá Vườn, Mực lam | Giữ để đọc và sửa thiệp đã tạo. |
| Đen Trắng `den-trang` | `standard-kit` · `basic` | 750ms | Mở khung ảnh | Bạc Ảnh, Mực Đen, Giấy Ấm | Giữ để đọc và sửa thiệp đã tạo. |
| Cuộn Phim `cuon-phim` | `standard-kit` · `premium` | 790ms | Mở màn trập | Mực bạc, Cát biển, Mực đêm | Giữ để đọc và sửa thiệp đã tạo. |
| Tiệc Dưới Tán Cây `tiec-duoi-tan-cay` | `standard-kit` · `premium` | 1010ms | Vén tán lá | Tán olive, Mực lam, Đồng đỏ | Giữ để đọc và sửa thiệp đã tạo. |

---

## 2. Nguyên tắc chung & Liên kết kiểm chuẩn

- **Mở bìa rõ ràng:** luôn có nút `data-open`; nghi thức mở dài (`data-ritual`) bắt buộc có nút `data-skip` mở trong `<= 900ms`.
- **Thiệp báo hỷ (`announce`):** giữ nguyên bìa, đổi lời mời thành lời báo tin, chỉ giữ lễ thành hôn (hoặc lễ vu quy), bỏ hồi âm/mừng cưới/`#sh-quick`, giữ sổ lời chúc.
- **Tiêu chuẩn thẩm mỹ, Anti-Cringe & Rubric nghiệm thu:** xem [DESIGN.md](DESIGN.md).
- **Quy trình kiểm thử từng mẫu:** `node tests/preview-theme.mjs <thư-mục-mẫu>` và `node --test packages/themes/<id>/test/contract.test.js`.
