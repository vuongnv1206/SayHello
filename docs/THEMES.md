# Từ ý tưởng đến thiệp được duyệt

## Định nghĩa chuẩn 5 lớp (tránh hiểu nhầm từ “hiệu ứng”)

Trong toàn bộ tài liệu và mã nguồn SayHello, không gọi gộp mọi thứ là “hiệu ứng”. Tách rõ 5 lớp sau:

| Lớp | Tên chuẩn | Là gì (ví dụ) | Nguồn thông số chuẩn | Cách giảm chuyển động theo chế độ (phân biệt bên dưới) |
|---|---|---|---|---|
| **1** | **Cơ chế / Nghi thức (`mechanic` / `ritual`)** | Cách khách mở hoặc tương tác chính: kéo màn vải WebGL, lật giấy 3 lớp, rút thiệp khỏi phong bì, thêu chữ thập SVG, cào giấy, giữ đóng dấu | **Đọc mã nguồn công khai** (DOM/JS/shader/lib) để dùng đúng cơ chế thật | Tắt ✦ vẫn mở được. Với lite hoặc giảm chuyển động, mở thẳng hoặc hiện nút bấm trực tiếp (`data-open`, `data-skip`, nút *Mở ngay*) |
| **2** | **Chuyển động thành phần (`motion`)** | `trigger`, thứ tự, `delay`, `duration`, `overlap`, `easing`, điểm đầu/cuối, `transform-origin`, `scale`, quỹ đạo | **Trích từ mã nguồn** (CSS/`@keyframes`/JS/GSAP); kiểm chứng lại khi chạy | Với lite hoặc giảm chuyển động, bỏ hoạt ảnh kéo dài, nhảy thẳng về trạng thái đích dễ đọc |
| **3** | **Chất liệu vi mô (`material`)** | Bóng tiếp xúc động, ánh sáng nếp gấp, phản quang nhũ (`foil`), `bumpMap`, vân giấy/vải, độ lún/lắng (`settle`) | **Trích từ CSS/shader/canvas gốc** (ưu tiên giữ tài sản có quyền) | Giữ chất liệu tĩnh (màu, vân, viền, bóng tĩnh); tắt phần dịch chuyển theo chuột/nghiêng (`depth25d`, `foil` động) |
| **4** | **Bố cục & Thành phần (`layout` / `component`)** | Thước năm, tường ảnh ghim, lịch lễ, phiếu hồi âm, dải thẻ lưu trú | **Đọc HTML/CSS layout gốc**, Việt hóa cho tên dài & ảnh thiếu | Giữ cấu trúc đọc được (tường ảnh ghim rơi về lưới tĩnh khi tắt `fx`) |
| **5** | **Hiệu ứng trang trí tùy chọn (`fx` / `ambient`)** | Hoa rơi `.sh-roi`, bụi chạm `.sh-cham`, hạt `.sh-hat`, lời chúc nổi `.sh-loi-noi`, thanh tiến độ `.sh-progress`, tự cuộn filmstrip | Khai báo qua `data.effects`, điều khiển bằng nút `✦` (`html[data-fx="off"]`) | **Tắt hẳn** (`display: none` / dừng `requestAnimationFrame`) |

> Trên mã nguồn engine (`packages/engine/src/base.css`, `runtime.js`), `data.effects = false` / `html[data-fx="off"]` / nút `✦` **chỉ tắt lớp 5 (`fx`) và phần động theo chuột/cuộn của lớp 3–4**, không xoá bỏ lớp 1 (`mechanic`) hay dữ liệu lễ cưới.

---

## Chọn cách làm theo từng phần

Một URL đủ để bắt đầu. Tự nhận diện ý định từ yêu cầu và phần nguồn thực sự có. Một thiệp có thể kết hợp các cách dưới đây. Không yêu cầu chủ dự án điền phiếu hay duyệt từng bước.

- **Tái hiện** khi được giao mẫu cụ thể. Đọc và giữ cả chi tiết nhỏ tạo nên nhịp nguồn. Xác định phần đã khớp trước khi Việt hóa. Đổi hướng mỹ thuật của phần đã có là đề xuất riêng.
- **Mở rộng** khi nguồn thiếu nội dung cần cho khách Việt. Tự thiết kế phần thiếu trong phạm vi sản phẩm. Lần theo cách tác giả đặt chữ, nhóm thông tin, dẫn mắt và kết thúc thao tác. Ví dụ với nguồn chỉ có tờ thư, địa chỉ ngắn có thể nằm dưới ngày ngay trên thư. Nếu có nhiều buổi, thử tờ lịch kèm theo, giữ trục chữ và cách gấp. Không cần thêm một cảnh cho mỗi trường.
- **Sáng tạo** khi chủ dự án chỉ mượn phong cách hoặc nêu ý tưởng. Xác định điều đáng giữ và phần được tự do thay đổi. Có URL thì vẫn đọc nguồn để hiểu chi tiết đó. Chọn trải nghiệm xuyên suốt từ bìa đến kết. Thử thêm hướng khi còn phân vân, kể cả hướng tĩnh.

Khi cần thiết kế, tìm trong [kho](san-xuat/KHO.md) bằng vấn đề của khách rồi xem mẫu gần nhất và mã liên quan. Cân nhắc cả cách giải khác cấu trúc. Chọn theo ảnh thực tế, khả năng đọc, chất liệu và thao tác. Có thể dùng nguyên, biến đổi, tìm thêm nguồn có quyền phù hợp hoặc tự làm. Trong README chỉ cần nêu lựa chọn quan trọng và lý do. Không có chỉ tiêu số phương án, hiệu ứng hay mục kho.

Các skill hỗ trợ theo việc đang làm gồm [ý tưởng](../.agents/skills/wedding-theme-concept/SKILL.md), [mỹ thuật](../.agents/skills/wedding-art-direction/SKILL.md), [chuyển động](../.agents/skills/wedding-motion-design/SKILL.md), [phản biện](../.agents/skills/wedding-quality-review/SKILL.md).

## Quy tắc bắt buộc khi làm hoặc rà mẫu có nguồn

### Từ một URL đến bản chờ duyệt

1. Giữ URL và biến thể, tra STATUS và README để chọn đúng ID, giữ khác biệt đã duyệt. Chạy Source Inspector bên dưới. Đọc HTML, CSS, JS và tài nguyên công khai trước. Xác định đoạn thực sự điều khiển mỗi cảnh, kể cả nhánh mobile. Có tải GSAP chưa chứng minh bìa dùng GSAP.
2. Áp dụng **Reuse → Port → Rebuild** theo [AGENTS.md](../AGENTS.md). Làm cơ chế đặc trưng trước, sau đó đi từ bìa đến kết. Giữ DOM cần thiết, hệ tọa độ, thứ tự lớp, chất liệu, trigger và timeline. Ưu tiên cùng thư viện và cấu hình khi quyền sử dụng cho phép. Kiểm tra [Kho](san-xuat/KHO.md) và engine để tránh viết lại phần tương đương.
3. Kết nối dữ liệu, tách ảnh, chữ và họa tiết. Kiểm tra dấu, tên Việt dài, cảnh thiếu dữ liệu, album theo [phiếu kiểm](san-xuat/NGHIEM-THU.md#phiếu-kiểm), lối tắt và RSVP. Kiểm bản tĩnh, bỏ qua, lite, reduced-motion và tắt ✦.
4. So toàn trình ở 320/390/1440 px theo [mức kiểm chứng](#3-kiểm-chứng-và-bàn-giao). Sửa và thử lại phần bị ảnh hưởng.

Dùng 5 lớp làm danh sách kiểm, không bắt buộc lập bảng trước khi code. Trong README ghi ngắn căn cứ quan trọng (tệp/hàm), phần phải dựng lại và lý do, khác biệt, kết quả và giới hạn. Phân biệt thông số [nguồn], [đo] và [ước lượng] kèm lý do. Nếu bị chặn, tiếp tục phần kiểm được, không tự duyệt. Chỉ lưu ảnh bản Việt trong repo.

### Source Inspector

Chạy từ thư mục gốc với Node 24 và Playwright Chromium (nếu thiếu trình duyệt, chạy `npx playwright install chromium`).

```sh
npm run inspect:source -- "https://xitie.co/demo/?case=2&to=An"
npm run inspect:source -- "https://xitie.co/demo/?case=2&to=An" "--open=#intro" --scroll --screenshots
npm run test:inspector
```

Chỉ dùng URL demo công khai, không đưa token hoặc dữ liệu khách vào lệnh. Agent tự tìm selector mở từ DOM và mã, chỉ dùng `--open` cho thao tác mở an toàn. Mặc định không bấm, không chụp. Sau khi đọc nguồn, chạy lại với thao tác phù hợp để lấy module tải muộn. Kiểm tra trạng thái thực tế sau thao tác. Cuộn tối đa 30 bước mỗi chiều, trang ghim, iframe, kéo đặc biệt hoặc cảnh dài cần kiểm tiếp bằng Playwright/DevTools.

Mỗi lần chạy in đường dẫn tạm ngoài Git. Trong từng thư mục 320/390/1440, đọc `network.json` để nối URL với tệp mã, `index.html.txt` để xem phản hồi gốc, `initial`, `opened`, `scrolled`, `returned` (sau cuộn ngược) để xem DOM, CSS và JSON từng giai đoạn. JSON gồm media query đọc được, SVG, canvas, thư viện toàn cục và tối đa 500 animation trình duyệt quan sát được. Trong JSON, `motionRules` liệt kê tối đa 500 quy tắc CSS đáng xem gồm hover và điều kiện lồng nhau, `omitted` đếm phần vượt giới hạn. `aos` lấy thuộc tính của tối đa 500 phần tử. Đây là manh mối, cần thử hover thật và kiểm tra vị trí `scrollY`. Đọc bundle để xác minh GSAP, WebGL và vòng lặp JS. Xem `issues.json`, lỗi HTTP và stylesheet khác miền trong `unreadable`. Tệp tạm có thể chứa dữ liệu của trang, không commit hoặc phát hành. Agent tiếp tục chuyển mã và kiểm thử.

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

Chạy từ bìa đến kết ở ba khổ, cùng biến thể, có chuyển động. Kiểm tra cả nhánh CSS theo khổ, hover desktop, chạm, cuộn ngược và mở lại nếu có. Chọn mức kiểm theo khả năng sai lệch.

- Với bố cục tĩnh, so trực quan và kiểm tràn. Với CSS hoặc thư viện giữ nguyên, xác minh cấu hình thực thi và quan sát hành vi. Có thể kiểm chung các phần tử cùng cơ chế, chú ý ngoại lệ như độ trễ hay đổi hướng trên mobile.
- Khi chuyển cơ chế, so cùng sự kiện, trạng thái đầu, giữa, cuối và khả năng chạy lại. Với kéo, thử cả hủy và thả. Nếu khác, kiểm trigger, hệ tọa độ, lớp che, easing và thời điểm font hoặc ảnh tải xong.
- Đo sâu phần chưa rõ, còn lệch hoặc phụ thuộc vật lý, shader hay cử chỉ phức tạp. Ghi giới hạn thay vì suy diễn từ ảnh tĩnh. Không cần bảng số cho mọi phần tử.

Xem riêng phần thân và đoạn nối với bìa. Nếu nhận diện chỉ dựa vào màu hoặc họa tiết, xem lại tỷ lệ chữ, nhịp ảnh, vị trí tiện ích và mặc định của helper. Giữ điểm giống có căn cứ từ nguồn hoặc nhu cầu khách. Với phần sáng tạo, so với ý đồ đã chọn và mẫu gần nhất.

Làm theo [AGENTS](../AGENTS.md) và [kiểm bản Việt](san-xuat/NGHIEM-THU.md). Đồng bộ trước khi thử. Dùng `node scripts/tools/theme-review.mjs --capture test-results/review <id>` để soi nhanh ảnh bố cục; kiểm chuyển động trên bản thường. Thử bỏ màu, bìa và `fx`, thay ảnh thường. Khác biệt do dấu, tên dài hoặc nhiều lễ cần lý do. Thiếu đặc điểm bắt buộc hoặc bằng chứng thì chưa đạt.

Thử từ trình tạo tới trang khách, A → B → A, lưu rồi mở lại. Kiểm tra ảnh, thứ tự, màu, tên, giờ, vị trí, phân quyền và dữ liệu riêng. Dùng môi trường thử cô lập cho các luồng ghi. Tách kết quả kỹ thuật, mỹ thuật và thiết bị thật. Cập nhật README tại chỗ và dẫn liên kết từ [STATUS](STATUS.md). Xin duyệt riêng các đề xuất nâng cấp thiết kế.
