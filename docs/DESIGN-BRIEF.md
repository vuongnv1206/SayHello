# Design Brief · SayHello 3.0 — Định Hướng Thiết Kế Thiệp Cưới Tinh Tế & Hệ Sinh Thái 11 Template Mới

> **01/12/2026:** chủ dự án đã bỏ mọi điều cấm chuyển động và 12 mẫu cũ đã xoá. Các điều cấm chuyển động và đặc tả mẫu đã xoá trong tài liệu này không còn hiệu lực.

> **Mục đích tài liệu:** Tài liệu định hướng kiến trúc, thẩm mỹ, chuyển động và triển khai kỹ thuật dành cho **Claude ở panel bên cạnh** trực tiếp viết code trên kho `D:\MyCode\SayHello` (nhánh `redesign`).
> **Phạm vi đợt nghiên cứu:** Đánh giá hiện trạng các mẫu hiện hành (7 mẫu M1/M2 + gói `photobooth` tiền-M2 đã giữ lại trên đĩa) cùng trang trưng bày `/` (`apps/web/src/app/page.tsx`, trước đây là `/v2/` ở các commit trước) (**R1**), chuẩn hóa hệ quy chiếu chuyển động & kỹ năng thiết kế từ `motionsites.ai`, `higgsfield.ai`, `mcpservers.org/agent-skills` (**R3**), và đặc tả **11 Template mới cùng 44 Topic có cấu trúc khác biệt thực chất** (**R2**).

---

## Phần 0 — Tóm Tắt Điều Hành & Xung Đột Quản Trị Cần Chốt

### 0.1 Mục tiêu cốt lõi
SayHello v2 đã xây dựng xong nền tảng kỹ thuật sạch (`@sayhello/engine` không React, SSR qua `renderDocument()`, tự động quét mẫu qua `apps/web/scripts/sync-engine.mjs`, bộ kiểm thử 4 tầng `tests/e2e/run.mjs`). Tuy nhiên, đối chiếu trực tiếp với `docs/CHI-DAO.md` và mã nguồn thực tế cho thấy:
1. **4 mẫu M2 (`thiep-gap-doi`, `chieu-sau`, `hop-ky-uc`, `song-gia`)** mới đạt mức khác nhau ở nửa trên, còn `topics[]` vẫn chỉ là **đổi bảng màu và font chữ**, bìa mở và nửa dưới vẫn lặp khuôn thẻ bo góc 2 cột.
2. **3 mẫu giữ lại từ M1 (`cuon-phim`, `phong-trien-lam`, `to-hong`)** vẫn mang dấu ấn thế hệ cũ (đồ họa CSS kiểu clip-art, `three-post` nặng, thiếu `moment` và `topics`).
3. **Trang trưng bày `/` (`apps/web/src/app/page.tsx`):** chưa thể hiện được khác biệt cấu trúc giữa các mẫu và chưa nối thẳng tới từng route SSG `/demo/[theme]/[topic]/` (`apps/web/src/app/demo/[theme]/[topic]/route.ts`).

Tài liệu này khóa nguyên tắc **"Tấm thiệp cưới là nhân vật chính" (Card-as-Centerpiece)** và cung cấp bản thiết kế chi tiết cho **11 mẫu** (3 nguyên mẫu lịch sử được nâng tầm + 8 kiến trúc mới hoàn toàn), giúp Claude bắt tay vào code ngay mà không rơi vào lối mòn "một khuôn 520px mặc nhiều áo màu" hay "sân khấu 3D gây chóng mặt".

### 0.2 Hai xung đột quản trị cần chốt trước khi code (Từ `docs/CHI-DAO.md`)

Theo `docs/CHI-DAO.md:3`, khi tài liệu kỹ thuật/chỉ đạo trước đó trái với quyết định của chủ dự án, **phải làm theo chủ dự án** hoặc xử lý bằng giải pháp kỹ thuật thỏa mãn cả hai:

| # | Xung đột phát hiện trên repo | Nguồn mâu thuẫn | Khuyến nghị chốt cho Claude |
|---|---|---|---|
| **1** | **Trạng thái gói `packages/themes/photobooth/`** | `docs/CHI-DAO.md:23,44` ghi nhận **Photobooth đã được chủ dự án duyệt ("tạm ổn")** (`65c554f`), và commit `HEAD` (`b3ebf11`) cùng cây làm việc hiện tại **đã giữ lại toàn bộ 11 tệp trong `packages/themes/photobooth/`** làm mẫu thứ 8 trên `/` (`apps/web/src/lib/themes.generated.ts`). Tuy nhiên, bản trên đĩa hiện vẫn dùng `layout: 'scroll'` (`packages/themes/photobooth/theme.js:32`), **chưa có `test/contract.test.js`** và vẫn mang 5 lỗi tiền-M2 (`.lap-lanh` vô hạn tại `theme.js:70`, `gateMs: 700` tại `theme.js:36`, đếm ngược ~8s tại `theme.js:101-115`, độ trễ hiện ảnh `4.8s` tại `theme.js:149-150`, `qrUrl(a, 'Mung cuoi')` thiếu tên khách tại `theme.js:242`). | **Nâng cấp tại chỗ (`in-place`):** Không cần khôi phục từ lịch sử; trực tiếp nâng cấp `packages/themes/photobooth/` theo đặc tả **Mẫu 01 (`photobooth`)** ở Phần 3 (chuyển sang `folio` / dải ảnh `photo-strip`, sửa triệt để 5 lỗi cũ: mở bìa `<= 450ms`, bỏ `.lap-lanh` vô hạn, thêm `moment` + 4 `topics`, `qrUrl` kèm tên khách, tối ưu ảnh) và bổ sung `test/contract.test.js`. |
| **2** | **Tái sử dụng `assets/anh-minh-hoa/<theme>/` vs. Luật MD5 duy nhất** | `docs/CHI-DAO.md:17,45` chốt **dùng ảnh minh họa mặc định của dự án, không tạo ảnh AI**. Trong cây làm việc hiện tại, 10 bộ ảnh minh họa đã được chuyển từ thư mục lịch sử (commit `b7e0524` / `12e291b`) về **`assets/anh-minh-hoa/<theme>/`** (`ca-phe-phin`, `cuon-phim`, `den-long`, `khoa-tinh`, `khung-theu`, `song-hy`, `thiep-gap`, `thu-tay`, `tin-nhan`, `ve-may-bay`; thư mục `legacy/` đã được gỡ bỏ khỏi cây làm việc). Trong khi đó, `docs/TAO-MAU-MOI.md:123`, `docs/RULES.md:45`, `packages/themes/*/test/contract.test.js` và `tests/e2e/specs/tier1-topics.mjs` cấm trùng MD5 ảnh giữa các thư mục mẫu. | **Dùng `sharp` tái mã hóa từ ảnh thật `assets/anh-minh-hoa/<theme>/`:** Không sinh ảnh AI; thay vào đó chạy script `sharp` (resize đúng tỷ lệ `3:4` / `4:5` / `1:1`, nén JPEG/WebP chất lượng `82`, dải metadata) xuất vào `packages/themes/<id>/images/` (lưu ý `sharp` hiện có sẵn trong `node_modules/` nhưng chưa khai báo ở `package.json`, xem Phần 4.2.3). Ảnh vẫn là bộ ảnh minh họa đã duyệt nhưng có tệp nhị phân và **MD5 duy nhất** cho từng mẫu, đạt 100% kiểm thử E2E. |

> **Ghi chú vệ sinh nhỏ phát hiện khi kiểm tra mã nguồn (`packages/engine/src/voice.js`):** Các khóa `thanksYes`, `thanksWish`, `countdownDone` tại `packages/engine/src/voice.js:12,14,19,35,37,42` vẫn chứa ký tự emoji `❤`, trái với chuẩn không emoji ở `docs/TEMPLATES-AND-TOPICS.md` §4.1. Claude nên làm sạch các chuỗi mặc định này (hoặc ghi đè qua `voiceText` trong các mẫu trang trọng/biên tập) khi vào đợt chỉnh sửa engine.

---

## Phần 1 (R1) — Đánh Giá Hiện Trạng Các Mẫu Hiện Hành & Trang `/` + Định Hướng Thiết Kế Lại

### 1.1 Kiểm điểm đa góc độ các mẫu hiện hành (`packages/themes/`)

#### A. Nhóm 4 mẫu M2 (`thiep-gap-doi`, `chieu-sau`, `hop-ky-uc`, `song-gia`)

| Mẫu | Điểm mạnh cần giữ | Điểm còn đại trà / lặp khuôn cần sửa |
|---|---|---|
| **`thiep-gap-doi`** (`folio` × `unseal-gleam`) | Trên desktop (`>=900px`), cánh trái `.fg-left` ghim `position: sticky` giữ trọn tấm thiệp ép kim + vệt sáng `.fg-foil` (`--gx/--gy`) theo con trỏ rất tinh tế. | **1)** Màn bìa `.fg-jacket` dùng lại đúng khuôn hộp monogram giữa màn hình giống `hop-ky-uc` và `song-gia`. **2)** Trên mobile (`<900px`), toàn bộ bố cục sụp thành **một cột dọc phẳng** với đường kẻ đứt đoạn, làm mất hoàn toàn cảm giác "thiệp gấp hai cánh". **3)** 3 `topics` (`son-mai`, `giay-do`, `lua-nga`) chỉ đổi màu `--sh-*` và font, chưa có khác biệt về đường triện, nếp gấp hay thẻ bìa. **4)** Nửa dưới (`fg-families`, `fg-ev-card`, `fg-rsvp`) lặp lại lưới thẻ bo góc 2 cột giống 3 mẫu còn lại. |
| **`chieu-sau`** (`lookbook` × `optical-push`) | Mẫu đạt chất lượng cao nhất hiện tại: bìa `.cs-gate-shell` chia ảnh/chữ rõ ràng (`1.15fr / 0.85fr`), cơ chế `ctx.imgPair()` tách lớp `.cs-bg` + `.cs-big` + `.cs-fg` với `--cs-bleed: 10px` và fallback `.no-fg` rất chắc chắn. | **1)** 3 `topics` (`suong-da-lat`, `dem-sai-gon`, `chang-vang-bien`) vẫn thuần túy đổi màu/font; chưa có điểm nhấn cấu trúc riêng (vd: mã khung phim đêm, đường chân trời hay lớp sương viền). **2)** Phần cuối vẫn quay về cấu trúc 2 cột thẻ bo tròn tương tự các mẫu khác. |
| **`hop-ky-uc`** (`deck` × `deal-flip`) | Ý tưởng hộp đựng 6–12 ảnh, động tác chia thẻ `260ms`, lật mặt sau `.is-flipped` và cất thẻ RSVP `.is-tucked` phù hợp Zalo mobile. | **1)** Thanh `.jb-tabbar` thực chất chỉ là 4 thẻ `<a href="#...">` neo cuộn dọc chứ **không chuyển ngăn thực sự**, khiến trải nghiệm trên mobile `390px` vẫn thành một trang cuộn dài. **2)** Mặt sau `.jb-back` in dòng chữ tĩnh chung chung (*"Lưu giữ trong hộp ký ức ngày chung đôi"*) thay vì câu chuyện/tọa độ thật của ảnh. **3)** Topic `buu-thiep` mới đổi sang màu xanh hải quân + đỏ, chưa có cấu trúc tem thư, dấu bưu điện hay viền răng cưa thực thụ. |
| **`song-gia`** (`split` × `seam-converge`) | Bám sát nghi lễ Việt Nam (*Nhà Trai / Nhà Gái*, *Lễ Vu Quy / Thành Hôn*), bộ chuyển 3 nút synced `?n=`, dùng `color-mix()` giữ `opacity: 1` cho người lớn tuổi, nút tơ SVG `polarKnotPath(84)`. | **1)** Bìa mở lặp khung hộp giữa màn hình. **2)** 2 `topics` (`gom-su` và `hai-thanh-pho`) chỉ đổi màu; `hai-thanh-pho` chưa có thanh tọa độ/lộ trình nối hai thành phố, `gom-su` chưa có khung viền men gốm đặc trưng. |

#### B. Nhóm 3 mẫu M1 giữ lại (`cuon-phim`, `phong-trien-lam`, `to-hong`)

1. **`cuon-phim` (`scroll`):** Dù M1 đã sửa `gateMs: 450`, cỡ chữ `>=13px`, `.flicker` hữu hạn và `overflow-x: clip`, tổng thể vẫn mang nhiều **chi tiết gây cảm giác "sến" (cringe)**: hình vẽ CSS kiểu hoạt hình (`.tub` hộp bắp rang, `.projector` máy chiếu, đèn `.marquee`), `.seat.mine` nhấp nháy vô hạn (`animation: pulse 1.8s infinite`), 9 cảnh toàn màn hình `100svh` dài dòng, lời thoại sáo (*"Đạo diễn: Duyên Số"*), và dùng biến CSS cũ (`--bg`, `--velvet`) tách rời hệ `topics` / `moment`.
2. **`phong-trien-lam` (`stage`):** Đã khóa camera phẳng (`ANG = 0`, `g.rotation.y = 0`, nghiêng khung `<= ±5°`), nhưng khung bìa tối (`.ptl-ghost` ở `brightness(.22)`) tạo cảm giác âm u khi mới mở link thiệp cưới; nạp `three-post` + `CSS3DRenderer` nặng trên 4G; dùng `palettes` cũ thay vì `topics` + `moment`.
3. **`to-hong` (`stage`):** Đã khóa đường trục thẳng và nghiêng `<= ±4.5°..5°`, nhưng tệp `thread3d.js` tới 1.035 dòng Three.js/PBR/cánh hoa rơi vẫn nặng với Zalo WebView, giữ nút `#knotBtn` `0.95s` mới thả `.th-guest-ribbon` bay đi, và chưa chuyển sang hợp đồng `topics` + `moment`.

#### C. Nguyên mẫu lịch sử đã kiểm tra (`b7e0524`, `65c554f`, `0f44402`) & hiện trạng trên đĩa

- **Nên giữ & nâng tầm thành 3 mẫu chủ lực mới:** **Photobooth** (đã giữ lại tại `packages/themes/photobooth/` từ `65c554f` / `b3ebf11` làm mẫu thứ 8 trên đĩa, hiện vẫn dùng `layout: 'scroll'`, thiếu `test/contract.test.js` và còn 5 lỗi tiền-M2 nên cần nâng cấp tại chỗ), **Thẻ Lên Máy Bay** (`prototypes/the-len-may-bay/`, di sản `b7e0524` — tấm vé/thiệp xé cuống RSVP, cần bỏ bảng lật 3–4 giây khóa nút và mây bay vô hạn), **Album Nhạc** (`prototypes/album-nhac/`, di sản `b7e0524` — bìa đĩa rút tay + mặt trong in lời mời & xin bài hát tiệc, cần bỏ đĩa xoay vô hạn gây chóng mặt và không ẩn chữ).
- **Giữ nguyên trạng thái loại bỏ:** **Trailer Phim** (`0f44402` — đã bị chủ dự án đánh giá *"chưa đạt"* vì nhồi 9 màn hình đen `900svh` + tự cuộn `23.4s` giấu mất thông tin cưới, mang tính nhại phim hành động).

### 1.2 Đánh giá trang trưng bày `/` (`apps/web/src/app/page.tsx`)

Trang chủ `/` (`apps/web/src/app/page.tsx`, trước đây là `/v2/`) hiện đã chuyển sang nền sáng `#FAF8F4`, chữ mực `#1C1917` và liệt kê đủ 8 mẫu (gồm `photobooth`), nhưng vẫn còn **4 điểm yếu lớn**:
1. **Thẻ xem trước đồng dạng:** Mọi mẫu đều đóng trong thẻ `aspect-[16/10]` (`apps/web/src/app/page.tsx:54`) giống hệt nhau, người xem nhìn lướt không thấy được vì sao *Folio 2 Cánh* khác *Lookbook 62/38* hay *Song Gia 50/50*.
2. **Liên kết Topic đi vòng:** Nút topic hiện trỏ `/demo/${entry.id}/?topic=${variant.id}` (`apps/web/src/app/page.tsx:103`) thay vì trỏ thẳng route SSG `/demo/${entry.id}/${variant.id}/` đã được dựng sẵn ở `apps/web/src/app/demo/[theme]/[topic]/route.ts`.
3. **Lẫn lộn phân tầng:** `cuon-phim`, `phong-trien-lam`, `to-hong` và `photobooth` hiện tại không có `moment` nên cột nhãn thứ hai (`apps/web/src/app/page.tsx:41`) hiển thị chữ `"cinematic"` hoặc `"premium"` (`theme.tier`) đứng ngang hàng với nhãn hành động tiếng Việt của M2 (`"Mở niêm phong & ánh nhũ"`).
4. **Thiếu công cụ chọn nhanh cho cặp đôi:** Chưa có bộ lọc theo giọng điệu (`trang-trong` cho hai họ vs `than-mat` cho bạn bè), chưa có công tắc xem thử khung **Desktop `1440px` / Zalo Mobile `390px`**, và chưa có sơ đồ khung bố cục thu nhỏ (structural mini-diagram).

### 1.3 Định hướng thiết kế lại cho v3

1. **Giữ Tấm Thiệp Cưới làm trung tâm bất di bất dịch:**
   - Mọi mẫu (dù lấy cảm hứng từ photobooth, vé tàu/máy bay, đĩa than hay bàn soi) đều phải vượt **Kiểm thử 5 giây (H1)** và **Phép thử Bịt-logo 8px đen trắng mờ**: trong `<5s` sau mở bìa (hoặc ngay trên trang đầu), phải đọc rõ **lời mời trang trọng/thân mật + tên cô dâu chú rể + ngày dương & âm lịch + địa điểm + đường dẫn RSVP 1 chạm**.
2. **Nâng cấp `topics[]` từ "đổi màu" thành "biến thể chất liệu + cấu trúc + tương tác":**
   - Mỗi topic phải thay đổi rõ ít nhất 2 yếu tố ngoài màu sắc: (a) khung hình / đường viền / chất liệu nền CSS hoặc SVG grain, (b) bố cục lưới hoặc nhịp đọc / tương tác vi mô riêng thông qua `html[data-topic="..."]` và `mount(el, ctx)`.
3. **Nâng cấp trang `/` (`apps/web/src/app/page.tsx`):**
   - Thêm **sơ đồ cấu trúc khung thu nhỏ (mini layout wireframe)** ngay góc thẻ để chứng minh khác biệt bộ xương;
   - Trỏ link topic trực tiếp tới `/demo/[theme]/[topic]/`;
   - Thêm **bộ lọc giọng điệu** (`Tất cả` / `Trang trọng — Hai họ` / `Thân mật — Bạn bè`) và **nút chuyển xem thử Mobile 390 / Desktop 1440**;
   - Tách rõ nhóm **Bộ sưu tập Card-Centric (v2/v3)** khỏi nhóm **Sân khấu & Cuộn thử nghiệm (M1)**, thay chữ `"cinematic"` bằng mô tả hành động cụ thể.

### 1.4 Bảng Chống "Cringe" & Thay Thế Tinh Tế

| Hạng mục dễ bị "Sến / Quê / Chóng mặt" | Tuyệt đối CẤM trong v3 | Thay thế tinh tế chuẩn SayHello |
|---|---|---|
| **Đồ họa minh họa (Illustration)** | Hình vẽ CSS clip-art (hộp bắp rang, máy chiếu, đám mây trôi, nơ ruy-băng giả, ly cà phê vẽ bằng gradient). | Ảnh chụp thật tối ưu `sharp`, chất liệu giấy/vải SVG `<feTurbulence>`, đường kẻ kỹ thuật `1px hairline`, tem/dấu triện vector mảnh sắc nét. |
| **Chuyển động mở bìa & nền** | Khóa nút mở `2.3s–8s` (bảng lật sân bay, đếm chụp 8s); lấp lánh vô hạn `.lap-lanh`; đĩa than xoay `infinite`; đèn chớp neon `.marquee`; pháo giấy tung tóe mặc định. | **1 Signature Moment `<= 450ms`** (bóc niêm phong, rút bìa đĩa, xé cuống vé, gạt lớp giấy can, lật lá lịch) + phản hồi nhấn `100–250ms` + trạng thái tĩnh hoàn hảo. |
| **Không gian 3D & Camera** | Bay camera qua hành lang 3D tối, spline uốn lượn, `UnrealBloomPass` làm bệt trắng váy cưới, rung camera nhàn rỗi, nghiêng chữ `CSS3DRenderer`. | Chiều sâu 2.5D nằm gọn **bên trong khung ảnh** (`ctx.imgPair` + overscan `--cs-bleed`), ánh phản quang trượt theo chuột (không xoay hình học quá `±4°`). |
| **Ngôn từ & Văn hóa Việt** | Sáo ngữ (*"hạnh phúc mãi mãi"*, *"hai đầu thương nhớ"*, *"Đạo diễn: Duyên Số"*, *"Thời lượng: Trọn đời"*); chữ Anh vô nghĩa (*"SAVE THE DATE"*, *"OUR LOVE STORY"*); emoji `❤ 💌 📌`. | Văn phong rõ hai thanh điệu (`trang-trong` kính mời hai họ & `than-mat` mời bạn bè), luôn có **ngày Âm lịch**, mục `story` là `optional`. |
| **Bảng màu & Khối hộp (AI Slop)** | Nền `#14110f` + vàng `#d9a86c` kiểu landing page AI; hộp bo tròn đổ bóng lồng trong hộp bo tròn khác (`box-in-box`); chữ xám `#888` trên nền màu. | Bảng màu 4–6 token `--sh-*` gắn vật liệu thật; bỏ hộp lồng nhau dùng khoảng trắng & `1px` hairline; chữ phụ dùng `color-mix(in srgb, var(--sh-ink) 68%, transparent)`. |
| **Chữ Việt & Khả năng đọc** | Nhãn `10–12px` in hoa dính dấu; chữ viết tay cho đoạn văn dài; nối chuỗi dày `" · "`; tương phản `< 4.5:1` (kể cả `::placeholder`). | Thân `>= 16px`, mọi nhãn tiếng Việt `>= 13px`, `font-variant-numeric: tabular-nums` cho ngày/giờ/đếm ngược, `splitText()` (`Intl.Segmenter`), tương phản `>= 4.5:1`. |

---

## Phần 2 (R3) — Khai Thác Tham Chiếu Chuyển Động, Thị Giác & Kỹ Năng Thiết Kế

> **Ghi chú minh bạch về nguồn tham chiếu:** Trong môi trường kiểm tra ngoại tuyến, các trích dẫn về `https://motionsites.ai/`, `https://higgsfield.ai/` và `https://mcpservers.org/agent-skills` được tổng hợp và kiểm chứng thông qua kết quả `search_web` và tài liệu hệ sinh thái kỹ năng đi kèm, không cào DOM trực tiếp qua HTTP. Mọi quy đổi sang thông số kỹ thuật đều khớp 1:1 với `packages/engine/src/base.css` và `define-theme.js`.

### 2.1 Tổng hợp tinh hoa từ 3 nguồn tham chiếu

#### A. `https://motionsites.ai/` — Chuyển động có tên & Bề mặt xúc giác
- **Bài học cốt lõi từ các mẫu tiêu biểu (*Apsis*, *Saurian Atlas*, *Cast and Render*, *PELAGO*):**
  - *Saurian Atlas* tạo cảm giác "wow" nhờ **chiếu sáng lại vật mẫu (specimen relighting)** và chuyển thẻ có lực cản lò xo gọn gàng, chứ không rải hiệu ứng khắp trang.
  - *Cast and Render* tách rõ chuyển động **mảng điêu khắc theo cuộn** đi kèm **bảng chữ biên tập chuyển êm (cross-fade)** giúp chữ luôn đứng yên dễ đọc.
  - *Apsis* dùng vệt sáng nghiêng nhẹ qua cửa kính `.liquid-glass` theo con trỏ chuột; *PELAGO* dùng hạt GPU mượt nhưng cảnh báo rõ: **tránh biến toàn bộ thiệp cưới thành biển hạt/shader nặng** gây ồn thị giác và lag trên Zalo WebView.
- **Quy đổi vào SayHello:** Mỗi template chỉ chọn **đúng 1 Signature Moment có tên** (`moment: { id, verb, verbLabel, trigger, durationMs, easing, reducedFallback }`), dồn toàn bộ độ tinh xảo vào một điểm chạm vật lý duy nhất; phần biểu mẫu RSVP, bản đồ và QR giữ phẳng, tĩnh, rõ ràng.

#### B. `https://higgsfield.ai/` (*Cinema Studio* & *Director of Photography*) — Tư duy Quang học
- **Bài học cốt lõi từ *Cinema Studio*:**
  - **Hero Frame First:** Khung hình tĩnh ban đầu phải đạt chuẩn trưng bày trước khi thêm bất kỳ chuyển động nào — tức người mở thiệp đứng yên ở bất kỳ đoạn nào cũng thấy một bố cục đẹp, không bị cắt chữ hay nhòe hình.
  - **Dolly vs. Crash Zoom:** Khác với phóng to điểm ảnh thô (zoom), chuyển động *Dolly* tạo **tách lớp tiền cảnh / hậu cảnh** (`ctx.imgPair` với `--cs-bleed: 10px` trong `chieu-sau`).
  - **Rack Focus (Chuyển nét):** Làm sắc nét có chủ đích một khung ảnh đang được xem (như kính lúp soi bảng phim tiếp xúc), giữ các khung còn lại yên ổn.
  - **Ánh sáng *Soft Cross*, *Contre-jour* & *Halation*:** Ánh sáng viền ấm hoặc độ hạt phim đặt ở mép khung và nền giấy, **tuyệt đối không phủ sương mù hay đổi màu lên da mặt và váy cưới** (bảo vệ nguyên tắc H2).
  - **Cấm tuyệt đối nhóm chuyển động mạnh của Cinema Studio:** *FPV Drone*, *Crash Zoom*, *Handheld Shake* không phù hợp thiệp cưới vì gây chóng mặt và mất tính trang trọng.

#### C. `https://mcpservers.org/agent-skills` & Nghệ thuật In ấn Thủ công
1. **`frontend-design` (`anthropics/skills`):** *Subject-First Grounding* (xuất phát từ nghi lễ và chất liệu Việt Nam thay vì giao diện SaaS); *Single Aesthetic Risk* (chỉ táo bạo ở 1 trục chủ đạo); chốt bảng 4–6 token `--sh-*` + phác thảo wireframe ASCII trước khi viết CSS.
2. **`emil-design-eng` (`emilkowalski/skills`):**
   - Đường cong xuất/nhập mạnh `ease-out` (`cubic-bezier(0.22, 1, 0.36, 1)` hoặc `cubic-bezier(0.23, 1, 0.32, 1)`), trượt trong màn hình `ease-in-out` (`cubic-bezier(0.77, 0, 0.175, 1)`), ngăn kéo `cubic-bezier(0.32, 0.72, 0, 1)`. **Cấm `ease-in` cho phần tử xuất hiện.**
   - Ngân sách thời gian phản hồi UI: nhấn nút `100–160ms`, chuyển tab/ngăn `150–250ms`, mở thẻ/tờ `240–450ms`.
   - Phóng mở từ `scale(0.95..0.97)` + `opacity: 0` (cấm `scale(0)`).
   - Cấm `transition: all`, cấm animate `backdrop-filter: blur(...)` khi cuộn, chỉ animate `transform`, `opacity`, `clip-path`, biến `--p`.
3. **`impeccable` (`pbakaus/impeccable`):** Cấm lồng thẻ trong thẻ (*box-in-box*), dùng `1px` hairline và khoảng thở thay đường viền dư thừa; `text-wrap: balance` cho tiêu đề; cấm chữ xám trung tính trên nền màu (dùng `color-mix()` từ màu chữ); lược bỏ chuyển động trang trí không kể chuyện (`quieter.md`).
4. **`web-design-guidelines` (`vercel-labs`) & `frontend-ui-engineering`:** Bắt buộc `font-variant-numeric: tabular-nums` cho mọi ngày giờ/đếm ngược/số thứ tự; đầy đủ trạng thái rỗng/lỗi/tên dài `35+` ký tự; vùng chạm `>= 44–48px`, `touch-action: manipulation`, `:focus-visible`.
5. **Swiss Grid, SVG `<feTurbulence>` & Rauno/Stripe Micro-Choreography:** Tạo chất liệu giấy cotton/dó nhẹ qua bộ lọc SVG `<feTurbulence>` + `mix-blend-mode: multiply` (hoặc dập chìm letterpress bằng 2 bóng CSS `1px`), kết hợp độ nhạy quán tính tinh tế kiểu *Rauno Freiberg* ("chuyển động tốt nhất là chuyển động biết tự tiết chế").

### 2.2 Bảng Chuẩn Vệ Sinh Chuyển Động & Quang Học (Motion & Optical Hygiene)

| Thông số kỹ thuật | Chuẩn bắt buộc cho SayHello v3 | Cấm tuyệt đối | Cơ sở đối chiếu |
|---|---|---|---|
| **Thời gian mở bìa (`gateMs`)** | Mục tiêu **`<= 450ms`** (giới hạn cứng `<= 900ms`, chế độ tĩnh `80ms`). | Đếm ngược khóa nút mở `> 900ms`, tự chuyển cảnh ép buộc. | `docs/RULES.md`, `DESIGN.md` |
| **Nhịp phản hồi UI** | Nhấn nút: `100–160ms`; Chuyển tab/đoạn: `150–250ms`; Chuyển cảnh/thẻ: **`240–450ms`**. | Tác vụ giao diện kéo dài `> 500ms`. | `emil-design-eng`, `base.css` |
| **Đường cong gia tốc (`easing`)** | Xuất hiện/Mở thiệp: `cubic-bezier(0.22, 1, 0.36, 1)` hoặc `(0.23, 1, 0.32, 1)`; Dịch chuyển nội trang: `cubic-bezier(0.77, 0, 0.175, 1)`; Ngăn kéo/Phiếu: `cubic-bezier(0.32, 0.72, 0, 1)`. | `ease-in` cho mở vào; lò xo nảy (`bounce`/`elastic`) gây sến. | `emil-design-eng`, `impeccable` |
| **Biên độ phóng & quãng trượt** | Xuất hiện từ `scale(0.95..0.97)` + `opacity: 0`; quãng dịch chuyển `10–20px` (hoặc vừa đúng kích thước gấp lá thiệp). | `scale(0)`; bay từ `-60vh` hay trượt `40px+` gây choáng. | `emil-design-eng`, `impeccable` |
| **Độ nghiêng & Xoay (`tilt`)** | Tối đa **`<= ±4°`** trên khung ảnh/ánh sáng (E2E chặn trên `6.2°`); ưu tiên đổi góc vệt sáng thay vì xoay chữ. | Xoay `30°`, bay camera 3D, rung nhàn rỗi, đĩa/hạt xoay **`infinite`** trên vùng `> 28×28px`. | `docs/RULES.md`, `higgsfield.ai` |
| **Thuộc tính CSS an toàn GPU** | Chỉ animate `transform`, `opacity`, `clip-path`, `stroke-dashoffset` và biến `--p`. | `transition: all`, animate `width/height/top/left`, animate `backdrop-filter` trên nền cuộn. | `emil-design-eng` |
| **Chế độ `?tier=lite` & `reduced`** | 0 `<canvas>` WebGL, 0 `.pin-spacer`, giữ 100% nội dung, ảnh, bản đồ, RSVP và VietQR bằng chuyển đổi tức thì (`<= 80ms`). | Ẩn chữ (`opacity < 0.5`), khóa nội dung hoặc mất chức năng RSVP khi tắt hiệu ứng. | `docs/RULES.md`, `H6` |

### 2.3 Checklist 10 Điểm Trước Khi Code (Cho Claude ở panel bên cạnh)

Trước khi viết hoặc hoàn tất bất kỳ mẫu/topic nào trong `D:\MyCode\SayHello`, Claude kiểm tra lần lượt 10 điểm:
1. **Chốt thiết kế trước code (`frontend-design`):** Viết rõ 4–6 token `--sh-*`, cặp font có subset `vietnamese`, wireframe ASCII `1440px` vs `390px`, và đúng **1 `moment` có tên** trước khi tạo `theme.js`/`theme.css`.
2. **Phép thử Bịt-logo 8px đen trắng:** Nếu làm mờ 8px ở chế độ xám, mẫu mới có bộ khung khác hẳn `thiep-gap-doi`, `chieu-sau`, `hop-ky-uc`, `song-gia` không?
3. **Thẻ là trung tâm trong 5 giây (H1):** Tên cặp đôi + Ngày dương & âm + Địa điểm + Nút RSVP có đọc được trong `<= 5s` mà không bị màn tối hay animation che?
4. **Không chữ xám trên nền màu (`impeccable`):** Mọi chữ phụ đều dùng `color-mix(in srgb, var(--sh-ink) 68%, transparent)`, tương phản nền chữ & `::placeholder` đều `>= 4.5:1`.
5. **Không hộp lồng trong hộp (`impeccable`):** Xóa các viền thẻ thừa bọc chồng lên nhau; thay bằng khoảng thở, lưới và `1px hairline`.
6. **Chuẩn tiếng Việt & `tabular-nums` (`H5`):** Thân chữ `>= 16px`, mọi nhãn tiếng Việt `>= 13px`, ngày giờ dùng `font-variant-numeric: tabular-nums`, tách chữ bằng `splitText()`, tiêu đề dùng `text-wrap: balance`.
7. **Sạch CSS & An toàn chuyển động (`emil-design-eng`):** Tìm kiếm trong `theme.css` bảo đảm `0` `transition: all`, `0` `scale(0)`, `0` `infinite` trên vùng lớn, độ nghiêng `<= ±4°`.
8. **Đủ trạng thái biên (`frontend-ui-engineering`):** Thử với tên dài `35+` ký tự, `story` rỗng, không có ảnh `cutout` (`.no-fg`), sổ lưu bút trống, lỗi mạng RSVP.
9. **Chạm mượt & Không tràn ngang (`H4`):** Nút/input cao `>= 44–48px`, `touch-action: manipulation`, `:focus-visible`, `docOverflow = 0` trên cả `320×568`, `390×844`, `1440×900`.
10. **Tương đương `?tier=lite` & `prefers-reduced-motion` (`H6`):** Chạy thử `?tier=lite` xác nhận 100% ảnh, thông tin, RSVP và QR (`qrUrl` có `%20` + `plain(ctx.guest)`) hoạt động trơn tru.

---

## Phần 3 (R2) — Danh Mục 11 Template Mới & 44 Topic Sáng Tạo (Cấu Trúc Khác Biệt Thực Chất)

> **Quy tắc tuyển chọn:**
> - **3 mẫu nâng tầm từ di sản kho mã nguồn:** `photobooth` (đã giữ lại tại `packages/themes/photobooth/` từ `65c554f` / `b3ebf11`, hiện `layout: 'scroll'`, cần nâng cấp tại chỗ), `the-len-may-bay` (`prototypes/the-len-may-bay/`, từ `b7e0524`), `album-nhac` (`prototypes/album-nhac/`, từ `b7e0524`). Riêng `trailer-phim` (`0f44402`) **giữ nguyên trạng thái loại bỏ** theo `CHI-DAO.md:25` (chỉ trích xuất tinh thần sắp chữ & cuống vé sạch cho các mẫu khác chứ không làm lại dạng slide 900svh).
> - **8 mẫu kiến trúc mới hoàn toàn:** Phát triển từ 10 hạt giống R1 đã kiểm chứng cấu trúc, bảo đảm mỗi mẫu đi theo một ẩn dụ vật phẩm/không gian biên tập riêng, **không trùng** `folio` 2 cánh, `lookbook` 62/38, `deck` 4 ngăn hay `split` 50/50 đã có.
> - **Mỗi mẫu gồm 4 Topic khác biệt thực chất:** Mỗi topic quy định rõ **(1) chất liệu/bề mặt**, **(2) khác biệt cấu trúc/tương tác/copy**, **(3) giọng điệu (`trang-trong` / `than-mat`) & bảng màu tâm trạng** — tuyệt đối không phải 4 bảng màu trên cùng một DOM tĩnh.

---

### Mẫu 01: Photobooth Dải Ảnh Tức Thì (`photobooth` — Nâng tầm từ `65c554f`)

#### 1. Ý tưởng chủ đạo & Trung tâm Tấm Thiệp
Biến dải ảnh chụp 4 khung (*photo strip*) thành **tấm thiệp cưới vật lý trung tâm** — vừa giữ được sự hào hứng của góc chụp ảnh tiệc cưới, vừa tôn nghiêm và rõ ràng thông tin lễ ngay giây thứ 2. Khắc phục hoàn toàn 5 lỗi của bản `65c554f` (bỏ đếm ngược 8s, bỏ độ trễ rửa ảnh 4.8s, bỏ `.lap-lanh` vô hạn).

```text
Desktop (1440px) — Bàn in ảnh & Thiệp Song song:
+---------------------------+----------------------------------------+
| [Kính ngắm / Dải 4 khung] |  THIỆP MỜI LỄ THÀNH HÔN                |
|  ┌─────────────────────┐  |  Minh Quân & Thảo Vy                   |
|  │ 01  Ảnh chân dung 1 │  |  Thứ Bảy, 22.11.2026 (13/10 Âm lịch)   |
|  │ 02  Ảnh chân dung 2 │  |  18:00 · Trung tâm Hội nghị Riverside  |
|  │ 03  Ảnh chân dung 3 │  |  ────────────────────────────────────  |
|  │ 04  Tên · Ngày · QR │  |  [Hai gia đình]  [Bản đồ]  [RSVP 3 ô]  |
|  └─────────────────────┘  |  [Tải dải ảnh kỷ niệm có tên khách]    |
+---------------------------+----------------------------------------+

Mobile Zalo (390px) — Dải thiệp đứng + Phiếu dưới:
+-----------------------------------+
| [Dải 4 khung: 3 ảnh + ô 4 tên/ngày]|
|  Lễ Thành Hôn · Giờ · Địa điểm     |
|  [Xác nhận RSVP] [Lưu dải ảnh]     |
+-----------------------------------+
```

#### 2. Trải nghiệm chuyển động & Tương tác
- **Signature Moment (`moment`):** `{ id: 'shutter-print', verb: 'snap', verbLabel: 'Chớp sáng & in dải thiệp', trigger: 'click', durationMs: 360, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', reducedFallback: 'instant-fade' }`
- **Cơ chế:**
  - Bìa mở là khung kính ngắm (*viewfinder*) sắc nét hiển thị ảnh đôi + tên khách `?k=`. Bấm `[data-open]` ("Chụp & mở thiệp") kích hoạt **1 nhịp chớp trắng nhẹ 140ms** + tiếng màn trập tùy chọn (tắt mặc định) và đẩy dải ảnh trượt lên `18px` (`<= 360ms` tổng), lộ ngay toàn bộ thông tin thiệp không che mờ.
  - Sau khi gửi RSVP, khách bấm tải về 1 ảnh dải kỷ niệm render qua `<canvas>` sạch (có tên khách + ngày cưới, không sao lấp lánh vô hạn).
- **Chế độ `?tier=lite` & `reduced`:** Bỏ hiệu ứng chớp và trượt dải, mở thẳng dải ảnh 4 khung sắc nét, vẫn giữ nguyên nút tải dải ảnh tĩnh và RSVP.
- **Tham chiếu:** `higgsfield.ai` (*Hero Frame First*, ánh sáng viền *Halation* ở mép khung), `emil-design-eng` (`140ms` flash + `<= 360ms` slide).

#### 3. Bộ 4 Topic riêng biệt (Chất liệu + Cấu trúc + Tương tác)
1. **`buong-chup-co-dien` (Buồng Chụp Rèm Nhung Cổ Điển):** `than-mat` · Đen mực ấm `#171412`, giấy ảnh bạc `#F6F2EA`, viền son `#9E2A2B`. *Khác biệt cấu trúc:* Dải 4 khung tỷ lệ `4:5` đứng có lỗ đục răng phim hai bên lề, đánh số thứ tự `01–04` dọc mép bằng `tabular-nums`; mặt in kỷ niệm cuối dải có con dấu ngày chụp kiểu tem phòng tối.
2. **`may-in-lay-lien` (Máy Ảnh Lấy Liền Giấy Dày):** `than-mat` · Kem bông `#F7F4EE`, xanh dương mực `#243B53`, vàng đồng `#B88A44`. *Khác biệt cấu trúc:* Thay dải 4 ô dọc bằng **2 khung vuông lớn tỷ lệ `1:1` có phần cằm giấy trắng rộng phía dưới** ghi trực tiếp ngày dương/âm và địa điểm như chữ ký tay dưới ảnh lấy liền; bố cục lưới chuyển sang cặp khung lệch tầng.
3. **`tiem-anh-cho-lon` (Tiệm Ảnh Màu Sài Gòn 90s):** `than-mat` · Xanh ngọc nhạt `#E9EFEA`, chữ than `#1E2623`, nhấn cam đất `#B84A27`. *Khác biệt cấu trúc:* Khung bìa mang bố cục **phong bì giao ảnh tiệm rửa phim** (cửa sổ cắt ngang lộ tên cô dâu chú rể + mã số cuộn ảnh `?k=`); các tấm ảnh giữ tỷ lệ `3:2` ngang đặt trong rãnh kẹp giấy gập.
4. **`tram-chup-tiec-toi` (Trạm Chụp Tiệc Tối):** `trang-trong` · Nền than chì sâu `#1B1D21`, giấy ngà `#F5F2EB`, nhũ sâm panh `#C8A96E`. *Khác biệt cấu trúc:* Đưa lời mời nghi lễ song gia lên đầu bên cạnh khung ảnh đen trắng độ tương phản cao; nút tải kỷ niệm xuất thẻ mời dọc sang trọng dùng cho tiệc tối trang nghiêm.

#### 4. Điểm khác biệt & Rào chắn chống "cringe"
- Không ép khách đứng chờ đếm ngược 3–2–1×4 lần (`8s`) mới thấy giờ cưới; không phủ lớp `.lap-lanh` chớp vô hạn; dùng `sharp` tái mã hóa ảnh từ `assets/anh-minh-hoa/<theme>/` để không trùng MD5; `qrUrl(a, 'Mung cuoi ' + plain(ctx.guest))` chuẩn `%20`.

---

### Mẫu 02: Thẻ Lên Chuyến Hành Trình (`the-len-may-bay` — Nâng tầm từ `b7e0524`)

#### 1. Ý tưởng chủ đạo & Trung tâm Tấm Thiệp
Lấy tấm **Vé mời / Thẻ lên chuyến (`Dispatch Pass`)** làm trung tâm trang trọng cho các cặp đôi yêu xa, hai thành phố hoặc tổ chức đám cưới điểm đến (*destination wedding*). Bỏ hoàn toàn bảng lật sân bay khóa nút 3–4 giây và đám mây trôi vô hạn của bản `b7e0524`; ngay khoảnh khắc đầu tiên đã nhìn thấy tấm thẻ giấy dập răng cưa mang tuyến đường, tên khách và giờ lễ.

```text
Desktop (1440px) — Tấm Vé Chính & Cuống Hồi Âm Cạnh Bên:
+------------------------------------------+------------------------+
|  CHUYẾN ĐI CHUNG ĐÔI · HN ───✈─── HUẾ    |  CUỐNG XÁC NHẬN (RSVP) |
|  Hành khách: Kính mời [Tên khách]        |  Số hiệu: 221126        |
|  Cô dâu & Chú rể: Minh Quân & Thảo Vy    |  [ ] Sẽ lên chuyến     |
|  Ngày: 22.11.2026 (13/10 Âm lịch) · 18:00|  [ ] Xin gửi lời chúc  |
|  Cửa đón: Khách sạn La Residence, Huế    |  [Gửi & Xé cuống vé]   |
|- - - - - - - - - - - - - - - - - - - - - |------------------------|
|  [Mã vạch SVG ngày cưới]  [Xem lịch lễ & Ảnh qua khung cửa sổ]   |
+------------------------------------------+------------------------+

Mobile Zalo (390px) — Thẻ đứng + Cuống xé ngay vùng ngón cái:
+-----------------------------------+
|  HN ─── HUẾ · 22.11.2026          |
|  Minh Quân & Thảo Vy              |
|  Khách: [Tên khách] · Địa điểm    |
|─ ─ ─ ─ ─ Đường răng cưa ─ ─ ─ ─ ─|
|  [Chạm xé cuống để xác nhận RSVP] |
+-----------------------------------+
```

#### 2. Trải nghiệm chuyển động & Tương tác
- **Signature Moment (`moment`):** `{ id: 'perforate-detach', verb: 'tear', verbLabel: 'Xé cuống vé xác nhận', trigger: 'click', durationMs: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', reducedFallback: 'instant-stamp' }`
- **Cơ chế:**
  - Bìa mở là phong thư kẹp mép thẻ ló ra `12px` cùng tên khách; bấm `[data-open]` rút thẻ ra mượt `280ms` (hoặc 1 nhịp lật dòng chữ số hiệu chuyến ngắn `240ms`, tuyệt đối không khóa nút bấm).
  - Đường răng cưa SVG ngăn phần Thiệp chính và Cuống RSVP. Khi khách nhấn xác nhận RSVP, cuống dưới trượt tách xuống `14px` nghiêng `<= 3°` và đóng dấu mực *"ĐÃ LÊN CHUYẾN"* sắc nét (`320ms`).
- **Chế độ `?tier=lite` & `reduced`:** Cuống nối liền mạch không dịch chuyển khi bấm, đổi sang khung dấu mực tức thì; toàn bộ lịch trình, ảnh và QR hiển thị đầy đủ.
- **Tham chiếu:** `emil-design-eng` (`240–320ms`, `scale(0.96)`), `impeccable` (cấu trúc RSVP vật lý thay thế hộp form chung chung).

#### 3. Bộ 4 Topic riêng biệt (Chất liệu + Cấu trúc + Tương tác)
1. **`tau-thong-nhat` (Tàu Thống Nhất Bắc–Nam):** `trang-trong` · Giấy vé tàu sợi kem `#F3EFE6`, xanh lá tàu hỏa `#1E3A2F`, mực son ga `#A63429`. *Khác biệt cấu trúc:* Khung trên in **lịch trình ga dừng** dạng cột dọc (`Ga Hà Nội → Ga Huế`) nối lễ hai nhà thành hai trạm dừng có giờ `tabular-nums`; mã vạch chuyển thành **lỗ bấm kìm soát vé hình bán nguyệt** ở cạnh thẻ.
2. **`hang-khong-co-dien` (Hàng Không Cổ Điển 1960s):** `than-mat` · Xanh đá hàng không `#1D3549`, giấy ngà `#FAF7F0`, cam vàng đồng `#B97A2B`. *Khác biệt cấu trúc:* Chia thẻ tỷ lệ `72/28` ngang kiểu vé máy bay thập niên 60 có rãnh cuống bên phải trên desktop; phần album ảnh dùng khung cửa sổ máy bay bo nhẹ (`border-radius: 32px`) xếp cạnh bảng thông số độ cao tĩnh theo cuộn (không có mây bay vô hạn).
3. **`the-thong-hanh-ben-tau` (Thẻ Thông Hành Bến Tàu Sông Hương):** `trang-trong` · Giấy bông xám ấm `#EFECE6`, chàm mực `#1B2D45`, đồng thau `#8D6E3B`. *Khác biệt cấu trúc:* Dạng sổ hộ chiếu mở đôi dọc theo nếp gấp giữa: bên trái đóng **dấu triện bến nước** hình bầu dục kèm ảnh đôi, bên phải là trang thị thực ghi rõ ngày dương/âm và địa chỉ bến tiệc.
4. **`ve-moi-le-hoi` (Thẻ Ra Vào Đêm Tiệc Ngoài Trời):** `than-mat` · Giấy kraft sáng `#F2EBE0`, mực than `#1F1C18`, nhấn xanh cổ vịt `#1F5E5B`. *Khác biệt cấu trúc:* Thay đường xé ngang bằng **dây đeo thẻ sự kiện (lanyard slot) đục lỗ phía trên** và bảng mã QR / sơ đồ bàn tiệc đặt trực diện ngay mặt trước cho tiệc thân mật buổi tối.

#### 4. Điểm khác biệt & Rào chắn chống "cringe"
- Không làm khách chờ bảng điện sân bay lật chữ `3–4s`; không dùng hiệu ứng mây trôi `infinite` hay thẻ bay xoay `-6deg` từ `-60vh`; bổ sung đầy đủ **ngày Âm lịch**, thông tin **hai gia đình** và **VietQR mừng cưới**.

---

### Mẫu 03: Bìa Đĩa Than & Ghi Chú Bìa Trong (`album-nhac` — Nâng tầm từ `b7e0524`)

#### 1. Ý tưởng chủ đạo & Trung tâm Tấm Thiệp
Tôn vinh bản nháp **Album Nhạc** (`b7e0524`) thành một **Ấn phẩm Bìa Đĩa Đôi (`Gatefold Vinyl`)**, nơi lời mời đám cưới là trang **Liner Notes** trang trọng in cố định, còn danh sách bài hát chính là lịch trình buổi lễ. Loại bỏ hoàn toàn **đĩa xoay `infinite` gây chóng mặt** và **lỗi giấu lời mời sau bộ đếm chạy chữ 25 giây**.

```text
Desktop (1440px) — Bìa Đĩa Trái & Bìa Trong (Liner Notes) Phải:
+-------------------------------+------------------------------------+
|  ┌─────────────────────────┐  |  MẶT A · NGHI LỄ & LỜI MỜI         |
|  │   Ảnh Bìa Đĩa (1:1)     │  |  Minh Quân & Thảo Vy               |
|  │   [Nhãn dán: Dành tặng  │  |  22.11.2026 (13/10 Âm lịch)        |
|  │    riêng: Tên khách]    │  |  01. Đón khách — 17:30             |
|  └─────────────────────────┘  |  02. Lễ Thành Hôn — 18:30          |
|  [▶ Phát giai điệu] (tắt sẵn) |  MẶT B · HAI GIA ĐÌNH & HỒI ÂM     |
|  [Đĩa ló nhẹ 14px khi mở]     |  [RSVP + Ô: Xin 1 bài hát dự tiệc] |
+-------------------------------+------------------------------------+

Mobile Zalo (390px) — Bìa vuông 1:1 + Bảng Liner Notes phía dưới:
+-----------------------------------+
|  [Bìa Đĩa 1:1 + Nhãn tên khách]   |
|  Mặt A: Tên · Ngày · Địa điểm     |
|  Mặt B: Lịch trình · RSVP + Xin   |
|         bài hát phát trong tiệc   |
+-----------------------------------+
```

#### 2. Trải nghiệm chuyển động & Tương tác
- **Signature Moment (`moment`):** `{ id: 'sleeve-unsheathe', verb: 'slide', verbLabel: 'Rút ruột bìa đĩa', trigger: 'click-or-drag', durationMs: 340, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', reducedFallback: 'instant-swap' }`
- **Cơ chế:**
  - Bìa đóng hiển thị vỏ đĩa `1:1` dán nhãn tên khách (`?k=`) và mép đĩa ló ra bên phải `16px`. Khách có thể kéo nhẹ mép đĩa hoặc chạm 1 lần vào `[data-open]` ("Mở bìa đĩa") để trượt bìa sang trái (`340ms`), mở trang đôi *Liner Notes*.
  - Nút nghe nhạc mặc định tắt (`aria-pressed="false"`). Khi bật nhạc, **tuyệt đối không xoay đĩa `infinite`**; chỉ hiện thanh tiến độ mảnh và làm đậm dòng lịch trình đang chọn (tất cả dòng còn lại giữ `opacity >= 0.72` để đọc tức thì).
  - Form RSVP giữ lại trường đặc trưng rất duyên từ `b7e0524`: **"Bài hát bạn muốn nghe ở tiệc cưới"** (gửi kèm vào `note`).
- **Chế độ `?tier=lite` & `reduced`:** Bỏ thao tác kéo đĩa, hiển thị mở phẳng 2 mặt đĩa đôi; mọi thông tin, xin bài hát và QR nguyên vẹn.
- **Tham chiếu:** `motionsites.ai` (*Saurian Atlas* ánh sáng lướt mặt bìa), `emil-design-eng` (tab chuyển Mặt A / Mặt B `<= 240ms`).

#### 3. Bộ 4 Topic riêng biệt (Chất liệu + Cấu trúc + Tương tác)
1. **`sai-gon-pre75` (Đĩa Nhựa Sài Gòn Cổ Điển):** `trang-trong` · Giấy bìa bồi ngà cũ `#F2ECE0`, nâu gỉ sắt `#7C3626`, mực đen in đá `#1E1B18`. *Khác biệt cấu trúc:* Dùng khung lưới bảng danh mục đĩa đơn 2 cột giống nhãn đĩa cổ điển; nhãn dán ở góc bìa có viền bo vuông kiểu tem tiệm băng đĩa xưa.
2. **`vuon-chieu-acoustic` (Album Gỗ Mộc & Vải Bố):** `than-mat` · Vải bố yến mạch `#F4F0E8`, xanh rêu rừng `#2A4032`, nhấn đồng trầm `#8C6839`. *Khác biệt cấu trúc:* Góc trên phải mở bằng **dây buộc giấy kraft** (minh họa đường chỉ mảnh SVG); mục *Liner Notes* chia cột câu chuyện gặp gỡ đặt cạnh danh sách nghi lễ.
3. **`dem-jazz-anh-nen` (Đêm Nhạc Ánh Nến):** `than-mat` · Xanh đêm sâu `#151B24`, chữ giấy ngà `#F5F1E8`, nhấn đồng ánh hổ phách `#D49B4B` (tương phản `> 8:1`). *Khác biệt cấu trúc:* Hiển thị nút chuyển **Mặt A / Mặt B** dạng cần gạt công tắc âm ly thanh mảnh; viền khung ảnh lấy tỷ lệ ống kính điện ảnh `16:9` thay vì `1:1`.
4. **`cuon-bang-cassette` (Cuộn Băng Kỷ Niệm J-Card):** `than-mat` · Giấy gấp J-Card xám ấm `#EFECE4`, mực chàm `#1E2E4A`, nhấn son `#B63B2E`. *Khác biệt cấu trúc:* Bỏ khung bìa vuông 1:1, thay bằng **tờ gấp J-Card 3 nếp hẹp dọc** đặc trưng của băng cassette (gáy hẹp in tên cặp đôi + ngày cưới, 2 cánh trong in lịch trình & phiếu xin bài hát).

#### 4. Điểm khác biệt & Rào chắn chống "cringe"
- Không có bất kỳ hình tròn nào xoay vòng liên tục; không ép khách đọc từng câu nhảy chữ theo nhạc; mọi font (`Be Vietnam Pro`, `Newsreader`, `Cormorant Garamond`) đều kiểm tra đủ dấu tiếng Việt.

---

### Mẫu 04: Bình Phong Tam Bội (`binh-phong-tam-boi` — Mới hoàn toàn)

#### 1. Ý tưởng chủ đạo & Trung tâm Tấm Thiệp
Tái hiện cấu trúc **tấm thiệp gấp ba cánh / bình phong đứng 3 mặt (`tri-fold`)**: cánh giữa làm điểm neo vĩnh viễn cho tấm thiệp chính và ảnh cặp đôi, cánh trái là lễ nghi & hai gia đình, cánh phải là bản đồ & phiếu hồi âm — khắc phục điểm yếu của `thiep-gap-doi` khi thu về mobile bằng cơ chế 3 nếp gấp đồng bộ.

```text
Desktop (1440px) — Ba cánh bình phong 28% / 44% / 28%:
+------------------+------------------------------+------------------+
|  CÁNH TRÁI (28%) |    CÁNH GIỮA — TÂM ĐIỂM     |  CÁNH PHẢI (28%) |
|                  |           (44%)              |                  |
|  Song Gia        |  [Ảnh chân dung chính 3:4]   |  Lịch Lễ & Tiệc  |
|  Nhà Trai        |  Minh Quân & Thảo Vy         |  Chỉ đường / Map |
|  Nhà Gái         |  22.11.2026 (13/10 Âm lịch)  |  Phiếu Hồi Âm    |
|  Lời mời chung   |  Địa điểm chính              |  Mừng Hỷ VietQR  |
+------------------+------------------------------+------------------+
       ^ nếp gấp sáng tối nhẹ           ^ nếp gấp sáng tối nhẹ

Mobile Zalo (390px) — Đàn xếp 3 nếp chạm chuyển mượt:
+-----------------------------------+
| [01 Thiệp Chính | 02 Hai Nhà | 03 RSVP] |
|  Nội dung cánh đang mở (cánh 01   |
|  hiện sẵn tên, ngày, địa điểm, CTA)|
+-----------------------------------+
```

#### 2. Trải nghiệm chuyển động & Tương tác
- **Signature Moment (`moment`):** `{ id: 'crease-unfold', verb: 'unfold', verbLabel: 'Duỗi mở ba cánh bình phong', trigger: 'click', durationMs: 380, easing: 'cubic-bezier(0.32, 0.72, 0, 1)', reducedFallback: 'instant-flatten' }`
- **Cơ chế:**
  - Khi đóng bìa, hai cánh trái/phải gập che vào tâm (chiều ngang giữ gọn); khi bấm mở (`<= 380ms`), hai cánh duỗi phẳng sang hai bên kèm vệt bóng nếp gấp giảm dần về `0` (góc `perspective` tối đa lúc khởi đầu chỉ `<= 4°` — ưu tiên `<= 3°` hoặc nếp gấp phẳng dịch chuyển `translateX`, kết thúc phẳng `0°` tuyệt đối).
  - Trên mobile (`390px`), dùng mô hình đàn xếp 3 ngăn chạm nhanh với độ nảy phẳng `--ease-drawer` (`240ms`), không bao giờ bắt cuộn ngang.
- **Chế độ `?tier=lite` & `reduced`:** Ba cánh mở phẳng sẵn ngay khi vào trang; mobile hiển thị 3 phần nối tiếp nhau có vạch chia nếp giấy rõ.
- **Tham chiếu:** `emil-design-eng` (`cubic-bezier(0.32, 0.72, 0, 1)`), chất liệu giấy SVG `<feTurbulence>`.

#### 3. Bộ 4 Topic riêng biệt (Chất liệu + Cấu trúc + Tương tác)
1. **`truc-chi-hue` (Giấy Trúc Chỉ Huế):** `trang-trong` · Giấy sợi tre ấm `#F4EBDD`, mực nâu tro `#2B2118`, nhấn hổ phách backlit `#A86428`. *Khác biệt cấu trúc:* Cánh giữa có lớp **hào quang giấy đèn hắt nhẹ từ tâm khung ảnh** (tạo bằng radial gradient ấm phía sau ảnh, không phủ lên mặt); đường viền khung ảnh lấy tỷ lệ khung tranh trúc chỉ đứng.
2. **`phap-lam-co-do` (Pháp Lam Cố Đô):** `trang-trong` · Nền men ngọc lam trầm `#143439`, mặt giấy ngà `#F7F4EC`, viền chỉ đồng `#B88B4A`. *Khác biệt cấu trúc:* Bố cục hai cánh phụ chia khung thành các **ô hộc chữ nhật đồng thau mảnh `1px`** (lấy cảm hứng ô trang trí pháp lam cung đình nhưng chỉ dùng đường kẻ hình học tinh giản, không vẽ rồng phượng clip-art).
3. **`moc-ban-giay-diep` (Mộc Bản Giấy Điệp):** `trang-trong` · Giấy điệp trắng ngà óng `#F8F5EE`, mực đen khắc gỗ `#1B1B19`, triện son `#B02E26`. *Khác biệt cấu trúc:* Đưa tên cặp đôi và dấu triện son đóng ở cột dọc bên mép cánh giữa theo nhịp in mộc bản truyền thống; hai cánh ngoài lùi lề rộng tạo nhịp thở lớn.
4. **`gio-bien-quy-nhon` (Vải Lanh Gió Biển):** `than-mat` · Vải lanh cát sáng `#F3F1EC`, xanh đá xám `#253742`, nhấn đất nung nhạt `#9E513B`. *Khác biệt cấu trúc:* Bỏ cột phân chia khép kín; dùng **một đường chân trời `1px` xuyên suốt cả 3 cánh** ở cao độ 1/3 màn hình làm trục neo ngày cưới và giờ đón khách.

#### 4. Điểm khác biệt & Rào chắn chống "cringe"
- Không dùng họa tiết rồng phượng hay hoa văn vector rườm rà; giữ nguyên chữ đọc phẳng `0°` sau khi duỗi bìa xong.

---

### Mẫu 05: Bảng Phim Tiếp Xúc & Kính Lúp (`bang-phim-tiep-xuc` — Mới hoàn toàn)

#### 1. Ý tưởng chủ đạo & Trung tâm Tấm Thiệp
Đưa tấm **thiệp mời chính (Colophon Card)** đứng cố định cùng một bảng đánh số ảnh mẫu (`Contact Sheet 01–08`) để khách vừa nắm trọn thông tin lễ trong 2 giây, vừa bấm soi từng bức ảnh cưới như phóng viên ảnh hoặc cặp đôi chọn ảnh từ buồng tối.

```text
Desktop (1440px) — Thẻ Mời Neo Góc Trên Trái + Lưới Bảng Phim 01–08:
+-----------------------+--------------------------------------------+
| [THIỆP MỜI COLOPHON]  |  [01] Ảnh       [02] Ảnh       [03] Ảnh   |
|  Minh Quân & Thảo Vy  |  (vòng đánh dấu bút chì sáp son ở ảnh chọn)|
|  22.11.2026           |  [04] Ảnh       [05] Ảnh       [06] Ảnh   |
|  13/10 Âm lịch        |                                            |
|  Địa điểm · RSVP      |  [07] Ảnh       [08] Ảnh   [Khung Soi Nét] |
+-----------------------+--------------------------------------------+

Mobile Zalo (390px) — Thẻ Colophon trên + Lưới 2 cột đánh số:
+-----------------------------------+
|  [Thiệp mời Colophon: Tên/Ngày/Nơi]|
|  [01] Ảnh      [02] Ảnh           |
|  [03] Ảnh      [04] Ảnh           |
|  [Thanh RSVP & Quà ghim đáy]      |
+-----------------------------------+
```

#### 2. Trải nghiệm chuyển động & Tương tác
- **Signature Moment (`moment`):** `{ id: 'loupe-rack-focus', verb: 'focus', verbLabel: 'Soi kính lúp & chuyển nét', trigger: 'click', durationMs: 240, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', reducedFallback: 'instant-swap' }`
- **Cơ chế:**
  - Mở bìa `260ms` bằng chuyển nét từ nền mờ nhẹ (`blur(4px)` chỉ trên bìa ngoài, không trên mặt trong) sang bảng phim sắc nét.
  - Bấm vào ô ảnh `01..08` mở khung **Soi Nét (Rack Focus)** (`scale(0.96) -> 1`, `240ms`), hiện chú thích ảnh và mũi tên trước/sau, kèm nút bật/tắt vòng bút chì sáp đánh dấu ảnh yêu thích (trạng thái lưu cục bộ vui nhộn).
- **Chế độ `?tier=lite` & `reduced`:** Bấm ảnh mở khung xem lớn trực tiếp không chuyển động phóng; thẻ Colophon và RSVP luôn hiện ở vị trí đầu.
- **Tham chiếu:** `motionsites.ai` (*Saurian Atlas* specimen viewer), `higgsfield.ai` (*Rack Focus*).

#### 3. Bộ 4 Topic riêng biệt (Chất liệu + Cấu trúc + Tương tác)
1. **`buong-toi-bac` (Buồng Tối Giấy Bạc):** `than-mat` · Khay rửa ảnh than đậm `#17181A`, giấy ảnh trắng bạc `#F3F2EE`, bút chì sáp đỏ `#C93B2B`. *Khác biệt cấu trúc:* Khung ảnh giữ tỷ lệ `4:5` nằm trên nền tối tương phản cao; nút lọc *"Ảnh đã khoanh (★)"* cho phép xem riêng các ảnh được cặp đôi đánh dấu ưu tiên.
2. **`nang-chieu-kodak` (Phim Màu Hổ Phách):** `than-mat` · Giấy bìa ấm `#F6F1E6`, mực ô-liu đậm `#252A22`, dấu số hổ phách `#B66A24`. *Khác biệt cấu trúc:* Bao quanh mỗi khung ảnh là **dải biên đục lỗ phim 35mm** đánh mã số khung `35A`, `36A` bằng font `Space Mono` (`tabular-nums >= 13px`).
3. **`xuong-in-riso` (Xưởng In Riso Hai Mực):** `than-mat` · Giấy không tráng kem `#F8F4EA`, mực xanh chàm `#1E356B`, mực hồng cam `#D14A38`. *Khác biệt cấu trúc:* Chia lưới ảnh xen kẽ các **ô chữ nhật ghi chú xưởng in** (tọa độ lễ, quy định trang phục, bảng mẫu 2 màu mực in chồng).
4. **`ho-so-kien-truc` (Hồ Sơ Bản Vẽ Kiến Trúc):** `trang-trong` · Giấy can xanh xám nhạt `#ECEFF1`, mực than chì `#1D232A`, nhấn xanh kỹ thuật `#24547A`. *Khác biệt cấu trúc:* Toàn bộ lưới mang thước chia tỷ lệ milimét dọc mép trái; ô địa điểm nhúng **khung thông số tọa độ & sơ đồ tiếp cận** kiểu bản vẽ kỹ thuật gọn gàng.

#### 4. Điểm khác biệt & Rào chắn chống "cringe"
- Thẻ mời Colophon đứng độc lập ở góc neo, không biến mất khi lướt ảnh; tuyệt đối không chèn ánh sáng loang che mất khuôn mặt nhân vật trong chế độ kính lúp.

---

### Mẫu 06: Ấn Bản Khổ Lớn & Ghi Chú Lề (`an-ban-kho-lon` — Nâng cấp Template 5 *Editorial Monograph*)

#### 1. Ý tưởng chủ đạo & Trung tâm Tấm Thiệp
Hiện thực hóa và nâng tầm kế hoạch **Template 5 (*Editorial Monograph*)** từ `docs/TEMPLATES-AND-TOPICS.md:63-72`: một ấn phẩm sách nghệ thuật lưới 12 cột kiểu Thụy Sĩ. Cột lề trái `3/12` luôn giữ mục lục chương, tên cặp đôi, ngày dương/âm và nút nhảy tới Phiếu Colophon RSVP; `9/12` bên phải trình bày các trang trải biên tập tỷ lệ tương phản cỡ chữ táo bạo (`>= 8:1`).

```text
Desktop (1440px) — Lưới 12 Cột Kiểu Thụy Sĩ:
+-------------------+------------------------------------------------+
| CỘT LỀ GHI CHÚ    |  CHƯƠNG 01 · THIỆP MỜI & CHÂN DUNG             |
| (3 cột cố định)   |  ┌──────────────────────────────────────────┐  |
|                   |  │ Ảnh khổ lớn + Tiêu đề Tên Cặp Đôi (Lớn)  │  |
| 01 Thư Mời        |  └──────────────────────────────────────────┘  |
| 02 Nghi Lễ        |  CHƯƠNG 02 · HAI GIA ĐÌNH & LỊCH LỄ            |
| 03 Bộ Ảnh         |  Lưới chữ cân đối · Cột giờ tabular-nums      |
| 04 Lưu Bút & RSVP |  CHƯƠNG 03 · PHIẾU COLOPHON & XÁC NHẬN         |
+-------------------+------------------------------------------------+

Mobile Zalo (390px) — Thanh chương dính đầu + Trang biên tập:
+-----------------------------------+
| [01 Mời · 02 Lễ · 03 Ảnh · 04 RSVP]| (thanh dính mỏng)
|  Thư Mời Khổ Lớn: Tên, Ngày, Nơi  |
|  Các chương bài viết & ảnh tràn   |
+-----------------------------------+
```

#### 2. Trải nghiệm chuyển động & Tương tác
- **Signature Moment (`moment`):** `{ id: 'develop-register', verb: 'register', verbLabel: 'Căn lưới & hiện ảnh ấn bản', trigger: 'scroll-and-click', durationMs: 420, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', reducedFallback: 'instant-fade' }`
- **Cơ chế:**
  - Khi sang từng chương, các dấu chữ thập căn trang in (*crop marks* `+` ở 4 góc) khẽ trượt vào đúng vị trí `8px` (`260ms`) và bức ảnh chuyển nhẹ từ sắc độ ảnh bạc tương phản dịu sang màu tự nhiên (`<= 420ms`, không mờ đục).
  - Phiếu RSVP cuối sách thiết kế thành **Phiếu Mượn Sách / Colophon** có số thứ tự trang và chữ ký cặp đôi.
- **Chế độ `?tier=lite` & `reduced`:** Ảnh hiện màu tự nhiên ngay từ đầu; dấu căn lưới đứng cố định; thanh chỉ mục chương hoạt động như neo cuộn nhanh chuẩn xác.
- **Tham chiếu:** Lưới 12 cột Thụy Sĩ (*Müller-Brockmann*), `frontend-design` (*Single Aesthetic Risk* qua tỷ lệ cỡ chữ), `impeccable` (cấm hộp lồng trong hộp).

#### 3. Bộ 4 Topic riêng biệt (Chất liệu + Cấu trúc + Tương tác)
1. **`thuc-vat-ep-kho` (Thực Vật Ép Khô — Herbarium):** `than-mat` · Giấy bảo tàng kem ngà `#F5F2EB`, mực than `#20231F`, nhấn xanh lá khô `#3E5641`. *Khác biệt cấu trúc:* Chừa khoảng lề rộng để gắn **thẻ nhãn tên khoa học / ghi chú mẫu vật** bên cạnh ảnh cưới (dùng dữ liệu `story` hoặc ngày kỷ niệm, tuyệt đối không dùng vector hoa vẽ tay).
2. **`so-kien-truc` (Sổ Lưu Bút Kiến Trúc):** `trang-trong` · Giấy xám xương `#EFECE6`, mực chì `#1E1E1E`, đường nét đo kích thước `#6E6A63`. *Khác biệt cấu trúc:* Khối địa điểm & lịch trình trình bày theo **lưới cột thông số kỹ thuật** kèm khung ghi chú hướng dẫn di chuyển 2 cột kiểu bản vẽ.
3. **`nha-hat-kich` (Ấn Bản Chương Trình Kịch — Playbill):** `trang-trong` · Giấy cotton trắng ngà `#FAF8F3`, mực đen sâu `#181615`, vạch phân hồi đỏ rượu `#7E1F28`. *Khác biệt cấu trúc:* Lịch trình đám cưới chia thành **Hồi I — Lễ Vu Quy / Thành Hôn**, **Hồi II — Khai Tiệc**, **Hồi III — Giao Lưu** với đường kẻ phân cách đôi đậm-mảnh đặc trưng của sách kịch.
4. **`an-ban-thu-vien` (Ấn Bản Lưu Trữ Thư Viện):** `trang-trong` · Vải gáy sách xanh thẫm `#1F2D3D`, trang giấy kem `#F6F2E9`, nhấn đồng cổ `#8D6B3E`. *Khác biệt cấu trúc:* Bìa ngoài có khung nhãn dán giữa gáy vải (*bookplate*); phần cuối biến form RSVP và Sổ Lưu Bút thành **thẻ kê khai mượn sách có dòng kẻ ngang** in ngày đóng dấu.

#### 4. Điểm khác biệt & Rào chắn chống "cringe"
- Không ghép chữ Anh sáo (*"THE WEDDING TIMES"*, *"VOLUME 1"*); giữ đúng cấu trúc xuất bản Việt Nam thuần khiết, chữ đọc sắc nét `>= 16px`.

---

### Mẫu 07: Giấy Can Xếp Lớp (`giay-can-xep-lop` — Mới hoàn toàn)

#### 1. Ý tưởng chủ đạo & Trung tâm Tấm Thiệp
Tái hiện cảm giác bóc mở một bộ thiệp cưới giấy mỹ thuật cao cấp gồm **tờ giấy can mờ (translucent vellum)** đặt phủ lên **tấm thẻ cotton in ảnh chân dung**. Ngay khi mở hoặc chạm gạt lớp giấy can, bức ảnh cặp đôi hiện ra nguyên vẹn 100% độ nét — tôn trọng tuyệt đối cổng H2 (không bao giờ để lớp mờ che khuôn mặt cố định).

```text
Desktop (1440px) — Hai Lớp Giấy Xếp Lệch Nhau 32px:
+---------------------------------------------------------+
|  [LỚP TRÊN: GIẤY CAN MỜ]       [LỚP DƯỚI: THẺ COTTON]    |
|   Monogram & Lời mời           Ảnh chân dung sắc nét     |
|   Minh Quân & Thảo Vy          100% không phủ mờ         |
|   22.11.2026 · 13/10 Âm lịch   Giờ lễ · Địa điểm · RSVP  |
|   [Gạt lớp giấy can ->]                                  |
+---------------------------------------------------------+

Mobile Zalo (390px) — Lớp trên gạt lên cạnh trên:
+-----------------------------------+
|  [Giấy can: Lời mời + Tên + Ngày] | -> Chạm để trượt lên |
|  [Thẻ nền cotton: Ảnh sắc nét +   |
|   Địa điểm + Nút Xác nhận RSVP]   |
+-----------------------------------+
```

#### 2. Trải nghiệm chuyển động & Tương tác
- **Signature Moment (`moment`):** `{ id: 'vellum-peel', verb: 'peel', verbLabel: 'Gạt lớp giấy can', trigger: 'click', durationMs: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', reducedFallback: 'instant-swap' }`
- **Cơ chế:**
  - Trên bìa mở, lớp giấy can nằm phía trên lớp ảnh đã khéo léo đặt phần tên và ngày ở vùng thoáng, không che mặt nhân vật. Khi bấm `[data-open]` hoặc chạm nút chuyển lớp, tờ giấy can trượt gọn sang một bên (`320ms`, không animate `backdrop-filter` trong lúc cuộn để tránh giật frame trên Zalo Android — chỉ dùng độ trong `opacity` + bóng mép giấy cố định).
  - Trong phần nội dung, người xem có thể chuyển qua lại trạng thái "Phủ giấy can tiêu đề" và "Xem toàn ảnh cotton".
- **Chế độ `?tier=lite` & `reduced`:** Bỏ hiệu ứng làm mờ `backdrop-filter`, thay bằng lớp giấy mờ nhạt màu phẳng; bấm nút chuyển lớp tức thì.
- **Tham chiếu:** `motionsites.ai` (ứng dụng `.liquid-glass` có chừng mực), `emil-design-eng` (cấm animate `backdrop-filter` khi cuộn).

#### 3. Bộ 4 Topic riêng biệt (Chất liệu + Cấu trúc + Tương tác)
1. **`giay-can-muc-tau` (Giấy Can & Mực Tàu):** `trang-trong` · Giấy dó nền ngà `#F7F4EC`, giấy can mờ trắng ấm, mực tàu đen `#1A1A18`, triện son `#B22A22`. *Khác biệt cấu trúc:* Góc trên trái lớp giấy can đóng **dấu triện vuông màu son** làm điểm chốt neo hai lớp giấy; chữ lời mời xếp cột đứng trang trọng cạnh đường chỉ mảnh.
2. **`suong-som-tam-dao` (Sương Sớm Tam Đảo):** `than-mat` · Thẻ nền thông tối `#1D2B24`, lớp giấy can ánh sương `#E8EEEA`, mực lá thông `#19241E`. *Khác biệt cấu trúc:* Tách đôi theo đường chéo nhẹ (`clip-path`) thay vì hình chữ nhật thẳng; phần thông tin lịch trình mở xếp lớp bậc thang khi cuộn.
3. **`men-ngoc-thuy-tinh` (Men Ngọc & Thủy Tinh Mờ):** `trang-trong` · Thẻ sứ ngà `#F4F5F1`, lớp phủ xanh ngọc nhạt `#DDE7E1`, nhấn đồng mờ `#7A6342`. *Khác biệt cấu trúc:* Khung bo góc vát 45° kiểu tấm thẻ ngọc cổ (*chamfered corners* via `clip-path`); đặt song song phần gia đình hai họ trên hai mặt trước–sau có nút lật xem.
4. **`lua-to-tam-bao-loc` (Lụa Tơ Tằm Bảo Lộc):** `than-mat` · Thẻ lanh thô `#F4EEE4`, lớp voan kem ánh ấm `#FAF6EE`, mực nâu cà phê `#3A2921`. *Khác biệt cấu trúc:* Lớp voan trên chia đôi màn hình theo chiều ngang như ruy-băng lụa ôm lưng thiệp (*belly band*), khi mở tách sang hai mép để lộ toàn bộ album ảnh cưới ấm áp.

#### 4. Điểm khác biệt & Rào chắn chống "cringe"
- Không bao giờ để hiệu ứng sương mù làm xỉn hay mờ khuôn mặt cô dâu chú rể; không lạm dụng `backdrop-filter` liên tục làm nóng máy điện thoại.

---

### Mẫu 08: Hành Lang Triển Lãm Ngang (`hanh-lang-trien-lam-ngang` — Mới hoàn toàn)

#### 1. Ý tưởng chủ đạo & Trung tâm Tấm Thiệp
Đáp án dứt điểm cho bài toán triển lãm ảnh cưới: giữ tinh thần đi dạo xem tranh nhưng **phẳng hoàn toàn trên mặt 2D/2.5D (`Tracking Shot`)**, bỏ hoàn toàn phòng 3D tối mịt hay quay camera `±90°` gây chóng mặt của `phong-trien-lam` cũ. Trạm số `01` chính là **Tấm Thiệp Cưới Trưng Bày** đầy đủ thông tin, luôn có thanh chỉ dẫn 5 trạm và nút RSVP gắn cố định trên đầu.

```text
Desktop (1440px) — Thanh Trạm Cố Định + 5 Trạm Trượt Ngang Phẳng:
+--------------------------------------------------------------------+
| [Minh Quân & Thảo Vy · 22.11.2026]   (01 Mời) 02 Nhà 03 Ảnh 04 RSVP |
+--------------------------------------------------------------------+
|  ┌──────────────────────┐   ┌──────────────────┐   ┌───────────┐   |
|  │ TRẠM 01: TẤM THIỆP   │   │ TRẠM 02: HAI NHÀ │   │ TRẠM 03:  │-> |
|  │ Lời mời · Ngày Âm/D  │   │ Nhà Trai/Nhà Gái │   │ BỘ ẢNH    │   |
|  │ Địa điểm · RSVP ngay │   │                  │   │           │   |
|  └──────────────────────┘   └──────────────────┘   └───────────┘   |
+--------------------------------------------------------------------+

Mobile Zalo (390px) — Tự động chuyển thành Triển Lãm Dọc Sạch:
+-----------------------------------+
| [Thanh trên: Tên · Ngày · Nút RSVP]|
|  Trạm 01: Tấm Thiệp Chính         |
|  Trạm 02: Hai Gia Đình & Giờ Lễ   |
|  Trạm 03: Khung Ảnh Treo Tường    |
+-----------------------------------+
```

#### 2. Trải nghiệm chuyển động & Tương tác
- **Signature Moment (`moment`):** `{ id: 'wall-track', verb: 'track', verbLabel: 'Lướt ngang dọc tường tranh', trigger: 'click-or-wheel', durationMs: 320, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', reducedFallback: 'instant-swap' }`
- **Cơ chế:**
  - Trên desktop (`>= 900px`), bấm mũi tên, phím mũi tên, chấm trạm `01..05` hoặc cuộn chuột sẽ dịch ngang mượt mà giữa 5 trạm tường tranh (`transform: translateX()`, `320ms`), kết hợp dịch chuyển nền/tiền cảnh rất nhẹ (`<= 12px`) trong khung tranh đang xem (*Dolly* của `higgsfield.ai`).
  - Trên mobile (`< 900px`), **tự động chuyển sang cuộn dọc tự nhiên** để khách dùng Zalo một tay dễ dàng, không bị kẹt cuộn ngang.
- **Chế độ `?tier=lite` & `reduced`:** Bấm nút trạm nhảy tức thì không trượt dài; bỏ parallax bên trong khung tranh.
- **Tham chiếu:** `higgsfield.ai` (*Tracking Shot* & *Dolly*), `emil-design-eng` (`cubic-bezier(0.23, 1, 0.32, 1)`), bài học M1 từ `phong-trien-lam`.

#### 3. Bộ 4 Topic riêng biệt (Chất liệu + Cấu trúc + Tương tác)
1. **`bao-tang-my-thuat` (Bảo Tàng Mỹ Thuật):** `trang-trong` · Tường vôi ấm `#F2EFE9`, mực gỗ gụ `#241D18`, bảng tên đồng thau `#9B7843`. *Khác biệt cấu trúc:* Khung ảnh có **bo viền hai tầng (double archival mat)** và bảng chú thích nhỏ đặt lệch dưới góc phải từng bức tranh như bảng danh mục bảo tàng.
2. **`phong-tranh-duong-dai` (Phòng Tranh Đương Đại — White Cube):** `than-mat` · Tường trắng thạch cao `#F9F9F7`, mực đen chuẩn `#141414`, nhấn son tối giản `#B82925`. *Khác biệt cấu trúc:* Bỏ toàn bộ khung bo; ảnh tràn cạnh trên tỷ lệ tự do (ngang, vuông, dọc xen kẽ nhịp bất đối xứng) với chữ đề mục cỡ lớn dính sát mép dưới.
3. **`gac-xep-go-am` (Gác Xép Gỗ Ấm):** `than-mat` · Tường gỗ trầm ấm `#2A221D`, giấy kem `#F5EFE6`, ánh đèn hắt vàng ấm `#D8A25E`. *Khác biệt cấu trúc:* Mỗi trạm ảnh có **vùng sáng rọi hình nón dịu phía trên** (`radial-gradient` tĩnh ở tường, không rọi gắt lên da mặt) tạo không gian trưng bày buổi tối ấm cúng.
4. **`nha-kinh-thuc-vat` (Nhà Kính Thực Vật):** `than-mat` · Kính xám sương `#EBF0EC`, khung sắt đen mảnh `#1B231E`, nhấn xanh xô thơm `#446250`. *Khác biệt cấu trúc:* Chia nền tường bằng **hệ khung kính song sắt mảnh `1px`**; trạm RSVP thiết kế như bàn ghi danh đặt giữa nhà kính có sơ đồ vườn cây.

#### 4. Điểm khác biệt & Rào chắn chống "cringe"
- Không dùng nền tối đen mờ 22%, không nạp 3D WebGL làm chậm máy tầm trung, không bao giờ bắt người dùng điện thoại phải vuốt ngang khó chịu.

---

### Mẫu 09: Sổ Tay Niên Lịch & Bảng Lễ (`so-tay-nien-lich` — Mới hoàn toàn)

#### 1. Ý tưởng chủ đạo & Trung tâm Tấm Thiệp
Lấy cảm hứng từ **Lịch Vạn Niên & Sổ Ghi Ngày Trọng Đại của gia đình Việt** — đặt **Con số Ngày Cưới (`22`) cùng Ngày Âm Lịch** làm trung tâm kiến trúc cao gấp 8 lần chữ thường, bên cạnh là bảng kê lễ nghi thẳng hàng tuyệt đối theo chuẩn `tabular-nums`.

```text
Desktop (1440px) — Tờ Lịch Ghim Trái (42%) & Bảng Lễ Phải (58%):
+-----------------------------+----------------------------------------+
|  THÁNG 11 · NĂM 2026        |  LỄ THÀNH HÔN · MINH QUÂN & THẢO VY    |
|  ┌───────────────────────┐  |  ────────────────────────────────────  |
|  │          22           │  |  17:30  Đón khách tại sảnh             |
|  │       THỨ BẢY         │  |  18:30  Nghi thức Thành Hôn            |
|  │  13 tháng 10 Âm lịch  │  |  19:00  Khai tiệc & Chung vui          |
|  └───────────────────────┘  |  ────────────────────────────────────  |
|  [Đếm ngược ngày lành]      |  Hai Gia Đình · Bản Đồ · RSVP 3 dòng   |
+-----------------------------+----------------------------------------+

Mobile Zalo (390px) — Tờ lịch xé đầu trang + Bảng kê giờ:
+-----------------------------------+
|  [Tờ lịch: 22 · Thứ Bảy · Âm lịch]|
|  Minh Quân & Thảo Vy · Địa điểm   |
|  Bảng giờ lễ kẻ dòng · RSVP       |
+-----------------------------------+
```

#### 2. Trải nghiệm chuyển động & Tương tác
- **Signature Moment (`moment`):** `{ id: 'almanac-leaf-settle', verb: 'turn', verbLabel: 'Lật tờ lịch ngày lành', trigger: 'click', durationMs: 300, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', reducedFallback: 'instant-settle' }`
- **Cơ chế:**
  - Bìa mở là tờ lịch "Ngày Hẹn Chung Đôi" có chốt ghim trên đỉnh; bấm mở khiến tờ phủ trượt lên nhẹ `18px` (`300ms`), để lộ tờ lịch chính thức mang ngày dương + âm lịch và lời mời trang trọng.
  - Mọi cột giờ trong bảng lễ đều căn dọc chuẩn `tabular-nums`, bấm vào dòng nào sẽ mở mượt thẻ bản đồ/lưu lịch của nghi thức đó (`200ms`).
- **Chế độ `?tier=lite` & `reduced`:** Bỏ động tác nhấc tờ lịch; mở thẳng trang lịch và bảng kê giờ đầy đủ.
- **Tham chiếu:** `web-design-guidelines` (`tabular-nums`), `impeccable` (căn lưới đường kẻ mảnh thay hộp thẻ).

#### 3. Bộ 4 Topic riêng biệt (Chất liệu + Cấu trúc + Tương tác)
1. **`lich-boc-co-dien` (Lịch Bóc Gia Đình Cổ Điển):** `trang-trong` · Giấy báo ngà `#F7F3E9`, con số đỏ son `#B82924`, mực than `#1D1B1A`. *Khác biệt cấu trúc:* Đỉnh tờ lịch có **nẹp kim loại giả lập với 2 đinh tán mảnh**; khung giờ và ngày âm lịch đóng viền đỏ mảnh kiểu lịch truyền thống nhưng trình bày thoáng kiểu Thụy Sĩ.
2. **`so-gia-pha-bia-vai` (Sổ Ghi Lễ Bìa Vải Chàm):** `trang-trong` · Gáy vải chàm `#1D2C42`, trang giấy lanh `#F5F2EB`, mực xanh đen `#18202B`. *Khác biệt cấu trúc:* Gắn **dải gáy vải dọc bên trái** chứa mục lục nhanh hai họ; cột bên phải kẻ dòng ngang cách đều kiểu sổ ghi chép trang nghiêm.
3. **`nien-lich-thien-van` (Niên Lịch Thiên Văn & Tuần Trăng):** `than-mat` · Nền xanh Phổ sâu `#132338`, chữ giấy da `#F3EFE3`, nhấn vàng đồng `#C9A45C`. *Khác biệt cấu trúc:* Phía trên ngày âm lịch đặt **biểu đồ SVG tĩnh vẽ đúng pha trăng của ngày cưới** (như trăng tròn ngày Rằm / 13 Âm lịch), thay đổi bảng giờ thành cột tọa độ tinh giản.
4. **`thuc-don-hen-gap` (Bảng Hẹn & Thực Đơn Tiệc Tối):** `than-mat` · Giấy kem ấm `#F6F1E7`, mực xanh ô-liu `#233326`, nhấn đất nung `#9E4730`. *Khác biệt cấu trúc:* Tích hợp mục ghi chú món ăn / chỗ ngồi ngay trong bảng RSVP kẻ dòng bên cạnh khung giờ đón tiếp và sơ đồ bàn tiệc.

#### 4. Điểm khác biệt & Rào chắn chống "cringe"
- Tuyệt đối không dùng hình vẽ xé lịch bay lượn kiểu hoạt hình; con số lớn vẫn bảo đảm khi thu về `320px` không tràn ngang (`clamp()` chuẩn).

---

### Mẫu 10: Bàn Soi Ánh Sáng (`ban-soi-anh-sang` — Mới hoàn toàn)

#### 1. Ý tưởng chủ đạo & Trung tâm Tấm Thiệp
Đặt **Tấm thiệp cưới dập chữ nổi (Letterpress Card)** nằm trang trọng bên trái mặt bàn soi sáng studio (`5000K Light Table`), còn bên phải sắp xếp ngăn nắp 4 ô vật mẫu vật lý (khung ảnh phim, nhành lá lưu trữ, sơ đồ địa điểm, thẻ màu trang phục). Khách bấm chọn ô nào, đèn bàn soi dịu nhẹ rọi sáng ô đó và hiện chi tiết sắc nét.

```text
Desktop (1440px) — Mặt Bàn Soi Thiệp Chính & 4 Ô Vật Mẫu:
+----------------------------------+-----------------------------------+
|  [TẤM THIỆP DẬP CHỮ NỔI]         |  ┌─────────────┐ ┌─────────────┐  |
|   Kính mời [Tên khách]           |  │ 01 Ảnh Film │ │ 02 Hai Nhà  │  |
|   Minh Quân & Thảo Vy            |  └─────────────┘ └─────────────┘  |
|   22.11.2026 (13/10 Âm lịch)     |  ┌─────────────┐ ┌─────────────┐  |
|   Địa điểm · Giờ lễ              |  │ 03 Bản Đồ   │ │ 04 Hồi Âm   │  |
|   [Mở khung xác nhận RSVP]       |  └─────────────┘ └─────────────┘  |
+----------------------------------+-----------------------------------+
                                     ^ Đèn soi ấm nhẹ sáng ô đang chọn

Mobile Zalo (390px) — Thiệp Chính trên + Lưới 2×2 ô soi + RSVP:
+-----------------------------------+
|  [Thiệp Chính: Tên · Ngày · Nơi]  |
|  [01 Ảnh]      [02 Hai Nhà]       |
|  [03 Bản Đồ]   [04 Mừng & Lưu Bút]|
|  [Khung chi tiết + RSVP]          |
+-----------------------------------+
```

#### 2. Trải nghiệm chuyển động & Tương tác
- **Signature Moment (`moment`):** `{ id: 'backlight-focus', verb: 'illuminate', verbLabel: 'Rọi sáng bàn soi mẫu', trigger: 'click', durationMs: 240, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', reducedFallback: 'instant-highlight' }`
- **Cơ chế:**
  - Bìa mở là công tắc nguồn đèn bàn soi gọn gàng (chạm 1 lần bật ánh sáng ấm lên mặt thiệp trong `280ms` — không làm đen kịt màn hình lúc mới vào).
  - Các ô vật mẫu xếp thẳng hàng trực giao (**tuyệt đối không rải lộn xộn nghiêng ngả**); khi chạm/di vào ô nào, vệt sáng hậu cảnh ấm lên trong `240ms` (`opacity` + đổi viền, không xoay hình học).
- **Chế độ `?tier=lite` & `reduced`:** Bàn soi sáng sẵn đồng đều; bấm vào ô nào chuyển trực tiếp đến phần nội dung/RSVP đó.
- **Tham chiếu:** `motionsites.ai` (*Apsis* & *Saurian Atlas* ánh sáng phản hồi), `higgsfield.ai` (*Soft Cross* & *Contre-jour*).

#### 3. Bộ 4 Topic riêng biệt (Chất liệu + Cấu trúc + Tương tác)
1. **`ban-soi-5000k` (Bàn Soi Film Studio 5000K):** `than-mat` · Mặt kính xám trung tính `#E9ECEF`, thiệp trắng sữa `#FFFFFF`, chữ đen chuẩn `#16181A`, viền sáng ấm `#D99B43`. *Khác biệt cấu trúc:* Ô mẫu `01..04` đóng viền nhựa phim trượt có lỗ khóa góc; bấm từng ô mở khay phóng lớn ngay dưới lưới mà không nhảy trang.
2. **`xuong-kien-truc-sang` (Bàn Vẽ Sáng Kiến Trúc):** `trang-trong` · Giấy can xanh nhạt `#EBF0F2`, mực than `#1B2329`, nhấn đồng đỏ `#A14B32`. *Khác biệt cấu trúc:* Chia bàn bằng **thước kẻ ô vuông kỹ thuật `24px` siêu mảnh**; ô bản đồ hiển thị trực tiếp tỷ lệ khoảng cách và các mốc nhận diện địa điểm.
3. **`bang-mau-vai-atelier` (Bảng Mẫu Vải Thiết Kế):** `than-mat` · Mặt vải lanh thô `#EFECE4`, mực nâu đậm `#2C221E`, nhấn mận trầm `#7B2D3B`. *Khác biệt cấu trúc:* Bổ sung **dải 4 mẫu màu trang phục dự tiệc (Dress Code Swatches)** dạng ô cắt vải gọn gàng nằm ngay cạnh thẻ mời chính và khung QR.
4. **`goc-ban-tra-gom` (Bàn Trà Ánh Sáng & Gốm Men):** `trang-trong` · Gỗ tần bì sáng `#F2EDE3`, men ngọc nhạt `#DCE3DC`, mực rêu đậm `#1E2B22`. *Khác biệt cấu trúc:* Nhấn mạnh cảm giác thư thái, giãn rộng lề mặt bàn; 4 ô mẫu xếp thành **khay trà chữ nhật ngang 1 hàng** trên desktop tạo nhịp nhìn bình yên.

#### 4. Điểm khác biệt & Rào chắn chống "cringe"
- Vật mẫu xếp vuông vức trên lưới sạch (không làm kiểu bàn làm việc bừa bộn rối mắt); hiệu ứng rọi sáng luôn nằm **phía sau** mặt giấy, không làm chói lóa chữ.

---

### Mẫu 11: Thiệp Bàn Tiệc & Sổ Lưu Bút (`thiep-ban-tiec` — Mới hoàn toàn)

#### 1. Ý tưởng chủ đạo & Trung tâm Tấm Thiệp
Đưa trải nghiệm **tấm thẻ tên đặt trên bàn tiệc tối (`Place-Card & Ceremony Menu`)** làm trọng tâm: ngay khi khách mở link có `?k=Tên_Khách`, tấm thẻ dựng trang trọng ở nửa trái màn hình cất lời chào đích danh và giữ nguyên tên khách suốt hành trình; nửa phải là **Bảng Lưu Bút & Chọn Chỗ Tham Dự trực tiếp** gọn trong 3 trường.

```text
Desktop (1440px) — Thẻ Tên Bàn Tiệc (50%) & Sổ Lưu Bút Trực Tiếp (50%):
+------------------------------------+------------------------------------+
|  ┌──────────────────────────────┐  |  XÁC NHẬN CHỖ NGỒI & LƯU BÚT       |
|  │  KÍNH MỜI: [Tên khách ?k=]   │  |  [Tên khách]  [Tham dự / Bận]      |
|  │  ──────────────────────────  │  |  [Gửi lời chúc nhanh]              |
|  │  Minh Quân & Thảo Vy         │  |  ────────────────────────────────  |
|  │  22.11.2026 · 13/10 Âm lịch  │  |  LỜI CHÚC TỪ QUAN KHÁCH            |
|  │  Sảnh Hoa Sữa · Hà Nội       │  |  · Anh Hùng: "Chúc hai bạn..."     |
|  │  [Thực đơn nghi lễ 3 phần]   │  |  · Chị Linh: "Trăm năm..."         |
|  └──────────────────────────────┘  |  [Mừng Hỷ VietQR]                  |
+------------------------------------+------------------------------------+

Mobile Zalo (390px) — Thẻ tên đặt bàn trên + Ngăn kéo Lưu Bút dưới:
+-----------------------------------+
|  [Thẻ Bàn Tiệc: Kính mời [Tên] ·  |
|   Cặp đôi · Ngày · Địa điểm]      |
|  [Nút mở ngăn xác nhận & Lời chúc]|
|  [Danh sách lời chúc & Ảnh]       |
+-----------------------------------+
```

#### 2. Trải nghiệm chuyển động & Tương tác
- **Signature Moment (`moment`):** `{ id: 'place-card-seat', verb: 'seat', verbLabel: 'Đặt thẻ tên vào bàn tiệc', trigger: 'click', durationMs: 280, easing: 'cubic-bezier(0.32, 0.72, 0, 1)', reducedFallback: 'instant-settle' }`
- **Cơ chế:**
  - Khi bấm mở thiệp (`<= 280ms`), tấm thẻ tên cá nhân hóa trượt nhẹ `14px` vào rãnh đế chữ U tinh giản ở đáy thẻ; trên mobile, ngăn kéo RSVP & Lưu Bút mở trượt theo đường cong chuẩn `--ease-drawer`.
  - Lời chúc mới vừa gửi được gắn ngay lên đầu bảng lưu bút phía bên phải như một mẩu giấy ghi chú mới, không tải lại trang.
- **Chế độ `?tier=lite` & `reduced`:** Thẻ đứng yên trên đế; trên mobile khung RSVP mở phẳng cố định thay ngăn kéo trượt.
- **Tham chiếu:** `rauno.me` & `emil-design-eng` (`--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`), `impeccable` `typeset.md`.

#### 3. Bộ 4 Topic riêng biệt (Chất liệu + Cấu trúc + Tương tác)
1. **`tiec-toi-duoi-tan-cay` (Tiệc Tối Dưới Tán Cây):** `than-mat` · Vải lanh đá xám ấm `#EAE7DF`, mực ô-liu thẫm `#1F2B20`, nhấn sáp ong `#9C7232`. *Khác biệt cấu trúc:* Thẻ tên có khung hình **vòm mềm trên đỉnh** (`border-radius: 999px 999px 12px 12px`, tạo bằng CSS thuần không clip-art), trình bày lịch lễ như thực đơn 3 phần rõ ràng.
2. **`phong-tra-chieu` (Phòng Trà Chiều Thanh Nhã):** `trang-trong` · Giấy sứ vỏ trứng `#FBF9F4`, mực nâu trà ô-long `#38281E`, chỉ vàng mảnh `#B89456`. *Khác biệt cấu trúc:* Chia thẻ tên thành **2 nếp gập ngang dáng lều (`tent card`)** với đường gân gấp nổi bật ở chính giữa; cột phải đặt mục "Gửi lời chúc & QR" cân đối đối xứng.
3. **`bistro-sai-gon` (Tiệc Tối Thành Thị):** `than-mat` · Giấy kem `#F7F2E8`, mực đỏ rượu vang `#6E1B26`, chữ đen than `#1B1918`. *Khác biệt cấu trúc:* Thẻ tên dùng khung viền kép kiểu thực đơn cổ điển; bảng giờ lễ căn cột thẳng hàng bằng `tabular-nums`, bổ sung ô chọn ghi chú chế độ ăn chay/dị ứng gọn trong RSVP.
4. **`mam-com-gia-dinh` (Tiệc Ấm Cúng Gia Đình):** `trang-trong` · Giấy bông mộc chưa tẩy `#F4EFE6`, mực than nâu `#29211C`, nhấn đất nung gốm `#A24936`. *Khác biệt cấu trúc:* Mở rộng khung **Thông tin Hai Gia Đình** lên ngay dưới thẻ tên khách để ông bà, họ hàng dễ đọc cỡ chữ lớn `>= 17px`; bảng lưu bút hiển thị dạng các dòng chữ rộng thoáng dễ đọc.

#### 4. Điểm khác biệt & Rào chắn chống "cringe"
- Không gắn thẻ tên vào các đĩa đồ ăn vector giả; giữ mọi lời chúc và form RSVP dễ đọc cả trên `320×568` mà không bị ngăn kéo che khuất nút.

---

### Tổng hợp đối chiếu 11 Mẫu × 44 Topic (Kiểm tra Bịt-logo & H7)

| # | Theme ID dự kiến | Tên hiển thị | Layout đặc trưng | Signature Moment (`<=450ms`) | Giọng chủ đạo | Nguồn gốc |
|---|---|---|---|---|---|---|
| 01 | `photobooth` | Photobooth Dải Ảnh | `folio` / dải 4 khung `photo-strip` | `shutter-print` (`360ms`) | `than-mat` | Nâng cấp tại chỗ `packages/themes/photobooth/` (`65c554f` / `b3ebf11`) |
| 02 | `the-len-may-bay` | Thẻ Hành Trình | `custom` / vé kèm cuống RSVP xé | `perforate-detach` (`320ms`) | `trang-trong` | Nâng tầm `prototypes/the-len-may-bay/` (`b7e0524`) |
| 03 | `album-nhac` | Bìa Đĩa Đôi | `split` / bìa 1:1 + Liner Notes | `sleeve-unsheathe` (`340ms`) | `than-mat` | Nâng tầm `prototypes/album-nhac/` (`b7e0524`) |
| 04 | `binh-phong-tam-boi` | Bình Phong Tam Bội | `custom` / 3 cánh 28-44-28 | `crease-unfold` (`380ms`) | `trang-trong` | Seed 1 mới |
| 05 | `bang-phim-tiep-xuc` | Bảng Phim Tiếp Xúc | `hub` / Colophon + lưới `01–08` | `loupe-rack-focus` (`240ms`) | `than-mat` | Seed 2 mới |
| 06 | `an-ban-kho-lon` | Ấn Bản Khổ Lớn | `folio` / 12 cột Thụy Sĩ + lề dính | `develop-register` (`420ms`) | `trang-trong` | Template 5 / Seed 3 |
| 07 | `giay-can-xep-lop` | Giấy Can Xếp Lớp | `custom` / 2 lớp giấy xếp chồng | `vellum-peel` (`320ms`) | `trang-trong` | Seed 6 mới |
| 08 | `hanh-lang-trien-lam-ngang` | Hành Lang Phẳng | `pager` / 5 trạm ngang (dọc mobile) | `wall-track` (`320ms`) | `than-mat` | Seed 7 mới |
| 09 | `so-tay-nien-lich` | Sổ Tay Niên Lịch | `split` / lịch 42% + bảng giờ 58% | `almanac-leaf-settle` (`300ms`) | `trang-trong` | Seed 8 mới |
| 10 | `ban-soi-anh-sang` | Bàn Soi Ánh Sáng | `hub` / thiệp nổi + 4 ô vật mẫu | `backlight-focus` (`240ms`) | `than-mat` | Seed 9 mới |
| 11 | `thiep-ban-tiec` | Thiệp Bàn Tiệc | `split` / thẻ tên 50% + lưu bút 50% | `place-card-seat` (`280ms`) | `than-mat` | Seed 10 mới |

> **Lưu ý WCAG cho 44 bảng màu Topic ở trên:** Mọi cặp `--sh-surface` / `--sh-ink` chính đều đạt `>= 9.8:1`, nhưng các màu nhấn vàng ấm / hổ phách / đồng nhạt (như `#B88A44`, `#D99B43`, `#C8A96E`) chỉ đạt ~`2.4:1–3.7:1` trên nền sáng — khi triển khai **bắt buộc** ghép với `--sh-accent-ink` tối có tương phản cao (`>= 4.5:1`) trên nút/nhãn và **tuyệt đối không** dùng làm chữ thường `< 18.67px` hoặc `::placeholder` trên nền giấy sáng (xem thêm Phần 4.2.4).

---

## Phần 4 — Quy Chuẩn Triển Khai Cho Claude (`@sayhello/engine` & `docs/RULES.md`)

Phần này tóm tắt chính xác cách chuyển hóa các đặc tả ở Phần 1–3 thành mã nguồn sạch chạy xanh trên `D:\MyCode\SayHello`.

### 4.1 Cơ chế `data-topic` để mỗi Topic thay đổi thực chất cấu trúc & tương tác (Không chỉ đổi màu)

Khi kiểm tra `packages/engine/src/render.js:31,96,133`, `packages/engine/src/model.js:41` và `packages/engine/src/client/runtime.js:116,125`, cần lưu ý một chi tiết kiến trúc quan trọng:
- `renderDocument()` đã tự động gắn thuộc tính **`data-topic="<topic-id>"`** lên thẻ `<html>` ngay trong SSR (cho route `/demo/[theme]/[topic]/`) và `buildEarlyScript()` gắn **`document.documentElement.dataset.topic`** trước lần vẽ đầu tiên (cho query `?topic=<id>`).
- Tuy nhiên, tại `render.js:31`, `renderDocument()` gọi `buildContext(theme, invite, { assetBase })` (`model.js:41`) **không truyền `opts.topic`**, nên **`ctx.topic` CHỈ tồn tại và dùng được trong `mount(el, ctx)`** (`runtime.js:125`) — **tuyệt đối không dùng `ctx.topic` trong `render(ctx)`** (trên server luôn là `undefined`, mọi topic đều xuất cùng một bộ HTML nền).

**Cách triển khai chuẩn, an toàn 100% cho cả SSR `/demo/[theme]/[topic]/` lẫn `?topic=` tức thì:**
1. **Khác biệt cấu trúc & bề mặt trong `theme.css` qua `html[data-topic="..."]`:**
   - Định nghĩa các khối ngữ nghĩa sạch trong `render(ctx)` và dùng selector `html[data-topic="ten-topic"]` trong `theme.css` để thay đổi thực thụ: tỷ lệ `grid-template-columns` / `grid-template-areas`, `order` đảo thứ tự khối, `aspect-ratio` khung ảnh (`4:5` vs `1:1` vs `3:2`), hình dáng khung (`clip-path` vát góc / đục lỗ cuống vé / dải lỗ phim), hoặc bật/tắt họa tiết SVG/CSS đặc trưng theo từng topic.
2. **Khác biệt tương tác & nhãn theo Topic trong `mount(el, ctx)`:**
   - Tuyệt đối không đọc `window`/`document` hoặc `ctx.topic` trong `render(ctx)`.
   - Trong `mount(el, ctx)`, đọc topic ban đầu qua `ctx.topic?.id || document.documentElement.dataset.topic || ctx.theme.defaultTopic || ctx.theme.topics?.[0]?.id` để kích hoạt hành vi vi mô, nhãn dấu triện hoặc bộ lọc tương tác riêng của topic đó; **đồng thời bắt buộc đăng ký `ctx.on('topic', entry => ...)`** (`runtime.js:116`) để cập nhật ngay phần DOM tương tác đặc thù khi khách chuyển đổi topic trực tiếp (`ctx.setTopic(id)`) mà không tải lại trang.

### 4.2 Hợp đồng bắt buộc của từng gói `packages/themes/<id>/`

1. **Khai báo qua `composeInvitation` / `defineTheme` (`packages/engine/src/define-theme.js`):**
   - `id`: chữ thường không dấu nối bằng gạch ngang (`/^[a-z0-9]+(-[a-z0-9]+)*$/`).
   - `layout`: chọn trong `LAYOUTS` (`folio`, `lookbook`, `deck`, `split`, `scroll`, `pager`, `stage`, `hub`, `chat`, `custom`) — có thể truyền object `{ id: 'custom', archetype: 'tri-fold', ... }`.
   - `moment`: khai báo đầy đủ `{ id, verb, verbLabel, trigger, durationMs, easing, reducedFallback }`, trong đó `gateMs <= 900` (chuẩn `450`).
   - `topics`: tối thiểu `2–4` topic, mỗi topic có `id`, `name`, `desc`, `swatch`, `themeColor`, `vars` (đủ các biến `--sh-bg`, `--sh-surface`, `--sh-ink`, `--sh-accent`, `--sh-accent-ink`, `--sh-foil`, `--sh-soft`, `--sh-panel`, `--sh-font-display`, `--sh-font-body`), tùy chọn `fonts` (kiểm tra có subset `vietnamese`).
   - `scenes`: nếu có `gate` thì tối đa 1 và bắt buộc nằm ở `scenes[0]`; mọi cảnh dùng `motion.cinematic` bắt buộc có `motion.lite`; `provides` toàn bộ các cảnh phải phủ đủ `'when'`, `'where'`, `'rsvp'` để `theme.fallback.length === 0`.
2. **Bảo mật, Chữ Việt & VietQR:**
   - Luôn bọc HTML động bằng `` html`...` ``; chỉ dùng `raw()` cho SVG tĩnh nội bộ; tách ký tự bằng `splitText()` (`Intl.Segmenter`).
   - VietQR luôn gọi `qrUrl(a, 'Mung cuoi ' + plain(ctx.guest))` (`%20`, không dùng dấu `+`) và cập nhật theo `?k=` trong `mount()`.
   - Hỗ trợ đầy đủ `?k=` (`[data-guest]`), `?n=` (`[data-ev]` + `.sh-group-note`), `?topic=` / `?p=` (bảo vệ `__proto__`), và `?open=1`.
   - Đảm bảo `#sh-quick` hiện lại bình thường khi cuộn ngược lên đầu trang (`!is-away`).
3. **Chuẩn ảnh tự chứa & Xử lý xung đột MD5 với `sharp`:**
   - Đặt ảnh trong `packages/themes/<id>/images/` (tuyệt đối không request sang `/demo-*/` hay cổng `:3001`).
   - Dùng `sharp` đọc từ `assets/anh-minh-hoa/<theme>/` -> `resize()` đúng tỷ lệ khung (`width: 900..1200`) -> `jpeg({ quality: 82, mozjpeg: true })` hoặc `webp({ quality: 84 })` -> xuất vào `packages/themes/<id>/images/`. Vừa giữ đúng bộ ảnh thật đã duyệt (không AI), vừa bảo đảm MD5 duy nhất 100% trên toàn kho.
   - **Lưu ý cài đặt `sharp`:** Hiện `node_modules/sharp` đang có sẵn cục bộ trên máy, nhưng **`sharp` chưa được khai báo trong `package.json` `devDependencies`** (cũng như `apps/web/package.json` hay `packages/engine/package.json`). Nếu đưa script xử lý ảnh vào repo, hãy khai báo thêm `sharp` vào `devDependencies` ở `package.json` gốc; nếu không, chỉ chạy dưới dạng script dựng ảnh một lần (one-off build script) trên máy phát triển.
   - Với mẫu có tách lớp 2.5D (`ctx.imgPair`), giữ overscan đối xứng `--cs-bleed: 10px` và fallback `.no-fg`.
4. **Kiểm tra Responsive, Tương phản & E2E (`docs/RULES.md`):**
   - `docOverflow = 0` (`scrollWidth <= innerWidth + 2`) trên cả `320×568`, `390×844` và `1440×900`.
   - Thân chữ `>= 16px`; **mọi nút văn bản tiếng Việt hiển thị trên DOM `>= 13px`** (bao gồm chú thích nhỏ, `::placeholder`, nhãn đồng hồ đếm ngược).
   - Tương phản `>= 4.5:1` chữ thường (kể cả `::placeholder`) / `>= 3.0:1` chữ lớn; chạm tối thiểu `44×44px` (`48px` cho nút chính & ô nhập). **Cảnh báo màu nhấn vàng ấm / hổ phách** (vd: `#B88A44`, `#D99B43`, `#C8A96E`): trên nút và huy hiệu **bắt buộc** dùng `--sh-accent-ink` màu tối tương phản cao (`>= 4.5:1`), và **tuyệt đối không** dùng trực tiếp các mã màu vàng/đồng nhạt này làm chữ thân `< 18.67px` hay `::placeholder` trên nền giấy sáng (`>= 4.5:1`).
   - Luôn viết `packages/themes/<id>/test/contract.test.js` kiểm tra `defineTheme`, `renderDocument` cho tất cả `topics`, chống XSS `<script>`, chống `?topic=__proto__`, và không trùng MD5 ảnh.
   - Chạy đồng bộ tự động qua `npm run sync -w @sayhello/web` (tuyệt đối không sửa tay 5 tệp đăng ký cũ) và không tạo `apps/web/README.md`.

### 4.3 Lộ trình thực thi đề xuất cho Claude (Ưu tiên từ tác động cao nhất)

1. **Pha A — Dọn nền & Chốt quản trị (`1` lượt gọn):**
   - Xin chủ dự án chốt nhanh phạm vi 2 điểm ở Phần 0.2: nâng cấp tại chỗ `packages/themes/photobooth/` (đã có sẵn trên đĩa từ `b3ebf11`, chưa có `test/contract.test.js`) và dùng `sharp` tái mã hóa ảnh từ `assets/anh-minh-hoa/<theme>/` (chọn thêm `sharp` vào `devDependencies` gốc hoặc chạy script một lần).
   - Làm sạch emoji `❤` trong `packages/engine/src/voice.js`; chạy lại `npm test -w @sayhello/engine`.
2. **Pha B — Nâng tầm 3 nguyên mẫu đã có nền móng (`photobooth`, `the-len-may-bay`, `album-nhac`):**
   - Nâng cấp tại chỗ `packages/themes/photobooth/` thành Mẫu 01 (`folio` / `photo-strip`) và triển khai Mẫu 02 (từ `prototypes/the-len-may-bay/`) + Mẫu 03 (từ `prototypes/album-nhac/`) lên `@sayhello/engine` với đầy đủ 4 topic cấu trúc thực thụ mỗi mẫu + `contract.test.js`.
3. **Pha C — Nâng cấp 4 mẫu M2 hiện có & trang chủ `/`:**
   - Nâng cấp `topics[]` của `thiep-gap-doi`, `chieu-sau`, `hop-ky-uc`, `song-gia` bằng CSS `html[data-topic="..."]` & `mount()` (kèm `ctx.on('topic', ...)`) để từng topic có cấu trúc/bố cục/tương tác riêng; sửa `.jb-tabbar` của `hop-ky-uc` thành chuyển ngăn thật và sửa mobile 3 nếp gấp cho `thiep-gap-doi`.
   - Nâng cấp `apps/web/src/app/page.tsx`: thêm sơ đồ cấu trúc thu nhỏ, liên kết thẳng `/demo/[theme]/[topic]/`, bộ lọc `trang-trong` / `than-mat`, và nút xem trước `390px` / `1440px`. *(Nhớ đọc `apps/web/node_modules/next/dist/docs/` trước khi sửa `apps/web/`.)*
4. **Pha D — Xây dựng 8 mẫu kiến trúc mới (Mẫu 04 → Mẫu 11):**
   - Ưu tiên triển khai trước các mẫu lấp khoảng trống rõ nhất trên thị trường: `an-ban-kho-lon` (Template 5), `so-tay-nien-lich`, `giay-can-xep-lop`, `binh-phong-tam-boi`, tiếp theo là `bang-phim-tiep-xuc`, `hanh-lang-trien-lam-ngang`, `ban-soi-anh-sang`, `thiep-ban-tiec`.
   - Sau mỗi mẫu mới, chạy đủ bộ kiểm tra:
     ```powershell
     npm test -w @sayhello/engine
     node --test packages/themes/*/test/contract.test.js
     npm run lint -w @sayhello/web
     npx --prefix apps/web tsc --noEmit --incremental false -p apps/web/tsconfig.json
     npm run build
     node tests/e2e/run.mjs --tier=all
     # Khi server Next.js đang chạy ở :3000:
     npm run test:smoke
     ```
