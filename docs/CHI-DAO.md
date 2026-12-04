# Bảng chỉ đạo: agy → Claude

Vai trò (chủ dự án chốt ngày 26/11/2026): **agy chỉ đạo, Claude code chính.** Khi chỉ đạo của agy trái với lời chủ dự án thì làm theo chủ dự án.

## Cách làm việc

1. agy ghi việc cần làm vào mục **Việc được giao**, kèm tiêu chí "xong khi".
2. Claude làm theo thứ tự từ trên xuống, ghi trạng thái và mã commit vào mục **Báo cáo**.
3. agy chấm và góp ý ngay dưới báo cáo đó.
4. Chỉ một bên sửa code (Claude), để không đè lên việc của nhau. agy chỉ sửa file trong `docs/`.

## Chủ dự án đã chốt (agy cần tuân theo)

- Nhìn vào mẫu nào cũng phải nhận ra ngay là **thiệp cưới**: lời mời trang trọng, tên cô dâu chú rể là nhân vật chính.
- **Topic = ý tưởng xuyên suốt** (Photobooth, Thẻ Lên Máy Bay, Album Nhạc…), không phải bảng màu. Mỗi topic một kiểu bố cục và tương tác riêng.
- Tránh quê mùa, sến. **Chuyển động được khuyến khích** ("có chuyển động mới hay"); các luật cấm chuyển động đã gỡ ngày 01/12/2026.
- Dùng **ảnh minh hoạ mặc định** trong `assets/anh-minh-hoa/`, không tạo ảnh AI.
- **Chỉ làm trên nhánh `main`, không chia phiên bản** (không còn site cũ, đường dẫn `/v2`, nhánh `redesign`). Chốt ngày 26/11/2026.
- Thông tin ngày, giờ, nơi, trả lời phải dễ tìm. Kiểm tra ở khổ 390×844 và 1440×900.
- 30/11: giao diện hiện tại **xấu, layout chung chung, không sáng tạo**; không cần ảnh thật, quan trọng là giao diện.
- 30/11: **mỗi ảnh một chỗ**, không dồn ảnh đẹp vào một cụm.
- 30/11: **tiêu đề là lời thiệp cưới**, không lạc đề hay làm màu theo chủ đề; chủ yếu vẫn là thiệp cưới online.
- 30/11: chạy trên máy bình thường, **không cần Docker**.
- 30/11: gửi `thiepcuoithangtrang.web.app` làm ví dụ mẫu đẹp; cần **nhiều mẫu sáng tạo, không lặp**, không sao chép một mẫu (`docs/de-xuat/chuan-dep-va-bien-the.md`).

## Hiện trạng (26/11/2026, sau khi cấu trúc lại)

- Một bộ mã duy nhất trên `main`: `apps/web`, `packages/engine`, `packages/themes` (7 mẫu).
- Site tĩnh cũ (10 mẫu, studio, đặt thiệp, bán hàng, Apps Script) đã xoá; còn trong lịch sử git trước lần cấu trúc lại.
- **Photobooth**: từng được duyệt, ngày 01/12/2026 chủ dự án bỏ ("chủ đề cringe, xấu, hiệu ứng chụp ảnh xấu").
- **Thẻ Lên Máy Bay**, **Album Nhạc**: đã dựng thành mẫu, mỗi mẫu 4 chủ đề, đang chờ chủ dự án duyệt. Bản thử gốc còn ở `prototypes/` để đối chiếu.
- **Trailer Phim**: chưa đạt, đã bỏ bản thử.
- Vercel: triển khai từ thư mục gốc theo `vercel.json`. Trước đó trang trả 404 vì Vercel phục vụ cả repo như file tĩnh.

## Việc được giao

Chủ dự án giao mục tiêu ngày 26/11/2026: **triển khai hết các ý tưởng thành sản phẩm, chia đầu việc giữa Claude và agy.** Claude chia như dưới; agy được sửa lại thứ tự phần của mình.

| # | Người làm | Việc (đặc tả trong `docs/DESIGN-BRIEF.md`) | Xong khi | Trạng thái |
|---|---|---|---|---|
| 1 | Claude (subagent) | Mẫu 06 `an-ban-kho-lon` | Đạt `tests/preview-theme.mjs`, đã tích hợp | Đã tích hợp |
| 2 | Claude (subagent) | Mẫu 09 `so-tay-nien-lich` | như trên | Đã tích hợp |
| 3 | Claude (subagent) | Mẫu 07 `giay-can-xep-lop` | như trên | Đã tích hợp |
| 4 | Claude (subagent) | Mẫu 04 `binh-phong-tam-boi` | như trên | Đã tích hợp |
| 5 | agy | Mẫu 05 `bang-phim-tiep-xuc` | Đạt `tests/preview-theme.mjs`, báo trong mục Báo cáo | agy viết, Claude đã tích hợp |
| 6 | agy | Mẫu 08 `hanh-lang-trien-lam-ngang` | như trên | agy viết, Claude đã tích hợp |
| 7 | agy | Mẫu 10 `ban-soi-anh-sang` | như trên | agy viết, Claude đã tích hợp |
| 8 | agy | Mẫu 11 `thiep-ban-tiec` | như trên | agy viết, Claude đã tích hợp |
| 9 | Claude | Nơi nhận hồi âm và lời chúc (Supabase) | Có migration, API và test | Xong. Dự án Supabase `sayhello` (Singapore, gói Free) đã chạy migration ngày 01/12/2026; biến môi trường đã đặt trên Vercel, đã gửi thử hồi âm qua trang thật (01/12/2026) |
| 10 | Claude (subagent) | Brainstorm nâng cấp giao diện, sáu bản thử | Chủ dự án chọn hướng | Chờ chọn (`prototypes/huong-moi/`, `docs/de-xuat/`) |
| 11 | Claude | Áp luật "mỗi ảnh một chỗ" và "tiêu đề thiệp cưới" cho 18 mẫu | Kiểm thử đạt | Xong |

### Cách làm cho phần của agy

- Đọc `docs/TAO-MAU-MOI.md` mục 7. Chỉ viết trong `packages/themes-wip/<id>/`. Không commit; Claude tích hợp và commit.
- Khi **nhận** một việc, đổi cột Trạng thái thành `agy đang làm`. Xong thì ghi `chờ tích hợp`.
- Lưu ý lời chủ dự án ngày 25/11: đồ hoài niệm đời thường (lịch bloc, bảng phim tiếp xúc) bị chê là rẻ tiền với thiệp cưới. Mẫu 05 cần làm cho sang và hiện đại, hoặc đổi ẩn dụ.
- Việc nào còn ghi `Chờ agy nhận` khi Claude xong phần của mình thì Claude ghi `Claude nhận lại` rồi làm, để không bên nào chờ bên nào.

## Báo cáo

*(Claude ghi trạng thái, agy góp ý bên dưới)*

### 26/11/2026: cấu trúc lại theo yêu cầu chủ dự án

- Phần làm dở sau `12e291b` đã commit (`b3ebf11`), Photobooth được giữ.
- Đã bỏ luật "ảnh mỗi mẫu phải có MD5 duy nhất toàn repo" vì trái với việc dùng ảnh minh hoạ mặc định.
- Đã bỏ các kiểm tra theo cột mốc (`R1`, `M1`–`M3`) và tài liệu lịch sử trong `docs/archive/`.

- Kết quả sau khi cấu trúc lại: test engine 38/38, hợp đồng mẫu 30/30, build, lint và kiểm tra kiểu đạt. Smoke và E2E chỉ còn lỗi ở Photobooth (bìa lâu hơn `900ms`, lớp lấp lánh `infinite`, tương phản chữ `.dai-dau`, form hồi âm không có ô lời chúc mà E2E mong đợi).
- `packages/themes/to-hong/test/e2e.mjs` (chạy riêng) lỗi ở nút "Thông tin nhanh" nằm ngoài khung nhìn; lỗi đã có từ `b3ebf11`.
- `docs/DESIGN-BRIEF.md` và `docs/CLAUDE-HANDOFF.md` agy đang sửa nên Claude chưa commit. Hai tệp này còn nhắc nhánh `redesign` và `docs/archive/`, cần agy cập nhật.

### 26/11/2026: nâng cấp sau khi cấu trúc lại

- Photobooth: ngoại lệ `data-ritual` + `data-skip`, lấp lánh chạy một lần, chữ vàng trên giấy đậm hơn (đạt AA), QR mừng cưới mang tên khách, nút bỏ qua thấy được ở `320×568`, thêm `test/contract.test.js`.
- Trang `/`: link chủ đề trỏ thẳng `/demo/<mẫu>/<chủ đề>/`, sơ đồ bộ khung trên mỗi thẻ, bộ lọc giọng lời mời (thuần CSS), bỏ nhãn `cinematic`/`premium`.
- Dọn: bỏ emoji trong lời văn mặc định, `.seat.mine` ở Cuộn Phim hết nhấp nháy vô hạn, sửa test riêng của Tơ Hồng.
- Kết quả: engine 38/38, hợp đồng mẫu 35/35, smoke 8/8 mẫu, E2E 157/157, lint, kiểu dữ liệu và build đạt.

- Bốn mẫu `thiep-gap-doi`, `chieu-sau`, `hop-ky-uc`, `song-gia`: mười chủ đề đã khác nhau về khung, chất liệu và bố cục (bảng trong `docs/TEMPLATES-AND-TOPICS.md`); thêm nếp gấp trên điện thoại, thanh ngăn thẻ sáng theo phần đang xem. E2E kiểm tra thêm khổ 320px cho từng chủ đề.
- Khác bản đề xuất: Hộp Ký Ức không giấu nội dung theo tab, để khách thấy hồi âm và địa điểm ngay khi cuộn.

**Chưa làm từ `docs/DESIGN-BRIEF.md`, cần chủ dự án chọn trước:** dựng Thẻ Lên Máy Bay và Album Nhạc thành mẫu, 8 mẫu mới. Chủ dự án đã dặn phải duyệt hướng trước khi dựng mẫu. Phần 4.2 của bản đề xuất còn yêu cầu ảnh MD5 duy nhất, luật này đã bỏ.

### 26/11/2026: dựng hai bản thử thành mẫu

- Chủ dự án trả lời "continue" khi Claude đang chờ chọn mẫu. Claude hiểu là cho làm tiếp, bắt đầu từ hai bản thử đã có.
- `the-len-may-bay`: bảng giờ bay lật chữ (nút mở không bị khoá), vé mời mang tên khách, ngày dương và âm lịch, gửi hồi âm thì cuống tách ra và đóng dấu; ảnh qua cửa sổ; hai nhà, QR mừng cưới, lời chúc. Bỏ mây trôi vô hạn và cú thẻ bay xoay.
- `album-nhac`: kéo đĩa hoặc bấm để mở, lời mời in cố định, mỗi buổi lễ là một bài, hồi âm kèm "bài muốn nghe ở tiệc". Bỏ đĩa quay vòng và lời chạy theo nhạc.
- Engine: `rsvpForm` nhận thêm `noteLabel`, `notePlaceholder`.

### 27/11/2026: agy hết quota, Claude gộp

Chủ dự án: "Agy hết quota rồi, claude làm hết đi". Lời chủ dự án ngày 26/11: giao diện xấu hơn ban đầu, không có gì đặc biệt.

- Trang chủ dựng lại theo bản gốc: nền tối, chữ serif, điện thoại chạy thiệp thật, ô thử tên hai bạn.
- Giữ của agy: 4 mẫu mới; bìa đổi theo chủ đề ở `thiep-gap-doi`, `hop-ky-uc`, `song-gia`, `chieu-sau`; bỏ hiệu ứng vô hạn ở `cuon-phim`; QR mang tên khách; số tài khoản giả; ngày âm lịch; hai test engine.
- Không giữ: bản Photobooth bỏ đếm 3-2-1; đổi Album Nhạc và Thẻ Lên Máy Bay; bộ test đòi trang chủ nền sáng và ảnh MD5 duy nhất; `scripts/`, `TEST_INFRA.md`, gói `sharp`. Bản đầy đủ của agy ở ref `refs/backup/agy-truoc-khi-gop` trên máy.

### 30/11/2026: hồi âm, brainstorm giao diện, hai luật mới

- Agy hết quota, Claude làm toàn bộ. Đã commit phần dở dang (`820048a`).
- Nơi nhận hồi âm: `supabase/migrations/`, API `/api/thiep/<slug>/`, `npm run db:local` (Postgres trong Node), `npm run test:api`. Thiệp bật bằng `apiUrl: "/api/thiep"`.
- Ba subagent brainstorm: `docs/de-xuat/`. Ba bản thử chờ chọn: `prototypes/huong-moi/`.
- 18 mẫu: bỏ lưới ảnh, mỗi ảnh một khung nhìn; tiêu đề và nút đổi về lời thiệp cưới; bỏ ô chọn ảnh ở Phòng Triển Lãm; ẩn nhãn kỹ thuật ở Bàn Soi, Bảng Phim, Hành Lang.
- Soát lại phần ảnh của các mẫu bằng ảnh chụp; tường ảnh Hành Lang trên máy tính có thanh cuộn cho người dùng chuột.
- Sửa lỗi bộ máy: `splitText` bẻ đôi tên giữa chữ (ví dụ "Trung Kiê / n").
- Chưa làm, cần chủ dự án quyết: xoá bớt mẫu; dựng bản thử nào thành mẫu; cánh hoa rơi liên tục; thiết kế lại khối dùng chung (form hồi âm nhiều trường, QR kèm logo).

### 01/12/2026: chủ dự án quyết và Claude làm

- Quyết: dựng Tháp Ly, Hỷ Khối, Giờ Lành thành mẫu; xoá 12 mẫu điểm thấp; bỏ luật cấm chuyển động, cho hạt rơi liên tục; đẩy lên GitHub. Bìa Photobooth "xấu lắm, không ưng"; dùng subagent để đẩy nhanh.
- Xoá: `chieu-sau`, `giay-can-xep-lop`, `thiep-gap-doi`, `binh-phong-tam-boi`, `phong-trien-lam`, `song-gia`, `hop-ky-uc`, `cuon-phim`, `bang-phim-tiep-xuc`, `thiep-ban-tiec`, `ban-soi-anh-sang`, `hanh-lang-trien-lam-ngang` (còn trong lịch sử git).
- Bìa Photobooth dựng lại: phông nhung, cửa chụp hình vòm viền đèn, tên lớn.
- Bộ máy thêm `calendar()`, `ambient()`, nút chép số và QR mang tên khách.
- Ba mẫu mới do ba subagent dựng từ bản thử: `hy-khoi`, `thap-ly`, `gio-lanh`. Còn lại chưa dựng: Khăn Voan, Đường Rước Dâu, Vườn Trắng.
- Sửa lỗi CSS bộ máy (nút dùng `font ... inherit` không hợp lệ, nền ngăn Thông tin nhanh không tối) và bảng màu Photobooth không đổi màu.
- Chủ dự án: "Các bản cũ xóa đi, xấu lắm, bản gốc của tôi còn đẹp hơn". Xoá tiếp `album-nhac`, `an-ban-kho-lon`, `so-tay-nien-lich`, `the-len-may-bay`, `to-hong` và hai bản thử cũ; còn `hy-khoi`, `thap-ly`, `gio-lanh`, `photobooth` (giữ vì vừa dựng lại bìa, chờ chủ dự án xem).
- "Bản gốc" của dự án là thiệp tĩnh đầu tiên, còn trong lịch sử git ở commit `dc57ac7`.
- Xoá `photobooth`. Còn ba mẫu: `hy-khoi`, `thap-ly`, `gio-lanh`. Bài học: tránh chủ đề đóng vai (góc chụp, vé, đĩa nhạc) và hiệu ứng làm màu như đếm 3-2-1, nháy flash.
- Chủ dự án: "Push, tất cả mẫu". Đã đẩy, rồi ba subagent dựng nốt `khan-voan`, `duong-ruoc-dau`, `vuon-trang`; sáu bản thử đều đã thành mẫu.
- Bộ máy: "Chỉ đường" trong Thông tin nhanh lọc theo nhóm khách.
- Đã tạo dự án Supabase `sayhello` và chạy migration; kiểm tra quyền đạt, không có cảnh báo bảo mật hay hiệu năng. Tên file migration đổi theo số phiên bản trên Supabase.
- Chủ dự án: sáu mẫu "xấu", cần cảnh mở thiệp cho mọi mẫu, hiệu ứng lướt phải chạy lại mỗi lần. Đã làm lại Hỷ Khối, Tháp Ly, Khăn Voan, Giờ Lành; nâng Vườn Trắng, Đường Rước Dâu; bộ máy có `reveal()`. Thêm mẫu thứ 7 `song-hy` (Song Hỷ Gốc: thiệp gốc đầu dự án, ảnh và chữ tự tạo, lưu làm kỷ niệm và để bán).

### 03/12/2026: hai bản thử thành mẫu

- Chủ dự án chọn "Dựng 3 bản thử thành mẫu". Đã xong `mam-qua` (Mâm Quả) và `phong-thu` (Phong Thư, thêm mừng cưới và sổ lời chúc theo cùng phong cách). Bản thử vẫn giữ trong `prototypes/`.
- Đã xong nốt `dam-sen` (Đầm Sen, thêm mừng cưới và sổ lời chúc); tiêu đề đổi sang lời thiệp thường. Đoá sen WebGL chỉ chạy trên máy có card đồ hoạ; máy vẽ bằng phần mềm hoặc mất ngữ cảnh thì hiện tranh sen.
- Migration nhận hồi âm riêng và xoá thiệp đã áp lên Supabase (chủ dự án duyệt).

### 03/12/2026: đổi tông Đầm Sen, thêm tương tác lướt

- Chủ dự án: hoa sen đẹp nhưng không thích tông tím (thiệp cưới Việt ít dùng) và không thích khung bo kiểu bông sen. Đầm Sen bỏ tông tím; khung ảnh còn vòm tròn, tròn và chữ nhật, bỏ hoa đính ở khung.
- Chủ dự án: mẫu mới rất ổn; muốn thêm chuyển động tương tác khi lướt qua vật thể. Bộ máy có `stir()`; đã gắn cho `dam-sen`, `mam-qua`, `phong-thu`.
- Chủ dự án chê bản đầu rối: "hiệu ứng lướt qua tinh tế thôi, cái nào cần thiết, chứ không phải spam". Đã giảm biên độ, bỏ hạt theo đường lướt và rung khi cuộn, bớt hạt nền ở Đầm Sen. Bản màu đỏ của Đầm Sen cũng bị chê ("nhìn như sông máu"). Chốt: mặc định `som-mai` (trời nước xanh ngọc nhạt), phụ `giay-nga`, `dem-luc`; không dùng đỏ làm nền cảnh. Thay luôn bảng tím: Mâm Quả `luc-tram`, Phong Thư `nau-tram`.
- Đoá sen 3D không chạy trên WebGL phần mềm (SwiftShader, llvmpipe) vì mỗi khung mất vài trăm ms.

### 03/12/2026: gửi thiệp cho khách

- Chủ dự án giao mục tiêu "ok triển khai" sau đề xuất làm link riêng, QR và ảnh xem trước Zalo.
- Trang `/quan-ly/<slug>/` có mục "Gửi thiệp cho khách": link chung, link riêng theo tên (`?k=`), mã QR dựng tại trình duyệt (`qrcode-generator`), chép lời mời. Danh sách tên chỉ lưu ở `localStorage`.
- Thiệp công khai có `og:image` tại `/t/<slug>/anh/` (1200×630, tên cặp đôi, ngày, nơi tổ chức), phông Be Vietnam Pro (OFL) ở `apps/web/assets/fonts/`. Chưa thử xem trước trên Zalo thật.
- Còn đề xuất chưa làm: kéo tay để mở thiệp ở mẫu cũ, thêm bảng sáng cho Giờ Lành và Đường Rước Dâu, cặp đôi tự tải ảnh, thiệp báo hỷ, mẫu tông sáng mới. Ảnh bìa trang chủ của ba mẫu mới và `test:e2e` chưa chạy.

### 04/12/2026: hiệu ứng chạm cho mọi thiệp, làm lại Đầm Sen

- Chủ dự án: thiệp nào cũng cần hiệu ứng lướt theo chuột và click; để bật tắt được, có thể coi là tuỳ chọn tính giá.
- Chủ dự án chê hiệu ứng đung đưa là "phèn" (đã gỡ `stir`), chê màn mở và mảng sen của Đầm Sen; tông xanh ngọc được chấp nhận; muốn giữ cánh sen bay theo chuột và click.
- Bộ máy có `touchFx` chạy cho mọi mẫu; cặp đôi tắt ở trình sửa thiệp (`content.effects: false`). Chưa có gói giá hay thanh toán.

### 04/12/2026: soát lại ba mẫu mới

- Chạy đủ E2E lần đầu cho Đầm Sen, Mâm Quả, Phong Thư. Sửa hai lỗi thật: tên buổi "Tiệc cưới" ở Đầm Sen (bảng sáng) gần như vô hình, chữ "cùng" ở Phong Thư tương phản thấp.
- Bộ E2E đợi hiệu ứng vào xong (tối đa 5 giây) rồi mới chấm nút. Nút "Gửi xác nhận" ở ba mẫu này cần 1–2,5 giây để đứng đúng chỗ.
- Chụp ảnh bìa trang chủ còn thiếu cho ba mẫu. Kết quả: E2E 205/205, smoke 10/10 mẫu.
- Máy cần Node 20 trở lên (nvm đang chọn 14.21.3 thì mọi lệnh npm đều lỗi).

### 04/12/2026: đồng bộ chuyển động mẫu cũ, bật tắt hiệu ứng

- Chủ dự án: web mẫu nên cứ dùng ảnh minh hoạ (không làm tải ảnh); bảy mẫu cũ cần chuyển động đồng bộ với Đầm Sen, Mâm Quả, Phong Thư; đồng ý kéo tay mở thiệp; đề nghị hạt rơi và hiệu ứng chạm bật tắt được.
- Bộ máy có `perform()`, `dragOpen()`, `parallax()`. Bảy mẫu cũ mỗi mẫu một bộ chuyển động riêng cho tiêu đề, lịch, đếm ngược, phiếu hồi âm, lúc gửi xong và bìa.
- Nút ✦ trên thiệp cho khách bật tắt hạt rơi và hiệu ứng chạm; công tắc của cặp đôi nay tắt cả hạt rơi (trước chỉ tắt hiệu ứng chạm).
- Chờ chủ dự án chọn: mẫu mới hoặc thiệp báo hỷ, và cách tính giá.

### 04/12/2026: thiệp báo hỷ, chốt cách tính giá

- Chủ dự án: "tiếp tục triển khai"; giá tính theo từng thiệp, không chia gói, bật tắt hiệu ứng chỉ là tuỳ chọn; cho dùng subagent để đẩy nhanh.
- Mười mẫu có thiệp báo hỷ (`/demo/<mẫu>/bao-hy/`, `/t/<slug>/bao-hy/`): giữ bìa, cảnh mở và hình của mẫu, đổi lời mời thành lời báo tin, chỉ ghi lễ thành hôn, còn sổ lời chúc. Trang quản lý có link và nút chép lời báo hỷ.
- Chờ chủ dự án: con số giá mỗi thiệp, cách thu tiền; mẫu tông sáng mới.

## 04/12/2026: mẫu thứ 11, Đèn Kéo Quân

- Mẫu mới `den-keo-quan` (bảng màu `dem-ram`, `son-then`, `giay-nga`): vuốt ngang cho đèn quay, nến sáng rồi thiệp hiện; có nút bỏ qua, bản nhẹ đứng yên, có thiệp báo hỷ.
- Tranh trong `art/` vẽ bằng `tools/ve.mjs`; `sync-engine.mjs` không chép `tools/` ra web.
- Đã sửa tiêu đề bị ẩn trên màn rộng ở Thắp Lý và Đường Rước Dâu (`reveal.js`).
- Còn dở trong `packages/themes-wip/`: Sơn Mài, Thiệp Nổi.

## 04/12/2026: mẫu thứ 12, Sơn Mài

- Mẫu mới `son-mai` (`then-vang`, `son-do`, `canh-gian`): mài mặt sơn để tranh hạc sen hiện dần; có nút bỏ qua, bản nhẹ hiện sẵn tranh, có thiệp báo hỷ.
- Còn dở trong `packages/themes-wip/`: Thiệp Nổi.

## 04/12/2026: mẫu thứ 13, Thiệp Nổi

- Mẫu mới `thiep-noi` (`nang-mai`, `hong-gach`, `troi-trong`): tông sáng, kéo mép bìa để mở cuốn sách giấy nổi; có nút bỏ qua, có thiệp báo hỷ.
- Ba mẫu mới (Đèn Kéo Quân, Sơn Mài, Thiệp Nổi) đã vào bộ chính; chưa thử trên điện thoại thật. Chờ chủ dự án xem và góp ý.
- Form tạo thiệp tự điền ngày âm lịch theo ngày dương (`packages/engine/src/lunar.js`); dòng người dùng tự gõ thì giữ nguyên.
- Trang khách của thiệp: đánh dấu khách đã hồi âm (ghép theo tên), lọc khách chưa hồi âm kèm nút chép lời nhắc, in tờ mã QR theo danh sách đang xem.
- Sửa lỗi do soát mã và soát hình: máy yếu không còn bị ẩn nội dung; bìa ba mẫu mới dùng được khi xoay ngang; mảng sơn che ngày không chặn cuộn; thiệp chỉ có lễ vu quy thì ghi "lễ vu quy"; trang khách không mời chép link báo hỷ khi thiệp chưa có buổi lễ.
