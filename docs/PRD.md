# PRD · SayHello (Thiệp cưới online)

> **Mục đích tài liệu:** Xác định sản phẩm đang xây dựng, đối tượng sử dụng, giá trị cốt lõi và phạm vi tính năng.

---

## 1. Sản phẩm & Định vị

**SayHello** là nền tảng thiệp cưới online lấy **tấm thiệp làm trung tâm** (*Card-as-Centerpiece*): mỗi mẫu là một kiến trúc bố cục, chất liệu và nghi thức mở thiệp riêng (`Layout × Topic × Moment`), mở nhanh trên điện thoại qua Zalo/Messenger, hiện ngay tên cô dâu chú rể, ngày dương và âm lịch, địa điểm và nút xác nhận tham dự.

### Nguyên tắc sản phẩm (chủ dự án đã chốt)
- **Chưa launch vội — hoàn thiện sản phẩm đạt chuẩn trước khi mở bán:** Tập trung nâng cấp đồng bộ chất lượng thẩm mỹ, hệ thống hiệu ứng và trải nghiệm tạo thiệp trước khi đẩy ra thị trường.
- **Một lần mua, một thiệp cưới, một link chính** `/t/<slug>/`. Các buổi lễ, thông tin, ảnh, hồi âm và lời chúc cùng nằm trong thiệp đó. Không bán bộ nhiều thiệp hoặc yêu cầu khách chia sẻ nhiều link.
- **3 phân khúc thuần theo đẳng cấp mẫu & bộ hiệu ứng (`theme.tier`):** **Tiêu chuẩn** (`basic` · đề xuất `299.000đ`), **Cao cấp** (`premium` · đề xuất `499.000đ`), **Signature** (`signature` · đề xuất `799.000đ`), cấu hình qua `PRICE_PER_INVITE`, `PRICE_PER_PREMIUM_INVITE`, `PRICE_PER_SIGNATURE_INVITE`. Không có bản Free công khai; cặp đôi được tạo và xem trước đầy đủ trước khi thanh toán kích hoạt. Có thể kèm add-on làm hộ trọn gói.
- **Phân tách trục Phân khúc và trục Phong cách:** Có cả mẫu **thanh lịch** và mẫu **đặc sắc**; trục Phong cách (`Thanh lịch` / `Đặc sắc`) giúp chọn gu thẩm mỹ, tách biệt khỏi trục Phân khúc (`Tiêu chuẩn` / `Cao cấp` / `Signature`). Kế hoạch phân loại/remake chi tiết ở [TASKS.md](TASKS.md), tiêu chí ở [DESIGN.md](DESIGN.md).
- **Tự động hoá ảnh 100%:** Toàn bộ khâu tách nền (AI), căn khung và nén WebP do hệ thống thực hiện tự động; chủ dự án không phụ trách edit hay chỉnh sửa ảnh thủ công cho khách.
- **Quản lý khách mời giữ gọn:** Duy trì bộ tính năng hiện có (danh sách lưu DB, link `?k=&n=`, QR, ước tính mâm cỗ, RSVP, in lưu bút PDF), không phình to thành CRM phức tạp.
- Nhìn vào mẫu nào cũng phải nhận ra ngay là **thiệp cưới**: lời mời trang trọng, tên cô dâu chú rể là nhân vật chính.
- **Topic = ý tưởng & chất liệu xuyên suốt**, không chỉ đổi bảng màu; mỗi mẫu có 1 khoảnh khắc mở thiệp chữ ký (`moment`).
- **Thông tin cưới dễ tìm:** ngày dương lịch, âm lịch, giờ lễ/tiệc, địa điểm, chỉ đường và nút xác nhận tham dự phải tiếp cận nhanh trên màn hình nhỏ (`320px`–`390px`) lẫn máy tính (`1440px`).
- **Mỗi ảnh một chỗ:** không ghép lưới hay dải ảnh nhỏ; tiêu đề và nút dùng lời thiệp cưới phổ thông.
- **Thiệp thuần HTML/JS không React:** nhẹ, mở bìa `<= 900ms`, có nút `✦` bật/tắt hiệu ứng và có bản tĩnh (`?tier=lite` / `prefers-reduced-motion`).

---

## 2. Đối tượng sử dụng & Nhu cầu

| Nhóm người dùng | Nhu cầu chính | Điểm chạm trên hệ thống |
|---|---|---|
| **Khách mời** | Mở thiệp mượt trên Zalo/Messenger, xem rõ giờ & địa điểm, thêm lịch (`.ics` / Google Calendar), gửi xác nhận tham dự, gửi lời chúc, mừng cưới qua VietQR (có chép STK) | Một link chính `/t/<slug>/` |
| **Cặp đôi** | Chọn từ 28 mẫu nguồn (phân bổ theo 3 phân khúc Tiêu chuẩn / Cao cấp / Signature, kèm các mẫu Signature bổ sung) × 3 chủ đề, cá nhân hoá nhanh (tên, hai gia đình, âm lịch, giọng, nhạc, lời riêng), tải ảnh cưới riêng & tách nền AI 1 chạm, quản lý danh sách gửi khách (link riêng `?k=...` & QR), theo dõi hồi âm/lời chúc, thanh toán kích hoạt thiệp | `/`, `/demo/<mẫu>/`, `/thu/<mẫu>/`, `/dang-nhap/`, `/tao-thiep/`, `/quan-ly/`, `/quan-ly/<slug>/` |
| **Quản trị / Vận hành** | Duyệt đơn hàng chuyển khoản VietQR, chạy dọn ảnh Storage mồ côi, theo dõi kiểm thử và chất lượng mẫu | `/admin/`, `npm run photos:gc`, bộ kiểm thử `tests/` |

---

## 3. Phạm vi tính năng hiện hành & Định hướng mở rộng (08/12/2026)

1. **28 mẫu thiệp trong mã nguồn local** (hiện `6 basic`, `22 premium` theo `theme.tier`, chuẩn bị phân bổ lại vào 3 phân khúc `Tiêu chuẩn` / `Cao cấp` / `Signature`), mỗi mẫu hỗ trợ **3 bảng màu/chủ đề** và ảnh OG xem trước (`/t/<slug>/anh/`). Mục tiêu kế tiếp: chuẩn hoá pool ảnh demo đồng bộ cho toàn bộ 28 mẫu, gắn hệ hiệu ứng mới và phát triển thêm **4 mẫu Signature át chủ bài** (`dia-than`, `dem-hoi-an`, `tranh-dong-ho`, `pha-le`). Sản phẩm chính là **thiệp mời cưới**; các route Báo hỷ/Ăn hỏi/Cảm ơn còn trong mã là tương thích kỹ thuật hiện có, không phải ba sản phẩm/link cần bán và phát triển thêm. *(18 mẫu chưa tích hợp đang làm lại; ba bản mã WIP trùng đã xoá, còn tài nguyên dư chưa xoá hết.)*
2. **Hệ thống 4 trụ cột hiệu ứng cốt lõi** (JS/CSS thuần không React, có nút `✦` và tắt hoàn toàn ở `?tier=lite` & `prefers-reduced-motion`):
   - **AI Tách nền 1 chạm + Ảnh chiều sâu 2.5D:** Gọi API `BiRefNet`/`RMBG-2.0` phía máy chủ (có quota theo thiệp) xuất WebP trong suốt lưu vào `wedding-photos`, kết hợp parallax theo cuộn và nghiêng máy (Gyroscope).
   - **Chất liệu & Ánh kim xúc giác:** Phản quang nhũ vàng/ép kim/men sứ theo chuyển động, vật lý mở thiệp và hoa rơi/hạt né chạm.
   - **Tương tác lưu niệm khách mời (Keepsake):** Ký tên tay (SVG path tối giản `<= 2KB`) / đóng triện / thả đèn kèm lời chúc (mẫu Signature), hiển thị khi in sổ lưu bút PDF.
   - **Audio Craft theo khoảnh khắc:** Chọn điểm bắt đầu đoạn điệp khúc (`musicStart`), nhạc fade-in khi mở bìa và âm thanh mở thiệp nhẹ tắt/bật chủ động.
3. **Cổng cặp đôi & Cá nhân hoá:**
   - Đăng nhập bằng liên kết email (Magic Link), giới hạn 5 thiệp/tài khoản, nhân bản thiệp (chỉ chép nội dung), xoá thiệp (xác nhận lại slug).
   - Ảnh cưới riêng (`wedding-photos` bucket riêng tư): ảnh đôi, chú rể, cô dâu, tối đa 8 ảnh album và 3 ảnh tách nền tuỳ chọn; kiểm định dạng thực, nén WebP tối đa 2400px.
   - Danh sách gửi khách lưu DB (`invitation_contacts`) đồng bộ giữa các thiết bị với cơ chế `revision` chống ghi đè (`409`), tạo hàng loạt link `?k=...` và QR.
   - Quản lý khách mời: thống kê người tham dự theo nhà trai/nhà gái, ẩn/hiện hoặc xoá vĩnh viễn lời chúc, khoá nhận hồi âm mà vẫn giữ thiệp công khai, xuất CSV, in sổ lưu bút PDF.
4. **Đơn hàng & Kích hoạt:** Thanh toán VietQR theo 3 phân khúc `theme.tier` (`basic` / `premium` / `signature`) cấu hình qua `PRICE_PER_INVITE`, `PRICE_PER_PREMIUM_INVITE`, `PRICE_PER_SIGNATURE_INVITE`, kích hoạt qua `/admin/` hoặc webhook.
5. **Backlog giai đoạn sau (ghi nhận, chưa triển khai ngay):** Hệ thống **Đối tác / CTV ăn % hoa hồng** (Studio ảnh cưới, Wedding Planner, Tiệm in thiệp giấy) và **thanh toán VietQR tự động qua Webhook** (SePay / PayOS).

---

## 4. Tài liệu liên quan

- Kiến trúc kỹ thuật & API: [ARCHITECTURE.md](ARCHITECTURE.md)
- Chuẩn thiết kế & token CSS: [DESIGN.md](DESIGN.md)
- Quy trình & ràng buộc AI: [RULES.md](RULES.md)
- Danh sách việc cần làm: [TASKS.md](TASKS.md)
- Tiến độ & kết quả kiểm thử: [PROGRESS.md](PROGRESS.md)
