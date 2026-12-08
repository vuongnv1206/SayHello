# Cuộn Phim · brief WIP

## Hướng thiết kế

- **Bộ sưu tập:** Đặc sắc. Tệp phim 35 mm, màu hổ phách và lỗ phim là chất liệu thị giác; lời mời cưới, hai họ, cặp đôi, ngày giờ và địa điểm luôn là nội dung chính.
- **Ba phối:** Hổ Phách, Rêu Ô Liu, Đen Trắng. Mỗi phối đổi cả nền, màu chữ nhấn và sắc viền, vẫn dùng chung một bộ ảnh cưới.
- **Nhịp đọc:** bìa kéo mở nhanh → ảnh đôi và thông tin chính → hai gia đình → chân dung cô dâu/chú rể → lịch cưới → hai ảnh cưới khổ lớn → album/trình xem ảnh → hồi âm, quà mừng, lời chúc, cảm ơn.
- **Tương tác:** kéo hoặc bấm mở bìa; cánh phim theo chuột/chạm và hiệu ứng cánh rơi từ engine; reveal/perform/hoverFx từ engine; album/trình xem ảnh dùng hành vi engine. Không có màn hình ghi hình hay câu chuyện máy ảnh.
- **Phạm vi sản phẩm:** một thiệp cưới và một link chính `/t/<slug>/`. Nhóm khách chỉ thay lời chào/lọc buổi lễ theo nghiệp vụ sẵn có.

## Ảnh minh hoạ

Chín minh hoạ vector được vẽ riêng cho WIP theo chất liệu áp phích phim, màu hổ phách và xanh ô liu. Nhân vật là hình khối cách điệu, không có gương mặt tả thực; không dùng người thật hay ảnh AI mô phỏng người thật. Bộ ảnh raster AI trước đó đã được chuyển khỏi thư mục sản phẩm.

| Tệp | Vai trò |
|---|---|
| `cuon-phim-hero.svg` | Minh hoạ chính cạnh lời mời |
| `cuon-phim-groom.svg`, `cuon-phim-bride.svg` | Chân dung minh hoạ cách điệu |
| `cuon-phim-pauseOne.svg`, `cuon-phim-pauseTwo.svg` | Hai cảnh lớn trước album |
| `cuon-phim-albumOne.svg`, `cuon-phim-albumTwo.svg`, `cuon-phim-albumThree.svg` | Album và viewer |
| `cuon-phim-thanks.svg` | Minh hoạ lời cảm ơn |

Đây là minh hoạ demo, không phải ảnh của khách hàng và không thay cho ảnh riêng khách tải lên. Sáu poster vector cũ đã được chuyển khỏi thư mục ảnh sản phẩm sang `test-results/old-cuon-phim-placeholders/`. Chín ảnh AI raster cũ đã được lưu ngoài thư mục sản phẩm tại `test-results/old-cuon-phim-photoreal-archive/` và không còn được tham chiếu.

## Kiểm tra hiện tại

- `node --test packages/themes-wip/cuon-phim/test/contract.test.js`
- `node tests/preview-theme.mjs packages/themes-wip/cuon-phim`
- Preview gồm ba phối màu ở 320/390/1440px, bản nhẹ, nhóm khách, contrast, ảnh tải, RSVP/lời chúc; có kiểm tra viewer qua nút kế tiếp và phím Escape.

Đây vẫn là WIP, chưa đưa vào catalog hoặc đổi giá.
