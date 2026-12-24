# Sổ Giao Tiếp Kỹ Thuật · SayHello

> **Mục đích:** Ghi lại các hợp đồng kỹ thuật dùng chung giữa `@sayhello/engine`, `packages/themes/*`, `packages/standard-kit/*` và `apps/web/` để nhiều phiên hoặc nhiều agent làm song song không giẫm chân lên nhau.

---

## 1. Hợp đồng kỹ thuật chung

### A. Chuyển động do theme chọn
- Mẫu mới tạm basic. Khai báo hiệu ứng phù hợp, kể cả không có trang trí. Engine xử lý hiệu năng và bật/tắt. Mở theo nhịp nguồn, phản hồi ngay. Nghi thức dài có nút data-skip dễ thấy để vào ngay.
- Giữ tương thích hiệu ứng theo tier ở mẫu cũ. Không dùng tier để quyết định hiệu ứng cho bộ mới. Giữ lối truy cập nhanh giờ, địa điểm, bản đồ và RSVP khi có. Bìa theo trình tự nguồn.
- Mọi hiệu ứng riêng của mẫu phải tắt sạch dưới `html[data-fx="off"]`, `html[data-motion="lite"]` và `prefers-reduced-motion: reduce`.
- Nút `✦` đổi `data-fx` và phát sự kiện `effects`; các module chuyển động/album phải lắng nghe tín hiệu này để dừng hoặc chạy lại mượt mà.

### B. Album tự do
- [Hợp đồng album](ALBUM-VA-PHAN-HANG.md). Với bố cục riêng đặt data-album-layout="editorial" bên trong cảnh data-album để photos.js giữ nguyên ảnh. Dùng bindFilmstrip khi cần cuộn ngang.
- **Một nguồn duy nhất:** toàn bộ logic filmstrip cuộn vòng 3× (`data-clone="1"`, `scrollSnapType = 'none'`, kéo/vuốt, sync dải ảnh nhỏ) và trình xem ảnh phóng to (`lightbox`) nằm tập trung trong `@sayhello/engine`. Các mẫu không tự sao chép hàm `bindFilmstrip`.

### C. Quy tắc đồng bộ & môi trường Windows
- **Node version:** chạy toàn bộ workspace bằng Node 24 (`npm ci`, `npm test`, `npm run build`).
- **Sync engine:** chạy `node apps/web/scripts/sync-engine.mjs` sau mọi thay đổi trong `packages/*`. File `apps/web/src/lib/themes.generated.ts` và `apps/web/public/_e/` là file tự sinh — không sửa tay.
- **Tài sản dùng chung:** tranh/ảnh dùng lại giữa nhiều mẫu đặt trong `packages/standard-kit/assets/` hoặc ánh xạ qua `packages/shared-photos.mjs` để giữ URL ổn định.

### D. Quy ước giao diện Web (`apps/web`)
- Hỗ trợ đầy đủ Light/Dark mode, bo góc vuông vắn `6px` (`rounded-[6px]`), ẩn thanh cuộn thô và dùng `DatePicker` tùy chỉnh dùng chung trong `components/ui/date-picker.tsx`.
- Component trong `apps/web/src/components/` chia theo domain: `ui/`, `layout/`, `showcase/`, `editor/`, `manage/`, `auth/`.

---

## 2. Nhật ký thay đổi hợp đồng gần nhất

| Ngày | Phạm vi | Nội dung chính & Lưu ý |
|---|---|---|
| 2026-12-24 | Chuẩn hoá toàn repo | Gỡ bỏ `keepsake` (ký tên lời chúc) và `tach-nen` (tách nền AI); dọn 12 mã archived & script review 1 lần; gom `bindFilmstrip` & `lightbox` vào `@sayhello/engine`; chia nhỏ component `apps/web` theo domain. |
