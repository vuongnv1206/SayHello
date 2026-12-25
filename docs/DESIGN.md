# Hệ Thiết kế · SayHello (Card-as-Centerpiece)

**Ảnh demo và ảnh thử** — Cấm dùng ảnh người do AI tạo hoặc chỉnh sinh trông như ảnh chụp người thật, kể cả fixture nội bộ, ảnh chụp màn hình và video bàn giao. Dùng ảnh thật có quyền sử dụng hoặc minh họa cách điệu rõ là tranh. Khi cần thử tỷ lệ hay bố cục, ưu tiên hình tĩnh vật hoặc khung giữ chỗ. Bộ Giấy Ngà đã bị loại, không khôi phục.

Đọc [hồ sơ Grill me từ góc nhìn người mua](GOC-NHIN-NGUOI-MUA.md) để đối chiếu lý do chọn mẫu, tám hiệu ứng, sáu phần nội dung và tiêu chí trả thêm trước khi phân hạng.

## Chuẩn hiện hành về phân hạng và nhịp đọc

Xem [Album, thư viện ảnh và phân hạng](ALBUM-VA-PHAN-HANG.md). VIP được phép tối giản khi thiết kế và trải nghiệm vượt Premium. Thử Giờ Lành theo ba hạng trong máy chủ review. Chưa duyệt phát hành, chưa thay giá hay danh mục.

Chuẩn thiết kế chung cho mọi mẫu thiệp trên `@sayhello/engine` (`packages/engine/`) và giao diện web (`apps/web/`).

---

## 1. Luận điểm thiết kế cốt lõi: `Layout × Topic × Moment`

1. **Tấm thiệp là nhân vật chính (*Card-as-Centerpiece*):** Mọi trải nghiệm xoay quanh một tấm thiệp cưới có chất liệu rõ ràng (giấy cotton, sơn mài, lụa, ren voan, dấu sáp, mâm quả, cửa trăng thếp vàng...). Ảnh cặp đôi và thông tin lễ là trọng tâm; kỹ thuật CSS/Canvas/WebGL chỉ phục vụ chất liệu, chiều sâu và nghi thức mở thiệp, không làm mờ hay che mất thông tin cưới.
2. **Ba trục tách bạch:**
   - **Layout (`layoutSpec`):** Kiến trúc bố cục (`scroll`, `folio`, `split`, `custom`, `lookbook`, `deck`, `pager`, `stage`, `hub`, `chat` trong `packages/engine/src/define-theme.js`).
   - **Topic / Palette (`topics[]` / `palettes[]`):** Bộ không khí thẩm mỹ gồm biến `--sh-*`, cặp font hỗ trợ `vietnamese`, chất liệu và `swatch`.
   - **Mở thiệp.** Mở theo nhịp nguồn, phản hồi ngay. Nghi thức dài có nút data-skip dễ thấy để vào ngay.
3. **Đồng bộ bộ máy chung:** Mọi mẫu dùng trực tiếp `renderDocument()` + `client/runtime.js`; album/viewer dùng `client/photos.js`, hoa rơi dùng `ambient()`, chạm dùng `touchFx()`, hover dùng `hoverFx()`, cuộn dùng `reveal()`/`perform()`. Không tự viết bộ hành vi tương đương.
4. **Giao diện Web, Cổng cặp đôi & Quản trị (`apps/web/`):**
   - **Trang chủ (`/`, phạm vi `.trang-chu` trong `apps/web/src/app/globals.css`):** tông **Xanh Ô-liu Trầm** — Light nền giấy ngà `#F6F5F1`, mực `#22271F`, nhấn `#3F4D3A`; Dark nền `#141713`, kem `#F1EFE8`, nhấn `#A8BC9B`; nút/chip biên tập bo viên thuốc (`rounded-full`).
   - **Cổng cặp đôi & Quản trị (`/tao-thiep/`, `/quan-ly/`, `/admin/`):** **Giấy Bông Ấm (Light)** (`#F8F4EC`, mực `#1F1915`, nhấn đỏ son `#8F2432`) và **Đêm Tiệc Ấm (Dark)** (`#14110F`, kem ngà `#F5EFE4`, nhấn vàng champagne `#DCA969`).
   - Định nghĩa chuẩn 5 lớp (`cơ chế`, `chuyển động`, `chất liệu vi mô`, `bố cục/thành phần`, `trang trí tùy chọn fx`): xem nguồn chính tại [THEMES.md](THEMES.md#định-nghĩa-chuẩn-5-lớp-tránh-hiểu-nhầm-từ-hiệu-ứng).
   - Font web: `Cormorant Garamond` (tiêu đề) + `Be Vietnam Pro` (điều khiển & biểu mẫu), có subset `vietnamese`.
   - Thành phần dùng chung ở `apps/web/src/components/ui/` (`couple-ui.tsx`, `couple-styles.ts`, `form-controls.tsx`, `date-picker.tsx`).
   - **Không dùng control mặc định thô của trình duyệt/hệ điều hành — chuẩn `radix-ui`:** cấm để lộ `<select>` mở menu native của OS, `<input type="date" | "datetime-local">`, `<input type="range">` thanh trượt mặc định, `<input type="file">` nút mặc định của trình duyệt, `<input type="checkbox" | "radio">` hộp tích mặc định, dấu tam giác mặc định của `<details>/<summary>` hay nút xoá mặc định của `<input type="search">`. Dùng **`radix-ui`** làm bộ headless UI primitives chuẩn (`Select`, `Slider`, `Checkbox`, `Switch`, `Popover`, `Dialog`...) bọc tại `apps/web/src/components/ui/` và phủ Design Token Light/Dark của SayHello thay vì tự viết tay logic định vị menu/trap focus rời rạc; đảm bảo điều hướng bàn phím, `aria-*`, `focus-visible`, không cắt mép và chữ `>= 13px`.

---

## 2. Phân hạng bộ cũ (tham khảo, xem [quy định hiện hành](ALBUM-VA-PHAN-HANG.md))

| Hạng | `theme.tier` | Chuẩn nghiệm thu |
|---|---|---|
| **Standard** | `basic` | Bìa, lời mời, gia đình, lịch, địa điểm, album, hồi âm và cảm ơn đồng nhất tinh thần. Chữ Việt đủ dấu, dùng được với ảnh thường, người lớn tuổi dễ tìm giờ và đường đi. Chuyển động nhẹ; bản tĩnh hoàn chỉnh. |
| **Premium** | `premium` | Đạt Standard, có bộ tài sản riêng, cách mở nhận ra được và ít nhất hai phần thân do chủ đề quyết định. |
| **Signature / VIP** | `signature` | Vượt rõ Premium trên cùng dữ liệu từ mở đến kết. Có storyboard và bản giảm chuyển động. Có thể đạt bằng bố cục, chữ và biên tập ảnh tối giản, không bắt buộc chuyển cảnh riêng hay tương tác độc quyền. Truy cập lịch và RSVP trực tiếp. |

*(Thư mục hoặc tác giả chỉ phản ánh nguồn mã; giá được đọc từ `theme.tier` trong registry.)*

---

## 3. Hợp đồng Token CSS (`packages/engine/src/base.css`)

Toàn bộ bộ chọn mặc định nằm trong `:where()` (độ ưu tiên `0`) để từng mẫu và topic ghi đè sạch sẽ.

| Token (`:where(:root)`) | Mặc định | Vai trò |
|---|---|---|
| `--sh-bg` | `#111` | Nền tổng thể ngoài tấm thiệp |
| `--sh-surface` | `#1c1814` | Mặt giấy / nền thẻ chính |
| `--sh-ink` | `#f4ede1` | Màu chữ chính (tương phản `>= 4.5:1`) |
| `--sh-muted` | `color-mix(in srgb, var(--sh-ink) 68%, transparent)` | Chữ phụ, chú thích |
| `--sh-accent` | `#e8a33d` | Màu nhấn nút chính, dấu triện, focus ring |
| `--sh-accent-ink` | `#1a1208` | Màu chữ trên nút `--sh-accent` |
| `--sh-foil` | `#d4b06a` | Ánh nhũ kim / viền mảnh trang trí |
| `--sh-soft` | `rgba(255,255,255,.18)` | Đường kẻ `hairline`, viền ô nhập liệu |
| `--sh-panel` | `var(--sh-surface)` | Nền hộp nổi `#sh-quick`, `.sh-group-note`, nút nhạc, nút `✦` |
| `--sh-font-display` | `'Cormorant Garamond', Georgia, serif` | Font tiêu đề / tên cặp đôi |
| `--sh-font-body` | `'Be Vietnam Pro', system-ui, sans-serif` | Font thân bài & biểu mẫu |
| `--sh-font-mono` | `'Space Mono', ui-monospace, monospace` | Font mã / giờ `tabular-nums` (`>= 13px`) |
| `--sh-radius` | `14px` | Bo góc cơ sở |
| `--sh-ease-tactile` | `cubic-bezier(0.22, 1, 0.36, 1)` | Đường cong gia tốc xúc giác chuẩn |
| `--sh-dur-ui` | `240ms` | Thời lượng phản hồi điều khiển (`<= 280ms`) |

---

## 4. Chuẩn chữ tiếng Việt & Giọng văn

- **Sàn chữ bắt buộc:** thân bài (`body.sh`, `<p>`, `<input>`) **`>= 16px`**; nhãn nhỏ / đơn vị đếm ngược **`>= 13px`**.
- **Subset `vietnamese`:** chỉ dùng font hỗ trợ đầy đủ dấu tiếng Việt (`Be Vietnam Pro`, `Cormorant Garamond`, `Newsreader`, `Playfair Display`, `Lora`, `Fraunces`, `Spectral`, `Space Mono`...).
- **Tách chữ an toàn:** luôn dùng `splitText()` (`Intl.Segmenter`) trong `packages/engine/src/html.js`.
- **Hai thanh điệu (`voice.js`):** `trang-trong` (lễ nghi với hai họ, mặc định) và `than-mat` (ấm áp với bạn bè, cặp đôi có thể chọn khi tạo/sửa thiệp).

---

## 5. Bộ lọc Anti-Cringe & Thủ công mỹ thuật

**ImageGen chỉ phụ trợ.** Trước khi vẽ trang trí, đặt tên, ảnh đôi, lời mời và giờ lễ lên nền giấy đơn giản. Duyệt bằng ba câu hỏi của người mua. Thiệp có thể hiện đúng đám cưới của hai đứa mình? Ảnh của mình lên thiệp có đẹp? Mình có tự hào khi gửi cho người thân? Áp dụng từ bìa đến kỷ vật ở mọi hạng. Chỉ dùng minh họa rời khi có vai trò rõ. Không giao cả bố cục cho ImageGen hay dùng cảnh AI phủ trang giành sự chú ý với người trong ảnh.

- **Thử bỏ nền.** Che tranh, hoa, nhũ và bóng. Kiểm lại thứ tự đọc, tỷ lệ tên và ảnh, cách tìm đúng buổi. Nếu mất hết bản sắc thì sửa bố cục trước khi thêm tranh.
- **Thử thay ảnh.** So cùng bố cục với ảnh ngang, dọc, sáng, tối, ảnh thường khác tông demo và chỉ một ảnh. Kiểm cả bìa, thân, kết, kỷ vật. Không yêu cầu khách tách nền, nhuộm ảnh hay chọn trang phục khớp màu tranh.
- **Thử thêm lại từng chi tiết.** So cùng ảnh khi có và không có chi tiết đó. Giữ khi nó dẫn mắt về đôi cưới, làm rõ buổi lễ hoặc giúp chuyển đoạn. Nếu nhớ phong cảnh trước người được mời cưới, bỏ lớp gây nhiễu.

*(Hợp nhất từ `HOC-THIET-KE.md`, `ANTI-CRINGE.md`, `DESIGN-STANDARDS.md`.)*

- **Bố cục không phụ thuộc trang trí:** thử che hoa, ánh kim và bóng — nếu không còn phân cấp chữ thì sửa bố cục. Tránh dãy thẻ bo góc kiểu dashboard.
- **Vật liệu thật, không đồ chơi:** vật chính dùng tranh vẽ/tĩnh vật chất liệu cao (`art/*.webp`) hoặc SVG/Canvas có phối cảnh và ánh sáng nhất quán; không vẽ đồ vật thô bằng vài khối CSS.
- **Xen nhịp sáng ↔ đậm:** xen các tấm nền đậm (màu trầm chữ nhũ vàng) với tấm nền sáng (giấy kem chữ mực đậm) để có chiều sâu.
- **Liền mạch bìa vào trong:** bìa và màn đầu dùng cùng chất liệu/nền; tận dụng `noiCanh()` khi chuyển cảnh.
- **Ngôn từ tự nhiên:** đọc như gửi ông bà và đồng nghiệp. Bỏ câu ngôn tình, chữ Anh trang trí (`SAVE THE DATE`, `HI-FI STEREO`), emoji và kỷ niệm tự bịa.
- **Chế độ tĩnh hoàn chỉnh:** tắt hiệu ứng vẫn đủ thông tin và giữ bản sắc. Không intro ép chờ, không trò chơi bắt buộc.
- **Không dùng AI giả người thật:** ảnh demo chỉ dùng tĩnh vật, không gian hoặc tranh minh hoạ cách điệu.
- **Pattern ảnh tràn khung (tuỳ chọn 1–2 cảnh):** ảnh nền trong khung + cutout PNG/WebP đặt ngoài clip, `pointer-events: none`, `alt=""`, không tràn ngang `320px`, không có cutout thì tự rơi về ảnh thường.

---

## 6. Cổng chất lượng & Nghiệm thu (Quality Gates)

### 6.1. Cổng hiệu quả H1–H7
- **H1 — Truy cập nhanh.** Giữ lối truy cập nhanh giờ, địa điểm, bản đồ và RSVP khi có. Bìa theo trình tự nguồn.
- **H2 — Tôn trọng ảnh cưới:** mỗi ảnh một chỗ, không che mặt, xem hết dễ dàng.
- **H3 — Không phải học cách dùng:** cử chỉ mở tự giải thích và luôn có nút bấm/chạm `data-open` (+ `data-skip` với nghi thức dài).
- **H4 — Trả lời thuận tiện:** RSVP truy cập nhanh qua nút trực tiếp hoặc `#sh-quick`.
- **H5 — Chữ đọc rõ:** tương phản WCAG AA `>= 4.5:1`, thân `>= 16px`, nhãn `>= 13px`, thông tin chính nằm trong DOM HTML.
- **H6 — Nhẹ trên trình duyệt di động và WebView:** ảnh WebP/JPEG nén nhẹ, thư viện nặng nạp qua `ctx.lib()`, dự phòng `webglcontextlost`.
- **H7 — Khác biệt cấu trúc:** che tên mẫu, chuyển đen trắng và bỏ bìa vẫn phân biệt được từng mẫu.

### 6.2. Kiểm tra trước khi duyệt phát hành
- Chấm thang 100 điểm: Mỹ thuật `/20`, Bố cục & chữ `/15`, Bản sắc `/15`, Hợp lễ cưới `/10`, Xuyên suốt `/10`, Thay ảnh `/10`, Chuyển động `/10`, Dễ dùng `/5`, Hiệu năng & tương thích `/5`. Ngưỡng: Standard **85**, Premium **90**, VIP **95**.
- Tự soi ảnh chụp ở `320×568`, `390×844` và `1440×900` (cả bản thường lẫn `?tier=lite` / `prefers-reduced-motion`):
  - Thử dữ liệu khó: tên Việt và địa chỉ dài, một/nhiều lễ, nhà gái trước, thiếu gia đình/tài khoản, album 0/1/nhiều ảnh, ảnh ngang/dọc, báo hỷ.
  - Kiểm tra thao tác album (chọn, vuốt, phóng to, đóng về đúng vị trí cuộn và focus).
- Lệnh soi tự động:
  ```bash
  node scripts/tools/preview-theme.mjs <thư-mục-mẫu>
  node scripts/tools/theme-review.mjs --capture test-results/collection-v1
  ```
