# Kiểm bản Việt trước khi trình

Khi có nội dung đạt tiêu chí và được thêm vào [Kho sáng tạo](KHO.md), kiểm tra trong cùng đợt thay đổi. Tìm cảnh từ cả ba chế độ, so bản thử với demo, kiểm tra đặt lại, xem trên điện thoại và khung rộng. Thao tác thử chỉ có hiệu lực trong phiên, không gửi biểu mẫu thật. Kiểm tra quyền quản trị khi thay API.

Ghi gọn kết quả, lỗi và giới hạn theo [mức kiểm chứng](../THEMES.md#3-kiểm-chứng-và-bàn-giao). So phần có nguồn với bản gốc và phần bổ sung với ý đồ, nhu cầu khách và bản sắc xuyên suốt. Phân biệt quan sát kỹ thuật với nhận xét mỹ thuật.

## Ba lớp nghiệm thu

1. **Mỹ thuật & Chất liệu (`material` / `layout`).** So cùng kích thước, chữ, ảnh, vật liệu, khoảng trống và trình tự từng cảnh.
2. **Cơ chế, Chuyển động & `fx` (`mechanic` / `motion` / `fx`).** Đối chiếu thông số `[nguồn]` đã trích từ mã nguồn công khai. Quay/kiểm tra mở thường từ lúc tải, cuộn đến kết, thử cử chỉ, album, bỏ qua (`data-skip`), tắt/bật `✦` (kiểm lớp 5 `fx` tắt hẳn nhưng lớp 1 vẫn mở được) và `?tier=lite` và `prefers-reduced-motion` riêng. Ảnh capture với `open=1` và `tier=lite` chỉ kiểm bố cục tĩnh.
3. **Sản phẩm.** Thử dữ liệu và thiết bị theo bảng dưới, thêm đổi mẫu và lưu lại trong môi trường thử. Giữ bằng chứng gọn, video nặng ngoài Git.

Thiếu đặc điểm bắt buộc hoặc chưa kiểm được thì ghi rõ phần còn mở. Chỉ chủ dự án duyệt mỹ thuật.

## Ranh giới kỹ thuật hiện có

- [Trình tạo](../../apps/web/src/components/editor/invite-editor.tsx), [trình ảnh](../../apps/web/src/components/editor/photos/photo-editor.tsx) và [phân bổ ảnh](../../apps/web/src/lib/photo-layout.ts) xử lý dữ liệu của đôi cưới. Kiểm giữ bố cục khi đổi mẫu theo [hồ sơ album](../ALBUM-VA-PHAN-HANG.md). Không suy ra migration đã chạy trên môi trường thật.
- [Khai báo mẫu](../../packages/engine/src/define-theme.js) có cảnh và tính năng cung cấp. [Bộ dựng](../../packages/engine/src/render.js), [khối dữ liệu](../../packages/engine/src/blocks.js) và [trình xem ảnh](../../packages/engine/src/client/photos.js) là thành phần sẵn có. Có thể tận dụng chức năng, giữ bố cục và cách chuyển riêng của từng nguồn. Chưa thay đổi mặc định của engine.
- Mỗi bản thử có mã riêng, URL tái hiện được. Không ghi đè ID cũ, sửa tay [registry sinh](../../apps/web/src/lib/themes.generated.ts) hay tự thêm vào [danh sách chọn](../../apps/web/src/lib/themes.ts). Xem [hướng dẫn kỹ thuật](../THEMES.md) khi thực hiện.

## Phiếu kiểm

| Phạm vi | Cần quan sát | Nếu không đạt |
|---|---|---|
| Độ sát nguồn | Đã trích đúng thông số `[nguồn]` chưa; so hai bản cùng chiều rộng về khoảng trống, chữ, phần ảnh bị cắt, thời điểm chạm và kết | Ghi chênh lệch, phân biệt lỗi với điều chỉnh do tiếng Việt. |
| Tiếng Việt | Tên ngắn và dài, chữ có dấu, hai họ, giờ, ngày, địa chỉ dài, lời cảm ơn | Sửa ngắt dòng, tránh ép cỡ chữ hoặc cắt tên. |
| Tự tạo | Chọn mẫu trước và ảnh trước, thử trước đăng nhập, A → B → A rồi tải lại | Ghi bước chưa hỗ trợ và phạm vi lỗi. Không coi demo là bằng chứng luồng thật. |
| Ảnh | Không ảnh, một ảnh, ít ảnh chẵn/lẻ, tám và hơn tám ảnh khác nhau, bộ ảnh thường thứ hai, ngang dọc sáng tối. Demo cho chọn có tối thiểu 8 ảnh album | Thu gọn ảnh thiếu, giữ màu, không lặp sát nhau, không có ảnh demo trong thiệp khách. |
| Khách mời | Một lễ, nhiều ngày, khách chỉ được mời một buổi, chỉ đường, hồi âm, lời chúc, QR có hoặc thiếu | Chặn duyệt nếu sai giờ, sai người, lộ dữ liệu, gửi lỗi hoặc QR sai. |
| Thao tác & 5 lớp | Mở, cuộn nhanh, tắt nút `✦` (tắt `fx`, giữ nguyên mở/hồi âm), `?tier=lite` và `prefers-reduced-motion` riêng, tắt nhạc, vuốt hai chiều, chọn ảnh nhỏ, đóng về vị trí, bàn phím khi nhập form | Thử lại khi bỏ `fx`/chuyển động, giữ hành động chính dùng được. |
| Bằng chứng | 320, 390, 1440 px, chọn ảnh, đoạn quay hoặc thông số theo điểm cần chứng minh. Ghi riêng Safari iOS, Zalo, Chrome giả lập | Ghi thiết bị chưa thử. Không ghi đạt khi thiếu bằng chứng. |

## Lệnh kiểm tra từ gốc dự án

- Đồng bộ tài nguyên khi cần bằng `npm run sync -w @sayhello/web`. Web chạy đồng bộ trong `predev` và `prebuild`. Xem thay đổi sinh ra trước khi đưa vào Git.
- Kiểm kỹ thuật bằng `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`. Khi thay luồng tạo thiệp, chạy `npm run test:couple` sau build với cơ sở dữ liệu tạm.
- Sau đồng bộ, chạy `node scripts/tools/theme-review.mjs --serve <id>`. Kiểm tra đúng URL trước khi chụp. Thử cả album, nút `✦` và chế độ `lite` trên web.
- Kiểm lại mẫu cũ chịu ảnh hưởng nếu thay thành phần chung. Phân biệt bản thử, thiết kế đã duyệt và bản phát hành. Chỉ cập nhật danh mục sau quyết định riêng.
