# Làm mẫu thiệp cho đẹp: cách Claude làm, để agy theo

> Viết ngày 04/12/2026 theo yêu cầu của chủ dự án. Đọc cùng `docs/TAO-MAU-MOI.md` và `docs/DESIGN.md`.

## 0. Nạp skill trước khi làm

| Skill | Dùng để làm gì | Có sẵn tại |
|---|---|---|
| `frontend-design` | Chọn hướng thẩm mỹ rõ ràng, tránh giao diện chung chung | `C:\Users\admin\.agents\skills\frontend-design\SKILL.md` |
| `webapp-testing` | Chụp màn hình bằng Playwright để tự soi | `C:\Users\admin\.agents\skills\webapp-testing\SKILL.md` |

Đọc hết hai tệp `SKILL.md`. Nếu công cụ của bạn không tự nhận, cài bằng `npx skills add anthropics/skills --skill frontend-design --skill webapp-testing`.

## 1. Vì sao mẫu bị chê "xấu, chả có gì đặc biệt"

Đã gặp thật trong dự án này (Men Lam và Thêu Tay bản đầu, Quạt Lụa bản đầu):

- Cả trang một nền nhạt, phẳng, không có chiều sâu.
- Vật chính vẽ bằng vài đường SVG/CSS, nhìn như hình minh hoạ rẻ tiền.
- Bìa một kiểu, mở ra bên trong một kiểu khác.
- Ảnh cô dâu chú rể bé xíu trên máy tính.
- Làm xong chỉ chạy test, **không mở ảnh ra nhìn**. Test đạt không có nghĩa là đẹp.

## 2. Trước khi viết mã

1. Mở 3 mẫu chủ dự án thấy đẹp (`mam-qua`, `vuon-trang`, `thiep-noi`) và chụp bìa của chúng. Đó là mức tối thiểu.
2. Trả lời bằng chữ: vật chính là gì; một động tác mở thiệp là gì; sau khi mở, vật đó đi đâu; ba lớp chiều sâu là gì.
3. Dựng bản phác tĩnh trong `prototypes/`, chụp ảnh, tự so với bước 1. Chưa bằng thì chưa viết mẫu.

## 3. Vẽ vật chính

- Chọn chất thể hiện theo từng mẫu: ảnh tĩnh vật/chất liệu, tranh được tạo mới hoặc SVG/Canvas khi cần lớp tương tác. Ghi nguồn và quy trình trong brief; xuất WebP phù hợp để dùng trên điện thoại. Không tạo người AI giống người thật.
- Vật liệu phải nhất quán về phối cảnh, ánh sáng và nét vẽ. Gradient, bóng, viền sáng, hạt và chi tiết không phải danh sách bắt buộc. Không dùng vầng sáng, hoa góc hoặc nhũ vàng làm phụ kiện mặc định.
- Tỉ lệ vật chính theo bố cục và chiều cao màn hình; tên, ngày, khách mời và nút mở phải đọc/thao tác được ngay. Mẫu lấy ảnh hoặc chữ làm trung tâm không bắt buộc có vật chính.
- Giữ chủ đề nhưng được đổi bố cục và cách mở để tăng chất lượng theo [kế hoạch 22 mẫu](de-xuat/remake-22-mau.md).

## 4. Màu và nhịp

- Xen **tấm nền đậm** (xanh men, lụa xanh thẫm, biển sâu) với **tấm nền sáng**. Chữ nhũ vàng trên nền đậm, mực đậm trên nền sáng.
- Chủ dự án không thích: tím, cảnh trí đỏ tràn lan, búp sen đóng kín, tráp quá khổ.
- Mỗi bảng màu có cân bằng sáng/tối và tương phản riêng; chỉ vẽ lại hình khi chất liệu cần thay. Không đổi hue toàn bộ tranh.

## 5. Liền mạch từ bìa vào trong

- Màn đầu dùng cùng nền, cùng vật chính với bìa.
- Cuối nghi thức mở, dùng `noiCanh(bia, nguon, dich, …)` của bộ máy để vật chính bay vào đúng chỗ ở màn đầu. Phần tử đích không gắn `reveal()`.

## 6. Chuyển động

- Một khoảnh khắc mở nổi bật, phản hồi rõ khi khách thao tác. Chuyển động nền chỉ dùng khi có lý do cụ thể trong brief; không bắt buộc hoa rơi hay reveal từng khối.
- Dùng engine cho hành vi chung; tránh bộ hạt và vòng lặp riêng khi engine đã hỗ trợ.
- Bản `?tier=lite` và `prefers-reduced-motion` đứng yên hoàn toàn, đủ nội dung. Công tắc hiệu ứng và `content.effects = false` phải được tôn trọng.

## 7. Tự soi (bắt buộc, trước khi báo xong)

Chụp bìa, các khung trong lúc mở (350 / 800 / 1300 / 2000 / 5000ms) và **mọi phần** ở 390×844 **và** 1573×835. Mở từng ảnh ra xem và tự hỏi:

1. Đặt cạnh `mam-qua`, có thua rõ không?
2. Có mảng nào trống, nhạt, chữ khó đọc không?
3. Ảnh chân dung trên máy tính có rộng từ khoảng 380px không?
4. Khung hình lúc mở có chỗ nào nhảy cảnh không?
5. Người lạ nhìn 1 giây có biết đây là thiệp cưới không?

Còn một câu trả lời xấu thì sửa tiếp, chưa báo xong. Báo cáo kèm đường dẫn ảnh chụp và nói thật chỗ nào còn yếu.

## 8. Chạy kiểm tra

`node tests/preview-theme.mjs <thư mục mẫu> --shots <thư mục ảnh>` và `node --test <thư mục mẫu>/test/contract.test.js`. Thêm mẫu mới phải chạy `npm install --package-lock-only`.

## 9. Lỗi đã gặp thật, đừng lặp lại

- Bộ máy **không có** `mount` ở cấp mẫu. Hoa rơi và hiệu ứng lướt phải gọi trong `mount` của một cảnh (thường là màn đầu).
- Chữ ký đúng: `reveal(ctx, '.theme-<id> .sh-scene .<lớp>', { step })`, `ambient(ctx, { shape: 'canh'|'giay'|'bot', colors, count, size })`, `perform(ctx, '.theme-<id>', { colors })`, `hoverFx(ctx, '<bộ chọn>', { tilt })`. Mở tệp trong `packages/engine/src/` đọc trước khi gọi.
- `dragOpen` tự thêm một thẻ `<i>` vào tay kéo: đừng viết CSS `.tay-keo i` chung chung.
- Chữ tiêu đề, nút là lời thiệp cưới thường ("Chú rể và cô dâu"), không đặt chữ cho vui.
- Ảnh minh hoạ cô dâu phải cùng loại với ảnh chú rể (vest thì đi với váy cưới, áo dài đi với áo dài).
- Công cụ soi: `node tests/chup-mau.mjs <id> <thư mục ảnh>` (mẫu phải đang nằm trong `packages/themes/`); mẫu còn trong `packages/themes-wip/` thì dùng `node tests/preview-theme.mjs <thư mục> --shots <thư mục ảnh>`.

## Chất riêng (chủ dự án, 05/12/2026)

"Ngoài tông màu ra thì chả có gì đặc biệt" là mẫu chưa đạt. Mỗi mẫu mới bắt buộc có: (1) cách mở của riêng nó; (2) một yếu tố đặc trưng sống suốt cả trang khi lướt; (3) một việc khách được tự tay làm; (4) bố cục phần riêng, không chép khung mẫu khác. Ví dụ đã làm: `bien-som` (sóng trào, vẽ lên cát, dấu chân thành trái tim, chai lời chúc).

## 10. Phân việc đợt mở rộng (đêm 04/12/2026)

| Mẫu | id | Người làm |
|---|---|---|
| Lễ Thượng Đăng (thay Đèn Kéo Quân) | `thuong-dang` | Claude |
| Ô Cửa Đông Dương | `cua-dong-duong` | Claude |
| Trầu Cau | `trau-cau` | Claude |
| Cổng Lá Dừa miền Tây, Thánh Đường | `la-dua`, `thanh-duong` | Claude |
| Hiên Hoa Giấy | `hoa-giay` | agy (làm trước) |
| Hộp Nhẫn Nhung | `hop-nhan` | agy (làm sau) |

Quy tắc cho agy: mỗi lần một mẫu, viết trong `packages/themes-wip/<id>/` (tạo bằng `node tests/new-theme.mjs`). **Không** sửa `apps/web/`, `packages/engine/`, `package-lock.json`, mẫu khác; không chạy lệnh git. Làm bản phác tĩnh trong `prototypes/` trước, báo đường dẫn ảnh. Xong mẫu: `preview-theme` đạt hết, kèm ảnh; Claude soát rồi mới đưa vào web và đưa lên.
