# Studio tạo thiệp · Quyết định sản phẩm và kế hoạch

Đích đến là một người quen dùng Zalo có thể tự tạo và kiểm tra thiệp trên điện thoại. Trong khoảng 30 giây đầu, họ nên thấy tên mình trên thiệp. Mục tiêu thử nghiệm cho bản cơ bản là 2–4 phút nếu đã có dữ liệu, đo riêng thời gian chờ mạng và xử lý ảnh. Đây là mục tiêu cần đo, chưa phải kết quả.

Tài liệu này gom các quyết định 01–56 theo hành trình của khách. [STATUS](STATUS.md) ghi tiến độ thực tế. Một lựa chọn đã chốt không đồng nghĩa với chức năng đã có. Khi ý kiến thay đổi, dùng quyết định sau cùng.

## Những gì khách nhìn thấy

| Điểm vào | Hành vi mong muốn | Câu |
|---|---|---|
| Tạo thiệp từ trang chủ | Một màn hình, hai tên, ngày và ảnh tùy chọn. Nhập tới đâu thấy thiệp đổi tới đó. Mẫu chính lớn, vuốt đổi, xem tất cả mở thư viện cá nhân hóa. Không bắt đăng nhập hoặc qua nhiều bước. | 01–02, 26 |
| Thư viện độc lập | Mặc định mẫu gốc. Bật Thử với ảnh của tôi khi muốn. Mỗi theme có một đại diện, chọn case qua thumbnail, màu qua chấm màu. Tim lưu đúng case và màu. Nhớ bộ lọc, vị trí và mục yêu thích. | 20–21, 35 |
| Demo | Dùng mẫu này chuyển sang sửa tại chỗ, giữ case, màu, vị trí cuộn và trạng thái bìa. Thử mẫu không ghi đè nháp. So sánh hai theme hoặc case theo từng phần, đặt cạnh nhau trên máy tính và vuốt trên điện thoại. | 36, 40–41 |
| Studio | Thiệp là trung tâm. Chạm chữ hoặc ảnh để sửa. Bốn công cụ **Thiết kế · Nội dung · Ảnh · Thêm**. Không có trung tâm quản lý thứ hai hoặc dấu cộng rải trên thiệp. | 04, 18, 37, 55 |
| Mẫu khi chưa nhập đủ dữ liệu | Hiện đầy đủ từ bìa tới cuối như demo, kể cả album, câu chuyện và lịch trình có trong mẫu. Thay dần bằng dữ liệu khách nhập. Ảnh thật đầu tiên thay toàn bộ ảnh người mẫu. Trong Thiết kế luôn có Xem mẫu gốc. Nội dung minh họa không được ghi vào nháp hoặc xuất bản. | 25, cập nhật khi thử Studio |
| Hoàn thiện | Một gợi ý theo ngữ cảnh. Checklist chỉ hỏi thông tin thiết yếu còn thiếu, nhập ngay tại đó hoặc chủ động nhảy đến vùng sửa. Không tự cuộn sang việc tiếp theo. Ghi nhớ khi khách tắt hướng dẫn. | 05, 26, 30 |
| Xem thử | Xem ở vị trí hiện tại, từ đầu, toàn màn hình, chuyển khổ điện thoại và máy tính. Thử tên khách, nhạc, chỉ đường, hiệu ứng. RSVP và lời chúc mô phỏng, không ghi thật. Quay lại sửa đúng chỗ. | 17, 29 |
| Gửi | Lưu nháp riêng, phát hành chủ động. Link chung hoặc mời đích danh từng người, chọn cách xưng hô, sao chép link hoặc cả tin nhắn. | 16, 27–28, 43–44 |

### Nguyên tắc giao diện

- **06, 30–31, 50–51.** Modern Minimalism. Giữ sự gọn gàng của Apple, cách bố trí công cụ của Figma và Linear. Màu trung tính, phản hồi nhẹ, chữ dễ hiểu, ít lớp giao diện. Light/Dark theo hệ thống, nhớ lựa chọn riêng, không đổi màu thiệp. Không onboarding bắt buộc hay video hướng dẫn.
- Điện thoại làm được toàn bộ tác vụ. Thiệp tràn viền, thanh dưới thu gọn khi cuộn và luôn gọi lại được. Ngăn dưới vừa nội dung. Máy tính giữ đúng bố cục từng mẫu, thanh dọc và bảng bên, hỗ trợ kéo thả, phím tắt. Mở công cụ không làm nhảy breakpoint, vị trí cuộn hoặc chạy lại nghi thức.
- Chữ ngắn sửa tại chỗ. Đoạn dài trên mobile mở bảng soạn thảo, desktop ưu tiên trực tiếp. Chọn sẵn chữ mẫu, giữ con trỏ khi sửa chữ thật, xử lý Telex, bàn phím ảo, chạm ngoài để nhận, Escape để hủy. Công cụ đổi theo thành phần. Cho bật hiển thị vùng sửa. Chỉ điều chỉnh vùng nhìn để tránh bàn phím che nội dung đang nhập.
- **56.** Dừng mở rộng phạm vi. Bỏ nhập liệu từ văn bản dán, OCR thiệp giấy và trợ lý nhập bằng AI. Không thêm bước để dùng các chức năng này.

## Kế hoạch triển khai theo phụ thuộc

Các đợt dưới đây là thứ tự thực hiện đề xuất. Đánh dấu xong sau khi kiểm tra được cả đường thành công và tình huống lỗi. Không coi toàn bộ một đợt đã xong khi mới có giao diện.

### Đợt 1 · Khách lần đầu vào Studio

- [x] **1.1** Kiểm kê bản Agy ở `apps/web/src/components/editor/`, route `/tao-thiep/` và API xem thử. Dùng lại iframe, lịch sử, bộ chọn mẫu, lịch ngày giờ và kho ảnh nháp. Tách thay đổi đang làm dở khỏi mốc có thể bàn giao.
- [x] **1.2** Mở lối sửa tên ngay khi chưa mở bìa. Gom điều khiển về bốn mục. Đưa Nhạc, Mừng cưới vào Thêm. Đưa tên, ngày giờ, địa điểm vào Nội dung. Cho xem thử và quay lại ngay trên mobile. Giữ truy cập bìa trong Studio.
- [ ] **1.3** Gợi ý theo việc còn thiếu, tắt và nhớ tùy chọn. Dùng chung quy tắc kiểm tra thông tin giữa checklist và bước gửi. Nhập bổ sung ngay trong checklist, không hỏi lại trường có dữ liệu. Đóng bảng hoặc chuyển xem thử không mất chữ đang gõ.
- [ ] **1.4** Từ trang chủ nối hai tên, ngày và ảnh vào cùng một bản nháp. Từ demo chuyển liền mạch. Khôi phục vị trí khi quay lại, không tự bật bàn phím hay phát nhạc.

**Nghiệm thu.** Thử từ nháp trống, từ mẫu đã chọn và từ nháp có sẵn. Trên 320, 390, 430 và 1440 px, khách đổi tên, thêm ảnh, điền buổi lễ, mở bìa, xem thử, trở về sửa và tải lại. Không tràn ngang, không cần đăng nhập để thử. Kiểm tra Back, nhập tiếng Việt và đổi sáng tối.

### Đợt 2 · Bảo vệ dữ liệu trước khi mở rộng mẫu

- [ ] **2.1 (16, 19, 37).** Một bản nháp chính trên thiết bị. Tách dữ liệu cặp đôi, tài nguyên và tùy chỉnh từng theme/case. Bảo toàn ID, URL, schema và dữ liệu đang dùng. Kiểm thử đọc nháp cũ trước khi đổi định dạng. Khi có tài khoản sau này mới cho quản lý nhiều nháp.
- [ ] **2.2.** Theo dõi kết quả ghi thật, trạng thái đang lưu, lỗi dung lượng, chờ mạng và tải lại tệp lỗi. Bảo vệ nháp cũ khi bắt đầu lại. Phân biệt ẩn, gỡ khỏi vị trí và xóa khỏi kho. Không nhân bản file nặng trong lịch sử.
- [ ] **2.3.** Undo/Redo theo lượt sửa, thử trước khi áp dụng thay đổi lớn, giữ để so sánh, tạo điểm khôi phục tự động. Khôi phục từng phần hoặc thiết kế gốc vẫn giữ thông tin và ảnh. Đổi mẫu rồi quay lại phục hồi căn ảnh, ghim, màu, bố cục riêng.
- [ ] **2.4 (05, 10, 25).** Phân biệt dữ liệu thật, minh họa cá nhân, lời văn dùng được và mục tùy chọn. Ảnh thật đầu tiên thay toàn bộ ảnh người mẫu, giữ họa tiết. Xem mẫu gốc riêng. Chế độ xem như khách và bản phát hành tuyệt đối không dùng thông tin, ảnh người hoặc lời chúc demo.

**Nghiệm thu.** Đổi A → B → A, thay ngày trên B, kiểm tra ngày mới và bố cục cũ của A. Mô phỏng hết dung lượng, gián đoạn tải ảnh và tải lại. So sánh dữ liệu nháp, ảnh và HTML xuất ra với bộ dữ liệu thật tối thiểu. Không báo đã lưu khi ghi lỗi.

### Đợt 3 · Thiết kế theo case và quản lý nội dung

#### Đề xuất cho mục 3.1 · Phạm vi thay đổi của từng mẫu

Studio đọc danh sách phần sau khi mẫu đã dựng, theo thứ tự thực tế. Mỗi phần dùng ID có sẵn trong `theme.scenes` để liên kết với dữ liệu. Đổi tên hiển thị hoặc ngôn ngữ không làm đổi ID. Không lưu HTML, ảnh thu nhỏ hay vị trí cuộn vào cấu hình bố cục.

| Khả năng | Khi mẫu chưa khai báo | Khi mẫu cho phép |
|---|---|---|
| Đi tới phần | Bìa dùng thao tác xem lại bìa. Phần còn lại mở thiệp và đến ID đã chọn. | Mẫu có điều hướng riêng có thể cung cấp cách mở cảnh tương ứng. |
| Thay đổi thứ tự | Giữ nguyên thứ tự gốc. | Chỉ trao đổi vị trí các nhóm liền kề trong cùng vùng đã được tác giả cho phép. Giữ nguyên thứ tự bên trong nhóm. |
| Ẩn hoặc thêm lại | Các điều kiện hiển thị của mẫu vẫn có hiệu lực. | Chỉ ẩn phần tùy chọn. Hiện lại vẫn phải có đủ dữ liệu. Ẩn không xóa dữ liệu. |
| Tùy chỉnh chuyển động | Dùng chuyển động gốc và tùy chọn tắt chung. | Chỉ hiện danh sách được tuyển chọn cho case. Tôn trọng giảm chuyển động và Lite. |

Phạm vi thử nghiệm trong `packages/engine/src/section-layout.js` gồm Phong Thư (chỉ ẩn album, giữ ảnh xen kẽ), Hiyori B (đổi chỗ Trang phục và Lưu ý), Stitch (đổi chỗ Chuyện đôi mình và Ảnh cưới). Chỉ hiện nút đổi chỗ khi cả hai phần cùng xuất hiện. Trong Nội dung → Mục lục, chọn Sắp xếp và ẩn để thao tác, chọn Xong để thu gọn. Thay đổi được lưu theo mẫu ngay khi bấm. Nút **Ẩn các phần chưa dùng** chỉ xuất hiện khi còn phần tùy chọn đang dùng dữ liệu minh họa. Studio xét điều kiện hiển thị của từng phần với dữ liệu cá nhân trước khi điền mẫu. Khi có đủ dữ liệu, phần ẩn hàng loạt tự xuất hiện đúng vị trí. Phần ẩn riêng vẫn chờ khách bật lại. Chỉ bản nháp trên thiết bị lưu lựa chọn ẩn minh họa. Bìa, thông tin buổi chính và các phần cần cho tương tác gốc luôn được bảo vệ. Mọi cấu hình lưu phải được kiểm tra lại ở máy chủ với đúng mẫu và case. Khi ID không còn được hỗ trợ, giữ phần hợp lệ và dùng thứ tự gốc cho phần còn lại. Cùng bộ quy tắc phải áp dụng cho Studio, xem thử và thiệp gửi khách.

- [ ] **3.1 (04, 15, 20, 42, 53).** Đề xuất riêng hợp đồng khả năng theo theme/case trước khi thay đổi lớn ở engine. Thử trên một mẫu phong thư, một mẫu thiên về ảnh và một mẫu nhiều chuyển cảnh. Giữ cơ chế nguồn, chỉ mở những tùy chọn đã kiểm chứng. Bìa mặc định nguyên bản, chỉ tắt hoặc đổi kiểu khi case hỗ trợ. Có thể phát lại hiệu ứng trong Studio.
- **Thêm nội dung theo mẫu.** Trên 28 mẫu có phần nội dung mở rộng, khách có thể viết tối đa 6 kỷ niệm, 12 hoạt động trong lịch trình, 12 lưu ý và lời nhắn. Chỉ 20 mẫu có gợi ý trang phục. Xem vị trí từng trường tại `apps/web/src/lib/studio-sections.ts` và kiểm thử từng trường độc lập tại `tests/studio-sections.spec.mjs`. Hiyori B dùng lời nhắn ở Lời mời. Stitch có cảnh Lời nhắn riêng và gộp trang phục với lưu ý ở Đón khách. Khi đã điền chi tiết thật vào phần gộp, Studio bỏ dữ liệu minh họa ở những trường còn lại của phần đó. Phần đã ẩn riêng có nút hiện lại trong mục tương ứng. Có thể chạm trực tiếp phần chuyện đôi mình hoặc lời nhắn riêng để mở đúng nhóm nhập liệu. Với các phần gộp, Studio đối chiếu chữ hiển thị với dữ liệu của phần đó, chỉ chuyển đến nhóm khi xác định được duy nhất một nhóm phù hợp. Ảnh và nút tương tác giữ hành vi riêng. Xem `tests/studio-extras.spec.mjs` và `tests/studio-edit-section.spec.mjs`.
- [ ] **3.2 (10, 40, 54–55).** Mục lục theo đúng thứ tự, thumbnail nhỏ và tổng quan lưới. Chỉ sắp xếp trong hai giao diện này, có nút lên/xuống. Khóa cảnh cốt lõi, giữ nhóm liên kết. Thêm theo vị trí do case quyết định, xem trước khi hữu ích, bật lại phần đã ẩn. Có thao tác ẩn các phần chưa dùng. Không có ba cấu hình độ dài thiệp.
- **Quay lại thư viện.** Ghi nhớ trong phiên của từng mục lịch sử trình duyệt gồm tìm kiếm, bộ lọc, trang, chế độ xem tất cả, báo hỷ, lọc yêu thích, biến thể và cặp so sánh. Dùng mã thẻ đang xem và độ lệch trong màn hình để trở về vị trí cũ, dừng khôi phục nếu khách đã thao tác. Không lưu ảnh hay tên cô dâu chú rể vào lịch sử thư viện. Mở trang chủ mới bắt đầu với mẫu gốc và không lọc. Xem `tests/gallery-history.spec.mjs`.
- **Thử với ảnh của tôi.** Thư viện độc lập giữ ảnh bìa gốc trên lưới. Khi khách bật thử, đọc ảnh nháp trong IndexedDB hoặc thêm ảnh JPEG, PNG, WebP vào bản nháp trên thiết bị. Chạm vào mẫu để dựng thiệp với ảnh thật. So sánh cũng áp dụng ảnh thử, thứ tự, vai trò, ảnh ẩn và điểm căn riêng theo từng mẫu. Chỉ gửi mã vai trò và điểm căn của ảnh cho API xem trước cùng thông tin thử tên và ngày, thay vị trí ảnh bằng URL cục bộ trong trình duyệt. Đóng bản thử thì thu hồi URL. Tắt thử hoặc tải lại trang về chế độ mẫu gốc, giữ ảnh trong bản nháp. Xem `tests/gallery-photos.spec.mjs`.
- **Yêu thích trên thiết bị.** Nút tim ở thẻ mẫu trang chủ và trong Thiết kế dùng chung danh sách lưu cục bộ theo cặp mã mẫu và biến thể. Thư viện gom các bản đã lưu vào một thẻ, chọn lại từng bản tại chỗ. Trong Studio, lọc Yêu thích để áp dụng trực tiếp một bản đã lưu. Bản mặc định là một lựa chọn riêng. Đổi mẫu vẫn giữ nội dung của cặp đôi. Chưa đồng bộ qua tài khoản. Xem `tests/studio-favorites.spec.mjs`.
- **So sánh trong thư viện.** Chọn hai thiết kế bằng nút So sánh ở từng thẻ. Để đối chiếu hai biến thể cùng mẫu, đổi màu trên thẻ rồi chọn lần nữa. Mỗi lựa chọn giữ nguyên mã mẫu và biến thể lúc chọn. Máy tính hiển thị cạnh nhau, điện thoại chuyển A/B. Sáu nút chung dẫn tới bìa, lịch lễ, địa điểm, câu chuyện, album và hồi âm dựa trên phần được mẫu khai báo. Nếu thiếu một phần, ghi rõ ở phía tương ứng. Chỉ tạo hai khung so sánh trong lúc mở hộp thoại. Xem `tests/gallery-compare.spec.mjs`.
- [ ] **3.3 (02, 21, 35–36, 41).** Nối thư viện, demo, so sánh và yêu thích với dữ liệu đợt 2. Tạo thumbnail khi cần. Không chạy hàng loạt iframe. Không ghép bìa của mẫu này với album của mẫu khác.
- **Chữ lồng tên.** Nội dung → Thông tin thêm cho đổi thứ tự tên. Trên Stitch, Jardim, Heritage, Korean, Hiyori B, Phong Thư và Đào Xuân có thêm hai ô chữ đại diện. Lấy tiếng đầu hoặc cuối theo `packages/engine/src/monogram.js`, chuẩn hóa dấu tiếng Việt và giữ hai chữ khi trùng. Chữ tự chọn đi theo từng người khi đổi thứ tự hoặc đổi mẫu. Bỏ trống để lấy theo tên. Kiểu chữ, vị trí và dấu nối theo thiết kế gốc. Chưa có bộ kiểu thay thế cho từng case. Xem `tests/studio-monogram.spec.mjs`.
- [ ] **3.4 (15, 33, 39).** Kho hiệu ứng dành cho sản xuất. Chọn lọc từng case, thường chỉ 2–3 lựa chọn khi có giá trị. Tự tạo monogram, hỗ trợ Đ, dấu, ký tự trùng, đổi thứ tự và chỉnh chữ đại diện. Palette chỉ lấy từ bộ đã tuyển chọn.

**Nghiệm thu.** Kiểm tra nội dung đã ẩn, phần không được hỗ trợ, đảo thứ tự, phục hồi, case cố định. Mọi mẫu cưới phải có cách thể hiện thông tin cốt lõi Việt Nam. Dữ liệu quan trọng bị thiếu trên bản hiển thị phải được cảnh báo. Rà theo [quy trình nguồn](THEMES.md) và [Kho sáng tạo](san-xuat/KHO.md) khi bắt đầu sản xuất từng mẫu.

### Đợt 4 · Nội dung và lịch cưới Việt Nam

- [ ] **4.1 (07, 24, 47, 49).** Chỉ hiện hai tên ban đầu. Tên ngắn, họ tên đầy đủ, đổi thứ tự, hai gia đình, đại diện, danh xưng, thứ bậc, địa chỉ và trường hợp chỉ có một bên. Chủ thể lời mời mặc định theo case, tách khỏi giọng văn. Thư viện câu chữ tiếng Việt cho từng vùng. Đồng bộ lời mặc định, giữ câu tự viết. Giữ ngoại ngữ nghệ thuật phù hợp, chuẩn bị nhãn đa ngôn ngữ.
  - Nội dung → Nhà trai / Nhà gái · Hai mục thu gọn theo thứ tự tên. Mỗi bên có thể chỉ nhập người đại diện kèm danh xưng, thứ bậc hoặc địa chỉ. Tên ông bà có ô riêng. Bên để trống không xuất hiện trên thiệp gửi khách. Đã thử dữ liệu một bên trên 64 mẫu và đổi thứ tự, lưu nháp trên Stitch, Hiyori B, Heritage trong `tests/studio-families.spec.mjs`.
  - Nội dung → Lời mời và xưng hô · Chọn cặp đôi, hai gia đình hoặc từng nhà. Ba gợi ý theo vùng cho Thông tin nhanh. Bản xem trước theo giọng văn, ưu tiên lời xác nhận và cảm ơn tự viết. Đã kiểm tra người mời, lời xác nhận và lời cảm ơn tự viết trong thân 63 mẫu mời cưới, loại riêng Tin Hỷ. Kiểm thử HTML không đo bố cục hoặc phát hiện mọi câu xưng hô phụ. Đã rà lời phụ và tách người mời khỏi giọng văn. Còn chuẩn bị nhãn đa ngôn ngữ. Kiểm thử `tests/studio-wording.spec.mjs`.
  - Khi chưa chỉnh gì, giữ nguyên câu gốc. Khi chỉ đổi giọng hoặc chọn câu theo vùng, ưu tiên người mời khai báo ở case rồi tới theme. Nếu chưa khai báo, dùng hai gia đình cho mẫu gốc trang trọng, cặp đôi cho mẫu gốc thân mật. Đây là mặc định thiết kế, không suy đoán từ màu sắc, tên người thân hay địa chỉ. Khách chọn người mời cụ thể sẽ ghi đè mặc định. Giữ câu tự viết và chuyện tình.
- [ ] **4.2 (08, 48).** Một buổi lễ mặc định. Thêm, nhân bản, chọn buổi chính và quản lý nhiều mốc giờ trong mỗi buổi. Chuyển âm–dương hai chiều, tháng nhuận, đồng bộ thứ, bìa, lịch và đếm ngược. Chọn mốc khác hoặc tắt các thành phần nếu được hỗ trợ.
  - Đã có trong Studio · Nội dung mở buổi chính, chỉ hiện một biểu mẫu mỗi lần. Nhân bản chèn ngay sau buổi đang sửa và mở bản sao, giữ nguyên tên để khách tự đổi. Tối đa bốn buổi theo engine. Xóa buổi chính thì buổi đầu còn lại lên chính. Hoàn thiện nhanh chỉ hỏi dữ liệu thiếu. Xem `tests/studio-events.spec.mjs` và `tests/draft-history.test.mjs`.
  - Ngày giờ · Nội dung và Hoàn thiện nhanh dùng chung con lăn âm–dương với sửa trực tiếp trên thiệp. Hiện thứ, ngày, giờ và ngày âm ở từng buổi. Dấu * phân biệt tháng nhuận. Trong biểu mẫu, chỉ Áp dụng mới ghi ngày. Kiểm tra đổi ngày 23–24/06/2028 trong tháng 5 nhuận, hủy và tải lại.
  - Hiển thị trên thiệp · 11 mẫu có tùy chỉnh theo bố cục. Stitch và Vows cho ẩn lịch tháng, ngày âm và đếm ngược. Korean và Starlit cho ẩn lịch tháng và đếm ngược. Heritage, Exhibit, Everafter, Hiyori A/B, Botanical Pressed Wildflower và Wild Stems cho ẩn đếm ngược. Dùng chung cơ chế nhớ thiết kế theo mẫu, khôi phục và hoàn tác. Ẩn đếm ngược giữ mốc đã chọn. Ngày âm gốc vẫn được lưu. Xem `tests/studio-calendar-parts.spec.mjs`.
  - Mốc giờ · Trong Nội dung → Lịch lễ, mở Thêm mốc giờ khi cần. Mỗi buổi có tối đa 8 dòng cùng ngày, mỗi dòng gồm giờ 24h và tên hoạt động tối đa 48 ký tự. Có thể gõ 930 hoặc 0930. Khi dựng thiệp, sắp theo giờ và giữ giờ chính cho lịch, đếm ngược. Mọi mẫu có lịch lễ đều có các mốc trong Thông tin nhanh. Các mẫu dùng thẻ sự kiện đã tích hợp còn hiện ngay trên thiệp, gồm Stitch, Heritage và Korean. Tin Hỷ không nhập giờ phụ. Lịch trình chung trong Thêm vẫn độc lập. Kiểm tra ở `tests/studio-milestones.spec.mjs` và `packages/engine/test/invite-input.test.js`.
  - Đếm ngược · Mẫu hỗ trợ và có nhiều buổi sẽ hiện một dòng trong Lịch lễ. Mặc định theo buổi chính, có thể chọn cố định một buổi đã nhập ngày. Nhân bản không sao chép lựa chọn, xóa buổi được chọn thì trở về mặc định. Mốc này chỉ điều khiển đồng hồ, giữ nguyên lịch và ngày trên bìa.
- [x] **4.3 (09).** Tách địa chỉ hiển thị khỏi vị trí chỉ đường. Hỗ trợ địa chỉ, link Google Maps, vị trí hiện tại khi người dùng bấm và mở thử. Không nhúng bản đồ trong thiệp. Nhắc kiểm tra lại vị trí riêng khi đổi địa chỉ.
  - Nội dung → Lịch lễ → Chỉ đường. Để trống dùng địa chỉ hoặc tên nơi tổ chức. Liên kết HTTPS Google Maps tối đa 1.024 ký tự. Chỉ gọi định vị khi bấm, không thay chữ trên thiệp. Xóa liên kết để trở lại mặc định. Kiểm thử dựng 64 mẫu, kiểm tra link của mẫu hỗ trợ bản đồ và loại bỏ bản đồ nhúng. Playwright trong `tests/studio-directions.spec.mjs` giả lập cấp/từ chối quyền và bắt URL tab mới, chưa thử GPS hay chuyển ứng dụng trên điện thoại thật.

**Nghiệm thu.** Kiểm tra cả tên dài, tên có dấu, một người đại diện, nhiều ngày và địa điểm. Đối chiếu âm lịch bằng mốc độc lập, đặc biệt tháng nhuận và giao năm. Đổi buổi chính không làm sai các buổi khác. Từ chối quyền vị trí vẫn nhập địa chỉ được.

### Đợt 5 · Ảnh, nhạc và video

- [ ] **5.1 (03, 22, 25, 32, 52).** Kho ảnh chung, chọn nhiều tệp, ảnh chính tùy chọn, hiển thị sớm, xử lý nền ưu tiên ảnh đang xem, phục hồi lỗi từng ảnh. Nhận diện trùng và gần giống, không xóa ảnh gần giống. Tự xếp, thử cách khác, giữ ảnh ghim và tự ghim khi chỉnh tay. Kéo, thu phóng, chọn vùng quan trọng, đổi chỗ, đặt lại, giữ ảnh gốc và độ trong suốt.
  - Đã làm trong 5.1 cho ảnh nháp mới. Hiện ảnh đầu khi các tệp sau còn xử lý, đánh dấu ảnh trùng và gần giống, ưu tiên xen kẽ ảnh khác khi có thể. Giữ đủ tệp và tôn trọng ảnh ghim, ảnh ẩn, thứ tự đã chỉnh. Ảnh nháp cũ chưa có dữ liệu so sánh vẫn dùng bình thường. Đã tách lỗi từng tệp, cho thử lại riêng các ảnh lỗi trong lượt tải, tự ghim khi đổi vai trò hoặc chọn vùng trên, giữa, dưới. Menu từng ảnh cho đổi chỗ hai ảnh đang hiện và tự ghim cả hai. Vai trò thuộc vị trí, chú thích và vùng căn đi theo ảnh. Với ảnh mới, tải lại bản gốc ngay trong nháp trước khi lưu thiệp lên máy chủ. Xóa ảnh, xóa nháp hoặc hoàn tất chuyển nháp sang máy chủ sẽ dọn bản gốc cục bộ. Đã có Căn ảnh trong menu, dùng thanh thu phóng 1–3×, kéo hoặc dùng phím mũi tên, đặt lại, hủy, áp dụng và tự ghim. Vùng cắt giữ tỉ lệ ảnh nguồn, từng khung trong mẫu vẫn có thể cắt thêm theo bố cục. Ghi nhớ riêng theo thiết kế. Hàng đợi tiếp tục khi đóng bảng Ảnh trong cùng trang. Hiện ảnh đầu ngay, thêm dần từng nhóm tám ảnh, chỉ gán nguồn ảnh thu nhỏ gần vùng xem. Khi lưu, chờ xử lý hết và báo nếu có tệp cần thử lại hoặc bỏ qua. Tải lại toàn trang chỉ giữ tệp đã ghi vào IndexedDB. Còn đánh giá album ảnh độ phân giải cao trên điện thoại thật.
- [ ] **5.2 (22–23, 33).** Thử phát hiện vùng mặt trên ảnh thu nhỏ tại thiết bị, lưu kết quả một lần. Không gửi bộ nhận diện xuống thiệp phát hành. Khi không chắc hoặc thiết bị yếu, giữ căn thủ công. Đánh giá vùng chữ, tương phản, đề xuất ảnh, mẫu, case và palette. Không ghi đè lựa chọn của khách. Chỉ bật mặc định khi kiểm chứng điện thoại thật.
  - Thử riêng tại `/tao-thiep/?thuCanAnh=1` khi thêm ảnh mới. Tìm tối đa hai vùng mặt để chọn Trên, Giữa hoặc Dưới theo trục dọc. Chỉ lưu mốc căn của ảnh nháp. Không tự đổi ảnh đã chỉnh, không nhận dạng danh tính. Thiết bị yếu, mất mô hình, quá thời gian hoặc kết quả không rõ thì giữ Giữa. Mặc định tắt. Còn thử điện thoại thật, cặp đôi và nhóm, tiếp tục rà tương phản.
  - Thiết kế hiển thị tối đa một gợi ý dựa vào vùng đang giữ của ảnh chính hoặc ảnh đầu đang hiện trong nháp. Ưu tiên bảng màu tuyển chọn của mẫu hiện tại. Nếu không khớp, có thể đề xuất mẫu và case khác chưa tùy chỉnh. Chỉ đổi khi khách bấm. Không thêm gợi ý lúc tìm kiếm, lọc phong cách hoặc xem yêu thích.
  - A Good Day và Everafter đo nền sau chữ trên ảnh bìa cá nhân trong trình duyệt. Mỗi mẫu giữ cách phủ màu riêng, không thêm điều khiển. Cần rà các mẫu còn lại theo vùng chữ thực, thử ảnh cưới nhiều chi tiết và thiết bị thật.
  - Mục Ảnh gợi ý tối đa một ảnh thay bìa nếu đo được khung chính của bản nháp đang hiển thị. Chỉ so mức cắt do tỉ lệ khung. Bỏ qua ảnh ghim, ẩn, đã cắt thủ công, ảnh thiếu kích thước và các vai trò riêng. Bấm gợi ý để đổi chỗ và ghim hai ảnh. Không tự đổi khi xoay máy.
- [ ] **5.3 (11, 38).** Nhạc hợp quyền, mặc định theo case, lọc, yêu thích, nghe thử và upload. Mục nâng cao chỉnh đoạn, âm lượng, lặp, vào nhẹ. Tôn trọng lựa chọn tắt. Video qua link được hỗ trợ, ảnh đại diện, chỉ tải và phát khi yêu cầu. Tạm ngừng nhạc và chỉ khôi phục nếu trước đó đang phát.
  - Đã thêm nghe thử theo đoạn, tim và lọc yêu thích trên thiết bị với ba bản nhạc trong thư viện hiện tại. Nâng cao có mốc đầu, cuối, âm lượng, phát lặp và vào nhẹ. Đổi bài đặt lại thông số. Không dùng nhạc bỏ hẳn trình phát. Theo mẫu hiển thị bài đang kế thừa, cho nghe thử và lưu yêu thích. Khi chỉnh nâng cao, giữ bài đang chỉnh kể cả sau khi đổi mẫu. Case có thể khai báo bài riêng hoặc tắt, còn lại kế thừa nhạc của mẫu. Chưa gán thêm bài cho case cụ thể. Còn xác minh quyền phát hành các bài có sẵn và thử thiết bị thật.
  - Nhạc riêng nhận MP3 tối đa 4 MiB. Khách chọn tệp có quyền chia sẻ, nghe thử ngay và chỉnh đoạn như nhạc thư viện. Lưu nháp bằng IndexedDB, chỉ gửi tệp lúc lưu thiệp. Tạo thiệp mới ở chế độ riêng tư trước, khi tải thành công mới lưu bài và trạng thái công khai. Nhân bản thiệp có nhạc riêng sẽ tắt nhạc để chủ thiệp tự chọn lại.
  - Thêm → Video cưới nhận một liên kết HTTPS tới YouTube, Vimeo, MP4 hoặc WebM. Dùng ảnh bìa, ảnh kết hoặc chỉ hiện nút. Ưu tiên đặt sau album. Chỉ tạo trình phát khi bấm. Đóng sẽ trả lại trạng thái nhạc trước đó. Tệp trực tiếp tự đóng khi phát hết, trình phát nhúng cần khách đóng. Chưa hỗ trợ tải tệp video lên.

**Nghiệm thu.** Thử 0, 1, 2, 3–5, 8+, 20, 50 và 100 ảnh, kiểm tra xoay, ảnh trong suốt, lỗi đọc và bộ nhớ. Không áp giới hạn thương mại giai đoạn phát triển. Đo thời gian thấy ảnh đầu, khả năng tiếp tục nhập và cuộn. Kiểm tra Safari iOS, Android, Zalo. Không coi mô phỏng là bằng chứng hiệu năng máy thật.

### Đợt 6 · Trải nghiệm người nhận

- [ ] **6.1 (12).** QR mừng cưới từ ảnh, đọc QR hoặc tạo từ dữ liệu ngân hàng. Kiểm tra dữ liệu trước khi dùng. Tài khoản riêng/chung, sao chép, tải QR. Chỉ hiện trong hộp theo theme, không đặt QR trực tiếp trên mặt thiệp.
  - Đã thêm đọc ảnh VietQR nội địa ngay trên thiết bị cho 15 ngân hàng hiện có. Kiểm tra định dạng, loại chuyển khoản, CRC và số tài khoản. Chỉ điền sau khi xác nhận, không nhập tên từ ảnh. Tài khoản chung dùng dòng đầu tiên, dòng thứ hai được giữ trong nháp và không gửi khi dùng chung. Bản xem trước cập nhật khi nhập đủ. Còn kiểm tra hộp từng mẫu, bổ sung tải QR và kiểm chứng trên điện thoại thật.
- [ ] **6.2 (13–14).** RSVP và lời chúc độc lập, thao tác từng bước ngay tại chỗ. Sổ công khai mặc định tắt, cần sự đồng ý và kiểm duyệt. Chỉ dùng lời thật được duyệt, cho đọc lại và tắt chuyển động. Hiệu ứng bay ngang, toast, bong bóng theo case. Tham khảo [Thắng Trang](https://thiepcuoithangtrang.web.app/). Tạm dừng hiệu ứng khi nhập hoặc xem ảnh.
- [ ] **6.3 (43–46).** Link chung và đích danh từng người. Tên xuất hiện tiết chế, tự điền phản hồi và cho sửa, không suy đoán quan hệ. Mỗi lần mở giữ trải nghiệm gốc. Sau cưới giữ nguyên thiệp, không đếm âm. Không tự đổi thành thiệp cảm ơn.

**Lưu ý câu 45.** Chủ dự án không muốn thêm lối tắt thông tin mặc định vào thiệp nhận được. Ưu tiên bố trí thông tin ngay trong thiết kế bìa khi phù hợp. Trước khi thay đổi quy tắc chung về truy cập nhanh, đối chiếu [AGENTS](../AGENTS.md) và [THEMES](THEMES.md). Phân biệt điều khiển Studio với giao diện khách mời.

### Đợt 7 · Xem thử an toàn, kiểm tra và phát hành

- [ ] **7.1 (17, 29).** Xem thử đúng dữ liệu sẽ phát hành, gồm các chế độ ở bảng đầu. QR mở trên điện thoại, tải lại để lấy bản mới. Link xem trước riêng có thể thu hồi, không cấp quyền sửa, không ghi phản hồi, mặc định che thông tin ngân hàng khi chia sẻ. Cần nơi lưu bản xem trước và tài nguyên mà thiết bị thứ hai truy cập được. Không lộ URL chỉnh sửa.
- [ ] **7.2 (05, 26, 34).** Kiểm tra nền trên dữ liệu và bản render nhiều khổ. Kiểm tra tràn chữ, che mặt, tương phản, lỗi tải, dữ liệu mẫu, sự kiện chính, chỉ đường, QR, RSVP và ảnh chia sẻ. Tự sửa trình bày an toàn. Chỉ cản phát hành khi lỗi bắt buộc. Không chấm điểm hay đưa mục tùy chọn vào số còn thiếu.
- [ ] **7.3 (27–28, 43).** Ảnh xem trước đường dẫn theo case có tùy chỉnh nhẹ, tải QR và thiệp tĩnh. Sao chép lời mời. Nháp tách khỏi bản công khai. Xác nhận thay đổi quan trọng, cập nhật chủ động, giữ URL, QR và phản hồi. Lỗi cập nhật giữ nguyên bản cũ. Khôi phục lịch sử phát hành không xóa RSVP.

**Nghiệm thu.** Kiểm tra quyền đọc/sửa, link bị thu hồi, xem thử không tạo phản hồi thật, đổi lịch sau phát hành, khôi phục và lỗi giữa chừng. Không gỡ bảo vệ API thật để thử local. Hoãn luồng tài khoản theo quyết định 16. Duyệt phát hành riêng sau khi đủ điều kiện.

## Việc để sau

Đăng nhập và quản lý nhiều nháp trên tài khoản, đặt tên phiên bản, cộng tác/góp ý, đồng bộ trực tiếp giữa thiết bị, nhiều nhóm khách và link hàng loạt, tìm kiếm/ghim bản đồ trong Studio, AI viết lời, sinh palette, logo riêng, tách nền và chiều sâu nhiều lớp, upload/cắt video, video hướng dẫn, trình diễn chuyển động nhanh, ảnh Story/bài đăng, thiệp cảm ơn và đa ngôn ngữ. Không dùng danh sách này để mở rộng giao diện hiện tại.

## Cách bàn giao mỗi đợt

Kiểm tra Git và quyền sở hữu phần Agy đang sửa. Không trộn thay đổi ngoài phạm vi. Kiểm tra luồng thực tế bằng Playwright trên ít nhất 320 × 568, 390 × 844 và 1440 × 900. Kiểm tra Light/Dark, bìa và nội dung, thao tác cảm ứng, bàn phím, Lite và giảm chuyển động khi liên quan. Chạy bộ test Studio riêng vì lệnh test gốc chưa bao gồm tất cả các tệp này. Dùng Node 24, đồng bộ engine khi sửa packages, chạy test, lint, typecheck và build trước khi đưa mốc ổn định lên main. Ghi kết quả và giới hạn ở [STATUS](STATUS.md).
