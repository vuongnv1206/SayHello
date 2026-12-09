# Hệ Thiết kế · SayHello (Card-as-Centerpiece)

## Định hướng remake: hai bộ sưu tập và ảnh tràn khung

Theo yêu cầu mới của chủ dự án, mẫu **Thanh lịch** và mẫu **Đặc sắc** cùng có chỗ trong danh mục. Tên bộ sưu tập và phân bổ từng mẫu là đề xuất triển khai ở [TASKS.md](TASKS.md), chưa phải thay đổi metadata hoặc giá đã phát hành.

| Nhánh | Trọng tâm đánh giá | Điểm nhấn phù hợp |
|---|---|---|
| Thanh lịch | Ảnh cưới phong phú, kiểu chữ, chất liệu, trang trí được trau chuốt, lịch rõ ràng | Album và trình xem đầy đủ; chuyển cảnh, hover/tilt, phản hồi chạm, cánh hoa theo tông màu; ảnh tràn khung có chọn lọc |
| Đặc sắc | Bố cục, chất liệu và tương tác có dấu ấn riêng, ảnh cưới và thông tin vẫn dẫn dắt | Cùng sàn tính năng với Thanh lịch; có thể thêm chiều sâu/nghi thức mở và chuyển động phong phú hơn, luôn có mở nhanh |

Cả hai dùng cùng chuẩn chữ, tương phản, dữ liệu, biểu mẫu và ảnh người mua. **Thanh lịch không phải đơn giản/rút gọn:** vẫn phải đầy đặn, nhiều ảnh, album và trình xem ảnh, animation và tương tác tinh tế như 22 mẫu đầu. Đỏ truyền thống cũng có thể thanh lịch.

**Điều chỉnh theo góp ý chủ dự án 07/12/2026:** tông màu, ảnh, chất liệu và chuyển động tạo phong cách; không bắt buộc dựng câu chuyện liên quan đến tên mẫu ở cả hai nhánh. Nội dung kể chuyện chỉ xuất hiện khi cặp đôi cung cấp, không tự viết chuyện uống trà/đi biển/cà phê để lấp chỗ. Yêu cầu này thay thế các ràng buộc mạch chuyện bắt buộc trong kế hoạch remake cũ và hướng dẫn HOC-THIET-KE. Học đủ album/trình xem của 22 mẫu đầu rồi sáng tạo thêm cách trình bày, không cắt tính năng để tạo vẻ thanh lịch.

**Đồng bộ bộ hành vi đã duyệt:** remake dùng trực tiếp `renderDocument()` + `client/runtime.js`; album/trình xem dùng `client/photos.js` và `base.css`, hoa rơi dùng `ambient()`, chuột/chạm/va chạm dùng `touchFx()` qua runtime, hover dùng `hoverFx()`, chuyển động cuộn dùng `reveal()`/`perform()`. Không tự viết một bộ tương đương cho prototype hoặc sao chép các module thành bản riêng. Sáng tạo ở bố cục, phối màu/chất liệu và phối các helper/hook đã có. Thay đổi hành vi dùng chung phải làm trong engine và kiểm thử ảnh hưởng tới 22 mẫu, không để một mẫu có viewer/công tắc hiệu ứng lệch khỏi phần còn lại.

### Chuẩn nội dung và mức nâng cấp thiết kế

Chủ dự án xác nhận [Tháng Trắng](https://thiepcuoithangtrang.web.app/) là mốc phù hợp về **nội dung và luồng đọc**. Đối chiếu các nhóm nội dung: bìa/lời mời, hai họ và cặp đôi, ngày giờ/các buổi lễ, địa điểm/bản đồ, lịch/đếm ngược, ảnh lớn rải trong trang, album/trình xem, hồi âm, lời chúc, mừng cưới và phần kết cảm ơn. Số ảnh và số buổi lễ phụ thuộc dữ liệu cặp đôi; câu chuyện chỉ có khi được cung cấp. Không đưa tên, ảnh hay tài khoản thật từ trang tham khảo vào mã mẫu.

Thiết kế remake phải nâng mức hoàn thiện so với mốc tham khảo: bố cục ảnh và hệ chữ riêng, phối màu có nhịp sáng/đậm, vật liệu và mép khung có chiều sâu, trang trí được vẽ/chọn có chủ đích, chuyển cảnh liền mạch bằng engine chung. Không coi việc đổi màu hay thêm hạt là đủ khác biệt. Giữ đầy đủ nội dung và chức năng khi chuyển giữa Thanh lịch/Đặc sắc.

Ảnh demo AI không được tạo người trông như người thật. Dùng tĩnh vật, không gian cưới hoặc tranh minh hoạ cách điệu rõ ràng; ảnh thật của cặp đôi do chính họ tải lên hoặc do chủ dự án cung cấp và duyệt.

Hai hướng đang thử: **Hỷ Đỏ** dùng gấm đỏ trầm, nét hoa ép kim và khung chân dung nổi; **Ấm Trà** dùng ngọc sâu, giấy cotton nhiều lớp và khung ảnh vòm. Ảnh, lời mời và lịch luôn rõ; phong bao quà mừng và album vẫn cùng cơ chế đã duyệt.

### Pattern ảnh nhân vật tràn khung

Ý tưởng chủ dự án đề xuất: chủ thể có thể nhô đầu/vai/tà váy khỏi viền ảnh, gần hiệu ứng chiều sâu tách lớp trên hình nền iPhone. Dùng ở **1–2 cảnh có chủ đích** như ảnh đôi mở đầu hoặc chân dung; không áp vào mọi ảnh và không là tính năng riêng của gói cao hơn.

- **Lớp nền:** ảnh gốc trong một khung có crop và bo góc riêng. **Lớp chủ thể:** PNG/WebP trong suốt đặt bên ngoài phần bị clip. Có thể thêm viền khung ở phía trước khi cần, nhưng không lặp bóng/viền lên người.
- Hai lớp dùng cùng hệ toạ độ, tỉ lệ và điểm neo; kiểm tra ảnh ngang/đứng, tóc/váy, ảnh chỉ một người và hai người. Tận dụng `imgPair()` cùng các slot cutout hiện có trước khi đề xuất helper mới.
- Lớp người trang trí dùng `pointer-events: none`; chỉ một ảnh có mô tả truy cập, lớp lặp đặt `alt=""` và `aria-hidden="true"`. Không cản bàn phím, thao tác chạm, tên/ngày, CTA hoặc hộp thông tin nhanh.
- Cho phép nhìn thấy người vượt viền nhưng không làm trang tràn ngang tại 320px. Kiểm tra viền tách nền, tóc bị cắt, bóng kép, mặt bị che và khoảng trống dưới chân; không dùng một toạ độ cố định cho mọi ảnh.
- Parallax/tilt chỉ là tuỳ chọn nhẹ. `?tier=lite` và `prefers-reduced-motion` tắt chuyển động nhưng giữ bố cục tách lớp tĩnh nếu cutout phù hợp.
- Không có cutout thì dùng ảnh thường trong khung, không hiện hình minh hoạ người khác và không hứa tự động tách nền. Quy trình hiện tại nhận ảnh trong suốt do người dùng chuẩn bị; tự động tách nền nằm ngoài kế hoạch remake này.
- Prototype đầu tiên thử pattern trên Hỷ Đỏ hoặc Áo Dài; chỉ nhân rộng sau khi soi ảnh thật ở 320/390/1440px và thử cả trường hợp không có cutout.

Các thay đổi trên là định hướng thiết kế và tiêu chí nghiệm thu; chưa sửa mã renderer, uploader hay schema trong bước lập kế hoạch.

Chuẩn thiết kế chung cho mọi mẫu thiệp trên `@sayhello/engine` (`packages/engine/`) và giao diện web (`apps/web/`).

---

## 1. Luận điểm thiết kế cốt lõi: `Layout × Topic × Moment`

1. **Tấm thiệp là nhân vật chính (Card-as-Centerpiece):** Mọi trải nghiệm bắt đầu và xoay quanh một tấm thiệp cưới có chất liệu rõ ràng (cổng son thếp vàng, khăn voan ren, tráp ăn hỏi, phong bì niêm sáp, đầm sen, sơn mài, đèn kéo quân, sách giấy cắt nổi...). Ảnh cặp đôi và thông tin lễ là trọng tâm; kỹ thuật CSS/Canvas/WebGL chỉ phục vụ chất liệu bề mặt, chiều sâu và nghi thức mở thiệp, không làm mờ hay che mất thông tin cưới.
2. **Ba trục tách bạch:**
   - **Layout (`layoutSpec`):** Khung kiến trúc và cách khách đi qua thiệp (`scroll`, `folio`, `split`, `custom`, `lookbook`, `deck`, `pager`, `stage`, `hub`, `chat` trong `packages/engine/src/define-theme.js`).
   - **Topic / Palette (`topics[]` / `palettes[]`):** Bộ không khí thẩm mỹ gồm bảng màu CSS `--sh-*`, cặp font hỗ trợ `vietnamese`, chất liệu và `swatch`. Mỗi mẫu hiện có **3 bảng màu/chủ đề** đặc trưng, chuyển đổi qua `/demo/[theme]/[topic]/` hoặc `?topic=<id>`.
   - **Signature Moment (`moment`):** Đúng **1 khoảnh khắc mở thiệp chữ ký có tên** gắn với vật lý thật (ví dụ: kéo khăn mở tráp, bẻ dấu sáp mở thư, đánh thức đoá sen, mở cổng son thếp vàng, tháo nơ rót tháp ly, vén voan cưới, vuốt đèn kéo quân, mài sơn mài, lật sách giấy nổi...).
3. **Giao diện Web & Cổng cặp đôi (`apps/web/`):**
   - Dùng bảng màu tối ấm đồng nhất trên trang chủ `/` và toàn bộ trang cặp đôi (`/dang-nhap/`, `/tao-thiep/`, `/quan-ly/`, `/quan-ly/[slug]/`): nền `#14110F`, chữ kem ngà `#F4EDE1`, chữ phụ `#C9BCA6` / `#A89B86`, nhấn vàng champagne `#D9A86C`, điểm quầng ánh sáng ấm `.trang-chu`.
   - Font chữ web: `Cormorant Garamond` cho tiêu đề lớn + `Be Vietnam Pro` cho điều khiển và biểu mẫu (đều nạp subset `vietnamese`).
   - Hệ thành phần dùng chung ở `apps/web/src/components/couple-styles.ts` và `couple-ui.tsx`: thanh điều hướng cố định `sticky` kính mờ, thẻ có chiều sâu nhẹ, nhóm ô nhập `field` / `fieldGroup` có focus ring vàng, công tắc gạt tuỳ chỉnh và nút chọn nhanh.
   - Trang chủ `/` đặt khung điện thoại chạy thiệp thật kèm thanh thử tên + lịch chọn ngày cưới tuỳ chỉnh (`showcase.tsx`), liên kết trực tiếp từng chủ đề và bản nhẹ `?tier=lite`.

---

## 2. Hợp đồng Token CSS của Thiệp (`packages/engine/src/base.css`)

Toàn bộ bộ chọn mặc định trong `packages/engine/src/base.css` nằm trong `:where()` (độ ưu tiên `0`) để từng mẫu và từng `topic` ghi đè sạch sẽ mà không cần `!important` (ngoại trừ `.sh-gate[hidden]` và `[data-ev][hidden]` để bảo đảm trạng thái ẩn DOM tuyệt đối).

| Token (`:where(:root)`) | Giá trị mặc định (`base.css`) | Vai trò |
|---|---|---|
| `--sh-bg` | `#111` | Nền tổng thể ngoài tấm thiệp / trang |
| `--sh-surface` | `#1c1814` | Mặt giấy / nền thẻ chính |
| `--sh-ink` | `#f4ede1` | Màu chữ chính (bắt buộc tương phản `>= 4.5:1` trên `--sh-bg` / `--sh-surface`) |
| `--sh-muted` | `color-mix(in srgb, var(--sh-ink) 68%, transparent)` | Chữ phụ, chú thích |
| `--sh-accent` | `#e8a33d` | Màu nhấn nút chính, dấu triện, focus ring |
| `--sh-accent-ink` | `#1a1208` | Màu chữ trên nút `--sh-accent` |
| `--sh-foil` | `#d4b06a` | Ánh nhũ kim / đường chỉ son / viền trang trí |
| `--sh-soft` | `rgba(255,255,255,.18)` | Đường kẻ `hairline`, viền ô nhập liệu |
| `--sh-panel` | `var(--sh-surface)` | Nền hộp nổi `#sh-quick`, `.sh-group-note`, nút nhạc, nút ✦ |
| `--sh-font-display` | `'Cormorant Garamond', Georgia, serif` | Font tiêu đề / tên cặp đôi |
| `--sh-font-body` | `'Be Vietnam Pro', system-ui, sans-serif` | Font thân bài & biểu mẫu |
| `--sh-font-mono` | `'Space Mono', ui-monospace, monospace` | Font mã / giờ `tabular-nums` (luôn `>= 13px`) |
| `--sh-radius` | `14px` | Bo góc cơ sở cho thành phần UI |
| `--sh-ease-tactile` | `cubic-bezier(0.22, 1, 0.36, 1)` | Đường cong gia tốc xúc giác chuẩn |
| `--sh-ease` | `var(--sh-ease-tactile)` | Alias đường cong chuẩn |
| `--sh-dur-ui` | `240ms` | Thời lượng phản hồi điều khiển (`<= 280ms`) |

---

## 3. Chuẩn Chữ tiếng Việt & Giọng văn Hai Thanh điệu

1. **Sàn kích thước chữ bắt buộc (`packages/engine/src/base.css`):**
   - Thân văn bản (`body.sh`, `<p>`, `<input>`): **`font-size: max(16px, 1rem)`** (đồng thời ngăn iOS Safari tự zoom khi chạm ô nhập).
   - Chữ nhỏ / nhãn UI / đơn vị đếm ngược (`small`, nhãn phụ): **`>= 13px`** (`font-size: max(13px, 1em)`). Không dùng nhãn `10px–12px` có dấu chồng tiếng Việt.
2. **Bắt buộc bộ ký tự `vietnamese` trên Google Fonts:** Chỉ dùng các font hỗ trợ đầy đủ dấu tiếng Việt (ví dụ: `Be Vietnam Pro`, `Cormorant Garamond`, `Newsreader`, `Playfair Display`, `Bricolage Grotesque`, `Lora`, `Fraunces`, `Spectral`, `Space Mono`, `Dancing Script`, `Great Vibes`, `Charm`, `Alex Brush`, `Ephesis`). Kiểm tra kỹ trước khi thêm font mới.
3. **Tách chữ an toàn:** Luôn tách ký tự qua `splitText()` (`Intl.Segmenter`) trong `packages/engine/src/html.js`, không dùng `[...str]` kẻo vỡ dấu thanh.
4. **Hai thanh điệu (`packages/engine/src/voice.js`):**
   - `trang-trong`: Xưng hô lễ nghi với hai họ, người lớn tuổi (*"Trân trọng kính mời"*, *"Quý khách / chúng tôi"*) — mặc định của 24 mẫu hiện hành.
   - `than-mat`: Ấm áp, tự nhiên với bạn bè (*"Mời [Tên] tới chung vui"*, *"bạn / chúng mình"*) — cặp đôi có thể chọn khi tạo/sửa thiệp (`invite.voice` ghi đè `theme.voice`).

---

## 4. SLA Mở Bìa, Chuyển động & Khả năng Tiếp cận

1. **Thời gian mở bìa (`gateMs`):** Hạn mức tối đa **`<= 900ms`**, mục tiêu **`450–700ms`**. Nghi thức mở dài chỉ được dùng khi khách tự kích hoạt (`data-ritual`) và bắt buộc có nút `data-skip` thấy ngay trên màn đầu, mở trong `<= 900ms`. Bìa hỗ trợ mở bằng chạm/bấm (`data-open`) và kéo tay (`dragOpen`).
2. **Chuyển động:** Được khuyến khích khi làm thiệp sống động (chủ dự án gỡ các luật cấm ngày 01/12/2026): hoa/hạt rơi (`ambient()`), hiệu ứng theo chuột và chạm (`touchFx()`), hiệu ứng vào cảnh lặp lại mỗi lần cuộn (`reveal()`) và lớp diễn thứ hai (`perform()`).
   - Khách có nút **✦** bật/tắt hoa rơi và hiệu ứng chạm ngay trên thiệp.
   - Cặp đôi có công tắc tắt hiệu ứng mặc định (`content.effects = false`) trong `/tao-thiep/`.
   - Máy yếu (`?tier=lite`) và người dùng bật `prefers-reduced-motion` nhận bản đứng yên hoàn toàn, vẫn đọc và thao tác đủ 100% nội dung.
3. **Tương tác & Bố cục đáp ứng (`320×568`, `390×844`, `1440×900`):**
   - Vùng chạm tối thiểu `44×44px` (`48px` cho nút `.sh-btn` và ô nhập), hỗ trợ `:focus-visible`, `touch-action: manipulation`.
   - Không tràn ngang (`overflow-x: clip`, `docOverflow === 0` ngay cả ở `320px`).
   - Hỗ trợ đầy đủ cả chế độ xoay ngang trên điện thoại (không bị cắt bìa hoặc kẹt cuộn).

---

## 5. Cổng Hiệu quả H1–H7 & Phép thử Chống Khuôn mẫu

Mọi mẫu thiệp mới phải vượt qua **cổng hiệu quả H1–H7** trước khi chấm điểm sáng tạo, và vượt qua **hai phép thử tổng**:

- **H1 — Năm giây đầu:** Tên hai người, ngày dương (và âm), địa điểm và đường dẫn xác nhận RSVP phải tiếp cận được trong `<= 5s`.
- **H2 — Tôn trọng ảnh cưới:** Ảnh hiển thị rõ nét, mỗi ảnh một chỗ (không ghép lưới, không dải ảnh nhỏ), không phủ lớp làm bệt màu da/váy cưới, xem hết được bằng thao tác quen thuộc.
- **H3 — Không phải học cách dùng:** Cử chỉ chữ ký (kéo khăn, bẻ sáp, vuốt đèn, mài sơn, lật bìa) phải tự giải thích bằng hình và luôn có nút bấm/chạm mở hoặc bỏ qua chuẩn.
- **H4 — Trả lời thuận tiện:** Nút xác nhận RSVP tới được từ bất cứ đâu (qua nút trực tiếp hoặc `#sh-quick`); form gọn, rõ ràng.
- **H5 — Chữ đọc rõ:** Thân `>= 16px`, nhãn `>= 13px`, tương phản `>= 4.5:1` trên nền đặc hoặc có lớp lót. Thông tin bắt buộc nằm trong DOM HTML, không giấu độc quyền trong `<canvas>`.
- **H6 — Nhẹ trên Zalo WebView:** Ảnh JPEG/WebP nén nhẹ, thư viện nặng nạp sau khi mở bìa qua `ctx.lib()`, hoạt động mượt ở `390×844` và có phương án dự phòng `webglcontextlost` / không có WebGL phần cứng.
- **H7 — Khác biệt cấu trúc:** Mỗi mẫu mới phải khác các mẫu còn lại ở chất liệu, khoảnh khắc chữ ký và nhịp trình bày.
- **Phép thử Bịt logo & Hai giây:** Đặt 3 mẫu cạnh nhau ở chế độ đen trắng làm mờ nhẹ vẫn phân biệt được nhờ bố cục và chất liệu chứ không chỉ đổi màu.

*(Danh mục chi tiết 24 mẫu hiện hành, bộ lọc chống sến và rubric nhị phân 4 tiêu chí xem tại `docs/TEMPLATES-AND-TOPICS.md`.)*

## Phân loại sản phẩm theo nguồn và chất lượng

| Bộ | Nguồn thực hiện | Thư mục chính | Giá | Trạng thái |
|---|---|---|---|---|
| Cao cấp | Claude, 22 mẫu chủ dự án đã duyệt | `packages/themes/` | `premium` → `PRICE_PER_PREMIUM_INVITE` | Giữ bộ 22 mẫu gốc |
| Tiêu chuẩn | Codex / Antigravity, 3 mẫu đang hoàn thiện | `packages/themes-standard/` | `basic` → `PRICE_PER_INVITE` | Không gộp với bộ Claude; cần hoàn thiện ảnh và kiểm tra tích hợp |
| Đang làm | Các mẫu chưa đạt | `packages/themes-wip/` | Không niêm yết | Không quét vào danh mục bán |

Quyết định chủ dự án (08/12): 22 mẫu Claude là bộ Cao cấp đã duyệt. Mẫu Codex/Antigravity ở thư mục riêng và giá thấp hơn. Không suy giá từ phong cách Thanh lịch/Đặc sắc. Chọn ảnh theo nội dung cưới, cùng tông; không tái sử dụng ảnh tuỳ tiện để đủ số lượng. Thiếu bộ phù hợp thì tạo bộ mới nhất quán.

**Làm rõ từ chủ dự án:** 22 mẫu Claude ở hạng cao cấp vì đẹp và hoàn thiện hơn, không phải vì tác giả hay thư mục. Các mẫu còn lại hiện ở hạng tiêu chuẩn vì chưa đạt mức đó. Thay đổi hạng sau khi nâng cấp phải dựa trên chất lượng thực tế và được chủ dự án duyệt. Không tự đổi giá theo thao tác chuyển thư mục.
