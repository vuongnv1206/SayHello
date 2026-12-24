# Quy tắc kỹ thuật và bảo mật · SayHello

## 1. Git & Quy trình

- **Một nhánh `main` duy nhất:** không chia phiên bản trong mã nguồn (`v2`, thư mục bản cũ...). Lịch sử nằm trong Git.
- Thông điệp commit ngắn gọn bằng tiếng Việt, mỗi commit một mục tiêu rõ ràng.
- Chạy `node apps/web/scripts/sync-engine.mjs`, `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` (và `npm run test:api`, `npm run test:couple`, `npm run test:media`, `npm run test:smoke` khi đổi API/engine/UI) trước khi đẩy — khớp `.github/workflows/check.yml`.
- Không `push --force` lên `main`. Cập nhật tài liệu liên quan khi đổi kiến trúc hoặc lệnh chạy.

## 2. Ràng buộc mã nguồn

1. **Không React trong trang thiệp** (`packages/engine/`, `packages/themes/*`, `packages/standard-kit/`): thiệp dựng bằng HTML/JS thuần từ `renderDocument()` rồi nâng cấp qua `packages/engine/src/client/runtime.js`.
2. **Next.js 16** trong `apps/web/`: giữ cấu trúc component theo domain (`ui/`, `layout/`, `showcase/`, `editor/`, `manage/`, `auth/`).
3. **Mở bìa và chuyển động:**
   - Mở bìa xong trong `<= 900ms` (chuẩn `450–700ms`). Mẫu có nghi thức mở dài đánh dấu nút bằng `data-ritual` và phải có nút `data-skip` thấy ngay trên màn đầu, mở trong `<= 900ms`.
   - Hạt rơi liên tục dùng `ambient()` của `@sayhello/engine`; hiệu ứng phải tôn trọng `✦` (`data-fx="off"`), `?tier=lite` và `prefers-reduced-motion`.
   - Gắn `bindContextLoss` khi dùng WebGL; không dùng `getPointAtLength` trong vòng lặp suốt trang.
4. **Chữ và tương phản:** thân bài `>= 16px`, nhãn tiếng Việt `>= 13px`, tương phản `>= 4.5:1`, font có bộ ký tự `vietnamese`, tách chữ bằng `splitText()`, không tràn ngang ở `320×568`, `390×844`, `1440×900`.
5. **An toàn:** HTML escape qua ``html`...` `` (`raw()` chỉ cho chuỗi tĩnh tự viết); chặn `?topic=__proto__`; link VietQR qua `qrUrl()` hoặc `encodeURIComponent`; kiểm tra dữ liệu cặp đôi qua `parseInvitationInput()` (`content <= 9800` byte UTF-8) và dữ liệu khách qua `parseGuestInput()`; ảnh OG `/t/<slug>/anh/` chỉ phục vụ cho thiệp đã `published`.
6. **Ảnh demo & ảnh khách:** dùng ảnh thật có quyền sử dụng hoặc minh hoạ cách điệu rõ là tranh. Không tạo người AI giống người thật. Không nhúng tên/ngày/thông tin khách vào ảnh trang trí.
7. **Album & Bố cục ảnh:** ảnh chân dung (cô dâu, chú rể, hero, cảm ơn) đặt đúng ngữ cảnh và không che mặt; album sử dụng `bindFilmstrip` + `lightbox` của `@sayhello/engine` (8 ảnh ở bản demo, tự thu gọn khi thiếu ảnh ở thiệp thật), không sao chép logic album vào từng mẫu.
8. **Ngôn từ tự nhiên:** tiêu đề và nút là lời thiệp cưới thông thường (*Mở thiệp, Lễ thành hôn, Thời gian và địa điểm, Album ảnh cưới, Xác nhận tham dự, Gửi xác nhận, Mừng cưới, Sổ lời chúc, Lời cảm ơn*).

## 3. Bảo mật và dữ liệu

- Không commit `.env`, khoá `service_role` của Supabase, mật khẩu, token, `debug.log` hay `test-results/`.
- Không đưa dữ liệu thật của cặp đôi (tên, số điện thoại, tài khoản, ảnh) vào `demo.json`, `docs/` hay test. Dùng tên giả và số `0000000000`.
- Kiểm thử tự động không được ghi vào Google Sheet thật.
