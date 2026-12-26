# M09 · Song Hỷ · Sen Son

## Hướng mỹ thuật hiện tại

**Quyết định của chủ dự án** — Bỏ sân 3D và hồ đèn là đúng. Không dựng lại cổng đinh đồng, đèn lồng, thả đèn hay dùng lại những cảnh đó để bù thời lượng. Những ghi chép sau mục lịch sử chỉ mô tả thử nghiệm cũ.

**Bản Việt, chờ duyệt** — Chủ dự án đồng ý ý tưởng, yêu cầu làm lại chữ và hoa sen. Giữ giấy gấp mở vào ảnh thật. Từ [Đầm Sen](../dam-sen/README.md) chọn Great Vibes cho tên và EB Garamond cho thân. Tranh màu nước trên bìa và hai trạng thái nụ, hoa lấy qua sharedArtwork của bộ dựng, tách khỏi kho ảnh demo và ảnh khách. Bỏ sen SVG mảng phẳng. Vân giấy dùng laid-paper của standard-kit. Đường phân cách vẽ bằng strokeDraw của engine trong 1,4 giây khi vào tầm mắt. Tắt ✦ cho thấy ngay nét hoàn chỉnh.

- [nguồn] CSS dự phòng của [Xitie](https://xitie.co/demo/chinese/?to=An) mở 102° trong 1,1 giây. [night3d.js](https://xitie.co/templates/wedding-chinese/night3d.js) dùng 1,75 giây cho cửa, 4,5 giây cho cả hành trình. Chỉ lấy chuyển động của bản CSS.
- [thiết kế] Sáu mốc gồm giấy khép, chạm mở, chữ mờ trong 350 ms, bóng nếp đổi trong 650 ms, lộ ảnh trọn ở 1100 ms và chạm nụ sen ở cuối. Nụ tan trong 650 ms, hoa hiện từ tâm bằng mặt nạ ellipse 1,4 giây. Lời nhắn riêng hiện sau 300 ms, cuộn vừa đủ để tránh lối tắt. Bỏ qua mở trực tiếp. Giảm chuyển động hiện sẵn thư. Tắt ✦ vẫn mở được giấy và nụ. Không có lớp hạt hay canvas.
- [đo] Chrome giả lập 320 × 568, 390 × 844 và 1440 × 900. Đã xem bìa và thân, đối chiếu nguồn 390 px, ghi video bản Việt 390 px. So bản vẽ phẳng với tranh màu nước, giảm vân giấy để chữ không bị nhiễu. Kiểm tra nụ, hoa và vị trí thư sau khi mở. Các kết quả cũ về WebGL, thiết bị và trình tạo không dùng để nghiệm thu bản này. Chưa thử lại Safari iOS, Zalo thật và lưu qua trình tạo.

- [đo] Preview 4/4 gồm 320, 390, 1440 px và bản nhẹ. Thử riêng ba trường hợp ở 320 px gồm đặt data-fx="off", bấm Bỏ qua và prefers-reduced-motion. Nội dung hiện và trang không tràn ngang. Lời nhắn hiện sẵn khi giảm chuyển động, mở được bằng nút trong hai trường hợp còn lại.

## Lịch sử thử nghiệm


Mã công khai `xitie-chinese`. Hạng kỹ thuật `basic`. [Nguồn](https://xitie.co/demo/chinese/?to=An) · [Mã](basic/theme.js) · [CSS](basic/theme.css) · [Tiến độ](../../../docs/STATUS.md).

- [nguồn] Đọc HTML, `/templates/wedding-chinese/style.css` và `render.js`. Hai cánh cửa xoay vào trong quanh mép ngoài ±102°, phối cảnh max(1100px,115vw), mở 1,1 giây với đường linear có pha vượt nhẹ rồi lắng. Nguồn dùng album ngang và giữ đèn 900 ms ở cuối.
- Bản dự phòng dùng CSS 3D và bindCoverPull, chạm hoặc kéo theo bán kính. Tranh mở bằng clip-path, ảnh riêng trên nền son. Nút Thắp ngay thay cho nhấn giữ. Cảnh sân và bầu trời WebGL có đường dựng riêng. Đèn và đinh cửa là hình CSS của dự án.
- [đo] Từ lệnh chạm Playwright tới khi nút bìa ẩn lần lượt 1434 / 1416 / 1356 ms. Đây là thời gian bao gồm thao tác công cụ, không phải thời lượng CSS.

[đo] So bìa và cảnh đầu nguồn tại 390 × 844. Bản Việt mở bằng chạm trên Chrome 320 × 568, 390 × 844, 1440 × 900. Không tràn ngang hoặc bật nhầm hộp thoại. Preview ba cỡ và bản nhẹ đạt. Bỏ qua và giảm chuyển động đi thẳng tới nội dung. Thân dùng lịch, địa điểm, album, hồi âm và lời chúc theo dữ liệu. Tài nguyên demo từ sampleWedding, không chép tài sản nguồn.

Chưa thử Safari iOS hay Zalo thật. Chưa xác nhận ⑤, ⑥ hoặc phát hành.

## Lần đo trước khi chỉnh desktop

[đo] Chrome 320 / 390 / 1440 px. Góc cánh trái lệch tuyệt đối trung bình 0,02 / 0,03 / 0,03 độ trên 108 / 109 / 107 khung. So đường CSS với gate3d=0, riêng 320 chặn ảnh và phông sau lỗi mạng. Chưa so được cùng điều kiện với WebGL mặc định. Cửa Việt nằm dưới mái thay vì phủ toàn màn. Đã thêm quầng sáng và nhịp vòng kéo. Qua sảnh, chuyện đôi, album, ngày, địa điểm, hồi âm, lưu bút, giữ đèn cuối thiệp. Đèn Việt bay bằng CSS trong 2,4 giây, chưa có bầu trời nhiều đèn như nguồn.

Đo bằng requestAnimationFrame, nội suy theo currentTime của chuyển tiếp CSS đang chạy, bỏ khoảng lấy mẫu trên 55 ms. Kết quả chỉ áp dụng cho thuộc tính bìa nêu trên. Chưa tính độ trễ từ chạm tới khung đầu hoặc lúc gỡ lớp chặn. Phần thân ghi các cảnh trong vùng nhìn khi cuộn, chưa so đồng bộ từng khung của từng phần tử.

[đo] Ghi được 562 / 380 / 495 khung cuộn nguồn và 561 / 400 / 455 khung Việt. Từ lúc giữ tới chuyển động kết, nguồn khoảng 910 / 909 / 925 ms và bản Việt 910 / 912 / 922 ms. Khác biệt còn thấy trong dữ liệu gồm ánh kim và đèn đung đưa của nguồn. Preview đạt 4/4. Chrome 390 px chuyển sang lite khi hệ điều hành yêu cầu giảm chuyển động và không ép tier. Đã kiểm trạng thái ✦ tắt rồi bật. Ở standard, nhả sau 350 ms không thắp, Enter thắp ngay. Ở lite chỉ cần chạm.

## Desktop và đối chiếu ⑤

[nguồn và bản Việt] Từ 1000 px, bản Việt chia sảnh thành chữ bên trái và ảnh 3:4 bên phải, cao 68svh. Vẫn khác nguồn ở họa tiết mái, vật liệu cánh cửa, phản chiếu, số lượng đèn, timeline và nền hồi âm.

[đo] Chrome 1440 × 900, 40 cặp ảnh khi chạm, mở bìa, cuộn tới các mục tương ứng và kết. Độ lệch tối đa giữa hai lệnh chụp là 13 ms. Đây là các mẫu lấy theo thời gian và cảnh, không đảm bảo cùng khung raster. Mục không có dữ liệu ở một phía không dùng để kết luận khớp. Lần đối chiếu tĩnh này chưa bao gồm luồng lưu ảnh và ghi video liên tục.

### Cảnh Three.js

[nguồn] [night3d.js](https://xitie.co/templates/wedding-chinese/night3d.js) dùng Three.js 0.165. Bản Việt nạp theo nhu cầu qua c.lib('three') của engine (0.170). Xem [cảnh dựng của bản thử trước](https://github.com/vuongnv1206/SayHello/blob/cea4212/packages/themes/xitie-chinese/basic/night.js). Camera 36°, cửa 1,95 × 5,4 mỗi bên, xoay tới 1,86 rad trong 1,75 giây. Camera bắt đầu tiến ở 0,3 giây và tới z = −40 ở 4,5 giây. Đo khung ảnh HTML để đặt ảnh cách camera 6 đơn vị. Camera kết 42°, đèn bay và mặt hồ có shader riêng.

[đo] Chrome WebGL2 với SwiftShader. Đã quan sát canvas ở hai phía tại 320, 390 và 1440 px qua nhiều lượt. Một số lượt có cấp bản lưu đệm của đúng mô-đun CDN để tách thời gian mạng. Có lượt thư viện chưa sẵn sàng khi chạm nên cửa CSS mở. Giới hạn chờ nạp 4 giây, không chặn nút chạm. Thử mất ngữ cảnh khi mở, bỏ qua, lite, gate3d=0, mở thường, tắt ✦ khi thả đèn. Không dùng kết quả SwiftShader để suy ra tốc độ GPU điện thoại.

[đo] Kiểm dựng HTML với tên dài, hai lễ khác ngày, dữ liệu qua parseInvitationInput, buildInviteData và 0/1/2/8/12 đường dẫn ảnh thử. Cả hai địa điểm xuất hiện, không có ảnh demo trong thẻ img, album thu gọn khi chỉ đủ ảnh đầu. Đã thử parseGuestInput cho lời chúc. Kiểm trình tạo bằng bộ 10 ảnh riêng bên dưới.

[đo] Lượt 40 cặp ảnh phía trên giúp phát hiện ảnh có thể đen lúc đến cuối sân. Lượt kiểm sau sửa dùng ảnh đã tải xong trên CanvasTexture, xác nhận ảnh hiện trong sân và khi về HTML, mặt hồ hiện dưới đèn. Lúc chạy nhiều lượt Chrome cùng lúc, kiểm bỏ qua có lần vượt 900 ms. Sau khi ngưng vẽ lúc cửa đứng yên và chạy riêng, preview đạt 4/4. Chưa xác định riêng phần ảnh hưởng của tải máy.

## Kiểm video và trình tạo

[đo] Ghi Chrome liên tục ở 320 × 568, 390 × 844 và 1440 × 900, từ bìa đến cuối, cùng thao tác mở và cuộn theo tỉ lệ chiều dài trang trong 26 giây. Căn hai video theo mốc nhả tay, lấy phần thời gian chung ở 25 hình/giây. So chuỗi thay đổi độ sáng từng khung ở độ phân giải phân tích 96 × 96 và nhật ký vị trí cuộn, tương ứng 1102 / 1049 / 1268 cặp. Không tràn chiều ngang. Đây là phép đo chuyển động, không chứng minh giống từng pixel hoặc tốc độ thực trên điện thoại. Khi trình duyệt khựng, video có thể giữ lại hình trước.

Ghi được cả hai sân WebGL2 ở ba cỡ, dùng mô-đun Three.js 0.170.0 đã lưu đệm cho bản Việt. Trước sửa, một lần 390 px có khoảng trống 4467 ms giữa hai callback lúc mở. Đã theo night3d.js giới hạn thời gian mô phỏng 50 ms mỗi khung, giảm tỉ lệ vẽ khi trung bình 24 khung vượt 26 ms và thoát khi quá chậm. Kiểm lại ba cỡ trên demo sau sửa, gồm trì hoãn 850 ms tại 390 px. Đã mở được, gỡ canvas cửa, dựng trời đèn và dừng khi tắt ✦. Lượt kiểm lại không tính vào thống kê video trước sửa.

[đo] Tạo bản nháp qua API cục bộ, đăng nhập thử, dùng trình tạo tải 10 PNG thử khác nhau, dọc và ngang. Đổi ảnh đôi từ 1 sang 2 và ảnh kết từ 10 sang 9, bấm Lưu thay đổi, đổi mẫu rồi quay lại và tải lại. Kiểm tra mã ảnh, thứ tự, hai vị trí đã lưu và đủ 10 mã trong bản xem thử. Không dùng dữ liệu khách thật. Safari iOS và Zalo thật chưa thử.

[đo] Kiểm tiếp ở phiên khách riêng trên Next.js với cơ sở dữ liệu tạm. Phát hiện ảnh kết bị album nhận trước dù đã lưu đúng vai trò. Đã ưu tiên bìa và kết khi khử trùng, thêm kiểm thử hồi quy. Chạy lại từ trình tạo, mở trang khách ở 390 px, kiểm giải mã ảnh, đúng ảnh 2 ở đầu và 9 ở cuối, đủ 10 ảnh, có địa điểm. URL ảnh thử trả 404 trước công khai và sau chuyển về riêng tư. Tất cả thay đổi trạng thái nằm trong môi trường thử cục bộ.

## Đối chiếu chuyển động và phần mở rộng

[Tham chiếu M09](https://xitie.co/demo/chinese/?to=%E6%B7%91%E8%8A%AC%E9%98%BF%E5%A7%A8). Giữ giấy gấp, chữ và sen theo quyết định riêng. Lịch chuyển sang hai mặt giấy son khi đủ rộng, xếp dọc ở màn hẹp. Hồi âm dùng viền kép, mốc chuyện đóng màu son. Không phục dựng cổng đinh đồng. Xem [phạm vi kiểm tra chung](../../../docs/STATUS.md#rà-28-mẫu).

**Bản Việt đang rà theo phản hồi** · Bìa giấy sen giữ theo góp ý. Khi mở trên điện thoại, tên và ngày nằm trên vùng chuyển sắc dưới ảnh. Album xen một ảnh ngang và đôi ảnh dọc trong khung son.
