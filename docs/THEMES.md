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

**Nguyên tắc gốc: Source-First (Đọc mã nguồn công khai trước → Tái dựng đúng cơ chế → Kiểm chứng runtime & đối chiếu đồng bộ).**

Đọc trực tiếp mã nguồn công khai gửi xuống trình duyệt (HTML/DOM, CSS, `@keyframes`, JS bundle pretty-print, SVG path, shader GLSL, cấu hình thư viện) **nhanh hơn và chính xác hơn rất nhiều** so với nhìn giao diện rồi đoán thông số bằng mắt. Không bỏ qua bước đọc nguồn để tự ước lượng `setTimeout` hay công thức xấp xỉ.

Ưu tiên dựng sát bản đang chạy của nguồn từ bìa đến cuối. Chọn cùng cơ chế và thư viện khi cơ chế đó quyết định cảm giác tương tác (ví dụ: nếu nguồn biến dạng lưới vải trong không gian 3D bằng Three.js thì bản 2D chỉ là phương án dự phòng). Giữ khác biệt đã được duyệt, dữ liệu khách và khả năng truy cập. Đề xuất riêng mọi thay đổi mỹ thuật vượt nguồn. Khi đổi phiên, đọc hàng đợi đang làm trong [STATUS](STATUS.md) và README mẫu trước khi chọn việc tiếp theo.

### Quy trình 4 bước (từ mở đến kết)

1. **Đọc mã nguồn công khai trước (`[nguồn]`).**
   - Dùng DevTools, Playwright hoặc công cụ sẵn có để đọc DOM, CSS, `@keyframes`, JS bundle, SVG, WebGL shader và tài nguyên công khai (chỉ tích hợp mã/tài sản có quyền phù hợp).
   - Xác định **thư viện & cơ chế thực sự điều khiển từng lớp** (một trang tải GSAP chưa chắc nghi thức mở dùng GSAP) — kể cả nhánh riêng cho mobile/desktop.
   - Ưu tiên chứng minh lại cơ chế đặc trưng khiến chủ dự án chọn mẫu trước khi hoàn thiện toàn bộ phần còn lại.
2. **Lập bảng thông số thật và gắn nhãn nguồn gốc.**
   - Với từng thành phần theo 5 lớp trên, ghi rõ: `trigger`, thứ tự, `delay`, `duration`, `overlap`, `easing`, vị trí đầu/cuối, `transform-origin`, `scale`, quỹ đạo, bóng tiếp xúc động, ánh sáng và nhịp lắng.
   - Mọi con số trong README theme gắn nhãn rõ:
     - **`[nguồn]`**: đọc trực tiếp từ HTML/CSS/JS/shader công khai.
     - **`[đo]`**: đo trực tiếp trên runtime (dùng khi nguồn bị obfuscate, tính theo vật lý/WebGL/Canvas/video, hoặc kiểm chứng sau Việt hóa).
     - **`[ước lượng]`**: không đọc được nguồn lẫn không đo trực tiếp (phải nêu lý do).
3. **Chọn công nghệ linh hoạt & tái dựng đúng cơ chế.**
   - Dùng lại `@sayhello/engine`, `standard-kit` và `client/lib.js` (`gsap` + `ScrollTrigger`, `three` + `three-post`, `lenis`) khi đáp ứng tốt.
   - **Không ép cứng “chỉ dùng thư viện có sẵn”:** nếu mẫu gốc dùng thư viện khác (như Lottie, Rive nhẹ, spring physics…) giúp sát trải nghiệm và làm nhanh hơn thì chủ động đề xuất cài/nạp thêm (ưu tiên lazy-load sau bìa, xét giấy phép, dung lượng, hiệu năng Safari iOS/Zalo và fallback khi `lite` / lỗi CDN / mất WebGL). Chỉ tránh tự viết lại thứ đã có sẵn.
   - Để phân biệt rõ từng nhóm biến thể (hoa rơi, hover, click/chạm, mở bìa, album ngang/dọc, chuyển động ảnh), tra cứu [Bản đồ 11 phần và biến thể hiệu ứng trong Kho](san-xuat/KHO.md#bản-đồ-11-phần-của-thiệp-và-biến-thể-hiệu-ứng).
4. **Kiểm chứng runtime & đối chiếu đồng bộ (`[đo]`).**
   - Dùng runtime để **xác minh** bản Việt chạy khớp thông số đã trích từ nguồn — nhất là khi gặp vật lý 3D/Canvas/video, thao tác kéo/chạm (chạm nhanh, kéo chậm, thả dở, cuộn xuôi/ngược, mở lại, cảm ứng thật vs chuột), tên Việt dài và font tiếng Việt.
   - Khi đối chiếu, chạy cùng kích thước và biến thể, đặt mốc `0` tại cùng sự kiện (ví dụ lúc thả tay), kiểm các khung trước/giữa/sau mỗi điểm chuyển pha. Ghi rõ sai lệch lớn nhất nếu có, phần chỉ so bằng mắt, phần còn khác và giới hạn chưa đo (ví dụ Safari iOS/Zalo thật).
   - Ảnh bìa và trang đã mở ở `lite` chỉ đủ kiểm bố cục tĩnh, **chưa đủ** để kết luận cơ chế/chuyển động đạt.
   - Nếu nguồn bị chặn, ghi rõ đoạn chưa đọc/chưa xem và tiếp tục các đoạn còn kiểm được. Chỉ lưu ảnh bản Việt trong repo. Lặp sửa → kiểm lại tới khi hết sai lệch đã xác minh. Không tự xác nhận đạt khi thiếu bằng chứng hoặc thay chủ dự án duyệt.

### Gói thông tin 1 lượt (giảm tối đa vòng prompt)
Khi bắt đầu dựng hoặc sửa một mẫu có nguồn, gom đủ 5 mục trước khi code:
1. URL nguồn + biến thể (`?case=`, `?variant=`) + viewport chuẩn (`390×844`, `1440×900`).
2. Bảng thông số 5 lớp `[nguồn]` (lát cắt dọc cơ chế đinh `bia` + `loi-moi` trước khi làm toàn bộ các cảnh).
3. Chốt ngay thư viện dùng lại từ repo vs **cài/nạp thêm từ ngoài**.
4. Ràng buộc Việt hoá & dữ liệu khuyết (`when` ẩn cảnh thiếu, `Intl.Segmenter('vi')`, `dt` theo giây, chặn chạm xuyên `touchend`).
5. Tiêu chí kiểm chứng `[đo]` (mốc `t = 0`, `320/390/1440`, `0/1/3/8/15` ảnh, `lite`, `reduced-motion`, `data-fx="off"`).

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

Làm theo [AGENTS](../AGENTS.md) và [kiểm bản Việt](san-xuat/NGHIEM-THU.md). Đồng bộ trước khi thử. Dùng `node scripts/tools/theme-review.mjs --capture test-results/review <id>` để soi nhanh ảnh bố cục; kiểm cơ chế/chuyển động theo bước 4 ở trên. Thử bỏ màu, bìa và `fx`, thay ảnh thường. Khác biệt do dấu, tên dài hoặc nhiều lễ cần lý do. Thiếu đặc điểm bắt buộc hoặc bằng chứng thì chưa đạt.

Thử từ trình tạo tới trang khách, A → B → A, lưu rồi mở lại. Kiểm tra ảnh, thứ tự, màu, tên, giờ, vị trí, phân quyền và dữ liệu riêng. Dùng môi trường thử cô lập cho các luồng ghi. Tách kết quả kỹ thuật, mỹ thuật và thiết bị thật. Cập nhật README tại chỗ và dẫn liên kết từ [STATUS](STATUS.md). Xin duyệt riêng các đề xuất nâng cấp thiết kế.
