# TASKS · SayHello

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

**Trạng thái: đề xuất để triển khai; lần lập kế hoạch này chưa sửa mã mẫu.** Căn cứ: walkthrough Giai đoạn 1, 22 mẫu đã duyệt, HOC-THIET-KE.md, DESIGN.md, TAO-MAU-MOI.md và các skill frontend-design, design-critique, design-system.

### 2.1. Mô hình sản phẩm

Khách mua **một thiệp cưới đầy đủ tính năng**, dùng **một link chính `/t/<slug>/`**. Bộ sưu tập giúp chọn phong cách; không bán bộ bốn thiệp, không phát triển thêm luồng chia sẻ riêng cho ăn hỏi/báo hỷ/cảm ơn. Giữ tương thích kỹ thuật của route cũ khi cần; không tự xoá route trong đợt remake.

| Bộ sưu tập | Giá trị cho khách | Chuẩn thiết kế | Chuyển động |
|---|---|---|---|
| **Thanh lịch** | Ảnh cưới đẹp, thông tin rõ, dễ gửi cho mọi lứa tuổi | Tên, ngày, ảnh, kiểu chữ, khoảng thở và chất liệu in ấn; có cả đỏ truyền thống, sáng và trầm | Mở đơn giản, xuất hiện nhẹ; ảnh tràn khung tuỳ chọn ở 1–2 cảnh; không bắt buộc trò tương tác hay mạch chuyện dài |
| **Đặc sắc** | Tấm thiệp có chủ đề, vật liệu và khoảnh khắc đáng nhớ | Vật chủ đạo có chiều sâu, cách mở riêng, yếu tố xuyên trang, bố cục và tương tác riêng có ý nghĩa | Có thể phong phú nhưng không cản đọc; luôn có mở nhanh và bản đứng yên đầy đủ |

- Hai phong cách có **cùng sàn chất lượng và tính năng**: ảnh riêng, hồi âm, lời chúc, lịch/địa điểm và các chức năng chung. Thanh lịch không phải bản ít tính năng hay chất lượng thấp.
- Không áp yêu cầu hàng chục asset/Canvas/mạch chuyện lên nhóm Thanh lịch. Nhóm này được đánh giá bằng chữ, ảnh, bố cục và vật liệu. Yêu cầu vật chủ đạo/mạch chuyện/tương tác trong HOC-THIET-KE áp đầy đủ cho nhánh Đặc sắc, theo yêu cầu mới của chủ dự án.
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

Trang tham khảo chủ dự án gửi: [thiệp tham khảo](https://thiepcuoithangtrang.web.app/). Đã mở bìa và xem cảnh đầu/lịch lễ trên trình duyệt. Học ảnh đôi lớn, luồng đọc quen thuộc, nhịp nền sáng/đậm và nhiều buổi lễ trong một thiệp. Không sao chép tên, ảnh thật, nội dung riêng hoặc bê nguyên bộ trang trí. Đỏ truyền thống cũng có thể thuộc nhóm Thanh lịch.

Ảnh nghiên cứu ở `test-results/remake-plan/`, không phải asset sản phẩm. Poster sẵn có đủ 21 mẫu, nên đã chụp lại từ renderer cả 22 mẫu để có Ngọc Bích. Nghiên cứu này không thay nghiệm thu bản remake.

### 2.3. Brief thiết kế và kỹ thuật dùng chung

Mỗi brief phải có: khách mua mục tiêu, bộ sưu tập, vật liệu, 4–6 màu chủ đạo, tối đa hai họ phông hỗ trợ tiếng Việt, bố cục tên/ngày/ảnh, một điểm nhấn và khác biệt với mẫu gần nhất. Nhóm Đặc sắc bổ sung vật chính, cách mở, mạch chuyện, tương tác của khách.

- **frontend-design:** chọn hướng cụ thể, bố cục và kiểu chữ, soát tính khác biệt trước khi code.
- **design-critique:** soát ấn tượng đầu, khả dụng, thứ bậc, nhất quán và khả năng tiếp cận; chỉ rõ chỗ yếu và cách sửa.
- **design-system:** dùng đúng token/chữ/biểu mẫu/trạng thái; thống nhất pattern ảnh tràn khung và phân loại mà không ép cùng bố cục.
- **Ảnh tràn khung:** dùng ở 1–2 cảnh có chủ đích, cả hai bộ sưu tập. Ảnh nền + cutout cùng vị trí/tỉ lệ, đầu/vai/tà váy có thể vượt viền; không che tên/ngày/CTA. Tận dụng `imgPair()` và slot cutout sẵn có. Không mặc định đã có tự động tách nền; thiếu cutout dùng ảnh thường, bản nhẹ giữ hai lớp tĩnh và tắt parallax. Chi tiết ở DESIGN.md.
- Giữ ID mẫu/slug/API/quyền sở hữu/thanh toán/dữ liệu ảnh và khách; không đổi nghiệp vụ để phục vụ một hiệu ứng. 22 mẫu đang hoạt động giữ nguyên; mẫu chưa đạt ở WIP.
- Ảnh minh hoạ dùng bộ đã duyệt, không tạo ảnh AI. Asset trang trí do người triển khai thiết kế bằng SVG/Canvas/công cụ vẽ, ghi nguồn và script tái tạo khi phù hợp; số lượng asset không phải tiêu chí chất lượng.

### 2.4. Lộ trình 24 mẫu

Phân loại dưới đây là **đề xuất**: 10 Thanh lịch, 14 Đặc sắc, chưa thay `theme.tier`. Làm lần lượt từng mẫu trong đợt; chỉ mẫu đã đạt mới trở lại gallery.

| Đợt / thứ tự | Mẫu | Bộ sưu tập | Hướng remake và điểm khác biệt |
|---|---|---|---|
| 1.1 | `am-tra` — Ấm Trà | Đặc sắc | Bộ ấm chén có men/khối/bóng; nghiêng ấm mở thiệp, bàn trà xuyên trang, khách chạm chén. Khác Mâm Quả ở nghi thức trà và bố cục bàn trà. Tận dụng có chọn lọc 33 asset cũ |
| 1.2 | `hy-do` — Hỷ Đỏ | Thanh lịch | Đại diện truyền thống học từ trang tham khảo: đỏ son, giấy ép kim, ảnh đôi lớn, lịch rõ; mở cánh giấy nhẹ, thử tràn khung cảnh đầu, không bắt ảnh tách nền. Giữ sửa lỗi cảm ơn |
| 1.3 | `bao-chi` — Báo Chí | Thanh lịch | Ấn phẩm cưới có giấy/nếp gấp và hệ chữ, một ảnh chính mỗi nhịp đọc; lật tuỳ chọn. Không UI tin tức, nhãn kỹ thuật hay chữ nhỏ giả báo |
| 1.4 | `cuon-phim` — Cuộn Phim | Đặc sắc | Hộp/dải phim có chất liệu, kéo đầu phim; mỗi cảnh một khung lớn, nút/vuốt và cuộn dự phòng. Không contact sheet/lưới ảnh; ngày hiện ngay, bản nhẹ tắt cả pseudo-element |
| 2.1 | `dia-than` — Đĩa Than | Đặc sắc | Rãnh vinyl, nhãn và tay cần; đặt kim, chủ động bật nhạc. Bao album/nhãn đĩa thành kiến trúc nội dung, khác dải phim |
| 2.2 | `phin-ca-phe` — Phin Cà Phê | Đặc sắc | Phin kim loại, ly và giọt cà phê trên bàn sáng; chạm mở nắp, giọt nối các cảnh. Không bắt chờ cà phê nhỏ, lịch trên giấy ổn định |
| 2.3 | `ao-dai` — Áo Dài | Thanh lịch | Vân gấm/đường may và ảnh áo dài lớn; bố cục thiệp in, mở hai tà nhẹ. Vai/tà áo tràn khung tuỳ chọn; khác Thêu Tay ở bề mặt gấm, không khung thêu |
| 2.4 | `kem-vang` — Kem Vàng | Thanh lịch | Giấy cotton ép kim, mép giấy/nơ; hệ chữ và khoảng trắng, ảnh lớn. Khác Thiệp Nổi ở bề mặt in/ép kim, không pop-up |
| 2.5 | `xanh-da` — Xanh Đá | Thanh lịch | Giấy trắng, mica xanh và đường cắt; nhịp ảnh đứng/ngang, một điểm tràn khung tuỳ chọn. Không đổi màu Kem Vàng rồi giữ nguyên bố cục |
| 3.1 | `tranh-dong-ho` — Tranh Đông Hồ | Đặc sắc | Mộc bản/giấy dó/màu in, in từng lớp qua thiệp; khách đóng triện lời chúc. Thông tin trên mặt giấy sạch, tránh chữ kiểu chú thích bảo tàng |
| 3.2 | `non-bai-tho` — Nón Bài Thơ | Đặc sắc | Vành nón/lá/quai lụa có khối; nghiêng nón soi sáng, quai nối các cảnh. Hình ẩn là trang trí, thông tin không phụ thuộc thao tác soi |
| 3.3 | `dem-hoi-an` — Đêm Hội An | Đặc sắc | Hoa đăng và phản chiếu, chạm thả đèn; sông nối các cảnh, ảnh ở khoảng nghỉ. Khác Hiên Hoa Giấy ở mặt nước, không lặp cửa/giàn hoa |
| 3.4 | `ha-noi-mua-thu` — Hà Nội Mùa Thu | Đặc sắc | Khung cửa/giấy thư/lá thu; mở chốt cửa, nắng đổi theo trang; khách gửi lá lời chúc. Tránh bản sao Ô Cửa Đông Dương |
| 3.5 | `dong-lua-chin` — Đồng Lúa Chín | Đặc sắc | Bông lúa có hạt và cánh đồng nhiều lớp; rẽ lúa mở lối; lối đi nối các mục tới nơi tổ chức. Chữ luôn trên nền ổn định |
| 3.6 | `mua-lan` — Lân Sư & Liễn Đỏ | Đặc sắc | Đầu lân có sơn/lông và liễn giấy; kéo liễn, chạm cho lân cúi chào. Liễn nối bố cục, lân ở điểm nhấn, không phủ đỏ dày toàn trang |
| 4.1 | `nhat-ky-polaroid` — Nhật Ký Polaroid | Thanh lịch | Nhật ký giấy/bút, mỗi trang một ảnh lớn/chú thích; nút/vuốt hoặc cuộn. Khác dải phim, không ảnh sát nhau, lịch có lối mở nhanh |
| 4.2 | `chuyen-nhan-gui` — Chuyện Nhắn Gửi | Thanh lịch | Đổi hướng từ app chat sang thiệp thư và lời nhắn ngắn; ảnh/lịch đầy đủ. Không hội thoại bắt đọc hết, màn hình khoá hay đăng nhập giả |
| 4.3 | `mau-nuoc` — Màu Nước | Thanh lịch | Giấy có vân, sắc tố ở mép, vài nét hoa nối nhịp; chữ/ảnh trên nền sạch. Không gradient thay chất liệu, không loang che lịch |
| 4.4 | `suong-da-lat` — Sương Đà Lạt | Thanh lịch | Cửa kính, thông mờ và ánh sáng làm nền cho ảnh/chữ/lịch; sương nhẹ, lau chỉ là trang trí. Không giấu nội dung sau vùng phải lau |
| 4.5 | `hoang-hon` — Hoàng Hôn | Thanh lịch | Ảnh đôi/ánh chiều ấm, nền sáng/đậm chuyển nhẹ. Tránh tím sến, không lặp sóng/dấu chân/chai lời chúc của Biển Sớm |
| 5.1 | `chuong-gio` — Chuông Gió | Đặc sắc | Tre có thớ/dây/bóng; chạm chuông, dây dẫn nhịp nội dung. Âm thanh chủ động, chữ không gắn vào vật đang rung |
| 5.2 | `dem-tinh-van` — Đêm Tinh Vân | Đặc sắc | Giấy xanh đêm và sao nhiều lớp; nối nét sao, chòm sao dẫn các phần, khách thêm sao lời chúc. Chữ/ảnh trên mặt nền rõ |
| 5.3 | `pha-le` — Pha Lê | Đặc sắc | Lăng kính có cạnh vát/khúc xạ, xoay một mặt kính; dải sáng nối bố cục ảnh lớn. Không khe sticky dài che tên/ngày; khác mica phẳng của Xanh Đá |
| 5.4 | `ve-cao` — Thiệp Cào | Đặc sắc | Lớp nhũ có hạt, cào vùng bìa; mảnh nhũ thành chi tiết bên trong. Có nút mở và bàn phím thay thế, không giấu lịch/địa điểm sau thao tác cào |

Đợt 1 thử chuẩn cho cả hai bộ sưu tập. Làm Ấm Trà trước, rồi Hỷ Đỏ, Báo Chí, Cuộn Phim; không dựng bốn mẫu đồng loạt. Sau đợt này đo số vòng sửa/khối lượng asset để ước lượng lịch đợt sau, chưa cam kết thời hạn cứng cho cả 24 mẫu.

### 2.5. Quy trình mỗi mẫu

1. **Brief và đối chiếu:** đủ tiêu chí mục 2.3, so mẫu gần nhất, giải thích vì sao khách chọn mẫu này.
2. **Prototype trọn luồng:** `prototypes/remake-<id>/`, bìa/cảnh đầu/ảnh/lịch/địa điểm/hồi âm/cảm ơn ở 390px và 1440px. Tự soi và soát chéo theo design-critique; trình chủ dự án duyệt hướng trước khi dựng mẫu thật theo TAO-MAU-MOI.md.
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

## 3. Việc chờ chủ dự án & Triển khai thật

| # | Việc | Trạng thái | Ghi chú |
|---|---|---|---|
| 1 | Áp migration thứ 6 (`supabase/migrations/20261207033705_anh_cuoi_va_danh_sach_gui_khach.sql`) lên Supabase thật trước khi triển khai mã mới | Chờ triển khai | Workspace không lưu cấu hình Supabase thật |
| 2 | Cấu hình cron/lịch chạy `npm run photos:gc` (`apps/web/scripts/cleanup-photos.mjs`) trên môi trường thật | Chờ triển khai | Dọn file Storage mồ côi khi Storage gián đoạn lúc upload/xoá |
| 3 | Xác nhận con số giá (`499.000đ` basic / `799.000đ` premium), tài khoản nhận tiền, biến môi trường Vercel và áp migration đơn hàng | Chờ chủ dự án | Đã sẵn sàng trong mã (`theme.tier`) |
| 4 | Nghiệm thu thực tế trên điện thoại thật các mẫu mới, biến thể ăn hỏi / cảm ơn và luồng tải ảnh cưới riêng | Chờ chủ dự án | — |

---

## 4. Quy ước phối hợp khi nhiều tác tử làm song song

- Viết mẫu mới trong `packages/themes-wip/<id>/`, chạy đạt `tests/preview-theme.mjs` và `contract.test.js` rồi mới đưa vào `packages/themes/` (chi tiết ở `docs/TAO-MAU-MOI.md`).
- Trước khi chạm phần dùng chung (`packages/engine/`, `apps/web/`, `supabase/`), hai bên thống nhất phạm vi file để tránh ghi đè lên nhau.
- Mỗi bên tự kiểm thử và commit riêng theo mục tiêu trên nhánh `main` (chỉ push khi đạt đầy đủ bộ kiểm thử theo `docs/RULES.md`).
