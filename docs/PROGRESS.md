# PROGRESS · SayHello

## Bộ sưu tập cưới · điểm tiếp tục

- A giữ 17 bản. B giữ độc lập 4 bản phổ biến. C giữ 6 bản và thử các hạng riêng. D lưu trữ 7 bản. Xem CATALOG-AUDIT.md trước khi điều chỉnh registry.
- Thiệp Nổi Ảnh đôi (thiep-noi-anh-vip) là bản thử độc lập. Chủ dự án thích album gấp. Giữ dải ảnh nhỏ và thao tác kéo ngang. Đã thử kéo chuột, trackpad, cảm ứng mô phỏng, cuộn dọc, trả lời có/không, gửi hồi âm và lời chúc demo. Chạy tests/relief-review.mjs sau khi bật máy chủ theo CEREMONY-STORYBOARD.md.
- Chưa đưa bản ảnh vào luồng bán. Cần thử ảnh khách có quyền dùng, Zalo, iPhone và quyết định hạng cho bản cũ trước khi phát hành. Không đổi giá.
- Thiệp Nổi đã push ở 07a0d1d. Album gấp có thể kéo bằng chuột, vuốt ngang hoặc lướt trackpad mà vẫn cuộn dọc qua thiệp được.
- Giờ Lành VIP · Nhật Quang (gio-lanh-nhat-quang) đã có bản thử riêng từ bìa đến kết. Không thay gio-lanh hay gio-lanh-vip. Xem kịch bản và lệnh chạy ở GIO-LANH-VIP.md.
- Nhật Quang đã push ở 70ba08d. Đã thử mở thiệp, đổi ánh sáng theo giờ, lời chúc và QR. Tiếp tục đối chiếu Premium trên Zalo và Safari iOS với lịch khác ngày.
- Đã đưa Sắc Ảnh (Standard), Cuộn Phim · Bản in, Dưới Tán Cây · Chạng vạng và Tạp Chí Cưới · Ấn phẩm (Premium) vào trình tạo. Ba mã cũ den-trang, cuon-phim, tiec-duoi-tan-cay giữ cho thiệp đã tạo. Có 28 lựa chọn từ 23 chủ đề, 10 mã lưu trữ. Không đổi giá.
- Xem EDITIONS.md để chạy kiểm thử. Ưu tiên kiểm tra trên iPhone và Zalo với ảnh do khách tải lên, rà phản hồi sau khi phát hành. Chưa duyệt Lễ Đường · Chương trình lễ, Hồng Thiệp · Song Hỷ, Dạ Yến · Ánh nến và Đầm Sen · Mặt hồ.

## Ghi chép trước đợt rà danh mục

---

## 1. Hiện trạng sản phẩm

- **Nhánh duy nhất:** `main`.
- **Danh mục mẫu (15 mẫu nguồn → 17 ID phục vụ):**
  - `packages/themes/`: **11 mẫu gốc** (`bien-som`, `cua-dong-duong`, `dam-sen`, `gio-lanh`, `hop-nhan`, `khan-voan`, `mam-qua`, `phong-thu`, `son-mai`, `thap-ly`, `trau-cau`).
  - `packages/standard-kit/`: **4 mẫu Standard** (`hong-thiep`, `thu-tay`, `linh-lan`, `tap-chi-cuoi`).
  - Riêng `gio-lanh` xuất 3 phiên bản (`gio-lanh-standard` · `basic`, `gio-lanh` · `premium`, `gio-lanh-vip` · `signature`).
  - `apps/web/src/lib/themes.ts` (`themeChoices`): **10 lựa chọn mở bán mới** (từ 8 chủ đề) và **7 mẫu lưu trữ** phục vụ thiệp cũ.
- **Database:** 6 migration SQL trong `supabase/migrations/` + PGlite cục bộ (`npm run db:local`).
- **Tài liệu:** đã rút gọn từ ~65 tệp (kèm `docs/de-xuat/`, `docs/collections/`, `prototypes/`) xuống **8 tệp chuẩn** trong `docs/` khớp hoàn toàn với mã nguồn hiện tại.

---

## 2. Kết quả kiểm thử & Việc vừa hoàn tất

- **18–19/12/2026 (các commit `ec7b21b`, `d0e11da`):**
  - Tích hợp 3 phiên bản Giờ Lành (`gio-lanh-standard`, `gio-lanh`, `gio-lanh-vip`).
  - Đồng bộ danh sách 10 mẫu chọn mới & 7 mẫu lưu trữ qua `themeChoices`.
  - Ẩn lớp lời chúc nổi trên màn hình nhỏ (`< 680px` rộng hoặc `< 641px` cao) để không che lịch/biểu mẫu/đoạn kết.
  - Đang có chỉnh sửa cục bộ chưa commit tại `packages/themes/gio-lanh/{standard.js,theme.css,theme.js,vip.js}` và `tests/theme-review.mjs` (được bảo toàn nguyên vẹn).
- **21/12/2026 — Chuẩn hóa docs & dọn rác:**
  - Xóa `docs/de-xuat/`, `docs/collections/`, `docs/CHI-DAO.md`, `docs/CLAUDE-HANDOFF.md`, `docs/HOC-THIET-KE.md`, `prototypes/`, `debug.log`, `test-results/`, 2 thư mục WIP trùng (`packages/themes-wip/{cua-dong-duong,hop-nhan}/`) và các script một lần không còn tham chiếu trong `tests/`.
  - Hợp nhất chuẩn thẩm mỹ, Anti-Cringe và Quality Gates vào [DESIGN.md](DESIGN.md) và [TAO-MAU-MOI.md](TAO-MAU-MOI.md).
  - Format sạch `packages/theme-catalog.mjs` và `tests/catalog.test.mjs`.
  - Kiểm thử mới nhất xem kết quả xác minh ngay sau bước dọn dẹp (`npm test`, `npm run lint`, `npm run typecheck`, `npm run build`).

---

## 3. Lưu ý triển khai

- Migration thứ 6 (`anh_cuoi_va_danh_sach_gui_khach.sql`) cần được áp lên Supabase thật trước khi triển khai production.
- Ảnh khách thật, Safari iOS và Zalo WebView thực tế cần được kiểm tra thủ công cho từng mẫu trước khi chốt phát hành chính thức.
