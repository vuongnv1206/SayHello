# Từ ý tưởng đến thiệp được duyệt

## Định nghĩa chuẩn 5 lớp (tránh hiểu nhầm từ “hiệu ứng”)

Trong toàn bộ tài liệu và mã nguồn SayHello, không gọi gộp mọi thứ là “hiệu ứng”. Tách rõ 5 lớp sau:

| Lớp | Tên chuẩn | Là gì (ví dụ) | Nguồn thông số chuẩn | Hành vi khi `✦` tắt / `?tier=lite` / `reduced-motion` |
|---|---|---|---|---|
| **1** | **Cơ chế / Nghi thức (`mechanic` / `ritual`)** | Cách khách mở hoặc tương tác chính: kéo màn vải WebGL, lật giấy 3 lớp, rút thiệp khỏi phong bì, thêu chữ thập SVG, cào giấy, giữ đóng dấu | **Đọc mã nguồn công khai** (DOM/JS/shader/lib) để dùng đúng cơ chế thật | Không làm mất nội dung: mở thẳng hoặc hiện nút bấm trực tiếp (`data-open`, `data-skip`, nút *Mở ngay*) |
| **2** | **Chuyển động thành phần (`motion`)** | `trigger`, thứ tự, `delay`, `duration`, `overlap`, `easing`, điểm đầu/cuối, `transform-origin`, `scale`, quỹ đạo | **Trích từ mã nguồn** (CSS/`@keyframes`/JS/GSAP); kiểm chứng lại khi chạy | Bỏ hoạt ảnh kéo dài, nhảy thẳng về trạng thái đích dễ đọc |
| **3** | **Chất liệu vi mô (`material`)** | Bóng tiếp xúc động, ánh sáng nếp gấp, phản quang nhũ (`foil`), `bumpMap`, vân giấy/vải, độ lún/lắng (`settle`) | **Trích từ CSS/shader/canvas gốc** (ưu tiên giữ tài sản có quyền) | Giữ chất liệu tĩnh (màu, vân, viền, bóng tĩnh); tắt phần dịch chuyển theo chuột/nghiêng (`depth25d`, `foil` động) |
| **4** | **Bố cục & Thành phần (`layout` / `component`)** | Thước năm, tường ảnh ghim, lịch lễ, phiếu hồi âm, dải thẻ lưu trú | **Đọc HTML/CSS layout gốc**, Việt hóa cho tên dài & ảnh thiếu | Giữ cấu trúc đọc được (tường ảnh ghim rơi về lưới tĩnh khi tắt `fx`) |
| **5** | **Hiệu ứng trang trí tùy chọn (`fx` / `ambient`)** | Hoa rơi `.sh-roi`, bụi chạm `.sh-cham`, hạt `.sh-hat`, lời chúc nổi `.sh-loi-noi`, thanh tiến độ `.sh-progress`, tự cuộn filmstrip | Khai báo qua `data.effects`, điều khiển bằng nút `✦` (`html[data-fx="off"]`) | **Tắt hẳn** (`display: none` / dừng `requestAnimationFrame`) |

> Trên mã nguồn engine (`packages/engine/src/base.css`, `runtime.js`), `data.effects = false` / `html[data-fx="off"]` / nút `✦` **chỉ tắt lớp 5 (`fx`) và phần động theo chuột/cuộn của lớp 3–4**, không xoá bỏ lớp 1 (`mechanic`) hay dữ liệu lễ cưới.

---

## Khi chủ dự án nêu phong cách hoặc ý tưởng

Đọc [kho](san-xuat/KHO.md) và tìm theo cảm giác, vật liệu, bố cục, cử chỉ trong [danh mục](../apps/web/src/app/admin/kho-sang-tao/catalog.ts). Đánh giá ý tưởng trước. Nếu chỉ một chi tiết đáng học, giữ nó ở mức nghiên cứu. Khi có hướng đủ thuyết phục, tự chọn chủ đề, dựng nhịp bìa → thân → kết và chỉ dùng kỹ thuật hỗ trợ được nhịp đó. Có thể tự phát triển cách mới khi kho chưa có lựa chọn phù hợp. Chốt hệ chữ, tỷ lệ, màu và vật liệu nhất quán. Kiểm tra xung đột cử chỉ, chuyển cảnh, ảnh ít và tên dài. Ghi lý do phối và phần tự phát triển trong README mẫu. Chủ dự án chỉ cần mô tả điều mình thích. Với yêu cầu bám sát một nguồn cụ thể, vẫn làm theo quy trình Source-First bên dưới trước khi đề xuất sáng tạo vượt phạm vi.

Ví dụ với “thư tay Nhật, nhẹ, có bất ngờ”, chọn trục đọc của Hiyori B, hoa ép ở mép giấy Botanical và thư cào VOWS ở cuối. Dùng một nghi thức mở duy nhất, vẽ lại tạo hình theo cùng bảng màu. Tận dụng API chung, tách kỹ thuật hữu ích khỏi theme gốc trước khi dùng lại.

---

## Quy tắc bắt buộc khi làm hoặc rà mẫu có nguồn

### Từ một URL đến bản chờ duyệt

1. Giữ URL và biến thể, tra STATUS và README để chọn đúng ID, giữ khác biệt đã duyệt. Chạy Source Inspector bên dưới. Đọc HTML, CSS, JS và tài nguyên công khai trước. Xác định đoạn thực sự điều khiển mỗi cảnh, kể cả nhánh mobile. Có tải GSAP chưa chứng minh bìa dùng GSAP.
2. Áp dụng **Reuse → Port → Rebuild** theo [AGENTS.md](../AGENTS.md). Làm cơ chế đặc trưng trước, sau đó đi từ bìa đến kết. Giữ DOM cần thiết, hệ tọa độ, thứ tự lớp, chất liệu, trigger và timeline. Dùng đúng thư viện quyết định trải nghiệm. Kiểm tra [Kho](san-xuat/KHO.md) và engine để tránh viết lại phần tương đương.
3. Kết nối dữ liệu, tách ảnh, chữ và họa tiết. Kiểm tra dấu, tên Việt dài, cảnh thiếu dữ liệu, album 0/1/3/8/15 ảnh, lối tắt và RSVP. Kiểm bản tĩnh, bỏ qua, lite, reduced-motion và tắt ✦.
4. Tự kiểm từ mở đến kết ở 320/390/1440 px với cùng biến thể. Với bố cục tĩnh, so trực tiếp và kiểm tràn. Với chuyển động chính, đồng bộ cùng sự kiện (ví dụ thả tay), so trước/giữa/sau chuyển pha. Đo sâu khi có vật lý, WebGL, kéo/chạm, nguồn khó đọc hoặc còn lệch. Thử hủy, mở lại và cuộn ngược khi có. Ảnh lite không chứng minh chuyển động đạt. Sửa và chạy lại phần bị ảnh hưởng trước khi bàn giao.

Dùng 5 lớp làm danh sách kiểm, không bắt buộc lập bảng trước khi code. Trong README ghi ngắn căn cứ quan trọng (tệp/hàm), phần phải dựng lại và lý do, khác biệt, kết quả và giới hạn. Phân biệt thông số [nguồn], [đo] và [ước lượng] kèm lý do. Nếu bị chặn, tiếp tục phần kiểm được, không tự duyệt. Chỉ lưu ảnh bản Việt trong repo.

### Source Inspector

Chạy từ thư mục gốc với Node 24 và Playwright Chromium (nếu thiếu trình duyệt, chạy `npx playwright install chromium`).

```sh
npm run inspect:source -- "https://xitie.co/demo/?case=2&to=An"
npm run inspect:source -- "https://xitie.co/demo/?case=2&to=An" "--open=#intro" --scroll --screenshots
npm run test:inspector
```

Chỉ dùng URL demo công khai, không đưa token hoặc dữ liệu khách vào lệnh. Agent tự tìm selector mở từ DOM và mã, chỉ dùng `--open` cho thao tác mở an toàn. Mặc định không bấm, không chụp. Sau khi đọc nguồn, chạy lại với thao tác phù hợp để lấy module tải muộn. Kiểm tra trạng thái thực tế sau thao tác. Cuộn tối đa 30 bước, trang ghim, iframe, kéo đặc biệt hoặc cảnh dài cần kiểm tiếp bằng Playwright/DevTools.

Mỗi lần chạy in đường dẫn tạm ngoài Git. Trong từng thư mục 320/390/1440, đọc `network.json` để nối URL với tệp mã, `index.html.txt` để xem phản hồi gốc, `initial`, `opened`, `scrolled` để xem DOM, CSS và JSON từng giai đoạn. JSON gồm media query đọc được, SVG, canvas, thư viện toàn cục và tối đa 500 animation trình duyệt quan sát được. Đọc bundle để xác minh GSAP, WebGL và vòng lặp JS. Xem `issues.json`, lỗi HTTP và stylesheet khác miền trong `unreadable`. Tệp tạm có thể chứa dữ liệu của trang, không commit hoặc phát hành. Agent tiếp tục chuyển mã và kiểm thử.

---

## 1. Khảo sát theo [quyết định sản xuất](san-xuat/README.md)

Đọc [góc nhìn người mua](GOC-NHIN-NGUOI-MUA.md), [phân hạng](ALBUM-VA-PHAN-HANG.md) và [thiết kế](DESIGN.md). Ghi vào README chủ đề theo [phiếu](san-xuat/PHIEU.md). Với URL, ghi ngày xem, biến thể, kích thước, quyền dùng, nguồn và phần chưa quan sát. Với ý tưởng gốc, xác định trải nghiệm muốn đạt. Không suy diễn chuyển động từ ảnh tĩnh.

Phân tích trọn trải nghiệm từ mở đến kết theo 5 mặt: dữ liệu, phân đoạn, mỹ thuật, cơ chế/chuyển động/chất liệu và hành vi. Đánh dấu giữ sát, Việt hóa, bổ sung, thay đổi hoặc chưa xác minh. Ghi đặc điểm bắt buộc, chỉ trình riêng thay đổi sáng tạo vượt phạm vi.

| Cảnh | Dữ liệu và trường hợp thiếu | Hình ảnh và bố cục | Cơ chế, chuyển động và bản tĩnh | Cách kiểm chứng |
|---|---|---|---|---|
| Ví dụ mở cửa | Tên đôi, lời mời và ảnh tùy chọn. Bỏ khung khi thiếu ảnh | Hai cánh, điểm nhấn ở triện | Chạm hoặc Enter, ghi `duration`/`origin`/`easing` `[nguồn]` và trạng thái kết. Có bỏ qua và bản tĩnh | Đối chiếu thông số nguồn; kiểm đóng/giữa/sau mở, focus, RSVP và thông tin nhanh |

Lập danh sách bìa, lời mời, hai gia đình, đôi cưới, câu chuyện, lịch, đếm ngược, lễ và tiệc, địa điểm, album, video, hồi âm, mừng cưới, lời chúc và cảm ơn. Chọn vị trí theo dữ liệu và thiết kế nguồn. Tiện ích phụ có thể ở thông tin nhanh. Khi thiếu dữ liệu, thu gọn cả cảnh và nhịp chuyển. Không tạo sự kiện, nội dung hoặc ảnh thay khách.

## 2. Tổ chức và đăng ký

- Mỗi thư mục `packages/themes/<ten-chu-de>/` có một README. Đặt mã riêng trong `basic/`, `premium/` hoặc `signature/` ngay từ bản đầu. Nhiều phiên bản cùng hạng dùng thư mục con có tên. Dùng `shared/` khi có phần chung nội bộ. Chỉ tạo thư mục có nội dung.
- `reference/` lưu nguồn được phép giữ. `review/` lưu bằng chứng chọn lọc. Kết quả tạm trong `test-results/`. Không dùng M01 làm tên thư mục. Mã cũ chỉ để tra cứu.
- Engine sở hữu dữ liệu và nghiệp vụ. Web quản lý nhập liệu, nháp, tải ảnh và danh mục. Chủ đề chọn bố cục và tương tác. Khi hai nơi cần cùng hành vi, so đầu vào, lỗi và vòng đời. Tách phần chung ở phạm vi nhỏ nhất, kiểm cả hai nơi. Cấm import mã, CSS hay demo nội bộ của chủ đề khác.
- Khai báo ánh xạ đường dẫn phát hành sang nguồn trong [theme-files.json](../packages/theme-files.json). Các phiên bản độc lập dùng [theme-catalog.mjs](../packages/theme-catalog.mjs). Mẫu dùng bộ dựng chung đăng ký ở [standard-kit](../packages/standard-kit/src/index.js). Giữ ổn định ID và URL. Không sửa tệp sinh. Chỉ thêm vào activeThemeIds khi được phép.
- Tạo khung độc lập bằng `node scripts/tools/new-theme.mjs <id> <bo-anh> <ten-nhac> packages/themes <tier>`. Viết theme.js và theme.css trong hạng, hoàn thiện README, đăng ký workspace và kiểm thử. Tài sản riêng phải xuất đúng đường dẫn công khai.
- Dựng HTML tĩnh trước, dùng `html` để escape, giới hạn CSS theo chủ đề, hủy timer, observer và listener khi đổi mẫu. Ghi trigger, `delay`, `duration`, trạng thái cuối và cách tắt/fallback theo 5 lớp chuẩn.

## 3. Kiểm chứng và bàn giao

Với từng phần có chuyển động trên nguồn, đối chiếu riêng ở 320, 390 và 1440 px. Đọc cả CSS ghi đè theo breakpoint và giá trị thực thi trong trình duyệt. Ghi trạng thái trước khi vào khung, giữa chuyển động, sau khi ổn định và khi cuộn ngược. So điểm kích hoạt, hướng, quãng đường, tỷ lệ, thời lượng, độ trễ giữa các thẻ và việc chạy lại. Trên web thử cả hover của thẻ, biểu tượng và lớp trang trí. Trên di động thử chạm và cuộn. Ghi rõ phần chưa đo trong README. Ảnh tĩnh cuối cảnh và kết quả kiểm tra bố cục chưa đủ để xác nhận chuyển động.

Làm theo [AGENTS](../AGENTS.md) và [kiểm bản Việt](san-xuat/NGHIEM-THU.md). Đồng bộ trước khi thử. Dùng `node scripts/tools/theme-review.mjs --capture test-results/review <id>` để soi nhanh ảnh bố cục; kiểm cơ chế/chuyển động theo bước 4 ở trên. Thử bỏ màu, bìa và `fx`, thay ảnh thường. Khác biệt do dấu, tên dài hoặc nhiều lễ cần lý do. Thiếu đặc điểm bắt buộc hoặc bằng chứng thì chưa đạt.

Thử từ trình tạo tới trang khách, A → B → A, lưu rồi mở lại. Kiểm tra ảnh, thứ tự, màu, tên, giờ, vị trí, phân quyền và dữ liệu riêng. Dùng môi trường thử cô lập cho các luồng ghi. Tách kết quả kỹ thuật, mỹ thuật và thiết bị thật. Cập nhật README tại chỗ và dẫn liên kết từ [STATUS](STATUS.md). Xin duyệt riêng các đề xuất nâng cấp thiết kế.
