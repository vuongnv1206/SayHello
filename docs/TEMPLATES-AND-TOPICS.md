# Danh mục thiệp và bảng màu

Chạy `node apps/web/scripts/sync-engine.mjs` rồi `npm run themes` từ gốc dự án để xem tên, mã, hạng, nguồn, thời gian mở và bảng màu. Danh mục lấy từ manifest sinh tự động. Thứ tự và quyền tạo mới lấy từ [trình tạo](../apps/web/src/lib/themes.ts). Trạng thái duyệt nằm trong [hồ sơ chủ đề](../packages/themes/) và [tiến độ](STATUS.md).

## Đường dẫn

- Xem trước bằng `/demo/<id>/`, thử bảng màu bằng `/demo/<id>/<topic>/`.
- Kiểm tra thiệp báo hỷ, ăn hỏi và cảm ơn theo khả năng của từng mẫu.
- Thử chế độ tĩnh với `?tier=lite` và thiết lập giảm chuyển động của thiết bị.

## Nguyên tắc chung & Liên kết kiểm chuẩn

- **Mở bìa rõ ràng:** luôn có nút `data-open`; nghi thức mở dài (`data-ritual`) bắt buộc có nút `data-skip` mở trong `<= 900ms`.
- **Thiệp báo hỷ (`announce`):** giữ nguyên bìa, đổi lời mời thành lời báo tin, chỉ giữ lễ thành hôn (hoặc lễ vu quy), bỏ hồi âm/mừng cưới/`#sh-quick`, giữ sổ lời chúc.
- **Tiêu chuẩn thẩm mỹ, Anti-Cringe & Rubric nghiệm thu:** xem [DESIGN.md](DESIGN.md).
- **Quy trình kiểm thử từng mẫu:** `node scripts/tools/preview-theme.mjs <thư-mục-mẫu>` và `npm test`.
