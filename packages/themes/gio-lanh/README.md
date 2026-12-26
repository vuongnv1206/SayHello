# Giờ Lành

[Quy trình và tiêu chí](../../../docs/THEMES.md) · [Tiến độ](../../../docs/STATUS.md)

Nguồn hiện có trong dự án. Chưa xác minh lại mỹ thuật và thiết bị thật sau chuyển đổi.

## Bản giới thiệu chung

Ba URL demo chính cùng mở [Giờ Lành](http://localhost:3000/demo/gio-lanh/?k=An). Chọn vòm ảnh và giờ lễ của bản chính, thêm dấu mặt trời theo cung giờ, dành nền sáng quanh vòm cho ảnh có phông đều và đổi sang nền đêm khi ảnh tối. Không thêm lựa chọn tier hay bộ ảnh vào bìa. Bản demo dùng dữ liệu “Sớm bên biển” từ [kho Case](../../../apps/web/src/lib/demo-cases.ts). Hai bộ khác dùng để thử đổi ảnh, không thành mẫu mới.

[Phân tích ảnh](../../engine/src/photo-profile.js) chạy ngay trên thiết bị sau khi ảnh bìa tải được. Đổi ảnh trong Studio thì đo lại. Không thay tâm ảnh khách đã chọn. Cơ chế chỉ bật cho bìa Giờ Lành chính. Mã cũ vẫn dùng được cho thiệp đã lưu. Chưa duyệt mở lại danh mục.

## Giờ Lành · premium

Mã công khai `gio-lanh`. [Kiểu trình bày](premium/theme.css).

## Giờ Lành · Standard · basic

Mã công khai `gio-lanh-standard`. [Kiểu trình bày](basic/theme.css).

## Giờ Lành VIP · Nhật Quang · signature

Mã công khai `gio-lanh-nhat-quang`. [Kiểu trình bày](signature/theme.css).

## Kiểm chứng chuyển cấu trúc · 24/12/2026

Chrome desktop, chế độ lite và giảm chuyển động. Ảnh màn hình đầu ở 320, 390 và 1440 px khớp trước và sau chuyển cho cả ba hạng. Chưa xác minh thiết bị thật hoặc chuyển động đầy đủ. [Phạm vi kiểm thử chung](../../../docs/STATUS.md).
