# M09 · Song Hỷ · Đèn Hoa

Mã công khai `xitie-chinese`. Bản dựng đầu `basic`. [Nguồn](https://xitie.co/demo/chinese/?to=An) · [Mã](basic/theme.js) · [CSS](basic/theme.css) · [Tiến độ](../../../docs/STATUS.md).

- [nguồn] Đọc HTML, `/templates/wedding-chinese/style.css` và `render.js`. Hai cánh cửa xoay vào trong quanh mép ngoài ±102°, phối cảnh max(1100px,115vw), mở 1,1 giây với đường linear có pha vượt nhẹ rồi lắng. Nguồn dùng album ngang và giữ đèn 900 ms ở cuối.
- Bản Việt dùng CSS 3D và bindCoverPull, chạm hoặc kéo theo bán kính. Tranh mở bằng clip-path, ảnh riêng trên nền son. Nút Thắp ngay thay cho nhấn giữ. Chưa tái tạo chiều sâu của sân, tia sáng và cảnh trời khi thả đèn. Đèn và đinh cửa là hình CSS của dự án.
- [đo] Từ lệnh chạm Playwright tới khi nút bìa ẩn lần lượt 1434 / 1416 / 1356 ms. Đây là thời gian bao gồm thao tác công cụ, không phải thời lượng CSS.

[đo] So bìa và cảnh đầu nguồn tại 390 × 844. Bản Việt mở bằng chạm trên Chrome 320 × 568, 390 × 844, 1440 × 900. Không tràn ngang hoặc bật nhầm hộp thoại. Preview ba cỡ và bản nhẹ đạt. Bỏ qua và giảm chuyển động đi thẳng tới nội dung. Thân dùng lịch, địa điểm, album, hồi âm và lời chúc theo dữ liệu. Tài nguyên demo từ sampleWedding, không chép tài sản nguồn.

Chưa thử lưu với ảnh khách, Safari iOS hay Zalo thật. Chưa xác nhận ⑤, ⑥ hoặc phát hành.

## Đối chiếu chuyển động ⑤ · đang kiểm

[đo] Chrome 320 / 390 / 1440 px. Góc cánh trái lệch tuyệt đối trung bình 0,02 / 0,03 / 0,03 độ trên 108 / 109 / 107 khung. So đường CSS với gate3d=0, riêng 320 chặn ảnh và phông sau lỗi mạng. Chưa so được cùng điều kiện với WebGL mặc định. Cửa Việt nằm dưới mái thay vì phủ toàn màn. Đã thêm quầng sáng và nhịp vòng kéo. Qua sảnh, chuyện đôi, album, ngày, địa điểm, hồi âm, lưu bút, giữ đèn cuối thiệp. Đèn Việt bay bằng CSS trong 2,4 giây, chưa có bầu trời nhiều đèn như nguồn.

Đo bằng requestAnimationFrame, nội suy theo currentTime của chuyển tiếp CSS đang chạy, bỏ khoảng lấy mẫu trên 55 ms. Kết quả chỉ áp dụng cho thuộc tính bìa nêu trên. Chưa tính độ trễ từ chạm tới khung đầu hoặc lúc gỡ lớp chặn. Phần thân ghi các cảnh trong vùng nhìn khi cuộn, chưa so đồng bộ từng khung của từng phần tử.

[đo] Ghi được 562 / 380 / 495 khung cuộn nguồn và 561 / 400 / 455 khung Việt. Từ lúc giữ tới chuyển động kết, nguồn khoảng 910 / 909 / 925 ms và bản Việt 910 / 912 / 922 ms. Khác biệt còn thấy trong dữ liệu gồm ánh kim và đèn đung đưa của nguồn. Preview đạt 4/4. Chrome 390 px chuyển sang lite khi hệ điều hành yêu cầu giảm chuyển động và không ép tier. Đã kiểm trạng thái ✦ tắt rồi bật. Ở standard, nhả sau 350 ms không thắp, Enter thắp ngay. Ở lite chỉ cần chạm.
