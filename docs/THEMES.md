# Từ ý tưởng đến thiệp được duyệt

## Khi chủ dự án nêu phong cách hoặc ý tưởng

Đọc [kho](san-xuat/KHO.md) và tìm theo cảm giác, vật liệu, bố cục, cử chỉ trong [danh mục](../apps/web/src/app/admin/kho-sang-tao/catalog.ts). Đánh giá ý tưởng trước. Nếu chỉ một chi tiết đáng học, giữ nó ở mức nghiên cứu. Khi có hướng đủ thuyết phục, tự chọn chủ đề, dựng nhịp bìa → thân → kết và chỉ dùng kỹ thuật hỗ trợ được nhịp đó. Có thể tự phát triển cách mới khi kho chưa có lựa chọn phù hợp. Chốt hệ chữ, tỷ lệ, màu và vật liệu nhất quán. Kiểm tra xung đột cử chỉ, chuyển cảnh, ảnh ít và tên dài. Ghi lý do phối và phần tự phát triển trong README mẫu. Chủ dự án chỉ cần mô tả điều mình thích. Với yêu cầu bám sát một nguồn cụ thể, vẫn đối chiếu nguồn trước khi đề xuất sáng tạo vượt phạm vi.

Ví dụ với “thư tay Nhật, nhẹ, có bất ngờ”, chọn trục đọc của Hiyori B, hoa ép ở mép giấy Botanical và thư cào VOWS ở cuối. Dùng một nghi thức mở duy nhất, vẽ lại tạo hình theo cùng bảng màu. Tận dụng API chung, tách kỹ thuật hữu ích khỏi theme gốc trước khi dùng lại.

## Quy tắc bắt buộc khi làm hoặc rà mẫu có nguồn

Ưu tiên dựng sát bản đang chạy của nguồn từ bìa đến cuối. Chọn cùng cơ chế khi cơ chế đó quyết định cảm giác tương tác. Ví dụ, nếu nguồn biến dạng lưới vải trong không gian 3D thì bản 2D chỉ là phương án dự phòng. Đo và sửa trước khi cân nhắc sáng tạo. Giữ khác biệt đã được duyệt, dữ liệu khách và khả năng truy cập. Đề xuất riêng mọi thay đổi mỹ thuật vượt nguồn. Khi đổi phiên, đọc hàng đợi đang làm trong STATUS và README mẫu trước khi chọn việc tiếp theo.

Tự đối chiếu từng đoạn từ trước cú chạm đầu tới tương tác cuối, kể cả mẫu đã chốt. Dùng cùng kích thước và biến thể, xem khi đứng yên, đang chạy và kết thúc. Thử kéo chậm, thả dở, chạm nhanh, cuộn xuôi/ngược và mở lại khi phù hợp. Đọc CSS, JS công khai khi cần để xác minh nhịp, cách các lớp nối nhau và phản hồi nhỏ. Tự sửa ngay sai lệch đã xác minh, chạy lại cùng thao tác, lưu bằng chứng và phần còn khác trong README. Không chờ chủ dự án nhắc từng chi tiết hay từng mẫu. Giữ các khác biệt đã chủ ý duyệt, khả năng truy cập và dữ liệu thật. Nếu nguồn bị chặn, ghi rõ đoạn chưa xem và tiếp tục các đoạn còn kiểm được.

1. Ưu tiên kiểm chứng hiệu ứng khiến chủ dự án chọn mẫu trước khi hoàn thiện phần còn lại. Dùng DevTools, Playwright hoặc công cụ sẵn có phù hợp. Đọc DOM, CSS, JS và tài nguyên công khai để xác định cơ chế thực sự điều khiển từng lớp. Việc trang tải một thư viện chưa chứng minh hiệu ứng dùng nó. Chủ động dùng thư viện nếu cải thiện chất lượng hoặc giảm mã tự duy trì. Chỉ tích hợp mã và tài sản có quyền phù hợp.
   - Trước khi chỉnh số, lần theo luồng đang chạy từ sự kiện đến từng lớp hiển thị, kể cả nhánh riêng cho điện thoại. So với cách triển khai trong dự án. Nếu nguồn dùng thư viện mà dự án đã hỗ trợ, ưu tiên dùng lại cho đúng tác vụ. Kiểm tra thư viện đã chạy và thử cả khi tải thất bại.
   - Chơi trọn tương tác trên cả hai bản trước khi kết luận. Thử chạm thật bằng mô phỏng cảm ứng bên cạnh chuột. Kiểm tra nội dung xuất hiện sau lớp bìa, phản ứng khi chà một nét và trạng thái sau khi nhấc tay. Một lớp khớp tọa độ chỉ xác nhận lớp đó.
2. Đo khi chạy. Với từng vật thể, ghi tác nhân, thứ tự, trễ, thời lượng, easing, vị trí đầu/cuối, tâm xoay, tỷ lệ, quỹ đạo và đoạn chồng giữa các hiệu ứng. Kiểm tra cả chất liệu, bóng tiếp xúc, ánh sáng và nhịp lắng. Với canvas, WebGL hoặc video, đối chiếu khung hình cùng thuật toán nếu đọc được.
3. Chạy nguồn và bản Việt cùng điều kiện. Chọn chung mốc 0, so các khung trước, giữa và sau mỗi điểm chuyển pha. Với kéo hoặc cuộn, so cùng quãng đường, vận tốc, tiến độ và thời gian từ lúc thả. Ghi thời điểm thực của khung gần nhất hoặc sai số lấy mẫu. Ảnh bìa và trang đã mở ở lite chưa đủ để kết luận chuyển động đạt.
   - Khi điều khiển được timeline, đặt mốc 0 tại cùng sự kiện, ví dụ lúc thả tay. Dừng và tua cả hai bản từng khung theo tốc độ nguồn, hoặc dùng bước 1000/60 ms nếu chưa biết, bổ sung mốc chuyển pha chính xác. Kiểm cả ảnh kết xuất và số đo từng lớp. So mép nhìn thấy, tâm, góc và vùng bị che. Lớp đã ẩn hoặc bị tháo không có tọa độ hợp lệ. Theo dõi lớp nhận tiếp và xem lại ở tốc độ thật để phát hiện giật, mất chữ hoặc chớp sáng.
   - Ghi khoảng đo, số khung, sai lệch lớn nhất theo từng đại lượng và một mốc trước/sau có thể tái kiểm. Nêu rõ phần chỉ so bằng mắt. Nếu không tua được, dùng bản ghi có dấu thời gian và nêu giới hạn. Chỉ lưu ảnh bản Việt trong repo.
4. Lặp đo → sửa → đo lại. Trong README theme ghi gọn nguồn, điều kiện, số liệu tiêu biểu trước/sau, khác biệt chủ ý và phần chưa đo. Phân biệt thông số đọc từ mã, đo trực tiếp và ước lượng. Không tự xác nhận đạt khi thiếu bằng chứng hoặc thay chủ dự án duyệt.

## 1. Khảo sát theo [quyết định sản xuất](san-xuat/README.md)

Đọc [góc nhìn người mua](GOC-NHIN-NGUOI-MUA.md), [phân hạng](ALBUM-VA-PHAN-HANG.md) và [thiết kế](DESIGN.md). Ghi vào README chủ đề theo [phiếu](san-xuat/PHIEU.md). Với URL, ghi ngày xem, biến thể, kích thước, quyền dùng, nguồn và phần chưa quan sát. Với ý tưởng gốc, xác định trải nghiệm muốn đạt. Không suy diễn chuyển động từ ảnh tĩnh. Xem từ lúc tải lại trước khi chạm và cuộn qua từng phần. Đối chiếu riêng cách đường nét, chữ, ảnh, album và chi tiết nhỏ xuất hiện, thứ tự và độ trễ giữa các lớp. Kiểm tra giữa chuyển động và khi cuộn ngược. Kéo, cào hay nhấn giữ chỉ là một phần của trải nghiệm.

Trải nghiệm từ mở đến kết. Phân tích năm lớp gồm dữ liệu, phân đoạn, mỹ thuật, chuyển động và hành vi. Đánh dấu giữ sát, Việt hóa, bổ sung, thay đổi hoặc chưa xác minh. Ghi đặc điểm bắt buộc, chỉ trình riêng thay đổi sáng tạo vượt phạm vi.

| Cảnh | Dữ liệu và trường hợp thiếu | Hình ảnh và bố cục | Hành vi và chuyển động | Cách nghiệm thu |
|---|---|---|---|---|
| Ví dụ mở cửa | Tên đôi, lời mời và ảnh tùy chọn. Bỏ khung khi thiếu ảnh | Hai cánh, điểm nhấn ở triện | Chạm hoặc Enter, ghi thời lượng và trạng thái kết. Có bỏ qua và bản tĩnh | So lúc đóng, giữa chuyển cảnh và sau mở. Kiểm tra focus, RSVP và thông tin nhanh |

Lập danh sách bìa, lời mời, hai gia đình, đôi cưới, câu chuyện, lịch, đếm ngược, lễ và tiệc, địa điểm, album, video, hồi âm, mừng cưới, lời chúc và cảm ơn. Chọn vị trí theo dữ liệu và thiết kế nguồn. Tiện ích phụ có thể ở thông tin nhanh. Khi thiếu dữ liệu, thu gọn cả cảnh và nhịp chuyển. Không tạo sự kiện, nội dung hoặc ảnh thay khách.

## 2. Tổ chức và đăng ký

- Mỗi thư mục `packages/themes/<ten-chu-de>/` có một README. Đặt mã riêng trong `basic/`, `premium/` hoặc `signature/` ngay từ bản đầu. Nhiều phiên bản cùng hạng dùng thư mục con có tên. Dùng `shared/` khi có phần chung nội bộ. Chỉ tạo thư mục có nội dung.
- `reference/` lưu nguồn được phép giữ. `review/` lưu bằng chứng chọn lọc. Kết quả tạm trong `test-results/`. Không dùng M01 làm tên thư mục. Mã cũ chỉ để tra cứu.
- Engine sở hữu dữ liệu và nghiệp vụ. Web quản lý nhập liệu, nháp, tải ảnh và danh mục. Chủ đề chọn bố cục và tương tác. Khi hai nơi cần cùng hành vi, so đầu vào, lỗi và vòng đời. Tách phần chung ở phạm vi nhỏ nhất, kiểm cả hai nơi. Cấm import mã, CSS hay demo nội bộ của chủ đề khác.
- Khai báo ánh xạ đường dẫn phát hành sang nguồn trong [theme-files.json](../packages/theme-files.json). Các phiên bản độc lập dùng [theme-catalog.mjs](../packages/theme-catalog.mjs). Mẫu dùng bộ dựng chung đăng ký ở [standard-kit](../packages/standard-kit/src/index.js). Giữ ổn định ID và URL. Không sửa tệp sinh. Chỉ thêm vào activeThemeIds khi được phép.
- Tạo khung độc lập bằng `node scripts/tools/new-theme.mjs <id> <bo-anh> <ten-nhac> packages/themes <tier>`. Viết theme.js và theme.css trong hạng, hoàn thiện README, đăng ký workspace và kiểm thử. Tài sản riêng phải xuất đúng đường dẫn công khai.
- Dựng HTML tĩnh trước, dùng html để escape, giới hạn CSS theo chủ đề, hủy timer, observer và listener khi đổi mẫu. Ghi trigger, độ trễ, thời lượng, trạng thái cuối và cách tắt cho mở bìa, cuộn, trang trí, album và phản hồi thao tác.

## 3. Kiểm chứng và bàn giao

Làm theo [AGENTS](../AGENTS.md) và [kiểm bản Việt](san-xuat/NGHIEM-THU.md). Đồng bộ trước khi thử. Dùng `node scripts/tools/theme-review.mjs --capture test-results/review <id>`. So ảnh và video cùng kích thước, dữ liệu và nhịp thao tác. Đo tỷ lệ, khoảng cách, chữ, vật liệu, thứ tự, thời gian và kết quả tương tác. Thử bỏ màu, bìa và hiệu ứng, thay ảnh thường. Khác biệt do dấu, tên dài hoặc nhiều lễ cần lý do. Thiếu đặc điểm bắt buộc hoặc bằng chứng thì chưa đạt.

Thử từ trình tạo tới trang khách, A → B → A, lưu rồi mở lại. Kiểm tra ảnh, thứ tự, màu, tên, giờ, vị trí, phân quyền và dữ liệu riêng. Dùng môi trường thử cô lập cho các luồng ghi. Tách kết quả kỹ thuật, mỹ thuật và thiết bị thật. Cập nhật README tại chỗ và dẫn liên kết từ [STATUS](STATUS.md). Xin duyệt riêng các đề xuất nâng cấp thiết kế.
