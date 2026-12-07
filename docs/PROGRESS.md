# PROGRESS · SayHello

> **Mục đích tài liệu:** Ghi nhận trạng thái hiện tại, kết quả kiểm thử mới nhất, các lỗi/cảnh báo đã biết và lịch sử các cột mốc đã hoàn thành.

---

## 1. Hiện trạng (07/12/2026)

- **Nhánh duy nhất:** `main` (monorepo Next.js `16.4.6` + `@sayhello/engine` + `46` mẫu trong `packages/themes/`).
- **Phân loại giá (`theme.tier`):** `15 basic` / `31 premium`, đọc trực tiếp từ registry, chặn thiếu `tier` khi sync/build.
- **Database:** `6` migration trong `supabase/migrations/` (cần áp migration thứ 6 `20261207033705_anh_cuoi_va_danh_sach_gui_khach.sql` lên Supabase thật trước khi deploy).
- **CI/CD:** Đã đồng bộ `package-lock.json` để sửa lỗi `npm ci` thiếu các gói `@sayhello/theme-*` trên GitHub Actions; đã thêm `npm run test:media` vào `.github/workflows/check.yml`.

---

## 2. Kết quả kiểm thử & Lỗi đã biết

### Đợt kiểm thử 07/12/2026 (sau commit `50875bc`)
- **Đạt:**
  - `npm test`: **238** engine tests, **286** hợp đồng mẫu, **30** database/danh mục tests đạt 100%.
  - `npm run lint`, `npm run typecheck`, `npm run build`: đạt.
  - `npm run test:api`: **5/5** bước đạt.
  - `npm run test:couple`: **17/17** bước đạt.
  - `npm run test:media`: **5/5** nhóm đạt (tải/nén ảnh cưới riêng, quyền riêng tư, danh sách khách đa thiết bị & xung đột `409`, `46` mẫu/giá, hàng đợi `photo_cleanup` và `photos:gc`).
- **Chưa đạt / Cảnh báo đang xử lý (xem `docs/TASKS.md`):**
  - `npm run build` còn 1 cảnh báo có sẵn ở `packages/themes/hop-nhan/ban-tho.js` (`three/addons/environments/RoomEnvironment.js`).
  - `npm run test:smoke` dừng ở `ao-dai` (chữ `11.5px` < `13px`, ngày cưới chưa hiện đủ sớm ở `320px`) và `bao-chi` (chữ `11px`/`12px` < `13px`); chưa chạy trọn hết 46 mẫu.
  - 2 điểm biên API ở `anh/route.ts` (`DELETE` `readJson` 200B) và `danh-sach/route.ts` (`PUT` `readJson` 100100B) đang phối hợp sửa.

---

## 3. Lịch sử các cột mốc chính

- **07/12/2026 (`50875bc`):** Bổ sung tính năng ảnh cưới riêng (`wedding-photos` bucket, nén WebP 2400px, `photo_cleanup` trigger + `npm run photos:gc`), lưu danh sách gửi khách lên DB (`invitation_contacts` + `revision`), chuyển giá về nguồn duy nhất `theme.tier`, đồng bộ `package-lock.json` và tài liệu 46 mẫu.
- **06/12/2026 (`42d80eb`, `aba4bf6`):** Nâng cấp Hỷ Đỏ, Ngọc Bích và nâng tổng số mẫu lên **46 mẫu** (kèm ảnh minh hoạ khớp chủ đề).
- **04/12/2026:** Hoàn thiện mẫu Thêu Tay (`theu-tay`), Men Lam (`men-lam`), cải thiện kích thước ảnh chân dung trên desktop và tương tác hạt cánh hoa theo chuột.
- **01/12/2026:** Mở khoá khuyến khích chuyển động (giữ `?tier=lite` và `prefers-reduced-motion`), hoàn thiện luồng cặp đôi, trang chủ showcase và kiểm thử tự động không cần Docker (`local.mjs` PGlite).
- **26–30/11/2026:** Tái cấu trúc về một nhánh `main` duy nhất, chuẩn hoá nguyên tắc *Card-as-Centerpiece* (`Layout × Topic × Moment`), luật "mỗi ảnh một chỗ" và lời thiệp cưới phổ thông.
