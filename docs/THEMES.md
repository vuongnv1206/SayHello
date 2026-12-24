# Hướng dẫn tạo & phát triển mẫu thiệp mới · SayHello

> **Mục đích:** Quy trình chuẩn để thiết kế, lập trình và nghiệm thu một mẫu thiệp mới trên `@sayhello/engine` hoặc `@sayhello/standard-kit`.

---

## 1. Quy trình 5 bước

1. **Định hình concept & kiểm tra người mua:** đối chiếu 3 câu hỏi trong [GOC-NHIN-NGUOI-MUA.md](GOC-NHIN-NGUOI-MUA.md). Tránh ý tưởng trùng cấu trúc thân với mẫu đã có.
2. **Xác định phân hạng (`basic` / `premium` / `signature`):** đối chiếu [ALBUM-VA-PHAN-HANG.md](ALBUM-VA-PHAN-HANG.md) và [DESIGN.md](DESIGN.md).
3. **Khởi tạo mã nguồn:**
   - Mẫu sử dụng khung bố cục chuẩn: thêm vào `packages/standard-kit/src/`.
   - Mẫu có kiến trúc JS/CSS/Canvas độc lập: tạo thư mục `packages/themes/<id>/` bằng `node scripts/tools/new-theme.mjs <id>` gồm `package.json`, `theme.js`, `theme.css`, `demo.json`, `test/contract.test.js`.
4. **Quy tắc kỹ thuật bắt buộc:**
   - Khai báo đủ `tier`, `topics[]` (hoặc `palettes[]`), `announce`, `engagement`, `thankyou`.
   - `demo.images.album` có đúng **8 ảnh khác nhau**; dùng tranh/ảnh hợp lệ, không dùng ảnh AI giả người thật.
   - Album dùng chung `ctx.bindFilmstrip` / `photos.js` của `@sayhello/engine`; không tự copy-paste hàm cuộn vòng.
   - Đảm bảo tắt sạch hiệu ứng khi `html[data-fx="off"]`, `html[data-motion="lite"]` hoặc `prefers-reduced-motion: reduce`.
5. **Đồng bộ & Kiểm thử:**
   - Thêm ID vào `activeThemeIds` trong `apps/web/src/lib/themes.ts`, cập nhật `README.md` và `docs/TEMPLATES-AND-TOPICS.md`.
   - Chạy `node apps/web/scripts/sync-engine.mjs`, `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`.
   - Chụp kiểm tra trên Chromium ở `320×568`, `390×844`, `1440×900` bằng `scripts/tools/theme-review.mjs` và tạo poster bằng `scripts/tools/make-posters.mjs`.
