# Kiểm kê SayHello và kế hoạch đối chiếu 44 mẫu

**[Ưu tiên mới nhất · Bộ mẫu tham khảo](../san-xuat/README.md)** · Dựng riêng từng sản phẩm sát nguồn với nội dung Việt. Giữ nguyên mẫu cũ. Gác phương án 17 mới, 3 sửa, 3 làm lại. Khi bộ mới đã ổn mới chuẩn hóa phong cách và hiệu ứng, sau đó mới xem xét áp dụng cho bộ cũ. Hiện ở bước kế hoạch.

**Đợt 0 hoàn tất ở mức hồ sơ và mã nguồn. Đề xuất lịch sử đã gác. Xem [quyết định hiện hành](../san-xuat/README.md).** Nhánh main tại 80d5f1d với thay đổi cục bộ Giờ Lành và tài liệu. Chưa dựng lại 48 bản, chưa so hình từng cặp trên cùng bộ ảnh. Chưa sửa thiệp, quyền chọn, giá hay hạng. Thứ tự trong [sổ mẫu đã ưng](MAU-DA-UNG.md) giữ nguyên. Các cột đề xuất và đối chứng chỉ lưu lịch sử.

## Kiểm kê và đề xuất cũ đã gác

- [Danh sách chọn mới](../../apps/web/src/lib/themes.ts) có 36 mã duy nhất. [Registry sinh](../../apps/web/src/lib/themes.generated.ts) chứa 48 mã. Trong 36 bản có 17 Standard, 14 Premium, 5 VIP. 12 mã còn lại chỉ bảo toàn tương thích. Đếm phiên bản kỹ thuật, chưa đếm chủ đề độc lập. Rà soát cũ (mốc lịch sử) ghi 27 bản ở mốc khác. Không cộng dồn.
- [Nguồn bố cục](../../packages/standard-kit/src/collection.js), [các phiên bản riêng](../../packages/standard-kit/src/editions/), [mẫu độc lập](../../packages/themes/) và [ghi chú kiểm thử](../AGENT-NOTES.md) là căn cứ đối chiếu. Các đánh giá thẩm mỹ bên dưới là giả thuyết. Không dùng lại ảnh thử cũ bị loại.
- 36 bản hiện tại → **23 giữ, 10 sửa, 3 làm lại**. Giữ nghĩa là bảo toàn trải nghiệm chính. Sửa là thử có giới hạn trên bản xem riêng. Làm lại là xây nhánh riêng giữ nguyên mã cũ. Không tự công bố hoặc rút mẫu.
- 23 nguồn đích danh → **3 làm lại, 3 sửa, 17 làm mới**. Ba nhánh làm lại chính là ba dòng cùng tên hành động bên bảng hiện tại. Ba nguồn sửa nằm trong mười bản sửa. Bảy bản sửa khác là việc hoàn thiện danh mục, chưa chen vào thứ tự mẫu đã thích. Làm mới là cần bản đối chiếu riêng, chưa mặc định bán độc lập. 21 nguồn Nhật, Thái đều giữ trong hàng chờ đối chiếu trước khi chốt cách làm. Không cộng hai bảng.
- Giờ Lành 1C/2D (mốc lịch sử) dùng cổng 46378 và tham số `?lanh=1`. Standard và Premium dùng đường dẫn trùng tên với bản đang chọn. VIP thử qua `gio-lanh-vip` vốn nằm ngoài danh sách chọn mới. VIP cho chọn là `gio-lanh-nhat-quang`. Không tăng số phiên bản vì tham số xem thử.

## 36 phiên bản cho chọn mới

Số thứ tự SH theo ảnh chụp danh mục tại mốc này. Dùng mã trong dấu nháy khi tra mã nguồn. Cột nguồn chỉ quan hệ gần nhất, không yêu cầu thay mẫu đang có bằng mẫu ngoại.

| SH | Tên và mã | Hạng | Đề xuất | Nguồn gần | Giá trị giữ và phép thử tiếp theo |
|---|---|---|---|---|---|
| 1 | Hồng Thiệp · Bản in `hong-thiep-premium` | Premium | Sửa | M20, J05 | Giữ trục hai họ. Thử ghép hai mặt lời mời bằng nút chỉ, tên dài vẫn đọc riêng từng bên. |
| 2 | Trầu Cau `trau-cau-premium` | Premium | Giữ | — | Giữ cặp lá và nghi thức Việt. Không thay bằng cửa đôi hay dây kết chỉ vì cùng sắc đỏ. |
| 3 | Áo Dài · Lụa `ao-dai-premium` | Premium | Giữ | M11, M13 | Ưu tiên phom áo và chất lụa. Khung thêu tròn cần bản riêng để không cắt tà áo. |
| 4 | Hai Miền `hai-mien` | Premium | Giữ | — | Giữ hai nơi thật trên nếp gấp. Thử một địa điểm thì thu về một lịch. |
| 5 | Phóng Sự Cưới `phong-su-cuoi` | Premium | Giữ | M14, T01, T03 | Giữ trình tự ảnh theo sự kiện. Dùng để so với triển lãm chọn ảnh theo tác phẩm. |
| 6 | Tin Hỷ `tin-hy` | Standard | Giữ | — | Giữ nhịp bản tin gọn. Không biến cả ba mẫu báo, tạp chí và phóng sự thành cùng một trang ảnh. |
| 7 | Lễ Đường Premium `le-duong-premium` | Premium | Sửa | — | Giữ thân chương trình lễ. Thử phân đoạn giờ đón, lễ và tiệc theo J01, tăng khoảng ảnh giữa hai phần. |
| 8 | Lễ Đường VIP `le-duong-vip` | VIP | Làm lại | M03 | Dựng nhánh Heritage lấy ba lễ và chuyển không gian làm trục. Một lễ rút còn một cảnh. Không lặp bìa vòm cũ. |
| 9 | Thiệp Nổi · Ảnh đôi `thiep-noi-anh-vip` | VIP | Giữ | J03 | Giữ hai cánh dựng ảnh. Không khôi phục mô hình nhà hoặc bó hoa trên đế. Kiểm khung ngang. |
| 10 | Lịch Bàn `lich-ban` | Standard | Giữ | M15 | Giữ thao tác chọn buổi trên tờ lịch. Phân biệt với lịch xé trong bối cảnh nhà cũ. |
| 11 | Hoa Ép `hoa-ep` | Standard | Sửa | M07, M21, J02 | Giữ giấy can và trang ảnh đôi. Thử nhánh lệch phải M21, so J02. Tên dài đẩy nhánh ra lề. |
| 12 | Sổ Lưu Niệm `so-luu-niem` | Standard | Giữ | — | Giữ trải nghiệm lật và lời chúc. Không bắt ký tên để xem ảnh. |
| 13 | Bản Đồ Hẹn Ước `ban-do-hen-uoc` | Standard | Giữ | M05, T12 | Giữ chọn đúng nơi cho từng buổi. Không mở rộng thành quản lý hành trình. |
| 14 | Bưu Thiếp Quê Nhà `buu-thiep-que-nha` | Standard | Sửa | J06 | Thử ảnh ngang liền với viền thư và tem J06. Kiểm địa chỉ dài ở màn nhỏ. |
| 15 | Sắc Ảnh `den-trang-bac` | Standard | Sửa | T02 | Thử nhịp hai ảnh lệch cỡ T02. Giữ màu ảnh gốc và dải nhỏ, không thêm thanh kéo lọc màu. |
| 16 | Áo Dài `ao-dai` | Standard | Giữ | T09 | Giữ lựa chọn phổ thông. Kiểm cả ảnh mặc vest, không áp màu đỏ lên ảnh. |
| 17 | Hồng Trắng `hong-trang` | Standard | Sửa | M06, M22, J08, T04, T10 | Thử M22 với hoa rải ở lề. Khi tên dài hoặc có ảnh lớn thì bớt hoa, đối chiếu T10. |
| 18 | Lễ Đường `le-duong` | Standard | Giữ | — | Giữ trục nghi lễ ngắn, vòm tĩnh và lịch dễ đọc. Không thêm hành lang VIP. |
| 19 | Trắng Ngà `trang-nga` | Standard | Sửa | J04, J09 | Thử hai tên so le theo J04, giữ dấu tiếng Việt và ngày thấy ngay. So với phong bì Korean. |
| 20 | Cuộn Phim · Bản in `cuon-phim-am-ban` | Premium | Giữ | T06 | Giữ giấy sáng và ảnh chính. Film từng bị chê lấn ảnh, không dùng làm chuẩn. |
| 21 | Dưới Tán Cây · Chạng vạng `tan-cay-chang-vang` | Premium | Làm lại | M23, T05, T08 | Dựng nhánh M23 chuyển từ giàn hoa cao sang ảnh rộng rồi lịch dưới tán. Nếu chỉ đổi hoa, xếp biến thể. |
| 22 | Hồng Thiệp `hong-thiep` | Standard | Giữ | M12, J07 | Giữ lời mời và hai họ trên tờ giấy. Đối chứng cho các bản nghi thức đỏ. |
| 23 | Linh Lan `linh-lan` | Standard | Sửa | T11 | Dùng nhịp chuông rủ dẫn mốc lễ. Nếu thay hoa là thành M23 thì phải chỉnh lại nhịp thân. |
| 24 | Tạp Chí Cưới `tap-chi-cuoi` | Standard | Giữ | — | Giữ bản đơn giản có cột gia đình và lịch. Làm mốc so bản Ấn phẩm. |
| 25 | Tạp Chí Cưới · Ấn phẩm `tap-chi-an-pham` | Premium | Làm lại | M01, J01 | Dựng nhánh VOWS từ bìa lật đến trang cuối. Chú thích thật, mục ảnh và cách kết phải khác bản thường. |
| 26 | Thư Tay `thu-tay` | Standard | Giữ | M02, T07 | Giữ lời riêng và nét thư. Thiếu tên người nhận dùng lời mời chung, không chặn mở. |
| 27 | Đào Xuân `dao-xuan` | Standard | Giữ | M10 | Giữ cành gọn và ảnh đôi. Không đổi thành bộ hoa rải quanh mép. |
| 28 | Giờ Lành Standard `gio-lanh-standard` | Standard | Giữ | — | Bảo toàn cách chọn giờ, cung mặt trời và khả năng đọc nhanh. Đánh giá Giờ Hẹn riêng ở bản thử. |
| 29 | Biển Sớm `bien-som` | Premium | Giữ | — | Giữ lịch theo hành trình và kết mặt nước. Không suy đoán địa điểm từ ảnh biển. |
| 30 | Đầm Sen · Bình minh `dam-sen-v2` | Premium | Giữ | — | Giữ nhịp mặt hồ đi vào lịch. So khi tắt chuyển động để kiểm dấu mốc. |
| 31 | Giờ Lành Premium `gio-lanh` | Premium | Giữ | M17 | Bảo toàn bản hiện tại. Ngày Hai Nhà 1C thử riêng hai họ và ảnh thật, không đổi mã đang dùng. |
| 32 | Mâm Quả `mam-qua` | Premium | Giữ | — | Đôi cưới là chính, lễ vật đúng đoạn. Không biến thành khung chân dung thêu. |
| 33 | Phong Thư `phong-thu` | Premium | Sửa | M04, M16 | Thử sáp gọn và lịch dọc M16. Bỏ lớp bìa rườm rà, giữ tem và cách hồi âm. |
| 34 | Giờ Lành VIP · Nhật Quang `gio-lanh-nhat-quang` | VIP | Giữ | — | Giữ nguyên Nhật Quang, không ghi đè bằng bản nghiên cứu 2D. Kiểm cùng một ảnh ở mở và kết trong bản thử. |
| 35 | Sơn Mài VIP `son-mai-vip` | VIP | Giữ | M09, M19 | Giữ chiều sâu chất sơn. Đối chiếu cửa đỏ M09, không lấy lại hạc cho Giờ Lành. |
| 36 | Dạ Yến `da-yen` | VIP | Sửa | M08, M18 | Giữ tím trầm và ánh nến. Nối nhịp tối qua album đến hồi âm, thử ảnh thường, không đổi thành trời sao. |

## 44 nguồn đã chọn

SH là đối chứng trong bảng trên. Một nguồn mới có thể dùng lại trình xem hoặc thành phần lịch của đối chứng. Tên nguồn mở thẳng bản gốc. Xem [phản hồi và bằng chứng](MAU-DA-UNG.md) trước khi triển khai.

### 23 mẫu đích danh

| Mã | Mẫu gốc | Đối chứng | Hướng | Phần phải tái hiện hoặc kiểm tra |
|---|---|---|---|---|
| M01 | [VOWS](https://xitie.co/demo/?to=%E6%B7%91%E8%8A%AC%E9%98%BF%E5%A7%A8) | SH25 · Tạp Chí Cưới · Ấn phẩm | Làm lại | Lật bìa, trang ảnh có chú thích và trang chào độc giả. Một ảnh dùng làm bìa rồi kết nhỏ, bỏ trang trống. |
| M02 | [Hiyori B](https://wedding.knittinghiyori.com/b/) | SH26 · Thư Tay | Làm mới | Khe giấy và dấu son mở ra ảnh lớn, lời mời hai họ, kết bằng ảnh nhỏ. So cả khi không có lời riêng. |
| M03 | [Heritage](https://weddingsbyuzair.pk/invitations/demo/heritage/) | SH8 · Lễ Đường VIP | Làm lại | Cửa, sân lễ, lịch tách không gian, kết ở đường chân trời. Kiểm một và ba buổi. |
| M04 | [Hiyori A](https://wedding.knittinghiyori.com/a/?photo) | SH33 · Phong Thư | Làm mới | Phong bì mở ra khung hoa, trình xem có thứ tự. Ảnh ngang giữ nguyên chiều rộng. |
| M05 | [Lanna](https://ecard.in.th/lanna) | SH13 · Bản Đồ Hẹn Ước | Làm mới | Trang dài nâu kem, trở lại lịch từ giữa bài. Nếu chỉ khác màu, giữ điều hướng như lựa chọn. |
| M06 | [Jardim](https://amorei.com.br/exemplo-de-convite/jardim) | SH17 · Hồng Trắng | Làm mới | Tổ chức thiệp ngắn quanh một ảnh và giờ, hai góc hoa. Thử không có album hay câu chuyện. |
| M07 | [Eucalipto](https://www.melohapedidoshop.com/modelo_eucalipto/home.html) | SH11 · Hoa Ép | Làm mới | Lời mời trước ảnh, chuyển đoạn bằng lá, chừa đủ chỗ hai họ. So với Jardim cùng dữ liệu. |
| M08 | [Starlit](https://xitie.co/demo/starlit/?case=10&to=%E6%B7%91%E8%8A%AC%E9%98%BF%E5%A7%A8) | SH36 · Dạ Yến | Làm mới | Chữ đầu tạo chòm sao. Thử hai người trùng chữ và thiếu tên khách, vẫn đọc được ngày. |
| M09 | [Xitie Chinese](https://xitie.co/demo/chinese/?to=%E6%B7%91%E8%8A%AC%E9%98%BF%E5%A7%A8) | SH35 · Sơn Mài VIP | Làm mới | Cửa đôi, tranh cuộn và đèn lồng ở kết, có cách mở nhanh. Không mặc định nghi thức. |
| M10 | [Hiyori Winter](https://wedding.knittinghiyori.com/c/) | SH27 · Đào Xuân | Làm mới | Sương mở thành khoảng giấy, minh họa mùa đông xuống thân. Bản tĩnh hiện tên ngay. |
| M11 | [Gấm Son Thêu Hỷ](https://traothiep.vn/i/demo/tc29-gam-son-theu-hy) | SH3 · Áo Dài · Lụa | Làm mới | Khuy mở, ảnh thêu tròn, hai họ dọc. Không áp hiệu ứng thêu lên da người. |
| M12 | [Bút Nghiên Thảo Ước](https://traothiep.vn/i/demo/tc30-but-nghien-thao-uoc) | SH22 · Hồng Thiệp | Làm mới | Nét bút, cuộn chân dung và hai họ song song. So nửa cuối với M11. |
| M13 | [Stitch](https://xitie.co/demo/stitch/?to=%E6%B7%91%E8%8A%AC%E9%98%BF%E5%A7%A8) | SH3 · Áo Dài · Lụa | Làm mới | Mũi chỉ mở hai nửa, khung ảnh và cúc lịch. Bỏ ký tay. So với M11 khi tắt màu. |
| M14 | [Exhibit](https://xitie.co/demo/exhibit/?to=%E6%B7%91%E8%8A%AC%E9%98%BF%E5%A7%A8) | SH5 · Phóng Sự Cưới | Làm mới | Nhãn tác phẩm, ảnh lệch trục và thứ tự xem. Một ảnh bỏ số, không bắt viết chú thích. |
| M15 | [Oldhouse](https://xitie.co/demo/oldhouse/?to=%E6%B7%91%E8%8A%AC%E9%98%BF%E5%A7%A8) | SH10 · Lịch Bàn | Làm mới | Lịch xé, bóng cửa, ảnh nhìn qua khung nhà và ánh sáng kết. Không dựng nhà khối. |
| M16 | [Korean](https://xitie.co/demo/korean/?to=%E6%B7%91%E8%8A%AC%E9%98%BF%E5%A7%A8) | SH33 · Phong Thư | Sửa | Phong bì sáp tối giản, giờ theo cột, hồi âm có dấu. So độ dễ đọc trước và sau mở. |
| M17 | [TC31 · Trăng Non Hẹn Rằm](https://traothiep.vn/i/demo/tc31-trang-non-hen-ram) | SH31 · Giờ Lành Premium | Làm mới | Pha trăng đi qua lịch đến trăng tròn. Không suy diễn ngày âm hoặc pha trăng thật. |
| M18 | [TC41 · Sao Rơi Đúng Hẹn](https://traothiep.vn/i/demo/tc41-sao-roi-dung-hen) | SH36 · Dạ Yến | Làm mới | Chòm sao nối chân dung, nhấn ngày và lưới ảnh. Hạn chế hạt sáng, so trực tiếp M08. |
| M19 | [TC26 · Mộc Bản Trao Duyên](https://traothiep.vn/i/demo/tc26-moc-ban-trao-duyen) | SH35 · Sơn Mài VIP | Làm mới | Nét khắc, dấu vuông, hai ảnh dọc. Album quạt I02 là tùy chọn, kiểm cả khi tắt. |
| M20 | [TC28 · Chỉ Hồng Se Duyên](https://traothiep.vn/i/demo/tc28-chi-hong-se-duyen) | SH1 · Hồng Thiệp · Bản in | Làm mới | Chỉ nối hai tên, hai họ và mốc chung. Phân biệt với đường may của M13. |
| M21 | [Botanical Pressed Wildflower](https://www.paperlesspost.com/card/botanical-pressed-wildflower?variant=48839) | SH11 · Hoa Ép | Sửa | Một cành lệch phải, chữ trái. Giữ trang ảnh đôi, bỏ nhánh khi thiếu chỗ. |
| M22 | [Wild Stems](https://www.paperlesspost.com/card/wild-stems?group=wedding-invitations&variant=76411) | SH17 · Hồng Trắng | Sửa | Hoa rải tự nhiên quanh lề, vùng tên trống. Kiểm với tên dài và giấy nhỏ. |
| M23 | [Wisteria Canopy](https://www.paperlesspost.com/card/wisteria-canopy-invitation?group=wedding-invitations&variant=35544) | SH21 · Dưới Tán Cây · Chạng vạng | Làm lại | Giàn ngang rủ xuống, khung trời thoáng, đưa bóng giàn vào lịch, kết bằng một nhánh. |
### Nhật Bản · chỉ J01 đã xem toàn trang

| Mã | Mẫu gốc | Đối chứng | Hướng | Phần phải tái hiện hoặc kiểm tra |
|---|---|---|---|---|
| J01 | [Harebiyori Magazine](https://harebiyori.jp/invitation/sample) | SH25 · Tạp Chí Cưới · Ấn phẩm | Đối chiếu | Thử cột ngày và cách ghi giờ trên bản M01, đối chiếu thêm Lễ Đường Premium. |
| J02 | [Herbier](https://harebiyori.jp/invitation/edit?template=herbier) | SH11 · Hoa Ép | Đối chiếu | So tiêu bản lệch với M21, giữ riêng cách đặt tên dưới cành. |
| J03 | [Papercloud](https://harebiyori.jp/invitation/edit?template=papercloud) | SH9 · Thiệp Nổi · Ảnh đôi | Đối chiếu | Thử vén giấy chéo cạnh ảnh. Không đè lên mặt hoặc thay cánh nổi đã có. |
| J04 | [Kappan](https://harebiyori.jp/invitation/edit?template=kappan) | SH19 · Trắng Ngà | Đối chiếu | Hai tên lệch trục, một gạch mảnh, kiểm xuống dòng với dấu Việt. |
| J05 | [Mizuhiki](https://harebiyori.jp/invitation/edit?template=mizuhiki) | SH1 · Hồng Thiệp · Bản in | Đối chiếu | Nút dây và trục dọc. So M20 nếu nút thắt là chi tiết khác biệt duy nhất. |
| J06 | [Postcard](https://harebiyori.jp/invitation/edit?template=postcard) | SH14 · Bưu Thiếp Quê Nhà | Đối chiếu | Thử viền thư, phong cảnh ngang và vị trí tem với cùng một ảnh. |
| J07 | [OMNIWEB Japanese](https://app.wedding.omniweb.jp/designs/japanese) | SH22 · Hồng Thiệp | Đối chiếu | Đối chứng kiểu chữ và khoảng trống cùng J08–09, chưa suy ra thân thiệp. |
| J08 | [OMNIWEB Floral](https://app.wedding.omniweb.jp/designs/floral) | SH17 · Hồng Trắng | Đối chiếu | So vùng hoa và độ nổi tên với M22 trên cùng ảnh. |
| J09 | [OMNIWEB 41](https://app.wedding.omniweb.jp/designs/tmpl-41) | SH19 · Trắng Ngà | Đối chiếu | Kiểm chữ sáng trên ảnh sáng, chuyển chữ sang giấy khi thiếu tương phản. |
### Thái Lan · cần thử lại thao tác và phần bị che

| Mã | Mẫu gốc | Đối chứng | Hướng | Phần phải tái hiện hoặc kiểm tra |
|---|---|---|---|---|
| T01 | [A Good Day](https://saranghada.com/th/templates/a-good-day/sample/) | SH5 · Phóng Sự Cưới | Đối chiếu | So ảnh sáng và lưới hai cột với chuỗi ảnh sự kiện. |
| T02 | [Falling in Love](https://saranghada.com/th/templates/falling-in-love/sample/) | SH15 · Sắc Ảnh | Đối chiếu | Hai ảnh dọc khác cỡ, giữ màu thật kể cả khi ảnh khách có màu. |
| T03 | [Always Us](https://saranghada.com/th/templates/always-us/sample/) | SH5 · Phóng Sự Cưới | Đối chiếu | Chân dung rộng xen chi tiết và kết dịu. Thiếu ảnh phụ bỏ đoạn cận. |
| T04 | [Afterglow](https://saranghada.com/th/templates/afterglow/sample/) | SH17 · Hồng Trắng | Đối chiếu | So khung cong một góc với M06, kiểm ảnh rộng có mất người. |
| T05 | [Just Two](https://saranghada.com/th/templates/just-two/sample/) | SH21 · Dưới Tán Cây · Chạng vạng | Đối chiếu | Ảnh ngang, lịch và album trên nền ô liu. Thử phân biệt khi bỏ màu. |
| T06 | [Soulmate](https://saranghada.com/th/templates/soulmate/sample/) | SH20 · Cuộn Phim · Bản in | Đối chiếu | Nét mảnh chia hai chân dung. Một ảnh đổi sang khung chung. |
| T07 | [Sora](https://saranghada.com/th/templates/sora/sample/) | SH26 · Thư Tay | Đối chiếu | Mây nét xanh và tên hai dòng, dùng ảnh khách độc lập với tranh. So M02. |
| T08 | [Selene](https://saranghada.com/th/templates/selene/sample/) | SH21 · Dưới Tán Cây · Chạng vạng | Đối chiếu | Khung cọ một màu, thử giữ ảnh tự nhiên thay cho đôi vẽ sẵn. |
| T09 | [Ai](https://saranghada.com/th/templates/ai/sample/) | SH16 · Áo Dài | Đối chiếu | Thử nhịp chéo bằng hai khung ảnh trên giấy kem, không ép dáng. |
| T10 | [Carina](https://saranghada.com/th/templates/carina/sample/) | SH17 · Hồng Trắng | Đối chiếu | Hai cụm hoa kẹp tên thay vì rải đều. So M22 với tên dài. |
| T11 | [eCard Botanical](https://ecard.in.th/botanical) | SH23 · Linh Lan | Đối chiếu | Vòm cây, lịch dọc, góc lá cuối. So M07, tránh lặp cành ở mọi đoạn. |
| T12 | [eCard Demo](https://ecard.in.th/demo) | SH13 · Bản Đồ Hẹn Ước | Đối chiếu | Thử điều hướng dưới trang như M05, kiểm che form và ảnh chưa tải. |


## Ngoài danh mục chọn mới

| Mã lưu trữ | Quyết định bảo toàn |
|---|---|
| `cua-dong-duong` | Cửa Đông Dương. Không mở lại chỉ vì Heritage cũng có cửa. |
| `dam-sen` | Đầm Sen cũ. Dùng Bình minh làm đối chứng. |
| `hop-nhan` | Hộp Nhẫn. Không thay trang sức bằng khuy để thành Stitch. |
| `khan-voan` | Khăn Voan. Không lấy rèm thay cơ chế mở giấy Hiyori. |
| `son-mai` | Sơn Mài cũ. Đối chiếu bản VIP đang chọn. |
| `thap-ly` | Tháp Ly. Dùng Dạ Yến làm mốc tiệc tối. |
| `trau-cau` | Trầu Cau cũ. Giữ tách biệt mã Premium. |
| `gio-lanh-vip` | Giờ Lành VIP cũ. Bảo toàn đường dẫn thử 2D. |
| `thiep-noi-vip` | Thiệp Nổi VIP cũ. Không khôi phục bìa nhà, dùng bản ảnh đôi. |
| `den-trang` | Đen Trắng cũ. Đối chiếu Sắc Ảnh. |
| `cuon-phim` | Cuộn Phim cũ. Dùng Bản in để so. |
| `tiec-duoi-tan-cay` | Tiệc Dưới Tán Cây cũ. Dựng M23 cạnh Chạng vạng. |

**20 thư mục thử nghiệm trên máy** trong `packages/themes-wip`, nằm ngoài [nguồn danh mục](../../packages/theme-catalog.mjs). Giữ nguyên tất cả. Có theme.js và demo.json ở 17 thư mục gồm ao-dai, chuong-gio, chuyen-nhan-gui, dem-hoi-an, dem-tinh-van, dia-than, dong-lua-chin, ha-noi-mua-thu, hoang-hon, kem-vang, mau-nuoc, nhat-ky-polaroid, non-bai-tho, pha-le, suong-da-lat, tranh-dong-ho, xanh-da. Ba thư mục am-tra, bao-chi, hy-do thiếu cả hai tệp. Không coi ao-dai thử là mã đang bán. Các tệp riêng như hong-thiep-song-hy.js và le-duong-nghi-le.js không tạo thêm mã trong registry. Chưa đánh giá khả năng chạy của bản nháp.

## Kế hoạch cũ đã được thay thế

| Đợt | Phạm vi và thứ tự | Điều kiện để chuyển tiếp |
|---|---|---|
| 1 | M01 cạnh SH24/25, M02 cạnh SH26, M03 cạnh SH7/8. Làm trọn từng mẫu theo thứ tự này. | Cùng bộ ảnh và lịch, còn thấy ba lý do chọn sau khi bỏ bìa là biên tập ảnh, lời mời trên giấy và hành trình qua từng lễ. |
| 2 | M13 và M14, sau đó M21, M22, M23. Thử I01 Duo độc lập. | So Stitch với M11, Exhibit với SH5. Ba hoa phải phân biệt qua trục chữ, khoảng ảnh và lịch. Xem riêng động tác hai hình đến gần, không ép chơi hay ký. |
| 3 | M08–12, M17–20. Gắn thử I02 khi làm M19. | So M08/M18, M11/M13, M13/M20. Album quạt tự xếp, chạm ảnh lộ và chọn ảnh khuất, đóng về đúng tấm. Không thay album Giờ Lành. |
| 4 | M04–07, M15–16. | So bản chỉ một ảnh, ít chữ, trang dài, nhiều buổi. M05 phải về được lịch khi đã cuộn sâu. |
| 5 | J01–09, T01–12 theo mã. | Xem đủ phần thân trước khi xếp loại. Từng nguồn có kết luận làm mới, làm lại, sửa hoặc giữ làm đối chứng và lý do. |

**Bảy việc sửa ngoài ba nguồn trực tiếp.** Trong lúc đối chiếu ghi thêm SH1 với J05, SH7 với J01, SH14 với J06, SH15 với T02, SH19 với J04, SH23 với M23, SH36 với M08/M18. Chỉ sửa khi bản so cho thấy lợi ích. Không phát triển thêm hướng nghệ thuật, Blueprint hoặc bản Film nguyên trạng.

### Phiếu bắt đầu đợt 1

1. **M01** · Đôi nhiều ảnh cần chọn khoảnh khắc, khách cần thấy ngày và nơi trước khi đọc. Thử bìa có tên báo → ảnh chính → hai họ và lịch chia cột → trang ảnh có chú thích thật → album → lời cảm ơn như trang cuối. So với Tin Hỷ khi không có chú thích. Bỏ động tác lật nếu trì hoãn ngày hoặc che mặt.
2. **M02** · Đôi ít ảnh cần lời mời trang trọng. Tên và dấu trên giấy → mở khe → ảnh lớn → hai họ → lịch và hồi âm → ảnh nhỏ, cảm ơn, tên, ngày. Dùng cùng một tấm đầu và cuối khi chỉ có một ảnh. Nếu bỏ giấy mà giống Thư Tay, thử lại tỷ lệ chữ và cách nối lời hai họ trước khi tách mẫu.
3. **M03** · Đôi có nhiều buổi cần khách chọn đúng lễ. Cửa mở nhanh → ảnh và tên → chọn lễ → giờ, nơi và đường đi tương ứng → album → hồi âm → đường chân trời và cảm ơn. Một lễ thì bỏ chọn. Nếu không phân biệt được với Lễ Đường VIP khi tắt chuyển cảnh, chỉnh lại cách đọc lịch.

**Bằng chứng cần có cho từng mã** theo [mục 9](../GOC-NHIN-NGUOI-MUA.md). Lưu liên kết và sáu cảnh nguồn, trước và sau thay ảnh, ảnh toàn trang và video bản thử. Thử 0, 1, 2, 8 ảnh hợp lệ, tên dài, ảnh sáng tối ngang dọc, một và nhiều lễ, 320/390/1440 px, giảm chuyển động, mở album, bản đồ, hồi âm và đóng form. Giữ màu gốc, thiếu dữ liệu thu gọn, không lẫn ảnh demo. Ghi rõ kiểm máy thật, Safari và Zalo. Cập nhật từng dòng trạng thái ở sổ mẫu đã ưng sau mỗi lượt. Chỉ đánh dấu duyệt theo phản hồi chủ dự án.
