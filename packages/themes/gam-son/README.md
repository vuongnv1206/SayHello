# M11 · Gấm Son Thêu Hỷ

Mã công khai `gam-son`. Standard tạm thời. [Trao Thiệp TC29](https://traothiep.vn/i/demo/tc29-gam-son-theu-hy) · [Mã](basic/theme.js) · [Mỹ thuật](basic/theme.css) · `/demo/gam-son/`.

## Đối chiếu 26/12/2026

[đo] Chromium 320 × 568, 390 × 844 và 1440 × 900. Mở thường, bỏ qua, mở thẳng, lite, giảm chuyển động, tên khách dài, không tràn ngang. Ở 390 px thử thông tin nhanh, hỏi đáp và mở ảnh lớn. Đã sửa màu nền lối tắt, tránh trùng dấu mở mục ghi chú RSVP. Kiểm dữ liệu 0/1/3/8/15 ảnh. Chưa thử lưu tài khoản thật, gửi RSVP, Safari iOS hay Zalo.

So ba bìa cùng nội dung, nền đỏ phẳng mất vân, khung vuông thiên về con dấu. Chọn vòng tròn trên gấm chéo như TC29. So với nguồn, tăng chữ nhỏ lên 13 px, dùng tranh đôi áo dài và minh họa lễ phục sẵn có trong standard-kit. Khi khách đưa ảnh thật, thay độc lập từng vị trí. Album dùng dải ảnh có phóng lớn. Chưa duyệt thẩm mỹ.

[nguồn] Đọc BrocadeEmbroideryWeddingInvitation, DOM trước và sau mở, CSS gso và gs. Cột 480 px, nền gấm chéo, vòng thêu 152/126/102 px theo chiều cao. Chạm khuy làm khung nghiêng −7°, thu còn 86% trong 700 ms. Bìa tan từ 620 ms trong 380 ms. Giữ hai nhà xếp dọc, khung ảnh có tua, chân dung thêu tròn, lịch trình, hỏi đáp và khung Hỷ ở kết.

Vẽ lại đường kim và khuy bằng SVG/CSS, chữ tách khỏi vải, ảnh lấy từ bộ demo của SayHello. Không mang ảnh, nhạc, mã website hay tên khách nguồn vào thiệp. Dùng Playfair Display, Alegreya và Dancing Script qua Google Fonts, có phông cục bộ dự phòng. Bản Việt thêm bỏ qua, lịch, đường dẫn nhanh, album, hồi âm, mừng cưới và lời chúc theo dữ liệu. Không yêu cầu trang phục.

## Đối chiếu chuyển động và phần mở rộng

[Tham chiếu M11](https://traothiep.vn/i/demo/tc29-gam-son-theu-hy). Giữ khung thêu và nhịp khuy 2,6 giây. Khôi phục hai tua ở chân ảnh xoay ±3° trong chu kỳ 3,4 giây, tua phải trễ 600 ms. Neo tại đầu tua CSS thay cho chân dây tách rời của nguồn. Xem [phạm vi kiểm tra chung](../../../docs/STATUS.md#rà-28-mẫu).
