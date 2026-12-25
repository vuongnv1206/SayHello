# M06 · Jardim · Vườn Nhỏ

Standard tạm thời. Mã công khai `jardim`. [Nguồn](https://amorei.com.br/exemplo-de-convite/jardim) · [Bố cục](basic/theme.js) · [Mỹ thuật](basic/theme.css) · Đường dẫn thử `/demo/jardim/`.

## Cơ chế và mỹ thuật

[nguồn] HTML và CSS của trang Amorei. Khổ 1080 × 1350, ảnh 820 × 600 bo 16 / 344 px xen kẽ. Chu kỳ 3,1 giây, huy hiệu vào 550 ms và tan từ 1,3 giây. Thiệp rõ dần từ 1,45 giây, ảnh 1,6 giây, tên 1,95 giây. Desktop trễ thêm 50 ms.

[bản Việt] Chữ đầu, nền ngà, hai nhánh lá và hoa SVG riêng. Tự chạy sau khi engine khởi tạo, chạm để vào thẳng. Không lặp tên ngay dưới thẻ. Ưu tiên lịch và hồi âm rồi mới tới chuyện và album. Không dựng bướm bay hay giữ trạng thái mở qua lần truy cập. Chuyển khởi tạo sang microtask để bản nhẹ không mở trước lúc engine tạo gate.

## Kiểm chứng

[đo] Đối chiếu nguồn và bản Việt trong Chromium ở 320 × 568, 390 × 844 và 1440 × 900. Kiểm tra chiều ngang trang, bìa, nội dung mở và tám ảnh album riêng. Ghi video bản Việt 390 px. Ảnh minh họa từ kho dự án chỉ dùng cho demo. Khi không có ảnh đầu, theme giữ tên và thông tin lễ.

[đo] Mở ảnh đầu album tại 390 px, chuyển sang ảnh kế bằng phím mũi tên, thấy bộ đếm 3 / 10 gồm cả ảnh đầu và ảnh kết, đóng bằng Escape. Có hai liên kết chỉ đường ngoài và biểu mẫu hồi âm. Không gửi phản hồi.

Chưa đo sai lệch từng khung, chưa kiểm lại lưu qua trình tạo, phản hồi tài khoản thật, Safari iOS và Zalo trên thiết bị. Chờ chủ dự án xem, chưa duyệt phát hành.
