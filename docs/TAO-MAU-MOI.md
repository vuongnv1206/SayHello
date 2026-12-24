# Hướng dẫn tạo mẫu và chủ đề mới (`@sayhello/engine`)

> Mẫu mới dùng bộ máy `@sayhello/engine` (`packages/engine/`) theo mô hình **Card-as-Centerpiece (`Layout × Topic × Moment`)**. Đọc kèm [DESIGN.md](DESIGN.md) và [TEMPLATES-AND-TOPICS.md](TEMPLATES-AND-TOPICS.md).

---

## 1. Điều kiện tiên quyết trước khi viết code

Chốt rõ 4 thông số trước khi dựng:
1. **Kiến trúc bố cục (`layout`):** Một trong các giá trị của `LAYOUTS` trong `packages/engine/src/define-theme.js` (`folio`, `lookbook`, `deck`, `split`, `scroll`, `pager`, `stage`, `hub`, `chat`, `custom`).
2. **Khoảnh khắc chữ ký (`moment`):** Đúng 1 động tác vật lý có tên (`id`, `verb`, `verbLabel`, `trigger`, `durationMs`, `easing`, `reducedFallback`), mở bìa trong **`<= 900ms`** (khuyến nghị `450–700ms`). Nghi thức dài phải có nút `data-ritual` và `data-skip`.
3. **Chủ đề / Bảng màu (`topics` / `palettes`):** Tối thiểu 2–3 chủ đề tinh tế, tương phản đạt WCAG AA (`>= 4.5:1`), khai đầy đủ biến `--sh-*`.
4. **Bản tĩnh (`?tier=lite` & `prefers-reduced-motion`):** Mọi cảnh chuyển động nặng / WebGL (`motion.cinematic`) bắt buộc có `motion.lite` với đầy đủ thông tin và biểu mẫu RSVP.

---

## 2. Cấu trúc một gói mẫu (`packages/themes/<id>/`)

`apps/web/scripts/sync-engine.mjs` tự động quét mọi thư mục trong `packages/themes/*` có `theme.js` và `demo.json`, nên không cần sửa tay danh sách đăng ký trong `apps/web/`:

```text
packages/themes/<id>/
├── package.json            # name: "@sayhello/theme-<id>", type: "module", dep "@sayhello/engine"
├── theme.js                # export default defineTheme(...) hoặc composeInvitation(...)
├── theme.css               # Kiểu dáng riêng ghi đè lên packages/engine/src/base.css
├── demo.json               # Dữ liệu giả lập (tên giả, số 0000000000, có groups)
├── art/                    # Tranh/tĩnh vật chất liệu (tuỳ chọn, *.webp)
└── test/
    └── contract.test.js    # Kiểm tra hợp đồng, renderDocument, XSS, prototype pollution & ảnh
```

*(Tham khảo các mẫu hiện hành: `packages/themes/gio-lanh/`, `packages/themes/phong-thu/`, `packages/themes/bien-som/`, `packages/themes/mam-qua/`. Mẫu Standard dùng chung khung xem `packages/standard-kit/`.)*

**Dữ liệu cặp đôi mẫu phải đọc được (`/tao-thiep/`):** `groom.full` / `bride.full` (tới 60 ký tự), `order`, `families` (có thể chỉ một bên, thiếu ông hoặc bà), `events[].lunar`, `texts.rsvpLead`, và `texts.thanksCustom`. Kiểm tra tự động bằng `packages/engine/test/invite-input.test.js`.

---

## 3. Quy tắc kỹ thuật trong `theme.js` & `theme.css`

1. **Không đọc `window`/`document` trong `render(ctx)`:** `renderDocument()` chạy trên server Next.js. Mọi thao tác DOM chỉ nằm trong `mount(el, ctx)` hoặc `motion.*`.
2. **Đúng chữ ký API của `@sayhello/engine`** (mở tệp trong `packages/engine/src/` để xác nhận trước khi gọi):
   - `reveal(ctx, '.theme-<id> .sh-scene .lop', { step })`
   - `ambient(ctx, { shape: 'canh'|'giay'|'bot', colors, count, size })`
   - `perform(ctx, '.theme-<id>', { colors })`
   - `hoverFx(ctx, '<selector>', { tilt })`
   - `dragOpen(ctx, el, { handle, direction })` · `parallax(ctx, el)`
   - `noiCanh(bia, nguon, dich, ...)` để chuyển tiếp vật chính từ bìa vào màn đầu (phần tử đích không gắn `reveal()`).
   - `foilFx(document, ctx)` · `anhSang(ctx, el, { tone })` · `canhCuon(ctx, el, { giu, dung })`
3. **Bảo mật & tiếng Việt:** escape bằng `` html`...` `` (`raw()` chỉ cho SVG tĩnh tự viết); tách chữ qua `splitText()`; dùng `plain()` và `qrUrl()` cho VietQR.
4. **Sàn chữ & không tràn ngang:** thân `>= 16px`, nhãn `>= 13px`, `.sh-scene { overflow-x: clip; }`, không `loading="lazy"` ở ảnh đầu.
5. **Báo hỷ, Ăn hỏi, Cảm ơn:** khai đầy đủ `announce`, `engagement`, `thankyou` (`{ texts, drop }`); `packages/engine/test/announce.test.js` và `kinds.test.js` kiểm tra tự động mọi mẫu.
6. **Không gắn `background-image` gradient trần thiếu `background-color`:** đảm bảo công cụ đo tương phản WCAG AA đọc đúng màu nền.

---

## 4. Quy trình dựng & kiểm tra

1. Tạo khung nháp trong `packages/themes-wip/<id>/` (git bỏ qua):
   ```powershell
   node tests/new-theme.mjs <id> <bộ-ảnh> <tên-nhạc>
   ```
   - Chọn `le-cuoi`, `san-vuon` hoặc `buu-thiep` trong `demoPhotoSets` của `packages/standard-kit/src/collection.js`. Dùng URL chung cho bìa, chân dung, lời cảm ơn và 8 ảnh album. Chỉ đổi màu giấy và trang trí. Không sao chép tệp, không dùng tranh demo để bù ảnh thiếu trên thiệp khách.
   - Nhạc (`apps/web/public/assets/music/`): `binh-minh`, `dao-buoc`, `hop-nhac`.
2. Soát đến khi đạt 0 lỗi:
   ```powershell
   node tests/preview-theme.mjs packages/themes-wip/<id> --shots test-results/<id>
   node --test packages/themes-wip/<id>/test/contract.test.js
   ```
3. Mở ảnh chụp tại `320×568`, `390×844`, `1440×900` và tự soi theo mục 5–6 của [DESIGN.md](DESIGN.md).
4. Sau khi duyệt, chuyển sang `packages/themes/<id>/`, chạy:
   ```powershell
   npm install --package-lock-only
   npm test
   npm run lint
   npm run typecheck
   npm run build
   ```
   Đồng thời cập nhật `README.md`, `docs/TEMPLATES-AND-TOPICS.md` và `tests/catalog.test.mjs` trong cùng commit.

---

## 5. Lỗi hay gặp cần tránh

- Bộ chọn `h2` theo mẫu phải giới hạn trong `.theme-<id> .sh-scene`, tránh tràn sang `#sh-quick`.
- `dragOpen` tự thêm thẻ `<i>` vào tay kéo: đừng viết CSS `.tay-keo i` chung chung.
- `.sh-cd span` mặc định `opacity: .8`; đặt `opacity: 1` nếu chữ đã nhạt.
- Không đặt `opacity: 0` chưa chuyển trạng thái trên phần tử trong `.sh-form` khi kiểm tương phản.
- Thiếu `npm install --package-lock-only` sau khi thêm mẫu mới sẽ làm hỏng `npm ci` trên CI/Vercel.
