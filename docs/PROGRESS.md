# Tiến độ SayHello

[Bắt đầu trên máy khác](BAN-GIAO.md) · [Quy trình và skill thiết kế](QUY-TRINH-THIEP.md) · [Việc đang mở](TASKS.md)

## Mốc hiện tại · 6b85c42 trên main

Có **30 lựa chọn tạo mới thuộc 25 chủ đề, gồm 16 Standard, 9 Premium và 5 VIP**. [Danh mục](TEMPLATES-AND-TOPICS.md) còn 12 mã lưu trữ để đọc và sửa thiệp cũ. Tổng cộng 42 mã. Đây là trạng thái mã nguồn. Chưa xác nhận triển khai production.

| Commit | Đã hoàn thành |
|---|---|
| c1c71e4 | Đưa Thiệp Nổi · Ảnh đôi và Giờ Lành · Nhật Quang vào trình tạo. [Đánh giá VIP](VIP-REVIEW.md) |
| f74c778 | Thêm Lịch Bàn và Hoa Ép hạng Standard. [Mốc 30](MOC-30.md) |
| 6b85c42 | [Rà 30 lựa chọn](AUDIT-30.md), sửa Hồng Trắng, tên dài, lịch riêng và QR. Xóa 89 ảnh cũ, xác minh 89 chuyển hướng. Không dùng lại kho đã xóa. |

Đợt kiểm tra vừa qua có 313 kiểm thử đạt và build thành công. Đã thử Chromium với ảnh minh họa, tên dài, hai buổi và nhóm khách riêng. Còn thiếu xác nhận trên Safari iOS, Zalo, ảnh khách thật và thanh toán thực tế.

## Việc tiếp theo

1. [Kiểm tra trên thiết bị thật và xác nhận migration](TASKS.md). Ưu tiên ảnh ngang đông người ở Hoa Ép, lịch nhiều ngày và chia sẻ cho từng nhóm khách.
2. [Thử Hai Miền, Phóng Sự Cưới và Tin Hỷ](MOC-60.md). Cả ba đang ở bước ý tưởng. Chưa có bản dựng, chưa tính vào danh mục.
3. Khi tiếp tục Hai Miền, đối chiếu Bản Đồ Hẹn Ước và Bưu Thiếp Quê Nhà. Dựng ba hướng với cùng bộ ảnh, so toàn trang ở 320 và 390 px. Thử riêng khách một nhà, hai nhà và lễ khác tháng. Chưa đưa vào registry ở bước này.
4. Sau mỗi đợt, cập nhật số mã tạo mới, chủ đề độc lập, mã lưu trữ và bằng chứng nghiệm thu. Giữ giá hiện tại.

## Nhật ký lịch sử

Các số liệu dưới đây thuộc các lần thử trước, chỉ dùng tra cứu.

### Các đợt trước

- Đã thay hai lựa chọn VIP trong trình tạo bằng Thiệp Nổi · Ảnh đôi (thiep-noi-anh-vip) và Giờ Lành · Nhật Quang (gio-lanh-nhat-quang). Giữ thiep-noi-vip và gio-lanh-vip để đọc và sửa thiệp cũ. Không đổi giá. Xem [hồ sơ nghiệm thu](VIP-REVIEW.md).
- Đã đưa Sắc Ảnh (Standard), Cuộn Phim · Bản in, Dưới Tán Cây · Chạng vạng và Tạp Chí Cưới · Ấn phẩm (Premium) vào trình tạo. Ba mã cũ den-trang, cuon-phim, tiec-duoi-tan-cay giữ cho thiệp đã tạo. Có 28 lựa chọn từ 23 chủ đề, 12 mã lưu trữ. Không đổi giá.
- Xem EDITIONS.md để chạy kiểm thử. Ưu tiên kiểm tra trên iPhone và Zalo với ảnh do khách tải lên, rà phản hồi sau khi phát hành. Chưa duyệt Lễ Đường · Chương trình lễ, Hồng Thiệp · Song Hỷ, Dạ Yến · Ánh nến và Đầm Sen · Mặt hồ.

### Ghi chép trước đợt rà danh mục

---

### 1. Trạng thái ở mốc 10 lựa chọn

- **Nhánh duy nhất:** `main`.
- **Danh mục mẫu (15 mẫu nguồn → 17 ID phục vụ):**
  - `packages/themes/`: **11 mẫu gốc** (`bien-som`, `cua-dong-duong`, `dam-sen`, `gio-lanh`, `hop-nhan`, `khan-voan`, `mam-qua`, `phong-thu`, `son-mai`, `thap-ly`, `trau-cau`).
  - `packages/standard-kit/`: **4 mẫu Standard** (`hong-thiep`, `thu-tay`, `linh-lan`, `tap-chi-cuoi`).
  - Riêng `gio-lanh` xuất 3 phiên bản (`gio-lanh-standard` · `basic`, `gio-lanh` · `premium`, `gio-lanh-vip` · `signature`).
  - `apps/web/src/lib/themes.ts` (`themeChoices`): **10 lựa chọn mở bán mới** (từ 8 chủ đề) và **7 mẫu lưu trữ** phục vụ thiệp cũ.
- **Database:** 6 migration SQL trong `supabase/migrations/` + PGlite cục bộ (`npm run db:local`).
- **Tài liệu:** đã rút gọn từ ~65 tệp (kèm `docs/de-xuat/`, `docs/collections/`, `prototypes/`) xuống **8 tệp chuẩn** trong `docs/` khớp hoàn toàn với mã nguồn hiện tại.

---

### 2. Kết quả kiểm thử & Việc vừa hoàn tất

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

### 3. Lưu ý tại thời điểm ghi chép

- Migration thứ 6 (`anh_cuoi_va_danh_sach_gui_khach.sql`) cần được áp lên Supabase thật trước khi triển khai production.
- Ảnh khách thật, Safari iOS và Zalo WebView thực tế cần được kiểm tra thủ công cho từng mẫu trước khi chốt phát hành chính thức.
