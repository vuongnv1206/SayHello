# Sổ Giao Tiếp Kỹ Thuật · SayHello

> **Mục đích:** Ghi lại các hợp đồng kỹ thuật dùng chung giữa `@sayhello/engine`, `packages/themes/*`, `packages/standard-kit/*` và `apps/web/` để nhiều phiên hoặc nhiều agent làm song song không giẫm chân lên nhau.

---

## 1. Hợp đồng kỹ thuật chung

### A. Phân tách cơ chế mở, chất liệu và hiệu ứng trang trí (`fx`)
- Theo [định nghĩa chuẩn 5 lớp tại THEMES.md](THEMES.md#định-nghĩa-chuẩn-5-lớp-tránh-hiểu-nhầm-từ-hiệu-ứng). Mẫu mới tạm `basic`; giữ tương thích hiệu ứng theo tier ở mẫu cũ, không dùng tier để quyết định hiệu ứng cho bộ mới.
- Mở theo nhịp nguồn, phản hồi ngay; nghi thức dài luôn có nút `data-skip` dễ tìm và lối truy cập nhanh giờ, địa điểm, bản đồ, RSVP khi có.
- **Ranh giới `✦` / `data-fx="off"`:** trong `packages/engine/src/base.css` và `client/runtime.js`, `data.effects = false` / `html[data-fx="off"]` / nút `✦` **chỉ tắt lớp 5 (`fx` / ambient)** và phần động theo chuột/cuộn (`.sh-roi`, `.sh-cham`, `.sh-hat`, `.sh-loi-noi`, `.sh-progress`, `depth25d`, `foil` động, tự cuộn filmstrip, `pinGallery`).
- Với **lớp 1 (cơ chế / nghi thức mở & tương tác)** và **lớp 2 (chuyển động thành phần)**: dưới `data-motion="lite"` và `prefers-reduced-motion: reduce`, **không làm mất nội dung** — rút về mở thẳng hoặc hiện nút trực tiếp (`data-open`, nút *Mở ngay*) và nhảy về trạng thái đích rõ ràng.
- Nút `✦` đổi `data-fx` và phát sự kiện `effects`; các module chuyển động/album có phần động tùy chọn phải lắng nghe tín hiệu này để dừng hoặc chạy lại mượt mà.

### B. Album tự do
- [Hợp đồng album](ALBUM-VA-PHAN-HANG.md). Với bố cục riêng đặt data-album-layout="editorial" bên trong cảnh data-album để photos.js giữ nguyên ảnh. Dùng bindFilmstrip khi cần cuộn ngang.
- **Một nguồn duy nhất:** toàn bộ logic filmstrip cuộn vòng 3× (`data-clone="1"`, `scrollSnapType = 'none'`, kéo/vuốt, sync dải ảnh nhỏ) và trình xem ảnh phóng to (`lightbox`) nằm tập trung trong `@sayhello/engine`. Các mẫu không tự sao chép hàm `bindFilmstrip`.

### C. Quy tắc đồng bộ & môi trường Windows
- **Node version:** chạy toàn bộ workspace bằng Node 24 (`npm ci`, `npm test`, `npm run build`).
- **Sync engine:** chạy `node apps/web/scripts/sync-engine.mjs` sau mọi thay đổi trong `packages/*`. File `apps/web/src/lib/themes.generated.ts` và `apps/web/public/_e/` là file tự sinh — không sửa tay.
- **Tài sản dùng chung:** tranh/ảnh dùng lại giữa nhiều mẫu đặt trong `packages/standard-kit/assets/` hoặc ánh xạ qua `packages/shared-photos.mjs` để giữ URL ổn định.

### D. Quy ước giao diện Web (`apps/web`)
- Hỗ trợ đầy đủ Light/Dark mode, ẩn thanh cuộn thô và dùng bộ điều khiển xây trên **`radix-ui`** tại `apps/web/src/components/ui/` (gồm `date-picker.tsx`, `form-controls.tsx`, `couple-ui.tsx`).
- **Phân biệt rõ 2 bề mặt:**
  - **Trang chủ (`/`, `.trang-chu`):** tông **Xanh Ô-liu Trầm (`#3F4D3A`)** trên nền giấy ngà `#F6F5F1` (Dark: `#141713` / nhấn `#A8BC9B`), nút và chip biên tập bo viên thuốc (`rounded-full`).
  - **Cổng cặp đôi & Quản trị (`/tao-thiep/`, `/quan-ly/`, `/admin/`):** giữ hệ màu **Giấy Bông Ấm / Đêm Tiệc Ấm** và ô nhập liệu gọn gàng (`rounded-[6px]`).
- Component trong `apps/web/src/components/` chia theo domain: `ui/`, `layout/`, `showcase/`, `editor/`, `manage/`, `auth/`.

---

## 2. Nhật ký thay đổi hợp đồng gần nhất

| Ngày | Phạm vi | Nội dung chính & Lưu ý |
|---|---|---|
| 2026-12-24 | Chuẩn hoá toàn repo | Gỡ bỏ `keepsake` (ký tên lời chúc) và `tach-nen` (tách nền AI); dọn 12 mã archived & script review 1 lần; gom `bindFilmstrip` & `lightbox` vào `@sayhello/engine`; chia nhỏ component `apps/web` theo domain. |
