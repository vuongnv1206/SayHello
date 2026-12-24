# SayHello · Quy tắc phát triển dự án

## 1. Nguyên tắc cốt lõi

- **Một nhánh `main` duy nhất:** không chia nhánh phát triển song song hay giữ phiên bản cũ trong mã nguồn.
- **Lấy tấm thiệp làm trung tâm (*Card-as-Centerpiece*):** thiệp cưới phải hiện ngay tên cô dâu chú rể, ngày dương/âm lịch, địa điểm và nút xác nhận tham dự trong 5 giây đầu ở mọi màn hình (`320px`, `390px`, `1440px`).
- **Ảnh thật của khách là nhân vật chính:** mọi vị trí ảnh phải tách khỏi nền, chữ và họa tiết; thiếu ảnh thì tự thu gọn, tuyệt đối không để ảnh demo lọt vào thiệp giao khách. Cấm dùng ảnh người do AI tạo trông như ảnh chụp người thật trong demo hay fixture.
- **Không React trong trang thiệp:** `packages/engine/` và `packages/themes/*` chạy bằng HTML/JS/CSS thuần qua `renderDocument()` + `runtime.js`.

## 2. Phân hạng sản phẩm (`theme.tier`)

| Hạng | `theme.tier` | Yêu cầu cốt lõi |
|---|---|---|
| **Standard** | `basic` | Đủ bìa, lời mời, hai gia đình, lịch, bản đồ, album, RSVP, mừng cưới, lời chúc và cảm ơn; chữ Việt đủ dấu, dễ tìm giờ & đường đi; bản tĩnh hoàn chỉnh. |
| **Premium** | `premium` | Đạt Standard, có hướng mỹ thuật & tài sản riêng, mở thiệp đặc trưng và ít nhất hai đoạn thân được thiết kế riêng về bố cục hoặc tương tác. |
| **Signature (VIP)** | `signature` | Trải nghiệm tổng thể vượt rõ Premium trên cùng dữ liệu từ mở đến kết; có storyboard và bản giảm chuyển động; cho phép tối giản tinh tế. |

## 3. Tiêu chuẩn kỹ thuật & Kiểm chứng

- **Mở bìa & chuyển động:** mở bìa `<= 900ms` (hoặc có `data-skip` nếu dùng `data-ritual`), hỗ trợ nhạc nền, hiệu ứng chạm/hoa rơi có nút `✦` bật/tắt, bản đứng yên `?tier=lite` và `prefers-reduced-motion: reduce`.
- **Album 8 ảnh & cuộn vòng:** mỗi mẫu mở bán có đúng `8` ảnh khác nhau trong `demo.images.album`; dùng chung `bindFilmstrip` và `lightbox` từ `@sayhello/engine`, không sao chép logic album vào từng mẫu.
- **Chữ & an toàn:** thân bài `>= 16px`, nhãn `>= 13px`, tương phản `>= 4.5:1`; escape HTML qua ``html`...` ``; kiểm tra đầu vào qua `parseInvitationInput()` và `parseGuestInput()`.
- **Đồng bộ & kiểm thử:** sau khi sửa `packages/*`, chạy `node apps/web/scripts/sync-engine.mjs` (dùng Node 24) và kiểm chứng `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` trước khi commit/push.

## 4. Làm việc qua nhiều máy & nhiều phiên

- Đọc [trạng thái](docs/STATUS.md), kiểm tra Git và README chủ đề. Xem [quy trình](docs/THEMES.md) và [hợp đồng](docs/AGENT-NOTES.md) trước khi sửa.
- Phân tích toàn bộ nguồn và chờ chủ dự án duyệt phương án trước khi dựng mẫu. Giữ ID, URL và dữ liệu cũ. Chuyển cấu trúc, đối chiếu, sau đó sửa lỗi kỹ thuật. Đề xuất nâng cấp mỹ thuật riêng.
- Dùng packages/themes/<ten-chu-de>/<basic|premium|signature> ngay từ bản đầu. Không import nội bộ chủ đề khác. Không sửa mã sinh.
- Một README mỗi chủ đề, một STATUS cho tiến độ. Cập nhật tại nguồn. Chỉ thêm tài liệu cho trách nhiệm độc lập lâu dài. Không tạo báo cáo theo phiên.
- Đối chiếu [góc nhìn người mua](docs/GOC-NHIN-NGUOI-MUA.md) và [phân hạng](docs/ALBUM-VA-PHAN-HANG.md). Không lưu bí mật hay dữ liệu khách thật.
