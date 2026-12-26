# M10 · Hiyori Mùa Đông

## Rà lại bằng Source Inspector

[nguồn] .intro-hint giảm độ mờ giữa chu kỳ blink 2,4 giây. Đã thêm vào lời nhắc vén sương, giữ cành thông riêng. [đo] Chrome 320/390/1440 có hw-hint và hw-spin. Tắt ✦ dừng hw-hint.

## Hướng mỹ thuật hiện tại

**Bản Việt, chờ duyệt** — Chủ dự án nhận xét bản trước trông trẻ con. Bỏ dây đèn nhiều màu, núi khối, cây thông hình học và biểu tượng hoạt hình. Giữ sương và dấu tuyết. Cormorant Garamond từ [VOWS](../vows/README.md) cho tiêu đề, EB Garamond cho thân. Ảnh thật có mép sương, cành thông vẽ nét mực ở góc. Không gắn tranh vào ảnh. Giữ album ngang.

- [nguồn] Đọc lại [HTML, CSS và JS](https://wedding.knittinghiyori.com/c/). Bông tuyết 92 px, chu kỳ 40 giây. Sương phủ 62%, blur 16 px về 0 trong 1,6 giây. Tranh từ 0,6 lên 1 trong 1,8 giây. Tiêu đề, ngày và tên trễ 0, 120 và 600 ms. Chữ đi 14 px và tan mờ 4 px.
- [thiết kế] Bìa, chạm, sương tan, tên và ảnh hiện, nhành thông mở từ gốc, strokeDraw vẽ lại cành ở lời cảm ơn trong 1,6 giây. Tách trạng thái tranh khỏi thời điểm ẩn bìa. Bỏ qua và bản nhẹ cho đọc ngay. ✦ dừng xoay và hiện ngay nét mực. Bản Việt khác nguồn ở ảnh đôi thay minh họa nhân vật, chữ ngang tiếng Việt, chi tiết tranh và tuyết.
- [đo] Chrome giả lập 320 × 568, 390 × 844 và 1440 × 900. So bìa và cảnh đầu nguồn tại 390 px, ghi video bản Việt 390 px. Đã sửa ảnh lộ sau sương trước chạm, chữ bị nút nhanh che ở 320 px. Lời mời dưới ảnh hiện tĩnh sau khi phát hiện tương phản 4,49 trong quá trình chuyển cảnh ở 390 px. Chưa kiểm lại việc lưu qua trình tạo hay Safari iOS, Zalo thật trong lượt này.

- [đo] Preview 4/4 gồm 320, 390, 1440 px và bản nhẹ. Thử riêng ba trường hợp ở 320 px gồm đặt data-fx="off", bấm Bỏ qua và prefers-reduced-motion. Nội dung hiện và trang không tràn ngang.

## Lịch sử thử nghiệm


Mã công khai `hiyori-winter`. Hạng kỹ thuật `basic`. [Nguồn](https://wedding.knittinghiyori.com/c/) · [Mã](basic/theme.js) · [CSS](basic/theme.css) · [Tiến độ](../../../docs/STATUS.md).

- [nguồn] HTML, CSS và script nội tuyến. Chạm bông tuyết 92 px xoay 40 giây mỗi vòng. Lớp sương mờ 16 px về 0 trong 1,6 giây, nguồn gỡ phần tử ở 1,8 giây. Minh họa phóng từ 0,6 với cubic-bezier(.2,.8,.2,1). Các đoạn chữ nguồn trượt 14 px và rõ dần trong 1,4 giây.
- Bản Việt kết thúc lớp chặn khi chuyển tiếp 1,6 giây hoàn tất. Tắt ✦ dừng xoay. SVG núi tuyết, thông và đèn do dự án vẽ. Vùng trung tâm dùng ảnh riêng, khi thiếu ảnh dùng hoa tuyết. Khác nguồn ở minh họa nhân vật, tuyết rơi, nhịp từng đoạn chữ và bố cục album.
- [đo] Từ lệnh chạm Playwright đến khi nút bìa ẩn lần lượt 1877 / 1885 / 1877 ms, gồm thời gian thao tác công cụ.

[đo] So bìa và cảnh đầu nguồn tại 390 × 844. Bản Việt mở bằng chạm trên Chrome 320 × 568, 390 × 844, 1440 × 900. Không tràn ngang hoặc bật nhầm hộp thoại. Preview ba cỡ và bản nhẹ đạt. Bỏ qua và giảm chuyển động đi thẳng tới nội dung. Thân dùng lịch, địa điểm, album, hồi âm và lời chúc theo dữ liệu. Tài nguyên demo từ sampleWedding, không chép tài sản nguồn.

Chưa thử Safari iOS hay Zalo thật. Chưa xác nhận ⑤, ⑥ hoặc phát hành.

## Lần đo trước khi chỉnh desktop

[đo] Chrome 320 / 390 / 1440 px. Độ mờ lớp sương (opacity) lệch tuyệt đối trung bình 0,02 / 0,02 / 0,02 điểm phần trăm trên 165 / 79 / 84 khung. Tách nhịp hiện núi, tuyết, cây và ảnh bằng scale độc lập để giữ phép lật SVG. Chữ vào từ 14 px, blur 4 px, trễ theo nhóm 120 ms. Đã cuộn từ đồi thông qua lời mời, lịch, chuyện đôi, album, địa điểm, hồi âm, lưu bút tới lời cảm ơn. Các lớp tranh Việt và phần kết chưa trùng minh họa nguồn.

Đo bằng requestAnimationFrame, nội suy theo currentTime của chuyển tiếp CSS đang chạy, bỏ khoảng lấy mẫu trên 55 ms. Kết quả chỉ áp dụng cho thuộc tính bìa nêu trên. Chưa tính độ trễ từ chạm tới khung đầu hoặc lúc gỡ lớp chặn. Phần thân ghi các cảnh trong vùng nhìn khi cuộn, chưa so đồng bộ từng khung của từng phần tử.

[đo] Ghi được 277 / 288 / 242 khung cuộn nguồn và 523 / 223 / 295 khung Việt. Cả hai có chuyển tiếp độ mờ và bộ lọc, nguồn còn có nhịp lấp lánh riêng. Sau khi đo, đã bỏ chuyển tiếp lúc cảnh ra ngoài vùng nhìn để chữ không còn mờ dở khi mở thông tin nhanh hoặc hồi âm. Preview sau sửa đạt 4/4. Chrome 390 px chuyển sang lite khi hệ điều hành yêu cầu giảm chuyển động và không ép tier. Đã kiểm trạng thái ✦ tắt rồi bật.

## Desktop và đối chiếu ⑤

[nguồn và bản Việt] Mặt giấy 480 px từ màn 900 px. Hai dải đồ treo cố định xuất hiện từ 1040 px, đung đưa 5 giây với biên độ 3 độ. Đèn chớp 2,4 giây. Tách nhóm phóng khỏi phép lật SVG để giữ cả hai cụm thông. Bản Việt dùng ảnh đôi thay minh họa nguồn. Album và cảnh kết vẫn khác.

[đo] Chrome 1440 × 900, 31 cặp ảnh khi chạm, mở bìa, cuộn tới các mục tương ứng và kết. Độ lệch tối đa giữa hai lệnh chụp là 7 ms. Đây là các mẫu lấy theo thời gian và cảnh, không đảm bảo cùng khung raster. Mục không có dữ liệu ở một phía không dùng để kết luận khớp. Lần đối chiếu tĩnh này chưa bao gồm luồng lưu ảnh và ghi video liên tục.

[đo] Kiểm dựng HTML với tên dài, hai lễ khác ngày, dữ liệu qua parseInvitationInput, buildInviteData và 0/1/2/8/12 đường dẫn ảnh thử. Cả hai địa điểm xuất hiện, không có ảnh demo trong thẻ img, album thu gọn khi chỉ đủ ảnh đầu. Đã thử parseGuestInput cho lời chúc. Kiểm trình tạo bằng bộ 10 ảnh riêng bên dưới.

[đo] Preview sau sửa desktop đạt 4/4 lượt gồm ba chiều rộng và bản nhẹ.

## Kiểm video và trình tạo

[đo] Ghi Chrome liên tục ở 320 × 568, 390 × 844 và 1440 × 900, từ bìa đến cuối, cùng thao tác mở và cuộn theo tỉ lệ chiều dài trang trong 26 giây. Căn hai video theo mốc nhả tay, lấy phần thời gian chung ở 25 hình/giây. So chuỗi thay đổi độ sáng từng khung ở độ phân giải phân tích 96 × 96 và nhật ký vị trí cuộn, tương ứng 808 / 858 / 859 cặp. Không tràn chiều ngang. Đây là phép đo chuyển động, không chứng minh giống từng pixel hoặc tốc độ thực trên điện thoại. Khi trình duyệt khựng, video có thể giữ lại hình trước.

Đi từ bông tuyết, đồi thông đến lịch, chuyện đôi, album, địa điểm, hồi âm, lưu bút và cảm ơn. Nguồn kết bằng minh họa, bản Việt dùng vị trí ảnh riêng. Trên desktop vẫn giữ mặt giấy có hai dải trang trí khi cuộn.

[đo] Tạo bản nháp qua API cục bộ, đăng nhập thử, dùng trình tạo tải 10 PNG thử khác nhau, dọc và ngang. Đổi ảnh đôi từ 1 sang 2 và ảnh kết từ 10 sang 9, bấm Lưu thay đổi, đổi mẫu rồi quay lại và tải lại. Kiểm tra mã ảnh, thứ tự, hai vị trí đã lưu và đủ 10 mã trong bản xem thử. Không dùng dữ liệu khách thật. Safari iOS và Zalo thật chưa thử.

[đo] Kiểm tiếp ở phiên khách riêng trên Next.js với cơ sở dữ liệu tạm. Phát hiện ảnh kết bị album nhận trước dù đã lưu đúng vai trò. Đã ưu tiên bìa và kết khi khử trùng, thêm kiểm thử hồi quy. Chạy lại từ trình tạo, mở trang khách ở 390 px, kiểm giải mã ảnh, đúng ảnh 2 ở đầu và 9 ở cuối, đủ 10 ảnh, có địa điểm. URL ảnh thử trả 404 trước công khai và sau chuyển về riêng tư. Tất cả thay đổi trạng thái nằm trong môi trường thử cục bộ.

## Đối chiếu chuyển động và phần mở rộng

[Tham chiếu M10](https://wedding.knittinghiyori.com/c/). Giữ dấu tuyết 40 giây, lời nhắc 2,4 giây và sương tan 1,6 giây. Dùng dải sương và nét bạc cho lịch, câu chuyện và hồi âm, tiếp tục hướng cành thông nét mực đã chọn. Xem [phạm vi kiểm tra chung](../../../docs/STATUS.md#rà-28-mẫu).

**Bản Việt đang rà theo phản hồi** · Ảnh cưới thay tranh nhân vật ở giữa, mép tan vào sương, tên và ngày ở dưới. Giữ nhánh thông mực và bỏ trang trí hoạt hình theo góp ý.
