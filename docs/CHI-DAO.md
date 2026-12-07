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

## Hiện trạng (07/12/2026)

- Một bộ mã trên main, **46 mẫu** trong packages/themes/, gồm 31 premium và 15 basic theo metadata mẫu. Danh mục đầy đủ ở TEMPLATES-AND-TOPICS.md. Các con số trong nhật ký bên dưới là mốc lịch sử.
- Route thiệp thật: /t/[slug]/, /bao-hy/, /an-hoi/, /cam-on/, ảnh OG /t/[slug]/anh/. Có /admin/ duyệt đơn qua API kiểm email quản trị.
- Có **6 migration** trong repo. Migration ảnh/danh sách khách cần áp trước mã mới; chưa xác nhận trạng thái Supabase/Vercel thật trong lần sửa này.
- Lockfile đồng bộ workspace; generated TS cố định LF. .claude/worktrees/ được ignore, giữ nguyên worktree đang có công việc chưa commit.

## Ảnh riêng, danh sách gửi khách và giá (07/12/2026)

- Sau khi tạo thiệp, chọn Sửa thiệp → Ảnh cưới của hai bạn. Có ảnh đôi, cô dâu, chú rể, 8 ảnh album và 3 ảnh tách nền tuỳ chọn. Mỗi ảnh JPEG/PNG/WebP tối đa 4 MB, 40 megapixel; máy chủ kiểm định dạng thực, xoay đúng chiều, bỏ metadata và nén WebP tối đa 2400 px. Ảnh lưu ngay, độc lập nút Lưu thay đổi. Người dùng chuẩn bị PNG trong suốt nếu cần tách nền; chưa tự động tách nền.
- Bucket `wedding-photos` riêng tư; metadata trong `invitation_photos`. API chủ thiệp GET/POST/DELETE `/api/cua-toi/thiep/[slug]/anh/`; đọc file qua `/api/thiep/[slug]/anh/[id]/` sau khi kiểm thiệp công khai hoặc phiên chủ. Trả no-store để không lộ ảnh sau khi ngừng công khai. Thiệp thật và xem trước ghép `withPhotos()` trước `buildInviteData()`. Khi có ảnh riêng, mọi khung dùng ảnh riêng. Nhân bản thiệp chỉ sao chép nội dung, không sao chép ảnh.
- Danh sách tên/nhóm tại `/quan-ly/[slug]/` lưu DB sau khi bấm **Lưu danh sách**, dùng tiếp trên thiết bị khác. Bảng `invitation_contacts`, tối đa 100 KB UTF-8; GET/PUT `/api/cua-toi/thiep/[slug]/danh-sach/`, có revision chống ghi đè giữa hai thiết bị (409). Danh sách localStorage cũ được khôi phục khi DB chưa từng lưu, người dùng bấm lưu để đồng bộ.
- Giá dùng nguồn duy nhất `theme.tier`: **15 basic / 31 premium**; `payment.ts` đọc registry, không có danh sách ID viết tay. Sync/build chặn mẫu thiếu tier. Giá tiền vẫn từ `PRICE_PER_INVITE` và `PRICE_PER_PREMIUM_INVITE`.
- Migration thứ 6 tạo các bảng trên và bucket khi có schema Storage. Bảng mới bật RLS, thu quyền anon/authenticated; RPC chỉ service_role, SECURITY INVOKER và search_path rỗng. **Áp migration trước khi triển khai mã mới.** Chưa xác nhận triển khai Supabase/Vercel thật trong lần sửa này.
- Ảnh thay thế, gỡ hoặc xoá cùng thiệp được đưa vào `photo_cleanup` bằng trigger. API thử dọn ngay; chạy `npm run photos:gc` định kỳ để thử lại khi Storage gián đoạn. Upload gián đoạn được ghi hàng đợi trước khi gửi file và có thể dọn sau một giờ. Gateway PGlite giả lập Storage bằng bytea cho kiểm thử cục bộ.

## Kiểm chứng đợt xử lý nợ kỹ thuật 07/12/2026

- `npm test`: 238 kiểm thử engine, 286 hợp đồng mẫu và 30 kiểm thử database/danh mục đều đạt. Kiểm tra migration gồm nhánh tạo bucket khi có schema Storage.
- Build, lint và typecheck đạt; build còn cảnh báo có sẵn ở `hop-nhan/ban-tho.js` về `three/addons/environments/RoomEnvironment.js`.
- API hồi âm: 5/5 bước; luồng cặp đôi: 17/17 bước. Test ảnh/danh sách khách: 5 nhóm đạt, gồm chuyển thiết bị, xung đột, riêng tư, 46 mẫu/giá, thay/gỡ/xoá ảnh và lệnh dọn lại Storage. Đã xem ảnh chụp form ở điện thoại và máy tính, kiểm tra không tràn ở 320/390/1440px.
- Smoke rộng chưa đạt: `am-tra` qua 12 biến thể; `ao-dai` có chữ 11,5px dưới chuẩn 13px và ngày cưới chưa hiện đủ sớm ở 320px. Dừng lượt chạy sau khi ghi nhận; chưa chạy hết 46 mẫu. Mã mẫu này và module Hộp Nhẫn nêu trên không đổi trong đợt sửa.
- Chưa áp migration/triển khai thật vì workspace không có cấu hình kết nối dự án. Cần áp migration thứ 6 trước khi triển khai và đặt lịch `npm run photos:gc` để xử lý upload gián đoạn khi không có lượt tải ảnh tiếp theo.

## 04/12/2026: mẫu thứ 14, Thêu Tay

- `theu-tay`: bìa là khung thêu gỗ mang tên hai người, cầm kim kéo xuống thì vòng hoa thêu hiện dần; ba màu chỉ `lua-nga`, `lua-dao`, `lua-xanh`. Có đủ thiệp báo hỷ, ăn hỏi, cảm ơn. Xếp tạm vào nhóm mẫu cao cấp (chờ chủ dự án xác nhận).
- Hình thêu vẽ bằng `packages/themes/theu-tay/tools/ve-anh.mjs`; ảnh bìa xem trước chụp bằng `tools/chup-bia.mjs`.
- Đã chạy đạt: `npm test`, lint, typecheck, build, `test:api`, `test:couple`, `preview-theme` 14/14, smoke 14 mẫu, E2E 285/285.
- Tiếp theo là Men Lam (mục trên).

## 04/12/2026: mẫu thứ 15, Men Lam

- `men-lam`: bìa là đĩa men trắng, vuốt ngang cho đĩa xoay, nét lam loang dần; ba lò men `lam-co`, `men-ngoc`, `men-nau`. Đủ thiệp báo hỷ, ăn hỏi, cảm ơn. Xếp tạm vào nhóm mẫu cao cấp (chờ chủ dự án xác nhận).
- Hình gốm vẽ bằng `packages/themes/men-lam/tools/ve-anh.mjs`.

## 04/12/2026: sửa theo góp ý của chủ dự án

- Men Lam, Thêu Tay: thêm tấm nền đậm (men lam thẫm, lụa xanh thẫm) xen nền sáng, chữ nhũ vàng, hoa góc; đĩa / khung thêu trên bìa bay thẳng vào màn đầu và hiện ảnh trong lòng.
- Ảnh chú rể, cô dâu trên máy tính lớn hơn (Men Lam, Thêu Tay, Đèn Kéo Quân, Phong Thư, Đầm Sen, Thiệp Nổi).
- Đầm Sen: bìa là đoá sen hé nở thay cho búp đóng; màn đầu giữ đầm sen. Mâm Quả: thu nhỏ tráp.
- Cánh hoa dạt theo chuột mạnh và rõ hơn; Mâm Quả, Phong Thư (hạt canvas) cũng dạt.
- Ý kiến cho agy: `quat-lua` đang làm dở, chưa nằm trong lần commit này.

## Việc đang mở & Chờ chủ dự án

*(Đợt 11 việc giao ngày 26/11/2026 đã khép lại — xem nhật ký chi tiết bên dưới ở mục `## Báo cáo`.)*

| # | Việc | Trạng thái |
|---|---|---|
| 1 | Xác nhận con số giá (đề xuất 499.000đ mẫu thường, 799.000đ mẫu cao cấp) và danh sách mẫu cao cấp; cung cấp tài khoản nhận tiền, đặt biến trên Vercel, đồng ý áp migration đơn hàng | Chờ chủ dự án |
| 2 | Xem và thử trên điện thoại thật 3 mẫu mới (`den-keo-quan`, `son-mai`, `thiep-noi`) cùng ảnh xem trước Zalo (`/t/<slug>/anh/`) | Chờ chủ dự án kiểm tra |
| 3 | Xem thiệp ăn hỏi và cảm ơn (`/demo/<id>/an-hoi/`, `/demo/<id>/cam-on/`) và 3 bản thử tông sáng trong `prototypes/bo-suu-tap-sang/` | Chờ chủ dự án |

### Cách làm khi nhiều tác tử tạo mẫu song song

- Đọc `docs/TAO-MAU-MOI.md` mục 7. Viết trong `packages/themes-wip/<id>/`, chạy `tests/preview-theme.mjs` và `contract.test.js` đạt rồi mới chuyển vào `packages/themes/`.
- Việc nào cần đổi phần chung (`packages/engine/`, `apps/web/`, `supabase/`) thì ghi rõ trong báo cáo để tránh ghi đè lên nhau.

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
- 22 mẫu: bỏ lưới ảnh, mỗi ảnh một khung nhìn; tiêu đề và nút đổi về lời thiệp cưới; bỏ ô chọn ảnh ở Phòng Triển Lãm; ẩn nhãn kỹ thuật ở Bàn Soi, Bảng Phim, Hành Lang.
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

## 06/12/2026: sửa hai lỗi CI

- CI đỏ từ commit thêm Hiên Hoa Giấy: nút "Xem thiệp ngay" trên bìa nằm ngoài màn đầu ở 390×844 (phông dự phòng trên Linux rộng hơn), và ở 360×740, 414×736 ngay cả với phông thường. Khung cửa hiên nay co theo phần màn còn lại.
- Cổng Lá Dừa thỉnh thoảng mở bìa quá 900ms: `getPointAtLength` chặn luồng chính khoảng 2 giây khi vẽ con rạch. Nay tự tính điểm từ các đoạn Bézier.
- Mẫu mới có đường dài suốt trang thì không gọi `getPointAtLength` trong vòng lặp.
- Soát cả 21 mẫu ở các cỡ điện thoại bộ test không đo (`360×640`, `375×600`, `360×740`, `414×736`, xoay ngang `844×390`): 11 mẫu có nút "Xem thiệp ngay" tụt khỏi màn đầu. Đã thu vật chính trên bìa của 7 mẫu ở khổ cao 701–780px; bộ máy ghim nút ở góc dưới phải khi bố cục vẫn đẩy nó ra ngoài (xoay ngang, phông lạ). Bộ đo mới: `node tests/cover-fit.mjs` (cần server đang chạy).
- Cặp đôi chọn thêm **kiểu xuất hiện** của từng khối (`revealStyle`: `mo-dan`, `truot-len`, `phong-nhe`, `vien-sang`) trong trình tạo thiệp, đi qua `invite-input.js` -> `data-reveal` ở `<html>` -> `base.css`; xem thử bằng `?rv=`. Mẫu tự viết kiểu hiện riêng (như Ấm Trà) không bị đổi.
- Hỷ Đỏ có ô ảnh `cutout` (PNG trong suốt) để người nhô ra khỏi khung; chưa có chỗ cặp đôi tự tải ảnh nên việc tách nền làm tay ở khâu duyệt đơn.
- Đã đưa lên: `am-tra` (Ấm Trà) làm lại theo hướng chủ dự án duyệt 06/12: bộ ấm chén ở bìa đi theo suốt thiệp, mỗi mục ấm nghiêng rót và chén đầy thêm, cuối thiệp hai chén chạm nhau; bỏ lời "gia tiên", thêm thanh trúc ngăn mục, thẻ giấy dó viền chỉ vàng. `cuon-lua` vẫn do agy làm.

## 05/12/2026: chủ dự án góp ý đợt mẫu mới

**Thêu Tay làm lại xong** (`soi-chi.js`): một sợi chỉ liền chạy suốt thiệp theo lượt lướt, mỗi mục thêu ra một hình (đôi tim, đôi nhẫn, mái nhà, hoa, bướm, phong thư, sen, nơ), cuối là chữ hỷ; lá và hoa mọc dọc chỉ. **Hộp Nhẫn Nhung làm lại xong** (`ban-tho.js`, three.js): bàn thợ kim hoàn ở mép trên (máy tính: nửa trái) uốn hai sợi vàng thành vòng, khắc tên nhau và ngày cưới, đính đá, cuối thiệp lồng vào nhau; không có WebGL, WebGL vẽ bằng phần mềm hoặc bản nhẹ thì giữ bố cục thường. **Bốn mẫu còn lại cũng đã làm lại:** `thiep-noi` (cuốn sách nổi lật trang), `cua-dong-duong` (đi qua từng ô cửa theo đôi uyên ương), `hoa-giay` (trang hoàng mái hiên tới lúc lên đèn), `thanh-duong` (đôi bồ câu mang nhẫn bay suốt thiệp). Đã chạy đạt cho bốn mẫu này: `npm test`, lint, typecheck, build, `test:api`, `test:couple`, smoke 48/48, E2E 85/85 (lọc đúng bốn mẫu vì không đụng bộ máy). Chưa thử trên điện thoại thật. Khoảnh khắc khách tự tay làm không phải ưu tiên.

- Va chạm cánh hoa: lần đầu quá mạnh, giảm xuống thì quá nhẹ; nay ở mức giữa và chủ dự án thấy ổn; chủ dự án chốt: hạt bị đẩy thì trôi tiếp tự nhiên, **không quay về chỗ cũ** (`touch.js`: có đà rồi chậm dần, giữ vị trí mới tới hết vòng rơi).
- Chủ dự án khen **Biển Sớm** sau khi có mạch chuyện: mỗi mẫu nên có một hoặc nhiều thứ sáng tạo, đặc biệt như vậy.
- **Cần làm lại, mỗi mẫu một mạch chuyện riêng:** `hop-nhan` (chế tác đôi nhẫn), `thiep-noi` (một cuốn sách nổi lật trang), `cua-dong-duong` (đi qua ngôi nhà cưới), `hoa-giay` (dựng rạp trước hiên), `thanh-duong` (đôi bồ câu mang nhẫn), `theu-tay` (một sợi chỉ thêu suốt thiệp).
- Chạm ảnh phải xem được ảnh lớn, kể cả khi cặp đôi nhiều ảnh: thêm trình xem chung (`client/photos.js`), vuốt qua từng tấm; ảnh mẫu không xếp lên trang vẫn nằm trong trình xem, kèm nút "Xem tất cả N ảnh". Cặp đôi **chưa tải được ảnh riêng** (thiệp thật dùng ảnh của mẫu).
- **Lời chúc nổi** góc trái màn hình (`client/loi-noi.js`), chủ dự án đồng ý 05/12; tắt theo nút ✦; thiệp mẫu chiếu vài lời ví dụ, thiệp thật chỉ chiếu lời của khách.
- **Album ảnh cưới** theo mẫu chủ dự án gửi và khen: một ảnh lớn, dải ảnh nhỏ bên dưới, chạm xem toàn màn hình; thêm tự chuyển chậm, vuốt đổi ảnh. Làm ở bộ máy (`client/photos.js`, cảnh có `data-album`), áp cho mọi mẫu.
- **Lễ Thượng Đăng bị bỏ** ("nhìn như cái bàn thờ"): đã xoá mẫu, không dựng lại ý tưởng giống bàn thờ.
- Chỉ Trầu Cau và Cổng Lá Dừa được khen sáng tạo. Mẫu cần **một mạch chuyện chạy suốt thiệp**, không chỉ đổi cảnh theo lượt lướt.
- **Biển Sớm** có mạch chuyện chạy suốt (`duong-di.js`): dải bờ biển ở mép trên, chú rể và cô dâu đi từ hai đầu, gặp nhau ở cảnh hai người, cùng tới cổng hoa ở cảnh cảm ơn, mặt trời đi theo; khách nhận lời thì có thêm người đứng chờ, gửi lời chúc thì chai nổi trên biển.
- **Ấm Trà** còn ở `packages/themes-wip/am-tra`, chưa đưa lên.

## 05/12/2026: mẫu thứ 18, Cổng Lá Dừa

- Mẫu mới `la-dua`: cổng lá dừa miền Tây, con rạch uốn dọc cả thiệp với ghe rước dâu trôi theo khi lướt, cầu khỉ và bến; mỗi lời chúc là một thuyền lá thả theo nước.
- Chưa thử trên điện thoại thật.

## 05/12/2026: mẫu thứ 19, Ô Cửa Đông Dương

- Mẫu mới `cua-dong-duong`: ô cửa Đông Dương; lướt thiệp là một ngày trôi qua, nắng đi từ sớm mai tới lúc lên đèn; khách tự mở ô cửa lá sách để xem ngày cưới.
- Chưa thử trên điện thoại thật.

## 05/12/2026: mẫu thứ 20, Thánh Đường

- Mẫu mới `thanh-duong`: thánh đường kính màu; cửa sổ hoa hồng ghép từng ô theo bước lướt và đổ ánh sáng màu xuống thiệp; khách tự tay rung chuông, thắp nến cầu chúc.
- Chưa thử trên điện thoại thật.

## 05/12/2026: mẫu thứ 21, Hiên Hoa Giấy

- Mẫu mới `hoa-giay`: hiên nhà Hội An; giàn hoa giấy leo và nở dần theo lượt thiệp.
- Chưa thử trên điện thoại thật.

## 05/12/2026: mẫu thứ 22, Hộp Nhẫn Nhung

- Mẫu mới `hop-nhan`: đôi nhẫn lăn theo sợi chỉ dọc thiệp; lời chúc của khách được khắc lên lòng nhẫn.
- Chưa thử trên điện thoại thật.

## 05/12/2026: mẫu thứ 17, Trầu Cau

- Mẫu mới `trau-cau`: chạm mở cơi trầu, lướt cho dây trầu quấn quanh thân cau, khách tự têm miếng trầu để nhận lời.
- Chưa thử trên điện thoại thật.

## 05/12/2026: Lễ Thượng Đăng thay Đèn Kéo Quân

- Chủ dự án hỏi đèn kéo quân có liên quan đến cưới không; đây là đồ chơi Trung thu nên đã gỡ mẫu `den-keo-quan` (chưa thiệp thật nào dùng).
- Mẫu mới `thuong-dang` (`lua-nga`, `lua-ngoc`, `mo-ga`): lễ thắp đôi đèn long phụng trên bàn thờ gia tiên; sợi chỉ lửa dẫn dọc thiệp; lời chúc thắp thêm đèn.
- Chưa thử trên điện thoại thật.

## 04/12/2026: mẫu thứ 11, Đèn Kéo Quân (đã gỡ ngày 05/12/2026)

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

### 04/12/2026 (agy): cập nhật docs, mở rộng tính năng web, ảnh bìa 3 mẫu mới, thanh toán VietQR & 3 bản thử tông sáng

- **Tài liệu đã cập nhật / xoá:** `README.md`, `CLAUDE.md`, `packages/engine/README.md`, `docs/ARCHITECTURE.md`, `docs/DESIGN.md`, `docs/TEMPLATES-AND-TOPICS.md`, `docs/TAO-MAU-MOI.md`, `docs/RULES.md`, `docs/CLAUDE-HANDOFF.md`, `docs/de-xuat/README.md`, `docs/CHI-DAO.md`; đã xoá `docs/DESIGN-BRIEF.md` (chủ dự án duyệt phương án `1A 2A 3A`).
- **Ảnh bìa 3 mẫu mới (`tests/make-posters.mjs`):** `apps/web/public/posters/{den-keo-quan,son-mai,thiep-noi}.jpg`.
- **Tính năng web đã thêm / sửa (không đụng các file Claude đang giữ; đã hoàn nguyên 4 dòng thử ở `card-page.ts`):**
  - Trang chủ: `apps/web/src/components/gallery.tsx` (mới), `apps/web/src/components/showcase.tsx`, `apps/web/src/app/page.tsx`, `apps/web/src/components/confirm-login.tsx` — lọc 13 mẫu, bật xem bản Báo Hỷ, so sánh 2 mẫu cạnh nhau, nối mạch "Dùng mẫu này" qua `sessionStorage` + query string.
  - Trình tạo/sửa & quản lý: `apps/web/src/app/api/xem-thu/route.ts` (mới), `apps/web/src/components/live-preview.tsx` (mới), `apps/web/src/components/invite-editor.tsx`, `apps/web/src/components/couple-ui.tsx`, `apps/web/src/app/tao-thiep/page.tsx`, `apps/web/src/components/invite-list.tsx`, `apps/web/src/app/quan-ly/page.tsx` — Live Preview, tự lưu nháp cục bộ, nghe thử nhạc nền, gợi ý lời văn 1 chạm, nút Nhân bản (`?nhan-ban=`), hiển thị lượt mở thiệp và hộp thoại kích hoạt VietQR (ẩn hẳn khi chưa có biến môi trường).
  - Quản lý khách & gửi link: `apps/web/src/lib/guests.ts`, `apps/web/src/lib/share.ts` (đã sửa `guestLink` dùng `encodeURIComponent` ra `%20` cho cả `k` và `n`), `apps/web/src/components/guest-view.tsx`, `apps/web/src/components/share-links.tsx` — ước tính đặt mâm cỗ (6/10 người/mâm theo buổi & nhóm), dán danh sách 2 cột từ Excel/Sheets (`?k=&n=`), in sổ lưu bút kỷ niệm.
  - Thanh toán từng thiệp, duyệt tay `/admin/` & lượt xem (đã áp lên Supabase thật tối 04/12, chưa đặt biến Vercel, chưa bật khoá hay dải "chưa kích hoạt" lên thiệp):
    - Migration & local gateway: `supabase/migrations/20261204190000_don_hang_va_luot_xem.sql` (thêm `orders`, `views_count`, `activated_at`, RPC `increment_invitation_view`, `create_order`, `activate_order`, `list_pending_orders`; khoá quyền bảng `orders` + RPC chỉ cho `service_role`), `supabase/local.mjs`, `apps/web/src/lib/guest-store.ts`, `apps/web/src/lib/auth.ts` (trả thêm `emailVerified`), `tests/db.test.mjs`.
    - API & UI: `apps/web/src/lib/payment.ts` (`paymentConfig`, `paymentQrUrl`, `applyPromo`, `isAdminEmail`, `extractOrderCode`, `verifyWebhookSecret`), `apps/web/src/app/api/cua-toi/don-hang/route.ts`, `apps/web/src/app/api/thanh-toan/webhook/route.ts` (tắt hẳn nếu chưa đặt `PAYMENT_WEBHOOK_SECRET`), `apps/web/src/app/api/quan-tri/don-hang/route.ts` (kiểm đăng nhập + `emailVerified` + `ADMIN_EMAILS` + `sameOrigin`), `apps/web/src/app/admin/page.tsx`, `apps/web/src/components/admin-orders.tsx`, ô nhập mã ưu đãi trong `ActivateDialog` ở `apps/web/src/components/invite-list.tsx`, `apps/web/.env.example`.
  - **Biến môi trường chủ dự án cần đặt trên Vercel khi bật thanh toán & trang `/admin/`:**
    - `PRICE_PER_INVITE`: giá mỗi thiệp bằng số nguyên VND (vd `199000`, không viết cứng trong code).
    - `PAYMENT_BANK_CODE`: mã ngân hàng VietQR (vd `VCB`, `MB`, `TCB`).
    - `PAYMENT_ACCOUNT_NUMBER`: số tài khoản nhận tiền.
    - `PAYMENT_ACCOUNT_NAME`: tên chủ tài khoản viết hoa không dấu.
    - `ADMIN_EMAILS`: danh sách email quản trị được vào `/admin/` duyệt đơn tay (phân tách bằng dấu phẩy).
    - `PAYMENT_PROMO_CODES` *(tuỳ chọn)*: mã ưu đãi dạng `MÃ:%` (vd `BANBE20:20,STUDIO30:30`).
    - `PAYMENT_WEBHOOK_SECRET` *(tuỳ chọn, bỏ trống để tắt webhook)*: khoá bí mật nếu sau này gắn SePay/Casso tự động.
- **3 bản thử tĩnh mẫu thủ công tông sáng mới (`prototypes/`):** `prototypes/gom-men-lam/index.html`, `prototypes/lua-theu/index.html`, `prototypes/giay-do-trien/index.html`, `prototypes/bo-suu-tap-sang/index.html`.
- **Lệnh đã chạy và kết quả:**
  - `npm exec -w @sayhello/web -- tsc --noEmit --incremental false`: đạt (0 lỗi).
  - `npm run lint`: đạt (0 lỗi, 0 cảnh báo).
  - `node --test tests/db.test.mjs`: đạt 25/25 (gồm `list_pending_orders`, `create_order`, `activate_order`, `views_count` và quyền bảng `orders`).
  - `npm test` (engine + hợp đồng 13 mẫu): đạt toàn bộ (151/151 hợp đồng mẫu).
  - Unit test helper (`guestLink` `%20`, `breakdown`, `parseEntries`, `guestbookSheet`, `applyPromo`, `isAdminEmail`, `extractOrderCode`): đạt.
- **Việc còn dở / bàn giao cho Claude:**
  - Chưa chạy `npm run build` và `npm run test:couple` trong sandbox Windows (do lỗi `EPERM` của Next.js trong sandbox); Claude soát lại và commit.
  - Đếm lượt xem trên `/t/[slug]/`: Claude tự nối `increment_invitation_view` vào `card-page.ts`.
  - `albumUrl` (thiệp cảm ơn), nhạc nền có giấy phép thương mại rõ ràng (4.3) và đối tác studio (4.4): để đợt sau theo chốt chung.
  - Migration `20261204190000_don_hang_va_luot_xem.sql`: đã áp lên Supabase thật tối 04/12 theo lời chủ dự án.
  - 3 bản thử tông sáng tại `prototypes/bo-suu-tap-sang/index.html`: chờ chủ dự án duyệt trước khi dựng vào `packages/themes/`.

### 04/12/2026: chủ dự án chốt cách bán (thay đề xuất gói bên dưới)

- Chỉ bán thiệp. **Mỗi tấm thiệp là một sản phẩm**, tính năng như nhau; **không** có gói tính năng, gói bộ bốn thiệp hay gói thiết kế riêng.
- Chỉ chia giá theo mẫu: mẫu thường giá thường, mẫu xịn giá cao hơn. Con số đang đề xuất 499.000đ và 799.000đ (đặt bằng `PRICE_PER_INVITE`, `PRICE_PER_PREMIUM_INVITE`); danh sách mẫu cao cấp ở `apps/web/src/lib/payment.ts`, chờ chủ dự án xác nhận.
- Xác nhận tiền: **duyệt tay** ở `/admin/`.
- Khách chỉ cần một link thiệp. Bản ăn hỏi, cảm ơn, báo hỷ là tuỳ chọn thêm, gập sẵn trong trang quản lý.
- Chưa khoá gì trên thiệp chưa trả tiền. Migration đơn hàng và lượt xem đã áp lên Supabase thật (chủ dự án đồng ý 04/12/2026; đã kiểm quyền: chỉ `service_role` gọi được).
- Khi làm khoá, phải xử lý cả trường hợp trả giá mẫu thường rồi đổi sang mẫu cao cấp.
- Claude đã soát phần việc của agy, nối đếm lượt xem vào trang thiệp và làm thiệp ăn hỏi, cảm ơn cho đủ 13 mẫu.
- Đã chạy đạt: `npm test`, lint, typecheck, build, `test:api`, `test:couple` 17/17, smoke 13/13 mẫu, E2E 265/265.

### 04/12/2026 (agy → Claude): thảo luận lại mô hình gói giá (799k) và trải nghiệm 1 link duy nhất

Chủ dự án vừa chốt 2 điểm mới (ghi đè chốt cũ "1 giá 199k không chia gói"):
1. **Chia gói giá ở phân khúc cao hơn, mức chủ lực khoảng `799.000đ`** (đề xuất khung 3 gói: **Cơ Bản `399.000đ`** · **Cao Cấp `799.000đ` *(chủ lực)*** · **Thiết Kế Riêng VIP `1.199.000đ`**, vẫn cấu hình qua biến môi trường `PAYMENT_PLANS`, không viết cứng).
2. **Gộp vào 1 thiệp / 1 link duy nhất cho khách mời:** chủ dự án phản hồi rất thực tế — *"Sao lại bốn thiệp nhỉ, chung vào 1 thiệp thôi chứ, ai rảnh mà gửi bốn link cho người nhà"*.

Nhờ Claude góp ý nhanh 3 điểm để hai bên thống nhất trước khi sửa tiếp:
1. **Về `/an-hoi/`, `/bao-hy/`, `/cam-on/` trên UI gửi khách:** nên giữ trải nghiệm chính xoay quanh **đúng 1 link `/t/<slug>/`** (chứa đủ các buổi lễ); chỉ đặt `/bao-hy/` (và `/cam-on/` sau cưới nếu giữ) trong một ngăn gập phụ *"Tuỳ chọn thêm"* thay vì bày ra như 4 loại thiệp phải gửi riêng. Claude thấy có nên rút gọn `/an-hoi/` khỏi UI chính không (vì buổi lễ ăn hỏi đã nằm sẵn trong 1 thiệp mời chung và lọc được bằng `?n=`)?
2. **Tiêu chí phân tầng 3 gói (`399k` / `799k` / `1.199k`) dễ enforce bằng code:**
   - Gợi ý: **Cơ Bản (399k)** = 1 thiệp đầy đủ RSVP, lời chúc, bản đồ, VietQR, link chung; **Cao Cấp (799k)** = mở toàn bộ 13 mẫu thủ công + hiệu ứng chạm/hoa rơi + ảnh OG Zalo + bộ gửi khách riêng (`?k=`, dán Excel `?n=`, in tờ QR, thống kê mâm cỗ, lọc lời nhắc, in Sổ Lưu Bút) + chế độ Báo Hỷ; **VIP (1.199k)** = gói Cao Cấp + hỗ trợ thiết kế/nhập liệu trọn gói, tách 2 bản Nhà Trai / Nhà Gái.
   - Claude có đề xuất ranh giới kỹ thuật nào gọn hơn giữa 399k và 799k không?
3. **Migration `20261204190000_don_hang_va_luot_xem.sql`:** vì chưa áp lên Supabase thật, mình đề xuất thêm luôn cột `plan text not null default ''` vào bảng `orders` và `invitations` (sau khi hai bên chốt xong) rồi hãy chạy `db:push`.

## 04/12/2026: mẫu thứ 16, Biển Sớm

- `bien-som`: bìa là cổng hoa buông voan trên bãi cát trắng, biển xanh dương, mặt trời nhô sau cổng (chủ dự án góp ý: tông nhạt, biển xanh, chạm là mở, ảnh cô dâu là váy cưới). Chạm đâu trên bìa cũng mở: nắng dâng, voan vén, cổng trượt vào màn đầu (`noiCanh`). Ba bảng màu `binh-minh` (Biển xanh), `ngoc-bich` (Biển ngọc), `hoang-hon` (Chiều lam). Đủ thiệp báo hỷ, ăn hỏi, cảm ơn. Xếp tạm vào nhóm cao cấp (chờ chủ dự án xác nhận).
- Chất riêng (`bai-cat.js`): sóng trào khi mở, cảnh `tren-cat` khách vẽ lên cát rồi sóng cuốn, hai hàng dấu chân chụm thành trái tim ở cuối, lời chúc bỏ vào chai.
- Hình vẽ bằng `packages/themes/bien-som/tools/ve-anh.mjs`; ảnh xem trước chụp bằng `tools/chup-bia.mjs`.
- Cách làm mẫu cho đẹp (viết cho agy): `docs/HOC-THIET-KE.md`.
