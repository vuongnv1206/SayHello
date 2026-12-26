# Exhibit · M14

## Lưới khi giữ và thả vải

[nguồn] Case 2, `wedding-exhibit/scene.js`, `shared/stage3d.js` và hàm fit trong HTML. Khớp khung tranh và chiều cao vùng dựng theo vé và sàn. Trên mobile, tính đường sàn từ đáy tranh cộng khoảng vé 161,6 px, cộng 121,6 px cho sàn rồi giới hạn vùng dựng ở 120% màn hình. Đây là cách quy đổi bố cục demo, vẫn cho tên Việt làm cao phần đầu. Điểm kéo theo ngón tay qua từng bước ràng buộc. Độ nhấc tiếp tục tiến tới đích trong lúc giữ, hằng số 60 ms. Tích lũy giây thay vì mili giây để khớp thứ tự bước 90 Hz.

[đo] Chromium WebGL với SwiftShader, kéo rồi thả ở 320/390/1440. Kích thước tranh Việt lần lượt 240 × 320, 335,63 × 447,45 và 492 × 656 px. Vùng dựng cao 681,59 / 871,92 / 900 px so với 681,59 / 872,20 / 900 px của nguồn. So riêng bộ giải ở 390 px bằng cùng khung và sàn, chọn từ (195,352) đến (223,440), giữ 300 ms với tiến độ 0,45, 18 khung 60 Hz. Khoảng cách lớn nhất trên 1.575 đỉnh quy đổi về mặt tường là 0,07 px khi giữ và xấp xỉ 0,01 px hoặc thấp hơn tại 200/500/800/1100 ms sau thả (làm tròn hai chữ số). Không suy rộng sang ánh sáng, gió ngẫu nhiên, tốc độ máy hay thao tác tay tự do.

## Đối chiếu từng khung · 25/12/2026

[Exhibit case 2](https://xitie.co/demo/exhibit/?case=2&to=An), Chrome 390 × 844. Dùng seek của scene công khai, lấy mảng position mỗi 1/60 s từ 16,67 đến 1316,67 ms. Sau đó lưới bị ẩn. Đối chiếu 79 × 1.575 bộ tọa độ, khoảng cách Euclid quy đổi sang px ở mặt tường bằng camera 28°, vùng dựng nguồn cao 872 px. Dùng cùng khung 335,59 × 447,45 và đường sàn y=750,31 để tách sai số thuật toán khỏi bố cục.

Từ dáng treo riêng của mỗi bộ giải, trung bình giảm từ 47,41 xuống 0,33 px, cực đại 3,36 px làm tròn lên. Khi nạp chung mảng đỉnh đầu vào, trung bình 44,07 → 0,31 px. Đã sửa đơn vị trọng lực, kích thước khung so với vải, 70 bước ổn định, thứ tự ràng buộc, va chạm khung và chọn điểm theo phối cảnh. Three.js dùng bumpMap từ thớ lanh, vật liệu hai mặt và bóng PCF mềm. Không dùng sai số hình học này để kết luận ảnh render trùng từng pixel. Kéo tự do, gió, GPU, bố cục Việt và hậu kỳ ánh sáng còn có thể khác.

## Từ bìa đến cuối · lượt hoàn thiện sáu mẫu

Màn chính đã chuyển sang WebGL 2 qua Three.js r170 của engine. Dùng lưới 34×44, điểm ghim mép trên, mô phỏng bước 1/90 giây, bảy lượt ràng buộc kéo, chéo và uốn. Ánh sáng xiên, vải hai mặt, bóng trên tường và tự che bóng. Khi thả, vải về dáng treo trong 220 ms đồng thời rơi lệch từng góc. Sáng từ 340 ms, mờ 860–1300 ms, thu hồi tài nguyên đồ họa và gỡ bìa sau 1700 ms. Canvas 2D bên dưới chỉ dùng trong lúc tải và khi mất WebGL. Bảng cũ về mép vải 2D bên dưới là lịch sử.

Đọc scene, render, CSS công khai, cuộn case 2 từ bìa qua chuyện, tường ảnh, lịch, địa điểm, cào thư, hồi âm tới ký tên. Xé cuống ngang trên mobile hoặc xuống trên desktop khi vượt 44 px, cũng nhận click và bàn phím. Nhịp 950 ms với điểm đổi góc 18%. Sổ cuối nhận bút 1–2,9 px theo tốc độ, dừng một giây để đóng dấu ngày xem. Nét bút chỉ trên canvas tại chỗ, không gửi kèm RSVP hay lời chúc. Sau dấu ngày 1,5 s, treo nét ký hoặc tên nhập bằng bàn phím cạnh ảnh bìa nếu có, hiện dần 900 ms. Dùng lại canvas trong DOM, không xuất tệp. Ký lại trả giấy về sổ và xóa nét.

Chrome 320/390/1440 đã xác nhận canvas WebGL hoạt động, giữ kéo, buông, gỡ canvas sau mở, xé ngắn không mất vé, xé 65 px, vào và đóng hồi âm, ký và ký lại. 390 thử chặn CDN và mất context vẫn mở được. Đối chiếu nếp vải bằng hình và thông số, chưa đo sai số từng đỉnh. Khung ảnh và văn bản thay đổi theo dữ liệu. Chưa xác minh GPU điện thoại thật.

## Đo màn vải · 25/12/2026

[Demo case 2](https://xitie.co/demo/exhibit/?case=2&to=An) chạy nhánh WebGL g3-on trên Chrome. [Scene](https://xitie.co/templates/wedding-exhibit/scene.js) ghim mép trên, giữ điểm chạm rồi buông góc phải trước trái khoảng 100 ms. [CSS](https://xitie.co/templates/wedding-exhibit/style.css) có nhánh dự phòng 1,15 giây. Bản Việt trước đó trộn nhịp dự phòng với mô phỏng canvas và chỉ nhận kéo lên.

Ở 390 × 844 kéo từ (195,360) sang phải 105 px trong 8 bước, giữ 150 ms. Cả hai bản mở khi thả, kéo 25 px thì hồi lại. Từ ảnh giữ tay, mép trái tại y ≈ 360 của nguồn khoảng x = 170. Bản Việt sau khi mới nhận kéo ngang còn ở khoảng x = 30, sau khi tính độ gom theo điểm chạm và hướng kéo đạt khoảng x = 170. Bóng chạy theo từng nếp. Gấu và độ sâu nếp vẫn khác vì bản Việt biến dạng dải Canvas 2D, nguồn dùng lưới 3D.

Lấy mốc thả làm 0, ghi 186 mẫu rAF của nguồn và 173 mẫu bản Việt đến khi gỡ bìa. Nguồn bật sáng ở 340 ms theo đồng hồ cảnh, 452 ms theo thời gian thực. Bản Việt bắt đầu thấy sáng ở 351 ms. Vải mờ từ 860 đến 1300 ms, ánh sáng lên trong 1100 ms. Đồng hồ cảnh nguồn kết thúc ở 1700 ms, thời gian thực 2146 ms so với 1711 ms bản Việt. Chênh 435 ms trong lần chạy này. Chưa xác định sai lệch cực đại của mọi điểm lưới hay hiệu năng trên máy thật.

## Rà chuyển động từng đoạn · 25/12/2026

Xitie case 2. Ở nguồn, [kéo màn](review/motion-drag.webp) làm vải gom về giữa rồi rơi khi buông. Bản trước chỉ lay theo chuột. Nay mép trên được ghim, từng dải phía dưới co và nhấc theo tay. Kéo ngắn để vải rủ lại, thả đủ xa hoặc chạm để mở trong 1,15 giây. Giữ vé và hai lối tắt. Thử xé vé, mở lựa chọn hồi âm và đóng hộp. Thêm nhịp hiện cho lịch, ảnh và chú thích trên điện thoại, giữ tường ảnh ngang trên desktop. Mô phỏng bằng dải canvas nên nếp gấp, độ dày và bóng khác vải gốc. Ảnh cuối và sổ lời chúc là lựa chọn của bản Việt.

Chrome 390 × 844 · [Trong lúc mở](review/motion-open.webp) · [Sau mở](review/motion-hero.webp) · [Album](review/motion-album.webp) · [Hồi âm](review/motion-rsvp.webp) · [Cảm ơn](review/motion-cam-on.webp). Ảnh chụp bản Việt. [Phạm vi kiểm tra và giới hạn](../../../docs/STATUS.md). Các ghi chú dưới đây thuộc lần dựng trước.


Mã công khai `exhibit`. Hạng kỹ thuật tạm `basic`; chủ dự án đã cho phép triển khai theo kế hoạch, ưu tiên sát bản mẫu và tạm chưa xét phân hạng. [Mã](basic/theme.js) · [CSS](basic/theme.css).

[Nguồn](https://xitie.co/demo/exhibit/?to=%E6%B7%91%E8%8A%AC%E9%98%BF%E5%A7%A8) · [Quy trình](../../../docs/THEMES.md) · [Tiến độ](../../../docs/STATUS.md)

## Trạng thái và phạm vi

Đã dựng bản Việt theo phương án đã duyệt, tạm đặt Standard. [Demo](http://127.0.0.1:4328/demo/exhibit/) · [Trình tạo](http://127.0.0.1:3000/tao-thiep/?mau=exhibit). Chưa nghiệm thu toàn trình.

Đôi cưới phù hợp: muốn từng ảnh được ngắm riêng như tác phẩm trong một phòng ảnh, thích giấy sáng và chữ tiết chế. Đây là giả thuyết sản phẩm, chưa có phỏng vấn người mua. Khách cần đọc tên, ngày giờ, địa điểm và tới hồi âm ngay, không phải xem hết ảnh trước.

## Quan sát nguồn

**24/12/2026 · [Case 2](https://xitie.co/demo/exhibit/?to=An&case=2)**. Chọn làm đối chiếu chính cho bản này vì có thể thử mở thường và xé vé. Chrome mô phỏng 390 × 844. Chạm giữa vải, tấm phủ rủ xuống rồi rơi khỏi khung, tên và ảnh giữ nguyên vị trí. Vé có cuống tách xuống dưới. Chuyện có ảnh theo mốc, tiếp tới khung lớn có số và chú thích rồi cặp lệch trục. Không gửi biểu mẫu. Chưa đo chính xác thời gian nguồn. Vải dựng bằng Canvas và CSS, chỉ mô phỏng nếp rủ. Lối tắt lịch và hồi âm trên bìa là phần Việt hóa.

**Case 3 · Khảo sát trước đó.**

Mở bằng trình duyệt in-app desktop, đầu vào `?to=An`; nguồn tự chuyển thành `?to=An&case=3`. Dữ liệu quan sát có tên 陳冠廷 và 王怡君, khác tiêu đề tab; không coi tên hay ảnh demo là thành phần thiết kế cố định. Xem bìa ở 1280 × 720, chuyển viewport 390 × 844, bấm bỏ qua rồi cuộn qua đầu trang, chuyện, album, lịch, lời nhắn và kết. Đọc cây nội dung để kiểm thứ tự, không gửi form, không ký tên, không phát hay tải nhạc. Không nhập mã, ảnh, font hoặc tài sản của Xitie vào repo. Chưa có giấy phép sử dụng tài sản gốc.

- Bìa: nền xám ấm như tường trưng bày; tấm phủ giấy/vải màu ngà có nếp đứng và bóng đổ; tên/ngày nằm ở trục trái trên desktop, nút mở phía dưới và bỏ qua góc trên. Chỉ thử bỏ qua; chưa đo hay xác minh chuyển động mở thông thường.
- Đầu trang ở 390 px: tên, tên Latin, ngày dương/âm đứng trên ảnh dọc đóng khung tối. Dưới ảnh là vé mời sáng có đường răng cưa dọc, ngày bên phải và nút hồi âm; tiếp theo đếm ngược.
- Thân: mốc chuyện theo trục dọc mảnh; ảnh có số và chú thích, xen ảnh lớn với cặp ảnh nhỏ; khung tối và bóng nhẹ. Không suy diễn ảnh chân dung nguồn là ảnh được phép tái sử dụng.
- Lịch: tờ lịch tháng riêng trên giấy sáng, ngày cưới đỏ, lịch trình từng hàng ngăn bằng nét mảnh. Nguồn còn có hai họ, trang phục, địa điểm, chỉ đường, ghi chú và lời nhắn chà mở trong cấu trúc trang.
- Kết: lời cảm ơn, tên đôi, tờ giấy danh sách khách tham quan và thông tin liên hệ. Đã nhìn trạng thái chưa ký; chưa thử thao tác ký. Form RSVP có trong cây nội dung; chưa kiểm tương tác hoặc gửi.
- Có thanh nhanh hồi âm, chỉ đường và lịch khi cuộn. Không có tệp ảnh/video nguồn được lưu trong lượt này. Các quan sát trên không phải chứng nhận đối chiếu toàn trình ở mọi kích thước.

## Thiết kế đã chọn

| Cảnh | Giữ từ nguồn | Việt hóa và dữ liệu | Thiếu dữ liệu / chuyển động tắt |
|---|---|---|---|
| Bìa | Tên và ngày, vải phủ ảnh | Chạm bất kỳ trên tấm phủ, bỏ qua, lối tắt lịch và hồi âm | Vải rơi 950 ms, kết thúc bìa 1050 ms. Bỏ qua, lite và tắt hiệu ứng mở ngay |
| Lời mời | Khung ảnh và vé | Xé cuống trong 440 ms để lộ hai lựa chọn tại chỗ. Chọn mới mở hộp thoại. Báo hỷ có lối tới lịch | Không ảnh thì bỏ khung. Tắt chuyển động vẫn xé được ngay |
| Chuyện và hai họ | Trục mốc nhỏ, nét phân cách và chữ serif | Chỉ dựng chuyện khi khách cung cấp; hai họ theo thứ tự khách nhập | Bỏ chuyện rỗng; không tạo niên biểu hoặc lời kể thay đôi cưới |
| Ảnh | Tường ngang khi rộng, ảnh đơn và cặp lệch trục khi hẹp | Ảnh vượt tám chia theo mốc chuyện, phần còn lại giữ trên tường. Lightbox chung | Ảnh cuối lẻ mở rộng, thiếu chú thích vẫn giữ số, không ảnh bỏ cảnh |
| Lịch và địa điểm | Tờ lịch tháng, lịch trình hàng mảnh | Mỗi lễ có ngày, giờ, ngày âm và liên kết bản đồ thật; lọc nhóm khách | Không gộp các lễ khác tháng vào một lịch sai; không bịa tuyến đường |
| Hồi âm tới kết | Vé hồi âm và tờ danh sách khách cuối trang | Form, mừng cưới, lời chúc theo dữ liệu và loại thiệp; lời chúc trình bày như sổ khách | Không bổ sung ký tay/keepsake đã loại; QR tách nền; báo hỷ không hiện lời mời tham dự sai ngữ cảnh |

Ba tình huống phải dựng cùng một bố cục sau duyệt: (1) dữ liệu đủ theo tỷ lệ nguồn, (2) “Nguyễn Hoàng Phương Thảo” và “Trần Minh Khôi”, địa chỉ dài, (3) không chuyện và 0/1/3/8 ảnh. Đối chiếu lại sau mỗi lần thay bố cục.

## Đối chứng tám mặt

Đối chứng là Phóng Sự Cưới và VOWS, chỉ để xác định phạm vi, không gộp sản phẩm. Chủ đề: triển lãm ảnh thay trình tự phóng sự; vật liệu: tường ấm và giấy thay tờ báo; bìa: tấm phủ thay bìa ấn phẩm; chữ: nhãn tác phẩm tiết chế; thân: vé mời, trục mốc, lịch treo; ảnh: tác phẩm đơn xen cặp, không tự kể theo thời gian; tương tác: vé dẫn tới RSVP và viewer chung; nhịp: khoảng ngắm có thu gọn theo dữ liệu. Các khác biệt là mục tiêu thiết kế, chưa được xác nhận bằng bản dựng.

## Tài sản và nghiệm thu sau duyệt

Tự viết HTML/CSS/JS, không import nội bộ chủ đề khác. Dùng tranh demo có sẵn qua ánh xạ dùng chung, 12 ảnh album khác nhau; thiệp thật không lấy tranh/chuyện demo khi thiếu nội dung. Font Việt có giấy phép trong repo. Chỉ tham chiếu nhạc có sẵn được phép dùng; không sao chép âm thanh nguồn.

Kiểm 320/390/1440 px, tên dài, ảnh ngang/dọc/sáng/tối, nhiều lễ khác tháng, nhóm khách, 0/1/3/8 ảnh, tắt hiệu ứng/lite/reduced motion; chạm/Enter/bỏ qua, vuốt/chọn thumbnail/đóng viewer giữ vị trí. Kiểm form, lưu và mở lại, đổi mẫu A → B → A bằng môi trường thử cô lập. Sau đó sync, test, lint, typecheck, build, ảnh toàn trang và video không âm thanh. Safari iOS, Zalo, ảnh khách thật và phát hành chưa được xác minh. Chưa duyệt mỹ thuật cho bản chạy.

## Kiểm bản local trước khi thay bìa

Đã chụp bìa và toàn trang ở 320, 390 và 1440 px trong test-results/phase2. Chromium đã thử tên dài, mở bằng Enter, chọn ảnh thứ ba và đóng trình xem bằng Escape ở cả ba kích thước. Demo dùng tranh chung trong dự án và để nhạc trống. Video 390 px không âm thanh nằm cạnh ảnh toàn trang. Các bài kiểm tra render, registry, lint và build đạt. Cần thử thêm thiết bị thật và luồng lưu qua tài khoản thực tế.

## Kiểm bản trước khi tách bố cục desktop

Chrome 320 × 568, 390 × 844, 1440 × 900 không tràn ngang, 4 ảnh chuyện và 8 ảnh tường, bản cũ xé vé chuyển focus tới RSVP (đã thay). 390 px đã thử mở lớn, chuyển và đóng ảnh, bỏ qua, lịch nhanh, lite, giảm chuyển động và ghi video cục bộ trong test-results/ex-video. Kiểm tra hợp đồng với 0 đến 17 ảnh ở các mốc đại diện. Chưa chấm điểm.

Đã đối chiếu nửa sau case 2 bên dưới. Còn thử thêm ảnh thật được phép dùng, tên dài, đổi mẫu và lưu, đo chuyển động và kiểm Safari, Zalo. Demo hiện dùng tranh có sẵn. Không gắn nhãn đã duyệt.
## Bố cục desktop và hồi âm tại chỗ

Đối chiếu case 2 ở 1440 × 900. Quan sát sau khi mở xong, vé xuất hiện bên phải ảnh. Vải buông xuống, bóng lệch phải, tường kết thúc ở khoảng 90% chiều cao. Bốn mốc chuyện nằm ngang. Cuộn dọc đưa cả dãy tranh đi ngang, sau tác phẩm cuối trở về cuộn trang qua phần lịch hai cột. Xé tách cuống và hiện hai lựa chọn ngay chỗ cũ trên cả desktop và điện thoại.

Bản Việt giữ tên viết ngang cho dễ đọc dấu, hai lối tắt, và đặt form hiện có vào hộp thoại sau khi chọn. Đây là cách triển khai của SayHello. Không gửi dữ liệu khi xé hoặc chọn. Từ 960 × 560 trở lên dùng [pinGallery](../../../docs/san-xuat/KHO.md) khi đủ ảnh và bật chuyển động. Ảnh demo có chú thích riêng. Ghi hình cục bộ ở test-results/exhibit-wide, không đưa video vào Git.

Chrome desktop đã thử cuộn đến cuối và trở lại, phóng to rồi Escape trả focus về ảnh, ✦ và lite. Đóng hộp thoại, đổi lựa chọn và mở lại giữ nội dung tên. Chưa gửi biểu mẫu, chưa kiểm chứng trên Safari, Zalo hoặc máy khách. Nếp vải và nhịp rơi là mô phỏng, chưa xác nhận trùng khớp. Chưa duyệt phát hành.

## Từ chuyện đôi mình đến cuối thiệp

Đã xem case 2 ở 1440 × 900 và 390 × 844. Nguồn công khai nạp HTML, CSS, JavaScript, GSAP, ScrollTrigger và Canvas. Không đưa mã nguồn hoặc tài sản Xitie vào repo. [Các bài học](../../../docs/san-xuat/KHO.md) và [các cảnh sau album](basic/visit.js).

| Cảnh | Quan sát và bản Việt | Kiểm tra |
|---|---|---|
| Bìa và chuyện | Mép dưới lay trong gió. Bản Việt thêm phản ứng theo con trỏ. Khung chuyện mảnh 3 px. Chạm có chấm bụi, không mở ảnh lớn | Kiểm nhịp trước mở, dừng lúc mở, kiểm khi lite |
| Album | Trình xem nền tối, hai nút cạnh ảnh, vuốt, bàn phím, đóng về ảnh cũ | Mở từ tường cả hai cỡ. Ảnh câu chuyện không bật trình xem |
| Thông tin cưới | Khôi phục bố cục e772c93 theo lựa chọn của chủ dự án, giữ lịch trình tùy chọn | Một tờ lịch mỗi ngày, từng lễ có giờ, địa chỉ và tệp ICS |
| Địa điểm | Địa chỉ nằm trong từng lễ. Không nhúng bản đồ trên demo hoặc thiệp khách | Chỉ mở bản đồ ngoài khi bấm liên kết, giữ lọc nhóm khách |
| Lời dặn | Hoạt động, lưu ý và lời nhắn dưới lớp vải tùy dữ liệu | Chà bằng con trỏ, mở trực tiếp hoặc đọc ngay khi giảm chuyển động. Không phải kênh bí mật |
| Hồi âm và kết | Phiếu giấy, hạn trả lời, nhận thiệp giấy tùy chọn, sổ lời chúc, cảm ơn, liên hệ và về đầu. Không dùng bảng trang phục hoặc chữ ký. Giữ ảnh cảm ơn và QR khi có | Đã kiểm FormData ở trình duyệt, chưa gửi thật. Số điện thoại và liên kết cá nhân chỉ có khi chủ thiệp điền. Không bịa liên hệ demo |

Đã lưu hai video không âm thanh bên ngoài Git tại test-results/exhibit-end, Chrome 1280 × 800 và mô phỏng 390 × 844. Kiểm 320 px với lite, 390 px với giảm chuyển động, 1440 px với ✦. Đã kiểm nút mở giấy VOWS sau khi tách mã. Chưa chấm điểm toàn trình hoặc duyệt phát hành.

Trên bản build local, trình tạo hiện tùy chọn thiệp giấy, liên hệ và lời nhắn. POST /api/xem-thu với tên Việt dài ở vòng Exhibit → VOWS → Exhibit trả 200 cả ba lần. Trường riêng biến mất ở VOWS và trở lại tại Exhibit. Đây là phép thử dựng xem trước, chưa kiểm lưu cơ sở dữ liệu.

## Quyết định sản phẩm

Chủ dự án đã chốt thiết kế M14 với lịch cũ và liên kết bản đồ ngoài. Duyệt mỹ thuật độc lập với kiểm chứng phát hành.

## Đối chiếu chuyển động và phần mở rộng

[Tham chiếu M14](https://xitie.co/demo/exhibit/?to=%E6%B7%91%E8%8A%AC%E9%98%BF%E5%A7%A8). So trạng thái trước và sau mở vải, vé và lịch. Giữ mô phỏng hiện có và phản hồi tại chỗ. Nhánh CSS 1,15 giây của nguồn là dự phòng, chưa đối chiếu lại từng đỉnh WebGL trong lượt này. Xem [phạm vi kiểm tra chung](../../../docs/STATUS.md#rà-28-mẫu).

**Bản Việt đang rà theo phản hồi** · Ở khung rộng và đủ cao, tên chạy dọc cạnh tranh. Giữ kéo vải, xé vé và trả lời ngay tại vé. Chữ Việt xoay theo dòng để giữ nguyên dấu.
