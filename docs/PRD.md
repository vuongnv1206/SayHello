# PRD · SayHello (Thiệp cưới online)

> **Mục đích tài liệu:** Xác định sản phẩm đang xây dựng, đối tượng sử dụng, giá trị cốt lõi và phạm vi tính năng.

---

## 1. Sản phẩm & Định vị

**SayHello** là nền tảng thiệp cưới online lấy **tấm thiệp làm trung tâm** (*Card-as-Centerpiece*): mỗi mẫu là một kiến trúc bố cục, chất liệu và nghi thức mở thiệp riêng (`Layout × Topic × Moment`), mở nhanh trên điện thoại qua Zalo/Messenger, hiện ngay tên cô dâu chú rể, ngày dương và âm lịch, địa điểm và nút xác nhận tham dự.

### Nguyên tắc sản phẩm
- **Một lần mua, một thiệp cưới, một link chính** `/t/<slug>/`. Các buổi lễ, thông tin, ảnh, hồi âm và lời chúc cùng nằm trong thiệp đó.
- **3 phân khúc thuần theo chất lượng mẫu & bộ hiệu ứng (`theme.tier`):** **Standard** (`basic` · mặc định `299.000đ`), **Premium** (`premium` · mặc định `499.000đ`), **Signature / VIP** (`signature` · mặc định `799.000đ`), cấu hình qua `PRICE_PER_INVITE`, `PRICE_PER_PREMIUM_INVITE`, `PRICE_PER_SIGNATURE_INVITE`. Cặp đôi tạo và xem trước đầy đủ trước khi thanh toán kích hoạt.
- **Nhìn là biết thiệp cưới:** lời mời trang trọng, tên cô dâu chú rể là nhân vật chính, ngày dương/âm lịch, địa điểm, chỉ đường và nút xác nhận tham dự tìm thấy ngay trong 5 giây đầu ở cả `320px`–`390px` lẫn `1440px`.
- **Thiệp thuần HTML/JS không React:** nhẹ, mở bìa `<= 900ms`, có nút `✦` bật/tắt hiệu ứng và bản đứng yên (`?tier=lite` / `prefers-reduced-motion`).
- **Quản lý khách mời gọn nhẹ:** danh sách lưu DB (`invitation_contacts`), link riêng `?k=&n=`, mã QR, ước tính mâm cỗ, RSVP, in lưu bút PDF — không phình thành CRM phức tạp.

---

## 2. Đối tượng sử dụng & Điểm chạm

| Nhóm người dùng | Nhu cầu chính | Điểm chạm |
|---|---|---|
| **Khách mời** | Mở thiệp mượt trên Zalo/Messenger, xem giờ & địa điểm, thêm lịch (`.ics` / Google Calendar), xác nhận tham dự, gửi lời chúc, mừng cưới qua VietQR (có chép STK) | `/t/<slug>/` |
| **Cặp đôi** | Chọn mẫu theo 3 hạng, cá nhân hoá nhanh (tên, hai gia đình, âm lịch, giọng văn, nhạc nền, lời riêng), tải ảnh cưới riêng, quản lý danh sách gửi khách (`?k=` & QR), theo dõi hồi âm/lời chúc, thanh toán kích hoạt | `/`, `/demo/<mẫu>/`, `/thu/<mẫu>/`, `/dang-nhap/`, `/tao-thiep/`, `/quan-ly/`, `/quan-ly/<slug>/` |
| **Quản trị / Vận hành** | Duyệt đơn chuyển khoản VietQR, chạy dọn ảnh Storage mồ côi, theo dõi kiểm thử | `/admin/`, `npm run photos:gc`, `tests/` |

---

## 3. Phạm vi tính năng hiện hành

1. **Danh mục mẫu thiệp:** 15 mẫu nguồn (`11` trong `packages/themes/` + `4` trong `packages/standard-kit/`), cộng 2 phiên bản `gio-lanh-standard` và `gio-lanh-vip`. Hiện mở bán **10 lựa chọn** (5 `basic`, 4 `premium`, 1 `signature`) và giữ **7 mã lưu trữ** cho thiệp cũ. Chi tiết tại [TEMPLATES-AND-TOPICS.md](TEMPLATES-AND-TOPICS.md).
2. **Tương thích loại thiệp:** Sản phẩm chính là thiệp mời cưới (`/t/<slug>/`), đồng thời hỗ trợ route tương thích kỹ thuật cho Báo hỷ (`/bao-hy/`), Ăn hỏi (`/an-hoi/`), Cảm ơn (`/cam-on/`) và ảnh OG `/t/<slug>/anh/`.
3. **Bộ hiệu ứng `@sayhello/engine`:** JS/CSS thuần (`ambient`, `reveal`, `perform`, `dragOpen`, `parallax`, `touchFx`, `hoverFx`, `foilFx`, `anhSang`, `canhCuon`), tôn trọng nút `✦`, `?tier=lite` và `prefers-reduced-motion`.
4. **Cổng cặp đôi & Ảnh riêng:**
   - Đăng nhập Magic Link, tối đa 5 thiệp/tài khoản, nhân bản thiệp (chỉ chép nội dung), xoá thiệp (xác nhận lại slug).
   - Bucket `wedding-photos` riêng tư: ảnh đôi, cô dâu, chú rể, tối đa 8 ảnh album và 3 ảnh tách nền tuỳ chọn; kiểm định dạng thực, nén WebP tối đa 2400px, dọn mồ côi qua `photo_cleanup` + `npm run photos:gc`.
   - Danh sách gửi khách lưu DB (`invitation_contacts`, tối đa 100 KB UTF-8, `revision` chống ghi đè `409`).
   - Thống kê người tham dự theo nhà trai/nhà gái, ẩn/hiện/xoá lời chúc, khoá nhận hồi âm tách khỏi trạng thái công khai, xuất CSV, in sổ lưu bút PDF.
5. **Đơn hàng & Kích hoạt:** Thanh toán VietQR theo `theme.tier`, duyệt đơn tại `/admin/`.

---

## 4. Tài liệu liên quan

- Kiến trúc kỹ thuật & API: [ARCHITECTURE.md](ARCHITECTURE.md)
- Chuẩn thiết kế, Anti-Cringe & Quality Gates: [DESIGN.md](DESIGN.md)
- Danh mục mẫu & chủ đề: [TEMPLATES-AND-TOPICS.md](TEMPLATES-AND-TOPICS.md)
- Hướng dẫn tạo mẫu mới: [TAO-MAU-MOI.md](TAO-MAU-MOI.md)
- Quy trình & bảo mật: [RULES.md](RULES.md)
- Danh sách việc đang mở: [TASKS.md](TASKS.md)
- Hiện trạng & kết quả kiểm thử: [PROGRESS.md](PROGRESS.md)
