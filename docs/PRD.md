# PRD · SayHello (Thiệp cưới online)

> **Mục đích tài liệu:** Xác định sản phẩm đang xây dựng, đối tượng sử dụng, giá trị cốt lõi và phạm vi tính năng.

---

## 1. Sản phẩm & Định vị

**SayHello** là nền tảng thiệp cưới online lấy **tấm thiệp làm trung tâm** (*Card-as-Centerpiece*): mỗi mẫu là một kiến trúc bố cục, chất liệu và nghi thức mở thiệp riêng (`Layout × Topic × Moment`), mở nhanh trên điện thoại qua Zalo/Messenger, hiện ngay tên cô dâu chú rể, ngày dương và âm lịch, địa điểm và nút xác nhận tham dự.

### Nguyên tắc sản phẩm (chủ dự án đã chốt)
- **Một lần mua, một thiệp cưới, một link chính** `/t/<slug>/`. Các buổi lễ, thông tin, ảnh, hồi âm và lời chúc cùng nằm trong thiệp đó. Không bán bộ nhiều thiệp hoặc yêu cầu khách chia sẻ nhiều link.
- Có cả mẫu **thanh lịch** và mẫu **đặc sắc**, cùng sàn chất lượng và tính năng. Bộ sưu tập để chọn phong cách; giá theo mẫu qua `theme.tier`, không phải gói tính năng. Kế hoạch phân loại/remake chi tiết ở [TASKS.md](TASKS.md), tiêu chí ở [DESIGN.md](DESIGN.md).
- Nhìn vào mẫu nào cũng phải nhận ra ngay là **thiệp cưới**: lời mời trang trọng, tên cô dâu chú rể là nhân vật chính.
- **Topic = ý tưởng & chất liệu xuyên suốt**, không chỉ đổi bảng màu; mỗi mẫu có 1 khoảnh khắc mở thiệp chữ ký (`moment`).
- **Thông tin cưới dễ tìm:** ngày dương lịch, âm lịch, giờ lễ/tiệc, địa điểm, chỉ đường và nút xác nhận tham dự phải tiếp cận nhanh trên màn hình nhỏ (`320px`–`390px`) lẫn máy tính (`1440px`).
- **Mỗi ảnh một chỗ:** không ghép lưới hay dải ảnh nhỏ; tiêu đề và nút dùng lời thiệp cưới phổ thông.
- **Thiệp thuần HTML/JS không React:** nhẹ, mở bìa `<= 900ms`, có bản tĩnh (`?tier=lite` / `prefers-reduced-motion`).

---

## 2. Đối tượng sử dụng & Nhu cầu

| Nhóm người dùng | Nhu cầu chính | Điểm chạm trên hệ thống |
|---|---|---|
| **Khách mời** | Mở thiệp mượt trên Zalo/Messenger, xem rõ giờ & địa điểm, thêm lịch (`.ics` / Google Calendar), gửi xác nhận tham dự, gửi lời chúc, mừng cưới qua VietQR (có chép STK) | Một link chính `/t/<slug>/` |
| **Cặp đôi** | Chọn từ 22 mẫu chuẩn × 3 chủ đề, cá nhân hoá nhanh (tên, hai gia đình, âm lịch, giọng, nhạc, lời riêng), tải ảnh cưới riêng, quản lý danh sách gửi khách (link riêng `?k=...` & QR), theo dõi hồi âm/lời chúc, thanh toán kích hoạt thiệp | `/`, `/demo/<mẫu>/`, `/thu/<mẫu>/`, `/dang-nhap/`, `/tao-thiep/`, `/quan-ly/`, `/quan-ly/<slug>/` |
| **Quản trị / Vận hành** | Duyệt đơn hàng chuyển khoản VietQR, chạy dọn ảnh Storage mồ côi, theo dõi kiểm thử và chất lượng mẫu | `/admin/`, `npm run photos:gc`, bộ kiểm thử `tests/` |

---

## 3. Phạm vi tính năng hiện hành

1. **22 mẫu thiệp hiện hành** (`1 basic`, `21 premium` theo `theme.tier`), mỗi mẫu hỗ trợ **3 bảng màu/chủ đề** và ảnh OG xem trước (`/t/<slug>/anh/`). Sản phẩm chính là **thiệp mời cưới**. Các route Báo hỷ/Ăn hỏi/Cảm ơn còn trong mã là tương thích kỹ thuật hiện có, không phải ba sản phẩm/link cần bán và phát triển thêm trong đợt remake. *(24 mẫu đang làm lại nằm ở `packages/themes-wip/`.)*
2. **Cổng cặp đôi & Cá nhân hoá:**
   - Đăng nhập bằng liên kết email (Magic Link), giới hạn 5 thiệp/tài khoản, nhân bản thiệp (chỉ chép nội dung), xoá thiệp (xác nhận lại slug).
   - Ảnh cưới riêng (`wedding-photos` bucket riêng tư): ảnh đôi, chú rể, cô dâu, tối đa 8 ảnh album và 3 ảnh tách nền tuỳ chọn; kiểm định dạng thực, nén WebP tối đa 2400px.
   - Danh sách gửi khách lưu DB (`invitation_contacts`) đồng bộ giữa các thiết bị với cơ chế `revision` chống ghi đè (`409`), tạo hàng loạt link `?k=...` và QR.
   - Quản lý khách mời: thống kê người tham dự theo nhà trai/nhà gái, ẩn/hiện hoặc xoá vĩnh viễn lời chúc, khoá nhận hồi âm mà vẫn giữ thiệp công khai, xuất CSV.
3. **Đơn hàng & Kích hoạt:** thanh toán VietQR theo phân loại `theme.tier` (`basic` / `premium`) cấu hình qua `PRICE_PER_INVITE` và `PRICE_PER_PREMIUM_INVITE`, kích hoạt qua `/admin/` hoặc webhook.

---

## 4. Tài liệu liên quan

- Kiến trúc kỹ thuật & API: [ARCHITECTURE.md](ARCHITECTURE.md)
- Chuẩn thiết kế & token CSS: [DESIGN.md](DESIGN.md)
- Quy trình & ràng buộc AI: [RULES.md](RULES.md)
- Danh sách việc cần làm: [TASKS.md](TASKS.md)
- Tiến độ & kết quả kiểm thử: [PROGRESS.md](PROGRESS.md)
