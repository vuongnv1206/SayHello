# Quy tắc kỹ thuật và quy trình · SayHello

## 1. Git

- **Chỉ làm trên nhánh `main`.** Không tạo nhánh phát triển song song, không chia phiên bản trong mã (không `v2`, không thư mục bản cũ). Lịch sử cũ nằm trong git.
- Thông điệp commit ngắn gọn bằng tiếng Việt, mỗi commit một mục tiêu.
- Chạy `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` (và `npm run test:api`, `npm run test:couple`, `npm run test:smoke` khi đổi API/engine/UI) trước khi đẩy — khớp `.github/workflows/check.yml`.
- Phát triển trên máy chỉ dùng lệnh npm, **không cần Docker**.
- Không `push --force` lên `main`. Không tự commit/push hoặc xoá diện rộng khi chưa có xác nhận.
- Đổi cấu trúc, mẫu hoặc lệnh thì cập nhật `README.md`, `CLAUDE.md` và `docs/` trong cùng commit.

## 2. Ràng buộc mã nguồn

1. **Không React trong trang thiệp** (`packages/engine/`, `packages/themes/*`, `packages/standard-kit/`): thiệp dựng bằng HTML/JS thuần từ `renderDocument()` rồi nâng cấp qua `packages/engine/src/client/runtime.js`.
2. **Next.js 16** trong `apps/web/`: đọc `apps/web/AGENTS.md` và `node_modules/next/dist/docs/` trước khi sửa.
3. **Mở bìa và chuyển động:**
   - Mở bìa xong trong `<= 900ms` (chuẩn `450–700ms`). Mẫu có nghi thức mở dài đánh dấu nút bằng `data-ritual` và phải có nút `data-skip` thấy ngay trên màn đầu, mở trong `<= 900ms`.
   - Chuyển động được khuyến khích. Hạt rơi liên tục dùng `ambient()` của bộ máy.
   - Phải có bản tĩnh `?tier=lite`, tôn trọng `prefers-reduced-motion`, gắn `bindContextLoss` khi dùng WebGL.
   - Không dùng `getPointAtLength` trong vòng lặp trên đường dài suốt trang.
4. **Chữ và tương phản:** thân bài `>= 16px`, nhãn tiếng Việt `>= 13px`, tương phản `>= 4.5:1`, font có bộ ký tự `vietnamese`, tách chữ bằng `splitText()`, không tràn ngang ở `320×568`, `390×844`, `1440×900`.
5. **An toàn:** HTML escape qua `` html`...` `` (`raw()` chỉ cho chuỗi tĩnh tự viết); chặn `?topic=__proto__`; link VietQR qua `qrUrl()` hoặc `encodeURIComponent`; dữ liệu cặp đôi kiểm tra qua `parseInvitationInput()` (`content <= 9800` byte UTF-8) và dữ liệu khách qua `parseGuestInput()`; ảnh xem trước `/t/<slug>/anh/` chỉ phục vụ cho thiệp đã `published`.
6. **Ảnh:** dùng ảnh minh hoạ đã được phép hoặc ảnh khách tải lên; được tạo tranh, tĩnh vật và chất liệu. Không tạo người AI giống người thật. Không nhúng tên/ngày/thông tin khách vào ảnh trang trí.
7. **Mỗi ảnh một chỗ:** không ghép lưới, không dải ảnh nhỏ, không đặt hai ảnh sát nhau vô nghĩa. Mỗi khung nhìn một ảnh lớn, đặt đúng ngữ cảnh (chú rể cạnh nhà trai, cô dâu cạnh nhà gái, ảnh đôi cạnh lời mời hoặc lời cảm ơn).
8. **Tiêu đề và nút là lời thiệp cưới:** *Mở thiệp, Lễ thành hôn, Thời gian và địa điểm, Album ảnh cưới, Chuyện của chúng mình, Xác nhận tham dự, Gửi xác nhận, Mừng cưới, Sổ lời chúc, Lời cảm ơn*. Không đóng vai hay gắn mã số kỹ thuật trang trí.

## 3. Bảo mật và dữ liệu

- Không commit `.env`, khoá `service_role` của Supabase, mật khẩu, token, `debug.log` hay `test-results/`.
- Không đưa dữ liệu thật của cặp đôi (tên, số điện thoại, tài khoản, ảnh) vào `demo.json`, `docs/` hay test. Dùng tên giả và số `0000000000`.
- Kiểm thử tự động không được ghi vào Google Sheet thật (các bộ test chặn `script.google.com`).
