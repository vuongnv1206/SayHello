# PROGRESS · SayHello

## Bộ sưu tập cưới · điểm tiếp tục

- Lịch Bàn và Hoa Ép đã push ở f74c778. Xem [đánh giá 30 lựa chọn](AUDIT-30.md) cho lượt sửa tiếp theo. Đã bỏ 89 ảnh cũ, không dùng lại các bộ này khi dựng demo mới. Giữ 30 lựa chọn và 25 chủ đề.

- Đã đạt 30 lựa chọn trong luồng tạo mới, 25 chủ đề độc lập và 12 mã lưu trữ. Hai bản VIP đã push tại c1c71e4. Lịch Bàn và Hoa Ép đều thuộc Standard. Xem [đánh giá mốc 30](MOC-30.md).
- Trước khi mở rộng tiếp, kiểm tra Zalo và Safari iOS, thử ảnh cưới do khách tải lên và quan sát khách tìm giờ, mở bản đồ, chọn mẫu. Chưa có dữ liệu hành vi để kết luận mẫu nào bán chạy. Giữ nguyên giá.

### Các đợt trước

- Đã thay hai lựa chọn VIP trong trình tạo bằng Thiệp Nổi · Ảnh đôi (thiep-noi-anh-vip) và Giờ Lành · Nhật Quang (gio-lanh-nhat-quang). Giữ thiep-noi-vip và gio-lanh-vip để đọc và sửa thiệp cũ. Không đổi giá. Xem [hồ sơ nghiệm thu](VIP-REVIEW.md).
- Đã đưa Sắc Ảnh (Standard), Cuộn Phim · Bản in, Dưới Tán Cây · Chạng vạng và Tạp Chí Cưới · Ấn phẩm (Premium) vào trình tạo. Ba mã cũ den-trang, cuon-phim, tiec-duoi-tan-cay giữ cho thiệp đã tạo. Có 28 lựa chọn từ 23 chủ đề, 12 mã lưu trữ. Không đổi giá.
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
