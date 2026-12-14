# Quy tắc kỹ thuật và quy trình · SayHello

## 1. Git

- **Chỉ làm trên nhánh `main`.** Không tạo nhánh phát triển song song, không chia phiên bản trong mã (không `v2`, không thư mục bản cũ). Lịch sử cũ nằm trong git.
- Thông điệp commit ngắn gọn bằng tiếng Việt, mỗi commit một mục tiêu.
- Chạy `npm test`, `npm run build`, `npm run lint`, `npm run typecheck`, `npm run test:api`, `npm run test:couple` và `npm run test:smoke` trước khi đẩy (khớp `.github/workflows/check.yml`). Chức năng nào xong và đạt kiểm thử thì đẩy ngay (chủ dự án, 01/12/2026); phần dở hoặc còn lỗi để trên máy. Xoá và thao tác khó đảo ngược vẫn phải hỏi.
- Phát triển trên máy chỉ dùng lệnh npm, **không cần Docker** (chủ dự án, 30/11/2026).
- Không `push --force` lên `main`.
- Đổi cấu trúc, mẫu hoặc lệnh thì cập nhật `README.md`, `CLAUDE.md` và `docs/` trong cùng commit. Tài liệu hết dùng thì xoá.

## 2. Ràng buộc mã nguồn

1. **Không React trong trang thiệp** (`packages/engine/`, `packages/themes/*`): thiệp dựng bằng HTML/JS thuần từ `renderDocument()` rồi nâng cấp qua `packages/engine/src/client/runtime.js`.
2. **Next.js 16** trong `apps/web/`: đọc `apps/web/AGENTS.md` và `node_modules/next/dist/docs/` trước khi sửa.
3. **Mở bìa và chuyển động:**
   - Mở bìa xong trong `<= 900ms` (chuẩn `450–700ms`). Ngoại lệ chủ dự án duyệt ngày 26/11/2026: mẫu có nghi thức mở dài (như mở cổng, rót tháp ly, xoay đèn kéo quân, mài sơn mài) đánh dấu nút bằng `data-ritual` và phải có nút `data-skip` thấy ngay trên màn đầu, mở trong `<= 900ms`.
   - Chuyển động được khuyến khích (chủ dự án bỏ các luật cấm ngày 01/12/2026). Hạt rơi liên tục dùng `ambient()` của bộ máy.
   - Có bản tĩnh `?tier=lite`, theo `prefers-reduced-motion`, gắn `bindContextLoss` khi dùng WebGL.
   - Bìa phải vừa màn đầu ở cả `360×640`, `375×600`, `360×740`, `414×736`, `390×844` (và phông dự phòng rộng): chạy `node tests/cover-fit.mjs` với server đang chạy. Trình duyệt Linux dùng phông rộng hơn Windows nên CI bắt được lỗi mà máy Windows không thấy.
   - Không dùng `getPointAtLength` trong vòng lặp trên đường dài suốt trang (chặn luồng chính hàng giây); tự lấy mẫu từ các đoạn Bézier.
4. **Chữ và tương phản:** thân bài `>= 16px`, nhãn tiếng Việt `>= 13px`, tương phản `>= 4.5:1`, font có bộ ký tự `vietnamese`, tách chữ bằng `splitText()`, không tràn ngang ở `320×568`, `390×844`, `1440×900`.
5. **An toàn:** HTML escape qua `` html`...` `` (`raw()` chỉ cho chuỗi tĩnh tự viết); chặn `?topic=__proto__`; link VietQR qua `qrUrl()` hoặc `encodeURIComponent`; dữ liệu cặp đôi kiểm tra qua `parseInvitationInput()` (`content <= 9800` byte UTF-8) và dữ liệu khách qua `parseGuestInput()`; ảnh xem trước `/t/<slug>/anh/` chỉ phục vụ cho thiệp đã `published`.
6. **Ảnh:** dùng ảnh minh hoạ đã được phép hoặc ảnh khách tải lên; được tạo tranh, tĩnh vật và chất liệu cho remake theo quyết định 14/12/2026. Không tạo người AI giống người thật. Ghi nguồn/quy trình asset trong brief; không nhúng tên/ngày/thông tin khách vào ảnh trang trí.
7. **Mỗi ảnh một chỗ** (chủ dự án, 30/11/2026): không ghép lưới, không dải ảnh nhỏ, không đặt hai ảnh sát nhau. Mỗi khung nhìn một ảnh lớn, đặt ở chỗ có ý nghĩa (chú rể cạnh nhà trai, cô dâu cạnh nhà gái, hai người cạnh lời mời hoặc lời cảm ơn).
8. **Tiêu đề và nút là lời thiệp cưới** (chủ dự án, 30/11/2026): Mở thiệp, Lễ thành hôn, Thời gian và địa điểm, Album ảnh cưới, Chuyện của chúng mình, Xác nhận tham dự, Gửi xác nhận, Mừng cưới, Sổ lời chúc, Lời cảm ơn. Chủ đề thể hiện bằng bố cục, chữ, màu và một tương tác; không đổi tên mục theo ẩn dụ, không nhãn kỹ thuật hay mã số trang trí.

## 3. Bảo mật và dữ liệu

- Không commit `.env`, khoá `service_role` của Supabase, mật khẩu hay token.
- Không đưa dữ liệu thật của cặp đôi (tên, số điện thoại, tài khoản, ảnh) vào `demo.json`, `docs/` hay test. Dùng tên giả và số `0000000000`.
- Kiểm thử tự động không được ghi vào Google Sheet thật (các bộ test chặn `script.google.com`).
