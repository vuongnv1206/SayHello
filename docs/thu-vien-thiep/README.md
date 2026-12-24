# Thư viện tham khảo thiết kế thiệp SayHello

**[M01 · VOWS tiếng Việt](../../packages/themes/vows/README.md)** · Bản xem riêng ở cổng 47162, đã thử Chrome. Chờ phản hồi về VOWS trước khi chuyển M02. Chưa phát hành.

**[Ưu tiên mới nhất · Bộ mẫu tham khảo](../san-xuat/README.md)** · Dựng riêng từng sản phẩm sát nguồn với nội dung Việt. Giữ nguyên mẫu cũ. Gác phương án 17 mới, 3 sửa, 3 làm lại. Khi bộ mới đã ổn mới chuẩn hóa phong cách và hiệu ứng, sau đó mới xem xét áp dụng cho bộ cũ. M01 đã có bản xem riêng.

**[Đợt 0 · Kiểm kê và đối chiếu 44 nguồn](KIEM-KE.md)** · Đã rà 36 mã cho chọn mới, 12 mã lưu trữ và ghi riêng 20 thư mục thử nghiệm. Kế hoạch phân nhóm cũ đã gác.

**Đọc trước khi tiếp tục bộ mẫu** · [Mẫu đã ưng và kế hoạch triển khai](MAU-DA-UNG.md). Đã gom 23 mẫu, 2 tương tác và 2 nhóm Nhật, Thái. Dừng mở rộng kho 240, ưu tiên làm sát mẫu đã chọn. Đang xem M01.

**[Đợt 07 · Đối chiếu ảnh và mẫu thực tế](nghien-cuu-07.md)** · 240 mã đã có liên kết ảnh, bài chứa ảnh và mẫu Paperless Post bên cạnh nguồn ý tưởng cũ. Tìm theo mã, chủ điểm tiếng Anh hoặc tên mẫu. Sửa dữ liệu [đối chiếu](doi-chieu-anh.txt) rồi chạy lại trình tạo bên dưới. Mở nguồn cần mạng. 215 tên tệp ảnh riêng, 135 trang tệp xác nhận có khung ảnh, 80 trang bị giới hạn HTTP 429 khi kiểm. Cả 38 URL mẫu trả HTTP 200. Chưa duyệt thủ công từng cặp. Ba hướng X01–03 trong hồ sơ chờ so sánh, chưa cộng vào 240.

## [Tra cứu 240 phương án](tra-cuu.html)

[Xem ảnh thư viện](media/thu-vien.jpg) · Mở HTML trong cây dự án để tải tranh ngoại tuyến. Chọn thẻ bằng nút Chọn, lọc Đã chọn để so cạnh nhau. Chạm tranh rồi dùng ← → để xem lần lượt trong nhóm đang lọc. Giữ nguyên khóa lưu lựa chọn cũ trên cùng trình duyệt và đường dẫn.

**Đọc đúng hình phác thảo.** 240 thẻ phối từ 10 bố cục, 10 bảng màu, 4 kiểu chữ và các ký hiệu, dùng chung tranh trong `packages/themes/mam-qua/images` và `packages/themes/gio-lanh/images/sunrise`. Tên, ngày và tranh là dữ liệu so sánh. Chẳng hạn H01 chỉ gợi khoảng mở dạng vòm. Cần mở nguồn để nghiên cứu mẫu đơn và nếp quạt. Đừng loại một hướng chỉ vì tranh chưa đúng loài hoa. 74 URL từ kho nghiên cứu được dùng lại theo từng chi tiết. Chưa kiểm lại trực tiếp toàn bộ liên kết trong đợt này.

**Phản biện khi chọn.** A01 và A03 cùng học từ tờ ảnh tiếp xúc. Thử bỏ màu và bìa, hỏi đôi cưới muốn xem cả loạt cùng lúc hay nhấn vào một khoảnh khắc. Khi chỉ có một ảnh, thu cả hai về một khung. Nếu phần còn lại giống nhau, cân nhắc giữ hai cách xem album trong một chủ đề. Đây là giả thuyết, chưa duyệt gộp. Với K01, thử bỏ chuyển động, kiểm tra khách vẫn thấy đúng giờ và địa điểm. Chưa có bản chạy riêng để kết luận.

Sửa `ref-*.txt` theo thứ tự mã | màu | ký hiệu | bố cục | chữ | URL | điểm quan sát | gợi ý triển khai. Chạy `python docs/thu-vien-thiep/tao-tra-cuu.py` từ gốc dự án sau khi sửa dữ liệu hoặc `visual.js`. Gợi ý tương tác chỉ là mô tả. Tranh bên ngoài và ảnh khách không được nhập vào kho.

Chủ dự án muốn khảo sát 200–300 đề tài để chọn hơn 120 chủ đề độc lập. Tên tiếng Anh, tiếng Việt hoặc ngôn ngữ phù hợp đều được, không ép dịch. Đợt này có 240 mã nghiên cứu, 237 tên khác nhau khi bỏ qua hoa thường. Không suy ra 237 thiết kế riêng. Mỗi nhóm có 60 hàng để tiện khảo sát, không phải tỷ lệ phát triển. Nguồn ở từng nhóm gợi nguyên lý chung, không có 240 bản chạy tương ứng.

| Nhóm | Hồ sơ gốc | Đề xuất đọc trước |
|---|---|---|
| A | [Ảnh, ấn phẩm, kỷ niệm](de-tai-anh.md) | A02 Hai Góc Nhìn · A09 First Look |
| H | [Hoa, vườn và mùa](de-tai-hoa.md) | H01 Quạt Mẫu Đơn · H13 Herbarium |
| K | [Không gian, ánh sáng và nghi thức](de-tai-khong-gian.md) | K11 Binary Stars · K22 Courtyard |
| V | [Chất Việt, gia đình và nơi chốn](de-tai-viet.md) | V31 Đôi chén · V46 Quán quen |

Mở HTML trong trình duyệt. Tìm không dấu, lọc theo nhóm, chọn thẻ rồi tải danh sách dạng văn bản. Lựa chọn được lưu ở trình duyệt khi cho phép, không đồng bộ giữa các máy. Khi sửa bảng nguồn, chạy `python docs/thu-vien-thiep/tao-tra-cuu.py` để kiểm mã và tạo lại HTML.

**Ba cặp cần so trước khi đếm.** A19 và V23 cùng là Tờ Gấp Ba, một bên chia theo buổi và một bên chia theo nội dung. A21 và H13 cùng tên Herbarium, một bên theo hoa và một bên theo nơi chụp. A24 và K37 cùng là Paper Relief, một bên nối hai họ và một bên hé ảnh. Giữ riêng để phản biện, chưa tính hai chủ đề cho mỗi cặp.

**Sàng lọc tiếp.** Dùng cùng ảnh, thử ít ảnh và tắt hiệu ứng. Nếu chỉ còn kiểu album, hiệu ứng hoặc bố cục phụ, đưa vào kho thành phần. Nếu hai đề tài chỉ khác chất liệu, giữ như biến thể. Đối chiếu tám trục trong [kho ý tưởng](kho-y-tuong.md) trước khi đề xuất mã mới. Không có quyết định duyệt, đổi hạng hay sửa sản phẩm trong đợt này.

**[Kho ý tưởng thiết kế](kho-y-tuong.md)** · Tách chủ đề gốc, cách triển khai và chi tiết dùng lại. [Đợt 6](chu-de-06.md) gồm 14 bản xem ở các mức độ khác nhau và 10 tham khảo từ danh mục, thiệp in. Không cộng các nguồn này vào số mẫu SayHello.

**[Gu mới và album Mộc Bản](mo-rong-05.md#phản-hồi-của-chủ-dự-án-sau-khi-xem)** · Đọc cùng 12 mẫu trước. Thêm tám mẫu được nêu đích danh, Film giữ ý tưởng có điều kiện, Nhật và Thái được đánh giá theo nhóm. Ưu tiên học kỹ điểm đã đẹp trước khi thêm sáng tạo.

**[Đợt 5 · 35 bản xem mới](mo-rong-05.md)** — Mở rộng ngoài gu đã biết, loại vé tàu, trò chơi và truyện tranh theo phản hồi mới. Có 27 mẫu xem qua thân và 8 mẫu chỉ xem màn đầu. Cộng với đợt trước là 68 tham chiếu ở nhiều mức kiểm tra, không phải 68 chủ đề hay mẫu được duyệt.

**Bắt đầu từ [12 mẫu chủ dự án chọn qua hai đợt](bay-mau.md)** rồi xem [18 nguồn cảm hứng ngoài thiệp cưới](lien-nganh.md). Cả 12 thuộc nhóm 33 tham chiếu bên dưới. Nguồn ngoài ngành được thống kê riêng.

Đợt 24/12/2026 · 33 mẫu và thiệp tham chiếu, 2 trình tạo. Gồm 11 mẫu vòng 3, 19 mẫu vòng 4 trừ 3 mẫu trùng, thiệp Minh Thắng và Linh Trang, 5 mẫu bổ sung bên dưới. Có mẫu chỉ xem được một phần. Không tính trang giới thiệu hoặc bản bị chặn.

**Câu hỏi của chủ dự án** là làm sao có nhiều mẫu đẹp, khác nhau đủ rõ và tự tạo được mà không cần nhắn người bán. Khảo sát rộng rồi chọn mẫu để phân tích sâu. Dùng nguyên lý thiết kế, không chép hình, mã hoặc bố cục riêng của nguồn.

## Tra theo việc cần giải quyết

| Khi cần | Đối chiếu | Xem kỹ |
|---|---|---|
| Bìa giấy, chữ và nghi thức mở | Hiyori A/B, Il Nostro Sì, Royal Rajwada | [Bìa có báo trước cách đọc phần thân?](doi-chieu.md) |
| Một ảnh duy nhất | Hiyori B, Jardim | [Bản ghi Hiyori B](media/hiyori.mp4) · [Toàn trang](media/hiyori.jpg) |
| Nhiều ảnh, phong cách tạp chí | VOWS, Posy, Stardust | [Chú thích, tỷ lệ ảnh, chữ trên ảnh](doi-chieu.md) |
| Nhiều lễ | Heritage, Bustle, Weddingday | [Bản ghi Heritage](media/heritage.mp4) · [Toàn trang](media/heritage.jpg) |
| Thiệp Việt và album | Minh Thắng và Linh Trang, TC05, Cloudy | [Thử chạm, xem ảnh và quay lại](trai-nghiem.md) |
| Chữ tối giản, khoảng trắng | Juno, Paola | [So độ dễ đọc của giờ và ngày](trai-nghiem.md) |
| Tự thử ảnh | MyHappy, BigStep | [Đi từ mẫu tới trình sửa](trai-nghiem.md) |
| Hai mẫu khác bìa nhưng dễ trùng thân | TC29, TC30, Hiyori Winter | Xem đối chiếu bên dưới |

## Năm mẫu bổ sung

Chrome cảm ứng mô phỏng 390 × 844, chặn media, không gửi form. Nhận xét về thời gian là quan sát một lượt, không phải đo hiệu năng. Không lưu ảnh người của nguồn khi chưa rõ xuất xứ.

### Gấm Son và Bút Nghiên · Thay vật liệu có đổi được trải nghiệm?

| Cảnh | [TC29 Gấm Son Thêu Hỷ](https://traothiep.vn/i/demo/tc29-gam-son-theu-hy) | [TC30 Bút Nghiên Thảo Ước](https://traothiep.vn/i/demo/tc30-but-nghien-thao-uoc) |
|---|---|---|
| Bìa | Khuy tròn chữ Hỷ | Tờ giấy ghi tên |
| Hai nhà | Hai thẻ xếp dọc | Hai họ cạnh nhau |
| Chân dung | Khung thêu tròn | Tranh cuộn chữ nhật |
| Chạm giữa chồng ảnh | Mở 5/8 | Mở 4/6 |
| Chiều dài quan sát | 7.377 px | 6.637 px |

Từ lịch và bản đồ đến album xếp quạt, mừng cưới, hồi âm, lời chúc, câu hỏi và tên đôi ở cuối, thứ tự lẫn cách thao tác rất gần. Hình quạt che mất ảnh muốn chọn. Đổi cách gọi lời chúc theo chủ đề chưa tạo khác biệt về cách đọc. Với Thêu Tay và Thư Tay, che nửa đầu rồi so bố cục ảnh, nhịp chữ và lời kết trước khi thêm trang trí. Với Giờ Lành, giữ dải ảnh nhỏ và khả năng chọn thẳng.

### Khi nào hiệu ứng giúp người nhận?

- [Starlit](https://xitie.co/demo/starlit/?case=10&to=%E6%B7%91%E8%8A%AC%E9%98%BF%E5%A7%A8) nối sao thành chữ đầu của đôi cưới, kết bằng tên khách trên chòm sao. Dải hồi âm, chỉ đường, lịch vẫn thấy giữa trang. Đáng học cách nối tên với chủ đề. Thử với hai người trùng chữ đầu, khách không có tên và khi tắt hiệu ứng.
- [Xitie Chinese](https://xitie.co/demo/chinese/?to=%E6%B7%91%E8%8A%AC%E9%98%BF%E5%A7%A8) mở cửa đỏ, đèn lồng và ảnh dạng tranh cuộn. Sau 2,4 giây vẫn ở lớp mở. Đã thử bỏ qua thành công. Cuối trang gợi ý nhấn giữ thả đèn, chưa xác nhận kết quả. Giữ lối tra giờ luôn dùng được, không khóa lời mời sau nghi thức.
- [Hiyori Winter](https://wedding.knittinghiyori.com/c/) chạm bông tuyết trên nền sương. Chương 04 dùng áo, váy nhỏ minh họa màu. Khi cuộn, chữ còn mờ ở khoảng 410 ms và rõ sau 1,6 giây. Với SayHello nên để chữ đọc được ngay. Nếu bỏ hiệu ứng mà thông tin dễ hiểu hơn, bỏ hiệu ứng ở lớp chữ.

## Áp dụng cho SayHello

**Đã chốt trong trao đổi.** Ưu tiên mẫu đẹp và đa dạng. Khách chọn mẫu trước hoặc tải ảnh trước, tự có thiệp hoàn chỉnh sau khi nhập thông tin. Cho thử gần như toàn bộ trước đăng nhập. Lưu lâu dài hoặc xuất bản mới cần đăng nhập. Giữ giờ, địa điểm, chỉ đường và hồi âm đơn giản. Bỏ hướng quản lý khách, điều phối đám cưới và dịch vụ chỉnh tay từng đơn. Để giá và kinh doanh sau. Đây là hướng sản phẩm, chưa xác nhận đã triển khai.

**Giờ Lành VIP.** Ảnh đẹp, mở và cuộn đáng nhớ, có dấu ấn đôi cưới. Tự xếp ảnh, cho thay ảnh mở, ảnh yêu thích và ảnh kết. Một ảnh thì mở và kết bằng hai bố cục. Kết bằng ảnh đôi, lời cảm ơn, tên và ngày, bỏ giờ và tên buổi. Không xuất kỷ vật. Hồ sơ bản chạy trước quyết định mới (mốc lịch sử).

**Phép thử đề xuất.** Giữ nguyên tên và lịch, so Giờ Hẹn, Ngày Hai Nhà và VIP ở riêng nửa cuối. Đổi thứ tự để tấm đôi đẹp nhất đứng cuối. Thử 1, 2, 8 ảnh, tên dài và một lễ. Bỏ bìa, màu, hiệu ứng rồi ghi ba khác biệt có ý nghĩa. Không lấy số hiệu ứng làm căn cứ nâng hạng. Chưa kiểm bộ ảnh thật thứ hai, người mua, Safari hay Zalo trong đợt này.

## Bổ sung ở phiên sau

Dùng [phiếu phản biện mục 9](../GOC-NHIN-NGUOI-MUA.md). Ghi URL trực tiếp, ngày xem, kích thước, sáu cảnh, thao tác đã thử, phản ví dụ, cách thu gọn và điều chưa kiểm. Tách quan sát, giả thuyết và quyết định chủ dự án. Kiểm tra URL trùng, kể cả tham số đổi màu hoặc người nhận. Chỉ lưu bằng chứng hình ảnh phù hợp quy tắc dự án.
