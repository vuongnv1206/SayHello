# M10 · Hiyori Mùa Đông

Mã công khai `hiyori-winter`. Bản dựng đầu `basic`. [Nguồn](https://wedding.knittinghiyori.com/c/) · [Mã](basic/theme.js) · [CSS](basic/theme.css) · [Tiến độ](../../../docs/STATUS.md).

- [nguồn] HTML, CSS và script nội tuyến. Chạm bông tuyết 92 px xoay 40 giây mỗi vòng. Lớp sương mờ 16 px về 0 trong 1,6 giây, nguồn gỡ phần tử ở 1,8 giây. Minh họa phóng từ 0,6 với cubic-bezier(.2,.8,.2,1). Các đoạn chữ nguồn trượt 14 px và rõ dần trong 1,4 giây.
- Bản Việt kết thúc lớp chặn khi chuyển tiếp 1,6 giây hoàn tất. Tắt ✦ dừng xoay. SVG núi tuyết, thông và đèn do dự án vẽ. Vùng trung tâm dùng ảnh riêng, khi thiếu ảnh dùng hoa tuyết. Khác nguồn ở minh họa nhân vật, tuyết rơi, nhịp từng đoạn chữ và bố cục album.
- [đo] Từ lệnh chạm Playwright đến khi nút bìa ẩn lần lượt 1877 / 1885 / 1877 ms, gồm thời gian thao tác công cụ.

[đo] So bìa và cảnh đầu nguồn tại 390 × 844. Bản Việt mở bằng chạm trên Chrome 320 × 568, 390 × 844, 1440 × 900. Không tràn ngang hoặc bật nhầm hộp thoại. Preview ba cỡ và bản nhẹ đạt. Bỏ qua và giảm chuyển động đi thẳng tới nội dung. Thân dùng lịch, địa điểm, album, hồi âm và lời chúc theo dữ liệu. Tài nguyên demo từ sampleWedding, không chép tài sản nguồn.

Chưa thử lưu với ảnh khách, Safari iOS hay Zalo thật. Chưa xác nhận ⑤, ⑥ hoặc phát hành.

## Đối chiếu chuyển động ⑤ · đang kiểm

[đo] Chrome 320 / 390 / 1440 px. Độ mờ lớp sương (opacity) lệch tuyệt đối trung bình 0,02 / 0,02 / 0,02 điểm phần trăm trên 165 / 79 / 84 khung. Tách nhịp hiện núi, tuyết, cây và ảnh bằng scale độc lập để giữ phép lật SVG. Chữ vào từ 14 px, blur 4 px, trễ theo nhóm 120 ms. Đã cuộn từ đồi thông qua lời mời, lịch, chuyện đôi, album, địa điểm, hồi âm, lưu bút tới lời cảm ơn. Các lớp tranh Việt và phần kết chưa trùng minh họa nguồn.

Đo bằng requestAnimationFrame, nội suy theo currentTime của chuyển tiếp CSS đang chạy, bỏ khoảng lấy mẫu trên 55 ms. Kết quả chỉ áp dụng cho thuộc tính bìa nêu trên. Chưa tính độ trễ từ chạm tới khung đầu hoặc lúc gỡ lớp chặn. Phần thân ghi các cảnh trong vùng nhìn khi cuộn, chưa so đồng bộ từng khung của từng phần tử.

[đo] Ghi được 277 / 288 / 242 khung cuộn nguồn và 523 / 223 / 295 khung Việt. Cả hai có chuyển tiếp độ mờ và bộ lọc, nguồn còn có nhịp lấp lánh riêng. Sau khi đo, đã bỏ chuyển tiếp lúc cảnh ra ngoài vùng nhìn để chữ không còn mờ dở khi mở thông tin nhanh hoặc hồi âm. Preview sau sửa đạt 4/4. Chrome 390 px chuyển sang lite khi hệ điều hành yêu cầu giảm chuyển động và không ép tier. Đã kiểm trạng thái ✦ tắt rồi bật.
