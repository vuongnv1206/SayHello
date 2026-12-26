# M08 · Starlit (Đêm Sao)

## Rà lại bằng Source Inspector

[nguồn] star-breathe đi từ 0,86 tới 1,05 trong 3,2 giây. Đã hạ giới hạn cũ 1,06. [đo] Chrome 320/390/1440 có sl-breathe trên bìa và dừng khi tắt ✦. Giữ nền sao canvas riêng.

Mã công khai `starlit`. Hạng kỹ thuật tạm `basic`. [Mã](basic/theme.js) · [Bầu trời & chòm sao](basic/night.js) · [CSS](basic/theme.css) · [Kiểm thử](test/contract.test.js).

[Nguồn · Xitie Starlit case 10](https://xitie.co/demo/starlit/?case=10&to=An) · [Quy trình Source-First](../../../docs/THEMES.md) · [Tiến độ](../../../docs/STATUS.md)

## Hồ sơ 5 lớp (ngày 25/12/2026)

| Lớp | Nguồn và bản Việt |
|---|---|
| **1. Cơ chế / Nghi thức** | `[nguồn]` Màn đêm kéo lên/chạm (`intro-drag.js`: `threshold: 0.35`, `tapSlop: 8`,阻力 `1-(1-d)^1.5`). Chòm sao SVG nối 2 chữ cái đầu từ bảng `GLYPH` 4×6 (xử lý dấu tiếng Việt `NFD` và `Đ/đ → D`, trùng chữ đầu có sao ngăn giữa, thiếu chữ A–Z rơi về chòm Bắc Đẩu). Cuối thiệp giữ **`900 ms`** để thắp sáng chòm sao tên khách (`[nguồn]` `render.js`: `WK.press(..., { duration: 900 })`). Tái dùng `bindCoverPull` (`standard-kit`) và `bindScratch` (`engine`, `brush: 44, coverage: 0.6`). |
| **2. Chuyển động** | `[nguồn]` Chòm sao bay một mạch tới tên đôi cưới (`800 ms cubic-bezier(.5,0,.16,1)`, trễ `120 ms`), vòm sao hero hiện `2.2 s`, đường sao timeline `--trail` scrub theo cuộn (GSAP ScrollTrigger qua `ctx.lib('scroll')`), đèn sao album sáng dần `brightness(.45 → 1)` `0.9 s` stagger `0.1 s`. Thiếu CDN/lite/giảm chuyển động giữ nội dung đọc được ngay. |
| **3. Chất liệu vi mô** | `[nguồn]` Nền xanh đêm `#101b30` + 4 biến thể (`midnight`, `wine-night`, `pine-night`, `ember-night`), tinh vân `fbm` Canvas 2D, `spill` hào quang màu ảnh thật sau khung, dây đèn `swags` SVG nối từng hàng ảnh album. `[ước lượng]` Bổ sung của SayHello: vòm sao và pha trăng tính bằng công thức chu kỳ giao hội (thay bảng sao `d3-celestial` 20 KB ngoài để giữ nhẹ và tự chủ). |
| **4. Bố cục** | Giữ trục `bia` → `loi-moi` → `chuyen` → `album` → `su-kien` (2 gia đình, lịch tháng, Google Calendar / `.ics`, chỉ đường ngoài) → `loi-nhan` (cào tinh vân) → `rsvp` (tùy chọn thiệp giấy) → `mung-cuoi` → `luu-but` → `cam-on` (thắp sao lưu niệm, chân trời núi đêm). |
| **5. Trang trí (`fx`)** | Bầu trời sao động, bụi chạm (`mode: 'dust'`), sao băng easter egg, `sl-float` và tia sáng đếm ngược tắt sạch khi `data-fx="off"`, `?tier=lite` hoặc `prefers-reduced-motion`. Mọi thao tác mở bìa, cào thư (*Mở ngay*) và thắp sao (*Thắp sáng ngay*) vẫn chạy đầy đủ. |

## Việt hoá & Giới hạn

- Rà lại bản đầu trên máy hiện tại. Đã sửa việc tắt ✦ tự mở lời nhắn cào, bỏ qua chuyển chòm sao khi mở bìa và rút thao tác giữ thắp sao thành chạm. Các nghi thức này chỉ rút gọn theo chế độ giảm chuyển động.
- [đo] Bản nhẹ từng báo 11 canvas lớn. Đã bỏ vẽ vòm, quầng ảnh và tinh vân cuối ở chế độ nhẹ, dùng nền tĩnh và giữ trăng nhỏ. Đã qua 16/16 lượt (4 bảng màu × 320, 390, 1440, bản nhẹ) trên bản sao tài nguyên cố định và trên thư mục đồng bộ. Lỗi 404 ảnh kết từng xảy ra khi có các lượt đồng bộ đồng thời. Chưa xác lập nguyên nhân duy nhất.
- [nguồn] Mở Xitie case 10 với tên An tại 390 × 844, đọc render.js, so chòm sao giữa bìa, tên khách, tên đôi, ngày và ảnh đầu. Đã thu khung ảnh và chỉnh góc, giữ hai lối tắt tiếng Việt. Chữ trên sao lấy tên ngắn hoặc ký tự đầu khi thắp. Lịch dùng chung engine với thời lượng mặc định 3 giờ.
- [đo] Chrome cảm ứng 320/390/1440, không tự bật hộp thoại khi chạm. Nhả ở 350 ms chưa thắp, giữ 970 ms đã thắp. Đã kiểm lưu qua parseInvitationInput và buildInviteData cho lịch trình, lưu ý, liên hệ, thư, hạn hồi âm và thiệp giấy. Chưa thử trên máy thật.

- Nâng độ sáng `--sl-soft` trên cả 4 bảng màu để đảm bảo tương phản `>= 4.5:1` trên bề mặt `#1a2740`.
- Bộ lọc vải chỉ bật trong cử chỉ trên máy đủ khả năng. Máy yếu giữ lớp nếp gấp CSS.
- Chưa thêm vào `activeThemeIds` (giữ bản xem thử nội bộ tới khi chủ dự án duyệt bước ⑥).
- Chưa kiểm Safari iOS và Zalo WebView thật.

## Lần đo trước khi chỉnh desktop

[đo] Chrome 320 / 390 / 1440 px. Màn sao đi lên, sai lệch tuyệt đối trung bình 0,21 / 0,17 / 0,51 px trên 83 / 93 / 95 khung. Nguồn desktop bị khựng ở lượt đầu, lượt đo lại chặn ảnh và phông. Từ lời mời qua chuyện đôi, album, lịch, thư, hồi âm và lưu bút đến kết. Giữ 900 ms làm sáng năm điểm cách nhau 165 ms, sau đó vẽ đường nối trong 1,1 giây với trễ 150 ms. Chưa khớp biến dạng vải lúc kéo hay đối chiếu từng điểm ảnh của chòm sao và album.

Đo bằng requestAnimationFrame, nội suy theo currentTime của chuyển tiếp CSS đang chạy, bỏ khoảng lấy mẫu trên 55 ms. Kết quả chỉ áp dụng cho thuộc tính bìa nêu trên. Chưa tính độ trễ từ chạm tới khung đầu hoặc lúc gỡ lớp chặn. Phần thân ghi các cảnh trong vùng nhìn khi cuộn, chưa so đồng bộ từng khung của từng phần tử.

[đo] Ghi được 562 / 249 / 365 khung cuộn nguồn và 602 / 417 / 477 khung Việt. Sau khi giữ, chuyển tiếp vẽ đường nối được tạo ở khoảng 917 / 1008 / 961 ms trên nguồn và 910 / 913 / 902 ms ở bản Việt, trước thời gian trễ vẽ. Vòng tiến độ của bản Việt chạy từ khi nhấn. Preview đạt 13/16 lượt đầu, ba lượt 390 px hết thời gian chờ trang sẵn sàng đều đạt khi chạy lại riêng. Chrome 390 px chuyển sang lite khi hệ điều hành yêu cầu giảm chuyển động và không ép tier. Đã kiểm trạng thái ✦ tắt rồi bật. Ở standard, nhả sau 350 ms không thắp, Enter thắp ngay. Ở lite chỉ cần chạm.

## Desktop và đối chiếu ⑤

[nguồn và bản Việt] Từ 1024 px, nguồn chia cột 1,08 / 0,92. Bản Việt đặt chữ và đếm ngược bên trái, ảnh bên phải, giữ tên dài được xuống dòng. Timeline chia hai phía, album ba ảnh mỗi hàng. Thiếu ảnh đầu thì trở lại một cột. Màn kéo dùng nhiễu SVG, đèn điểm và độ dịch 22, giữ cố định trong một lần kéo để giảm chi phí. Chưa mô phỏng độ dịch thay đổi theo vận tốc trên desktop.

[đo] Chrome 1440 × 900, 40 cặp ảnh khi chạm, mở bìa, cuộn tới các mục tương ứng và kết. Độ lệch tối đa giữa hai lệnh chụp là 22 ms. Đây là các mẫu lấy theo thời gian và cảnh, không đảm bảo cùng khung raster. Mục không có dữ liệu ở một phía không dùng để kết luận khớp. Lần đối chiếu tĩnh này chưa bao gồm luồng lưu ảnh và ghi video liên tục.

[đo] Kiểm dựng HTML với tên dài, hai lễ khác ngày, dữ liệu qua parseInvitationInput, buildInviteData và 0/1/2/8/12 đường dẫn ảnh thử. Cả hai địa điểm xuất hiện, không có ảnh demo trong thẻ img, album thu gọn khi chỉ đủ ảnh đầu. Đã thử parseGuestInput cho lời chúc. Kiểm trình tạo bằng bộ 10 ảnh riêng bên dưới.

[đo] Preview sau sửa desktop đạt 16/16 lượt gồm ba chiều rộng và bản nhẹ.

## Kiểm video và trình tạo

[đo] Ghi Chrome liên tục ở 320 × 568, 390 × 844 và 1440 × 900, từ bìa đến cuối, cùng thao tác mở và cuộn theo tỉ lệ chiều dài trang trong 26 giây. Căn hai video theo mốc nhả tay, lấy phần thời gian chung ở 25 hình/giây. So chuỗi thay đổi độ sáng từng khung ở độ phân giải phân tích 96 × 96 và nhật ký vị trí cuộn, tương ứng 1013 / 1153 / 1019 cặp. Không tràn chiều ngang. Đây là phép đo chuyển động, không chứng minh giống từng pixel hoặc tốc độ thực trên điện thoại. Khi trình duyệt khựng, video có thể giữ lại hình trước.

Đã sửa phóng nền bìa. Trước đây canvas 420 × 720 bị cắt dọc khi phủ màn hình ngang. Giờ vẽ đúng tỷ lệ màn, tính lại khi đổi kích thước và dừng quan sát khi mở xong. Trên Chrome 1440 × 900, canvas và màn vải cùng kích thước 1440 × 916 (16 px dư để kéo). Chòm sao có chuyển động thu về tên đôi theo nguồn. Mục địa điểm đi sau lịch và gia đình nên lệch nhịp cuộn với nguồn.

[đo] Tạo bản nháp qua API cục bộ, đăng nhập thử, dùng trình tạo tải 10 PNG thử khác nhau, dọc và ngang. Đổi ảnh đôi từ 1 sang 2 và ảnh kết từ 10 sang 9, bấm Lưu thay đổi, đổi mẫu rồi quay lại và tải lại. Kiểm tra mã ảnh, thứ tự, hai vị trí đã lưu và đủ 10 mã trong bản xem thử. Không dùng dữ liệu khách thật. Safari iOS và Zalo thật chưa thử.

[đo] Kiểm tiếp ở phiên khách riêng trên Next.js với cơ sở dữ liệu tạm. Phát hiện ảnh kết bị album nhận trước dù đã lưu đúng vai trò. Đã ưu tiên bìa và kết khi khử trùng, thêm kiểm thử hồi quy. Chạy lại từ trình tạo, mở trang khách ở 390 px, kiểm giải mã ảnh, đúng ảnh 2 ở đầu và 9 ở cuối, đủ 10 ảnh, có địa điểm. URL ảnh thử trả 404 trước công khai và sau chuyển về riêng tư. Tất cả thay đổi trạng thái nằm trong môi trường thử cục bộ.

## Đối chiếu chuyển động và phần mở rộng

[Tham chiếu M08](https://xitie.co/demo/starlit/?case=10&to=%E6%B7%91%E8%8A%AC%E9%98%BF%E5%A7%A8). Giữ case 10. Nhịp sao thở 3,2 giây, khung ảnh nổi 7 giây, sao lấp lánh 9 giây. Đã đối chiếu từ màn sao tới lời nhắn trên nền tối. Xem [phạm vi kiểm tra chung](../../../docs/STATUS.md#rà-28-mẫu).

**Bản Việt đang rà theo phản hồi** · Bổ sung lớp nếp dọc trên màn sao, căn giữa lời mời trong cột trái và kết ở ba lớp núi SVG. Đường núi dựng lại, không dùng ảnh phong cảnh gốc.
