# M13 · Stitch · 24/12/2026

[Bản nguồn](https://xitie.co/demo/stitch/?to=An) · [Demo local](http://127.0.0.1:3000/demo/stitch/?k=An) · [Tạo thiệp](http://127.0.0.1:3000/tao-thiep/?mau=stitch)

Chrome 390 × 844, bìa nguồn có lề chỉ đỏ khoảng 17 px, bốn nhành hoa chữ thập, ngày và tên phía trên chữ cái lớn, chỉ kéo lên ở giữa. Đã xem bìa và đọc cấu trúc trang nguồn. Chưa đối chiếu trực tiếp từng chuyển động thân và kết. Vẽ lại hoa bằng SVG, dệt nền bằng CSS, dùng bộ ảnh có sẵn trong dự án như demo VOWS. Không đưa tài sản nguồn vào ứng dụng.

Bản Việt dùng tên ngắn, mở bằng chạm hoặc kéo lên 48 px, tách vạt trong 780 ms. Đưa địa điểm và RSVP lên đầu, thêm hai họ, giữ chuyện đôi mình, ảnh, lịch cúc áo. Gộp bản đồ theo từng lễ. Cuối trang có khung thêu tên khách tĩnh. Chưa có hiệu ứng thêu từng mũi, bí mật cào, hộp kim chỉ hay cuộn chỉ màu.

| Chrome | Bìa | Sau mở |
|---|---|---|
| 320 giảm chuyển động | [Bìa](review/320-gate.jpg) | [Trang](review/320.jpg) |
| 390 kéo lên bằng chuột | [Bìa](review/390-gate.jpg) | [Trang](review/390.jpg) |
| 1440 | [Bìa](review/1440-gate.jpg) | [Trang](review/1440.jpg) |

Không tràn ngang, có form và album chung. Test render kiểm ngày âm, 8 ảnh và thiếu ảnh. Cần so tiếp với nguồn, thử tên dài, lite, ảnh khách qua trình tạo và gửi hồi âm trên môi trường thử, Safari iOS/Zalo. Chờ chủ dự án xem trước M14. Chỉ local, chưa duyệt hay phát hành.

## Stitch · basic

Mã công khai `stitch`. [Kiểu trình bày](basic/theme.css).

## Kiểm chứng chuyển cấu trúc · 24/12/2026

Chrome desktop, chế độ lite và giảm chuyển động. Ảnh màn hình đầu ở 320, 390 và 1440 px khớp trước và sau chuyển. Chưa xác minh thiết bị thật hoặc chuyển động đầy đủ. [Phạm vi kiểm thử chung](../../../docs/STATUS.md).
