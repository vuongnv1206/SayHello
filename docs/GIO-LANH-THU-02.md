# Giờ Lành · Bản chạy thử vòng 2

Chủ dự án chốt tách Bình Phong Hỷ thành chủ đề riêng, nghiêng về [bìa B hé ảnh](visuals/BINH-PHONG-HY-02.md). Để lại sau, chưa đưa vào registry. Ưu tiên ba bản Giờ Lành trên máy chủ review, không sửa thiệp phát hành hay Nhật Quang.

So hướng dựa trên [phản biện cũ](GIO-LANH-GOC-NHIN-NGUOI-MUA.md). Standard ưu tiên tra giờ bằng cung bán nguyệt. Premium dành cho đôi muốn giới thiệu hai họ qua cặp chân dung, hai cung hội vào lịch và ảnh chung. VIP chọn [Đồng Hồ Kỷ Niệm](GIO-LANH-BON-VIP.md), dùng mặt trong lưu ảnh, kim theo thời khắc và mặt sau khắc ngày. Bỏ hướng áp phích, phong cảnh phủ trang và cộng trang trí theo hạng. Không lấy ảnh AI làm nền. Cùng ảnh demo, ít ảnh thu gọn, kiểm ba độ rộng và lọc buổi mời.

## Xem và phản biện

Chạy Node 24 với `$env:REVIEW_PORT=46543` rồi `node tests/theme-review.mjs --serve`. Mở `http://127.0.0.1:46543/demo/gio-lanh-standard/?study=1`, thay mã bằng `gio-lanh` và `gio-lanh-vip`. Thêm `&fixture=evening` để xem một ảnh, một buổi tối và không QR. Thử `&fixture=single-invite&n=first` để kiểm khách chỉ được mời buổi đầu. Giữ mã phát hành, giá và danh mục.

- Giờ Hẹn cần cho khách tìm đúng buổi ngay cả khi bỏ qua mở thiệp. Đổi giờ phải đổi đúng địa điểm và đếm ngược.
- Ngày Hai Nhà cần chứng minh giá trị bằng chân dung, hai gia đình và cách dẫn vào lịch. So khi che bìa, thử thiếu một chân dung và tên dài trước khi chốt.
- Đồng Hồ Kỷ Niệm cần thuyết phục cả lúc đứng yên. Xem lại cảm giác nắp, bản lề, ảnh trong mặt đồng hồ và độ đáng giữ của PNG 1200 × 1500. Đây là đề xuất thử, chưa duyệt VIP. Thay ảnh bán hàng bằng ảnh đôi khác để xem ảnh có còn là trọng tâm.

## Kết quả cục bộ

`node tests/gio-lanh-study.mjs http://127.0.0.1:46543` qua cả ba. Đã sửa lời mời lệch buổi, đếm ngược Premium giữ giờ cũ, chọn sẵn nhiều buổi trong RSVP, ảnh bình hoa đứng đầu demo và tên lệch trên PNG. Đã thử chuyển giờ, mở và đóng trình ảnh, nhận lời và từ chối trên giao diện, lọc buổi mời, tên dài, thiếu ảnh, đổi thứ tự đôi và tải PNG VIP.

Đã chạy bài album-study với thư mục kết quả riêng ở 320, 390, 1440 px cho ba bản. Không thấy tràn ngang, ảnh lỗi hay lỗi JS trong chín lượt. Ảnh toàn trang và MP4 ghép từ khung hình nằm tại `test-results/gio-lanh-v2/` trên máy thử. Chưa thử điện thoại thật, Safari, Zalo, ghi hồi âm lên máy chủ hay dữ liệu khách thật. Chưa duyệt mỹ thuật hoặc phát hành.
