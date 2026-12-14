# TASKS · SayHello

## Ưu tiên 14/12/2026 — remake 22 mẫu gốc

Theo [kế hoạch hiện hành](de-xuat/remake-22-mau.md), gồm cả Ngọc Bích; được đổi bố cục/cách mở. Hoàn thiện lần lượt ba pilot Mâm Quả, Đầm Sen, Hộp Nhẫn rồi lấy phản hồi trước 19 mẫu còn lại. Các đoạn bên dưới về giữ nguyên 22 mẫu là lịch sử và không giới hạn phạm vi mới. Không tự đổi giá/API/dữ liệu.

> **Mục đích tài liệu:** Danh sách các việc đang mở, thứ tự ưu tiên, phụ thuộc và tiêu chí hoàn thành ("xong khi").

---

## 1. Phân công Giai đoạn 1 — đã hoàn tất

Các dòng dưới giữ lại phân công ban đầu. Giai đoạn 1 đã hoàn tất theo walkthrough và commit `d4f4323`: trang chủ giữ 22 mẫu, 24 mẫu chuyển sang WIP, bộ kiểm tra tích hợp đạt. Kế hoạch remake tiếp theo nằm ở mục 2.

| # | Việc | Phụ trách | Phụ thuộc | Tiêu chí hoàn thành ("xong khi") |
|---|---|---|---|---|
| 1 | Sửa 2 điểm biên API ảnh & danh sách (`DELETE /api/cua-toi/thiep/[slug]/anh/` giới hạn `readJson` 200B vs `{ slot, id, url }`; `PUT /api/cua-toi/thiep/[slug]/danh-sach/` giới hạn `readJson` 100100B vs JSON escaping) | Codex | Đã thống nhất | Không lỗi `413` với slug dài hoặc danh sách ~100 KB UTF-8 nhiều `\n`/`"`; có test hồi quy |
| 2 | Xử lý cảnh báo build `three/addons/environments/RoomEnvironment.js` trong `packages/themes/hop-nhan/ban-tho.js` | Codex | Không | `npm run build` sạch cảnh báo module |
| 3 | Chuẩn hoá bộ 6 tài liệu `docs/` (`PRD.md`, `ARCHITECTURE.md`, `DESIGN.md`, `RULES.md`, `TASKS.md`, `PROGRESS.md`) và cập nhật liên kết chỉ dẫn | Antigravity | Đã thống nhất | Đủ 6 file chuẩn; `CLAUDE.md`, `CLAUDE-HANDOFF.md`, `README.md`, `CHI-DAO.md` trỏ đúng |
| 4 | Chuyển 24 mẫu (#23–#46: `am-tra`..`xanh-da`) sang `packages/themes-wip/` để trang chủ giữ 22 mẫu chuẩn | Antigravity | Đã duyệt | Đã chuyển 24 mẫu; đồng bộ lockfile, tests và tài liệu về 22 mẫu |
| 5 | Bàn giao 24 mẫu WIP sang kế hoạch remake Giai đoạn 2 | Antigravity + Codex | Việc 4 | Phạm vi remake chưa triển khai; brief và tiêu chí mới ở mục 2, không coi remake đã hoàn tất |
| 6 | Chạy kiểm tra tích hợp đầy đủ trên 22 mẫu hiện hành (`npm test`, `build`, `lint`, `typecheck`, `test:api`, `test:couple`, `test:media`, `test:smoke`) | Antigravity | Việc 1–4 | Tất cả đạt trên 22 mẫu hiện hành |

---

## 2. Giai đoạn 2 — kế hoạch remake và phân loại sản phẩm

**Trạng thái: hai prototype Ấm Trà/Hỷ Đỏ đã được duyệt. Ấm Trà/Hỷ Đỏ/Thiệp Cưới Giấy Ngà/Cuộn Phim đã tích hợp ở nguồn local (29 mẫu); bộ kiểm tra tích hợp đạt. Còn 17 mẫu remake chưa tích hợp. Chưa phát hành.** Căn cứ: walkthrough Giai đoạn 1, 22 mẫu đã duyệt, góp ý mới của chủ dự án, HOC-THIET-KE.md, DESIGN.md, TAO-MAU-MOI.md và các skill frontend-design, design-critique, design-system.

### 2.1. Mô hình sản phẩm

Khách mua **một thiệp cưới đầy đủ tính năng**, dùng **một link chính `/t/<slug>/`**. Bộ sưu tập giúp chọn phong cách; không bán bộ bốn thiệp, không phát triển thêm luồng chia sẻ riêng cho ăn hỏi/báo hỷ/cảm ơn. Giữ tương thích kỹ thuật của route cũ khi cần; không tự xoá route trong đợt remake.

| Bộ sưu tập | Giá trị cho khách | Chuẩn thiết kế | Chuyển động |
|---|---|---|---|
| **Thanh lịch** | Thiệp đầy đặn, nhiều ảnh đẹp, dễ gửi cho mọi lứa tuổi | Tông màu, kiểu chữ, chất liệu và trang trí trau chuốt; album/trình xem ảnh đầy đủ như 22 mẫu đầu | Có animation, hover/tilt, phản hồi chạm, cánh hoa rơi phù hợp; ảnh tràn khung tuỳ chọn; tinh tế không đồng nghĩa cắt giảm |
| **Đặc sắc** | Tấm thiệp có dấu ấn thị giác và tương tác đáng nhớ | Bố cục, màu, ảnh, chất liệu, chiều sâu và cách mở riêng | Có thể phong phú hơn nhưng không cản đọc; luôn có mở nhanh và bản đứng yên đầy đủ |

- Hai phong cách có **cùng sàn chất lượng và tính năng**: ảnh riêng, hồi âm, lời chúc, lịch/địa điểm và các chức năng chung. Thanh lịch không phải bản ít tính năng hay chất lượng thấp.
- Album/trình xem, hoa rơi, chuột/chạm/va chạm, hover, reveal/perform và công tắc hiệu ứng phải **dùng trực tiếp engine của 22 mẫu đã duyệt**, kể cả prototype. Không tự triển khai bộ hành vi riêng. Kiểm chứng qua module nguồn thật và thao tác trên cả mẫu remake lẫn mẫu đã duyệt; sáng tạo nằm ở bố cục, chất liệu, màu và phối hiệu ứng.
- Theo góp ý mới 07/12/2026, cả hai nhánh không bắt buộc câu chuyện gắn với tên mẫu. Tông màu/ảnh/chất liệu/chuyển động dẫn dắt, không tự viết câu chuyện để minh hoạ chủ đề. Thanh lịch phải phong phú và có đầy đủ album, trình xem, animation, hiệu ứng chuột/chạm; khác biệt ở cách trau chuốt, không ở số tính năng. Điều chỉnh này thay thế tiêu chí mạch chuyện bắt buộc trong HOC-THIET-KE khi remake.
- **Phong cách và giá là hai trục riêng.** `theme.tier` (`basic`/`premium`) vẫn là nguồn giá máy chủ. Không tự đổi giá khi chuyển bộ sưu tập; chốt ma trận giá sau khi duyệt mẫu đại diện. Không thêm gói tính năng.
- Đề xuất tận dụng `category: hien-dai/doc-ban` để ánh xạ Thanh lịch/Đặc sắc sau khi soát nhãn; chưa sửa schema trong bước lập kế hoạch. Mỗi mẫu một bộ sưu tập chính, nhiều tag phụ như truyền thống, hiện đại, thiên nhiên, âm nhạc, ảnh cưới, tông sáng/trầm.
- Gallery dự kiến lọc theo bộ sưu tập, tag và khoảng giá; giá lấy đúng cấu hình máy chủ, cùng CTA “Dùng mẫu này”. Không gọi “độc bản” theo nghĩa chỉ bán cho một khách nếu sản phẩm không có cam kết đó.

### 2.2. Học từ 22 mẫu đã duyệt

Đã đối chiếu danh mục/source, xem bìa/cảnh đầu và tạo ảnh chụp nghiên cứu. Bảng dưới bao phủ đủ 22 mẫu; học nguyên lý, không sao chép một khung chung cho mọi bản remake.

| Mẫu chuẩn | Bài học áp dụng |
|---|---|
| `mam-qua`, `trau-cau`, `la-dua` | Nghi thức văn hoá có vật cụ thể; vật tiếp tục có ý nghĩa sau mở, không chỉ trang trí bìa |
| `phong-thu`, `thiep-noi` | Giấy/nếp gấp có cấu trúc, bìa nối liền cảnh đầu |
| `vuon-trang`, `hoa-giay`, `cua-dong-duong` | Cổng/cửa/hiên tạo chiều sâu, lớp sáng tối và nhịp không gian |
| `dam-sen`, `bien-som`, `khan-voan` | Màu, không khí và chất liệu gắn chủ đề; tên và ảnh vẫn nổi bật |
| `son-mai`, `theu-tay`, `men-lam` | Vật liệu định hình cả bố cục; chủ đề khác nhau đổi cả chi tiết hình, không chỉ biến màu |
| `hop-nhan`, `thap-ly` | Khối và ánh sáng của vật thể, tương tác gắn với đám cưới |
| `hy-khoi`, `song-hy`, `duong-ruoc-dau`, `gio-lanh` | Đồ hoạ truyền thống có thứ bậc chữ và lịch rõ; tránh tất cả đều đỏ/nhũ cùng một bố cục |
| `thanh-duong` | Kiến trúc và ánh sáng tạo nhận diện, kiểm chữ/ảnh trên cả nền sáng và đậm |
| `ngoc-bich` | Mốc cho nhánh thanh lịch: ảnh/chữ theo cột và cách đọc quen thuộc; nâng tiếp chất lượng ảnh và thứ bậc chữ |

Trang tham khảo chủ dự án gửi: [thiệp tham khảo](https://thiepcuoithangtrang.web.app/). Chủ dự án xác nhận nội dung ở mức này là phù hợp; dùng làm chuẩn về nhóm nội dung/luồng đọc, còn design phải sáng tạo và nâng cấp. Học ảnh đôi lớn, nhịp ảnh trước album, hai họ, lịch lễ/địa điểm, hồi âm, lời chúc và mừng cưới. Không sao chép tên, ảnh thật, nội dung riêng hoặc bê nguyên bộ trang trí. Đỏ truyền thống cũng có thể thuộc nhóm Thanh lịch. Tiêu chí nâng cấp thiết kế nằm ở DESIGN.md.

Ảnh nghiên cứu ở `test-results/remake-plan/`, không phải asset sản phẩm. Poster sẵn có đủ 21 mẫu, nên đã chụp lại từ renderer cả 22 mẫu để có Ngọc Bích. Nghiên cứu này không thay nghiệm thu bản remake.

### 2.3. Brief thiết kế và kỹ thuật dùng chung

Mỗi brief phải có: khách mua mục tiêu, bộ sưu tập, vật liệu, 4–6 màu chủ đạo, tối đa hai họ phông hỗ trợ tiếng Việt, bố cục tên/ngày/ảnh, album và trình xem ảnh, chuyển động/chuột/chạm, một điểm nhấn và khác biệt với mẫu gần nhất. Nhóm Đặc sắc có thể bổ sung vật chính/cách mở riêng; không bắt buộc mạch chuyện.

- **frontend-design:** chọn hướng cụ thể, bố cục và kiểu chữ, soát tính khác biệt trước khi code.
- **design-critique:** soát ấn tượng đầu, khả dụng, thứ bậc, nhất quán và khả năng tiếp cận; chỉ rõ chỗ yếu và cách sửa.
- **design-system:** dùng đúng token/chữ/biểu mẫu/trạng thái; thống nhất pattern ảnh tràn khung và phân loại mà không ép cùng bố cục.
- **Ảnh tràn khung:** dùng ở 1–2 cảnh có chủ đích, cả hai bộ sưu tập. Ảnh nền + cutout cùng vị trí/tỉ lệ, đầu/vai/tà váy có thể vượt viền; không che tên/ngày/CTA. Tận dụng `imgPair()` và slot cutout sẵn có. Không mặc định đã có tự động tách nền; thiếu cutout dùng ảnh thường, bản nhẹ giữ hai lớp tĩnh và tắt parallax. Chi tiết ở DESIGN.md.
- Giữ ID mẫu/slug/API/quyền sở hữu/thanh toán/dữ liệu ảnh và khách; không đổi nghiệp vụ để phục vụ một hiệu ứng. 22 mẫu đang hoạt động giữ nguyên; mẫu chưa đạt ở WIP.
- Ưu tiên ảnh cưới đã duyệt nếu chủ thể, nội dung và tông màu hợp mẫu; khi không có bộ phù hợp thì tạo bộ ảnh demo mới thống nhất theo đúng chủ đề. Ảnh mặc định chỉ để minh hoạ, không đại diện ảnh riêng khách tải lên. Theo yêu cầu chủ dự án, không dùng AI để tạo người trông như người thật; ảnh demo AI chỉ nên là tĩnh vật, không gian hoặc tranh minh hoạ cách điệu rõ ràng. Ảnh thật của cặp đôi do chính họ tải lên. Asset trang trí do người triển khai thiết kế bằng SVG/Canvas/công cụ vẽ, ghi nguồn và script tái tạo khi phù hợp; số lượng asset không phải tiêu chí chất lượng.

### 2.4. Lộ trình 21 mẫu

**Cập nhật sau duyệt:** chủ dự án đã duyệt hướng Ấm Trà/Hỷ Đỏ và yêu cầu triển khai các ý tưởng còn lại, đồng thời lọc mức phù hợp với chủ đề cưới. Bảng lọc sau có ưu tiên cao hơn lịch ý tưởng gốc bên dưới; chưa thay `theme.tier` hoặc tự đưa mẫu vào danh mục.

| Quyết định | Các mẫu | Điều kiện triển khai |
|---|---|---|
| Ưu tiên — 12 mẫu | `am-tra`, `hy-do`, `ao-dai`, `kem-vang`, `xanh-da`, `tranh-dong-ho`, `non-bai-tho`, `dem-hoi-an`, `nhat-ky-polaroid`, `mau-nuoc`, `hoang-hon`, `pha-le` | Lấy ảnh cặp đôi, lời mời và nghi lễ cưới làm trọng tâm; màu/chất liệu và bố cục tạo phong cách. Ấm Trà/Hỷ Đỏ đi trước vì đã duyệt bản thử. |
| Điều chỉnh để hợp cưới — 9 mẫu | `bao-chi`, `cuon-phim`, `dia-than`, `ha-noi-mua-thu`, `dong-lua-chin`, `chuyen-nhan-gui`, `suong-da-lat`, `chuong-gio`, `dem-tinh-van` | Chuyển thành ấn phẩm báo hỷ, phim/album cưới, bản nhạc ngày chung đôi, ảnh cưới theo mùa/địa phương, thư mời/lời hẹn, tiệc vườn hoặc tiệc tối. Không làm app tin tức/chat/nghe nhạc, trang du lịch, mô phỏng cảnh vật hoặc vũ trụ. |

Như vậy có **21 ứng viên triển khai sau lọc**, trong đó hai mẫu đã duyệt hướng và 19 mẫu tiếp theo. Mỗi mẫu phải nhìn ra là thiệp cưới ngay ở màn đầu, giữ đầy đủ nội dung và bộ hành vi chung. Ba mẫu bị loại đã được xác minh không còn trong WIP theo yêu cầu chủ dự án. Bảng dưới giữ 21 mẫu triển khai.

Phân loại phong cách gốc dưới đây: 10 Thanh lịch, 11 Đặc sắc. Làm lần lượt từng mẫu; chỉ mẫu đã đạt mới trở lại gallery.

| Đợt / thứ tự | Mẫu | Bộ sưu tập | Hướng remake và điểm khác biệt |
|---|---|---|---|
| 1.1 | `am-tra` — Ấm Trà | Đặc sắc | Tông ngọc/giấy ngà, ảnh đôi lớn và album đầy đủ. Bộ ấm chén có men/khối/bóng ở bìa, nghiêng ấm mở, khách chạm chén cuối trang; không ép kể chuyện bàn trà xuyên thiệp. Tận dụng có chọn lọc 33 asset cũ |
| 1.2 | `hy-do` — Hỷ Đỏ | Thanh lịch | Đại diện truyền thống học từ trang tham khảo: đỏ son, giấy ép kim, ảnh đôi lớn, lịch rõ; mở cánh giấy nhẹ, thử tràn khung cảnh đầu, không bắt ảnh tách nền. Giữ sửa lỗi cảm ơn |
| 1.3 | `bao-chi` — Thiệp Cưới Giấy Ngà | Thanh lịch | Thiệp giấy ngà có nếp gấp và hệ chữ trang trọng, bộ ảnh cưới kem/ngà nhất quán, một ảnh chính mỗi nhịp đọc; lật tuỳ chọn. Không UI tin tức, nhãn kỹ thuật hay chữ nhỏ giả báo |
| 1.4 | `cuon-phim` — Cuộn Phim | Đặc sắc | Hộp/dải phim có chất liệu, kéo đầu phim; mỗi cảnh một khung lớn, nút/vuốt và cuộn dự phòng. Không contact sheet/lưới ảnh; ngày hiện ngay, bản nhẹ tắt cả pseudo-element |
| 2.1 | `dia-than` — Đĩa Than | Đặc sắc | Rãnh vinyl, nhãn và tay cần; đặt kim, chủ động bật nhạc. Bao album/nhãn đĩa thành kiến trúc nội dung, khác dải phim |
| 2.3 | `ao-dai` — Áo Dài | Thanh lịch | Vân gấm/đường may và ảnh áo dài lớn; bố cục thiệp in, mở hai tà nhẹ. Vai/tà áo tràn khung tuỳ chọn; khác Thêu Tay ở bề mặt gấm, không khung thêu |
| 2.4 | `kem-vang` — Kem Vàng | Thanh lịch | Giấy cotton ép kim, mép giấy/nơ; hệ chữ và khoảng trắng, ảnh lớn. Khác Thiệp Nổi ở bề mặt in/ép kim, không pop-up |
| 2.5 | `xanh-da` — Xanh Đá | Thanh lịch | Giấy trắng, mica xanh và đường cắt; nhịp ảnh đứng/ngang, một điểm tràn khung tuỳ chọn. Không đổi màu Kem Vàng rồi giữ nguyên bố cục |
| 3.1 | `tranh-dong-ho` — Tranh Đông Hồ | Đặc sắc | Mộc bản/giấy dó/màu in, in từng lớp qua thiệp; khách đóng triện lời chúc. Thông tin trên mặt giấy sạch, tránh chữ kiểu chú thích bảo tàng |
| 3.2 | `non-bai-tho` — Nón Bài Thơ | Đặc sắc | Vành nón/lá/quai lụa có khối; nghiêng nón soi sáng, quai nối các cảnh. Hình ẩn là trang trí, thông tin không phụ thuộc thao tác soi |
| 3.3 | `dem-hoi-an` — Đêm Hội An | Đặc sắc | Hoa đăng và phản chiếu, chạm thả đèn; sông nối các cảnh, ảnh ở khoảng nghỉ. Khác Hiên Hoa Giấy ở mặt nước, không lặp cửa/giàn hoa |
| 3.4 | `ha-noi-mua-thu` — Hà Nội Mùa Thu | Đặc sắc | Khung cửa/giấy thư/lá thu; mở chốt cửa, nắng đổi theo trang; khách gửi lá lời chúc. Tránh bản sao Ô Cửa Đông Dương |
| 3.5 | `dong-lua-chin` — Đồng Lúa Chín | Đặc sắc | Bông lúa có hạt và cánh đồng nhiều lớp; rẽ lúa mở lối; lối đi nối các mục tới nơi tổ chức. Chữ luôn trên nền ổn định |
| 4.1 | `nhat-ky-polaroid` — Nhật Ký Polaroid | Thanh lịch | Nhật ký giấy/bút, mỗi trang một ảnh lớn/chú thích; nút/vuốt hoặc cuộn. Khác dải phim, không ảnh sát nhau, lịch có lối mở nhanh |
| 4.2 | `chuyen-nhan-gui` — Chuyện Nhắn Gửi | Thanh lịch | Đổi hướng từ app chat sang thiệp thư và lời nhắn ngắn; ảnh/lịch đầy đủ. Không hội thoại bắt đọc hết, màn hình khoá hay đăng nhập giả |
| 4.3 | `mau-nuoc` — Màu Nước | Thanh lịch | Giấy có vân, sắc tố ở mép, vài nét hoa nối nhịp; chữ/ảnh trên nền sạch. Không gradient thay chất liệu, không loang che lịch |
| 4.4 | `suong-da-lat` — Sương Đà Lạt | Thanh lịch | Cửa kính, thông mờ và ánh sáng làm nền cho ảnh/chữ/lịch; sương nhẹ, lau chỉ là trang trí. Không giấu nội dung sau vùng phải lau |
| 4.5 | `hoang-hon` — Hoàng Hôn | Thanh lịch | Ảnh đôi/ánh chiều ấm, nền sáng/đậm chuyển nhẹ. Tránh tím sến, không lặp sóng/dấu chân/chai lời chúc của Biển Sớm |
| 5.1 | `chuong-gio` — Chuông Gió | Đặc sắc | Tre có thớ/dây/bóng; chạm chuông, dây dẫn nhịp nội dung. Âm thanh chủ động, chữ không gắn vào vật đang rung |
| 5.2 | `dem-tinh-van` — Đêm Tinh Vân | Đặc sắc | Giấy xanh đêm và sao nhiều lớp; nối nét sao, chòm sao dẫn các phần, khách thêm sao lời chúc. Chữ/ảnh trên mặt nền rõ |
| 5.3 | `pha-le` — Pha Lê | Đặc sắc | Lăng kính có cạnh vát/khúc xạ, xoay một mặt kính; dải sáng nối bố cục ảnh lớn. Không khe sticky dài che tên/ngày; khác mica phẳng của Xanh Đá |

Đợt 1 thử chuẩn cho cả hai bộ sưu tập. Làm Ấm Trà trước, rồi Hỷ Đỏ, Báo Chí, Cuộn Phim; không dựng bốn mẫu đồng loạt. Sau đợt này đo số vòng sửa/khối lượng asset để ước lượng lịch đợt sau, chưa cam kết thời hạn cứng cho 21 mẫu trong phạm vi còn lại.

### 2.5. Quy trình mỗi mẫu

1. **Brief và đối chiếu:** đủ tiêu chí mục 2.3, so mẫu gần nhất, giải thích vì sao khách chọn mẫu này.
2. **Bản thử trọn luồng:** sửa ngay trong thư mục WIP của mẫu, duyệt bằng `tests/preview-theme.mjs`; khi tích hợp chuyển thành bản chính trong bộ phù hợp, không giữ bản `remake-*` trùng. bìa/cảnh đầu/ảnh/lịch/địa điểm/hồi âm/cảm ơn ở 390px và 1440px. Tự soi và soát chéo theo design-critique; trình chủ dự án duyệt hướng trước khi dựng mẫu thật theo TAO-MAU-MOI.md.
3. **Asset và WIP:** dựng vật liệu/bố cục đúng nhánh; dùng engine/form/API sẵn có. Nếu thiếu khả năng chung, đề xuất riêng và thống nhất trước khi sửa engine.
4. **Ba chủ đề và dữ liệu khó:** hướng chính đạt trước, sau đó hoàn thiện hai chủ đề còn lại; ảnh ngang/đứng/không cutout, tên dài, hai thứ tự cặp đôi, thiếu gia đình, một/nhiều lễ và nhóm khách.
5. **Nghiệm thu hình và kỹ thuật:** test xanh chưa đủ nếu hình/chữ/ảnh còn yếu; quay lại bước còn thiếu. Brief, ảnh trước/sau, test và phần chưa đạt phải bàn giao rõ.
6. **Tích hợp từng mẫu:** giữ ID/slug và nghiệp vụ, kiểm metadata giá, chụp poster thật, sync workspace/lockfile/registry/tài liệu, chạy tích hợp rồi mới thêm gallery. Đợt đầu tăng lần lượt 22 → 23 → 24 → 25 → 26 mẫu; không đưa cả 24 mẫu về cùng lúc.

### 2.6. Cổng nghiệm thu

| Cổng | Bằng chứng cần có |
|---|---|
| Chất lượng chung | Nhìn một giây nhận ra thiệp cưới, tên/ảnh/ngày nổi bật, bìa liền cảnh đầu, mỗi ảnh một chỗ; so cạnh mẫu đã duyệt cùng kích thước |
| Thanh lịch | Chữ/khoảng thở có chủ đích, ảnh đủ lớn, cách đọc/điều khiển quen thuộc; không cần trò tương tác hoặc vật 3D để được coi là đạt |
| Đặc sắc | Vật có chất liệu/chiều sâu, cách mở/mạch xuyên trang/tương tác có ý nghĩa; không chỉ đổi bìa rồi giữ bộ thẻ cũ bên trong |
| Thông tin | Tên/ngày/địa điểm/hồi âm tiếp cận trong 5 giây sau mở; nhãn ít nhất 13px, thân bài ít nhất 16px, tương phản theo RULES/DESIGN |
| Chuyển động | Mở nhanh không quá 900ms; nghi thức dài có nút bỏ qua thấy ngay; lite/giảm chuyển động đứng yên cả pseudo-element; không tự bật nhạc |
| Ảnh tràn khung | Hai lớp khớp, không viền bẩn/bóng kép/cắt đầu/che chữ hoặc CTA; không tràn 320px; thiếu cutout vẫn đẹp, bản nhẹ giữ bố cục tĩnh |
| Dữ liệu/nghiệp vụ | Không lẫn ảnh đôi mẫu sau thay ảnh; tên dài/ký tự HTML, thứ tự cặp đôi, thiếu dữ liệu, nhóm khách, đóng hồi âm/thiệp riêng tư; gửi form thật không lỗi console |
| Hình và khả dụng | Xem ảnh bìa, mốc mở 350/800/1300/2000/5000ms và mọi cảnh; kiểm 320×568, 390×844, 1440×900, soi thêm 1573×835; bàn phím/focus/chạm hoạt động |
| Trước tích hợp | Contract của thư mục WIP và `node tests/preview-theme.mjs packages/themes-wip/<id> --shots test-results/remake/<id>` đạt; bổ sung ca ảnh riêng/cutout/bàn phím/nghi thức nếu preview chưa bao phủ |
| Sau tích hợp | Đồng bộ workspace/lockfile và registry sinh tự động; npm test, build, lint, typecheck, test:api, test:couple, test:media, smoke toàn bộ danh mục phát hành đều đạt; không bỏ ca/hạ ngưỡng |

### 2.7. Phối hợp và mốc quyết định

- Đề xuất **Antigravity** phụ trách brief/prototype/asset/mã riêng của một mẫu; **Codex** soát brief/ảnh, kiểm thử và tích hợp/phần chung sau khi thống nhất. Chưa giao chạy thêm agent hoặc sửa mã trong bước lập kế hoạch này.
- Không đồng thời sửa engine, registry, lockfile hoặc cùng thư mục mẫu. Lưu trạng thái WIP trước thay asset; WIP đang bị Git ignore, chỉ bản đã đạt mới đưa vào bộ chính có version.
- Mốc đầu: duyệt prototype **Ấm Trà / Đặc sắc** và **Hỷ Đỏ / Thanh lịch** để có hai chuẩn, rồi triển khai/nghiệm thu lần lượt. Báo Chí/Cuộn Phim kiểm tiếp độ đa dạng của hai nhánh.
- Sau đợt 1, chốt ma trận bộ sưu tập/tag/giá và lịch đợt 2–5 bằng dữ liệu thực tế. Mẫu chưa đạt ở lại WIP; đợt trước bàn giao xong mới mở đợt sau.
- Kế hoạch không tự cho phép push/deploy; không bao gồm tự động tách nền, gói thiết kế riêng hoặc mở rộng link thiệp phụ.

## 3. Giai đoạn 3 — Lộ trình hoàn thiện sản phẩm trước khi launch (08/12/2026)

> **Định hướng đã chốt:** Chưa launch vội; tập trung hoàn thiện đồng bộ **3 phân khúc (`Tiêu chuẩn` · `Cao cấp` · `Signature`)**, **4 trụ cột hiệu ứng cốt lõi** (AI tách nền chỉ là 1 phần), **tự động hoá 100% xử lý ảnh** (chủ dự án không edit ảnh tay), và giữ gọn quản lý khách mời.

### 3.1. Giai đoạn A — Nền móng 3 phân khúc & AI Tách nền 1 chạm

| # | Việc | Phạm vi tệp chính | Tiêu chí hoàn thành ("xong khi") |
|---|---|---|---|
| A1 | Chuẩn hoá `theme.tier` 3 phân khúc (`basic`, `premium`, `signature`) và cấu hình 3 mức giá qua env | `packages/engine/src/define-theme.js`, `apps/web/src/lib/payment.ts`, metadata 28 mẫu | `priceOf()` và `paymentConfig()` hỗ trợ `PRICE_PER_INVITE`, `PRICE_PER_PREMIUM_INVITE`, `PRICE_PER_SIGNATURE_INVITE` (`0 < standard < premium < signature`); 28 mẫu được phân bổ lại tier và pass `npm test` |
| A2 | Tích hợp AI Tách nền 1 chạm phía máy chủ (`BiRefNet` / `RMBG-2.0`) | `apps/web/src/lib/bg-remove.ts`, `apps/web/src/app/api/cua-toi/thiep/[slug]/anh/tach-nen/route.ts` | Nhận `photoId` → gọi API tách nền (có mock cho local/test) → kiểm alpha & nén WebP lưu slot `cutout-*` trong `wedding-photos`; giới hạn quota/thiệp (vd 5 lượt); pass `test:media` |
| A3 | Nút "Tách nền AI tự động" & xem trước 2.5D trong trình sửa thiệp | `/tao-thiep/` (`InviteEditor` / phần ảnh cưới) | Cặp đôi bấm 1 chạm tách nền ngay trên ảnh đã tải, xem được bản 2.5D trực tiếp, vẫn giữ tuỳ chọn tự upload PNG thủ công |

### 3.2. Giai đoạn B — 4 Module Hiệu ứng Engine + Chuẩn hoá 28 mẫu

| # | Việc | Phạm vi tệp chính | Tiêu chí hoàn thành ("xong khi") |
|---|---|---|---|
| B1 | Module Parallax 2.5D & Gyroscope (`depth25d.js`) | `packages/engine/src/depth25d.js`, `packages/engine/src/model.js` | Nâng cấp `ctx.imgPair()` chạy theo cuộn & nghiêng máy (`DeviceOrientationEvent`), tắt sạch ở `?tier=lite` & `prefers-reduced-motion` |
| B2 | Module Chất liệu & Ánh kim xúc giác (`foil.js`) | `packages/engine/src/foil.js`, `touch.js`, `ambient.js` | Phản quang nhũ vàng/ép kim/men sứ theo chuột & nghiêng máy (`transform`/`opacity`), không layout thrashing |
| B3 | Module Lưu niệm khách mời (`keepsake.js`) & Sổ lưu bút PDF | `packages/engine/src/keepsake.js`, `blocks.js`, `/quan-ly/[slug]/`, Migration #7 (`wishes.keepsake`, quota AI), `supabase/local.mjs` | Khách ký tên tay (SVG path `<= 2KB`) / đóng triện / thả đèn kèm lời chúc (mẫu Signature); lưu DB an toàn RLS và render sắc nét khi in sổ lưu bút PDF |
| B4 | Audio Craft theo khoảnh khắc (`musicStart` & fade-in) | `packages/engine/src/invite-input.js`, `client/runtime.js`, `/tao-thiep/` | Cho chọn điểm bắt đầu đoạn điệp khúc + nghe thử; nhạc fade-in 1.2s khi chạm mở bìa, âm thanh mở thiệp nhẹ tắt/bật chủ động |
| B5 | Chuẩn hoá pool ảnh demo & bật hiệu ứng cho 28 mẫu | Pool ảnh dùng chung (`apps/web/public/assets/anh-cuoi/...`), 28 mẫu hiện hành | Toàn bộ 28 mẫu có ảnh demo đồng bộ, kích hoạt đúng bộ hiệu ứng theo phân khúc, chụp lại poster và pass toàn bộ bộ kiểm thử |

### 3.3. Giai đoạn C — Nâng cấp Trang chủ `/` & Trải nghiệm chọn mẫu

- Giữ nguyên ngôn ngữ nền tối sang trọng `#14110F` ở `apps/web/src/app/page.tsx` và `showcase.tsx`.
- Bổ sung bộ lọc 2 trục (**3 phân khúc**: `Tiêu chuẩn` · `Cao cấp` · `Signature` × **Phong cách**: `Thanh lịch` · `Đặc sắc`).
- Thêm khu vực trình diễn tương tác thử 4 hiệu ứng trực tiếp (2.5D tách nền, ánh kim nghiêng máy, ký tên lưu niệm) và bảng so sánh 3 phân khúc đọc giá từ máy chủ.

### 3.4. Giai đoạn D — 4 Mẫu Signature "Át chủ bài" từ kho WIP

Triển khai lần lượt theo quy trình mục 2.5–2.6 sau khi 28 mẫu & 4 trụ cột hiệu ứng đã hoàn chỉnh:
1. **`dia-than` (Đĩa Than):** Gắn trực tiếp Audio Craft — đặt kim lên đĩa vinyl để bật đoạn điệp khúc yêu thích của cặp đôi.
2. **`dem-hoi-an` (Đêm Hội An):** Gắn trực tiếp Interactive Keepsake — khách viết lời chúc & ký tên rồi thả hoa đăng xuống mặt nước.
3. **`tranh-dong-ho` (Tranh Đông Hồ):** Gắn trực tiếp Interactive Keepsake — khách đóng triện đỏ lên giấy dó kèm lời chúc.
4. **`pha-le` (Pha Lê):** Gắn trực tiếp Foil & Gyroscope 2.5D — lăng kính khúc xạ ánh sáng đổi theo góc nghiêng điện thoại.

### 3.5. Backlog giai đoạn sau (ghi nhận, chưa triển khai ngay)

- **Hệ thống Đối tác / CTV ăn % hoa hồng (`/doi-tac/`):** Mã giới thiệu & Link Affiliate cho Studio ảnh cưới, Wedding Planner, Tiệm in thiệp giấy (mở rộng `applyPromo` trong `payment.ts`) + Cổng đại lý cho phép tạo hộ nhiều thiệp không giới hạn 5 thiệp.
- **Thanh toán VietQR tự động (SePay / PayOS / Casso Webhook):** Tận dụng `verifyWebhookSecret()` và `extractOrderCode()` để kích hoạt thiệp trong 5 giây và tự động ghi nhận hoa hồng đối tác.

---

## 4. Việc chờ chủ dự án & Triển khai thật

| # | Việc | Trạng thái | Ghi chú |
|---|---|---|---|
| 1 | Áp migration thứ 6 (`supabase/migrations/20261207033705_anh_cuoi_va_danh_sach_gui_khach.sql`) lên Supabase thật trước khi triển khai mã mới | Chờ triển khai | Workspace không lưu cấu hình Supabase thật |
| 2 | Cấu hình cron/lịch chạy `npm run photos:gc` (`apps/web/scripts/cleanup-photos.mjs`) trên môi trường thật | Chờ triển khai | Dọn file Storage mồ côi khi Storage gián đoạn lúc upload/xoá |
| 3 | Xác nhận con số giá 3 phân khúc (đề xuất `299.000đ` Tiêu chuẩn / `499.000đ` Cao cấp / `799.000đ` Signature), tài khoản nhận tiền, biến môi trường Vercel và áp migration đơn hàng | Chờ chủ dự án | Sẵn sàng cập nhật theo `theme.tier` |
| 4 | Nghiệm thu thực tế trên điện thoại thật các mẫu mới, luồng tách nền AI, hiệu ứng 2.5D/Foil/Keepsake và tải ảnh cưới riêng | Chờ chủ dự án | Kiểm tra trên iOS Safari, Android Chrome và Zalo WebView |

---

## 5. Quy ước phối hợp khi nhiều tác tử làm song song

- Viết mẫu mới trong `packages/themes-wip/<id>/`, chạy đạt `tests/preview-theme.mjs` và `contract.test.js` rồi mới đưa vào `packages/themes/` (chi tiết ở `docs/TAO-MAU-MOI.md`).
- Trước khi chạm phần dùng chung (`packages/engine/`, `apps/web/`, `supabase/`), hai bên thống nhất phạm vi file để tránh ghi đè lên nhau.
- Mỗi bên tự kiểm thử và commit riêng theo mục tiêu trên nhánh `main` (chỉ push khi đạt đầy đủ bộ kiểm thử theo `docs/RULES.md`).
