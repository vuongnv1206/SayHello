# Đề Xuất Mở Rộng Sản Phẩm SayHello (Tài Liệu Định Hướng Cho Claude Design & Triển Khai)

> **Phạm vi & mục đích:** Tài liệu đặc tả mở rộng sản phẩm cho SayHello cân bằng theo cả ba hướng (**Mẫu / Concept thiệp mới · Tính năng sản phẩm · Trải nghiệm người dùng**), được lập dựa hoàn toàn trên hiện trạng mã nguồn, tài liệu nội bộ và bộ tiêu chí đánh giá của team tại `D:\MyCode\SayHello`. Tài liệu này dùng làm đầu vào trực tiếp để Claude dựng nguyên mẫu tĩnh (`prototypes/`), thiết kế UI/UX và triển khai trên `@sayhello/engine`, `packages/themes/`, `apps/web/` và `supabase/migrations/` sau khi được chủ dự án duyệt theo từng cổng.

---

## Phần 1 — Tóm Tắt Điều Hành

### 1.1. Bối cảnh hiện tại
Sau đợt tái cấu trúc ngày 26/11–02/12/2026 trên nhánh `main` duy nhất, SayHello đã hoàn thiện nền tảng cốt lõi gồm:
- **7 mẫu thiệp cưới thuần HTML/JS/CSS (`packages/themes/`):** `duong-ruoc-dau`, `gio-lanh`, `hy-khoi`, `khan-voan`, `song-hy`, `thap-ly`, `vuon-trang`.
- **Bộ máy thiệp `@sayhello/engine` (`packages/engine/src/`):** hỗ trợ `defineTheme()`, `composeInvitation()`, `renderDocument()` SSR, `topics[]` đổi cấu trúc qua `html[data-topic]`, `ctx.imgPair()`, `?tier=lite`, `?k=` (tên khách), `?n=` (nhóm khách), `reveal()`, `ambient()`, VietQR và hệ khối dùng chung (`blocks.js`).
- **Ứng dụng web & Cổng cặp đôi (`apps/web/`, `supabase/migrations/`):** trang giới thiệu `/`, trang thử tên `/thu/[theme]/`, thiệp thật `/t/[slug]/`, đăng nhập Magic Link `/dang-nhap/`, quản lý thiệp `/quan-ly/`, soạn thiệp `/tao-thiep/`, xem khách & ẩn lời chúc `/quan-ly/[slug]/`.

Tuy vậy, khi đối chiếu toàn diện 7 mẫu thiệp, mã nguồn `apps/web/` và dữ liệu Supabase, sản phẩm đang lệch pha ở ba điểm:
1. **7 mẫu thiệp hiện tại đẹp về nghi thức truyền thống nhưng quá đồng nhất về giọng điệu, bố cục, kiểu chữ và sắc độ bìa** (`7/7` dùng `voice: 'trang-trong'`, `7/7` dùng `Be Vietnam Pro` + serif cổ điển + chữ viết tay script, `6/7` mở bìa tối màu bão hoà kèm nhũ vàng, `7/7` có nghi thức `data-ritual` `1400–1950ms`).
2. **Cổng cặp đôi mới đạt mức MVP nhập liệu cơ bản:** cặp đôi chưa tải được ảnh cưới riêng, chưa nhập được tên đầy đủ/hai họ/ngày Âm lịch/nhạc nền, chưa có live preview, chưa có ảnh `og:image` khi gửi link `/t/[slug]/` qua Zalo, chưa tạo được link mời `?k=`/`?n=` hàng loạt và chưa xoá hay đóng nhận RSVP độc lập với trạng thái công khai.
3. **Trải nghiệm người dùng cuối vẫn còn ma sát đặc thù của Việt Nam:** chia sẻ qua Zalo WebView, `.ics`/bản đồ trong trình duyệt nội bộ, mã QR `compact2` rườm rà chữ và logo, sự không đồng nhất giữa các mẫu ở form RSVP (`wish: false` ở 4/7 mẫu nhưng 3 mẫu vẫn để `wish: true`), nút nổi che nội dung và mâu thuẫn chưa chốt giữa nền tối `#14110F` với định hướng nền sáng `#FAF8F4`/`#FFFFFF` trên trang `/`.

### 1.2. Mục tiêu mở rộng cân bằng 3 hướng
Tài liệu đề xuất **15 hạng mục** chia đều theo 3 hướng bổ trợ lẫn nhau:
- **Hướng 1 — Mẫu / Concept thiệp mới (4 concept):** `an-ban-cuoi`, `ban-tiec-tron`, `long-ten-kien-truc`, `ngay-lanh-khe-sang`. Mỗi concept lấp một khoảng trống rõ rệt của 7 mẫu cũ, không tái chế các mẫu đã xoá và chấm điểm kém (`hop-ky-uc`, `song-gia`, `thiep-gap-doi`, `chieu-sau`), tránh triệt để các vết xe đổ của `lua-do` và `hai-dau-van`.
- **Hướng 2 — Tính năng sản phẩm (6 đề xuất):** hoàn thiện dữ liệu `InviteEditor`/`buildInviteData()`, tải ảnh cưới qua Supabase Storage gắn `theme.slots`, xưởng tạo link `?k=`/`?n=` + QR in thiệp giấy, ảnh xem trước `og:image` có versioning cho Zalo, tách `accepting` khỏi `published` + RPC `delete_invitation`, và Live Preview kèm chọn `topic` trong `/tao-thiep/`.
- **Hướng 3 — Trải nghiệm người dùng (5 đề xuất):** tối ưu khách mời trên Zalo WebView & VietQR `qr_only`, tinh gọn RSVP thân thiện người lớn tuổi, chuẩn hoá nghi thức mở bìa & chữ Việt ở `320×568`, nâng cấp `/` + nối mạch `TryNames` sang `/tao-thiep/` (kèm quyết định Sáng/Tối trình chủ dự án), và chia bước quy trình soạn–gửi–quản lý thiệp cho cặp đôi.

### 1.3. Nguyên tắc bàn giao để Claude design & triển khai
- **Không viết code mẫu khi chưa qua cổng tĩnh:** Với 4 concept mẫu mới, Claude bắt buộc dựng trước **3 khung tĩnh** (bìa, màn đã mở, hồi âm) ở hai khổ `390×844` và `1440×900` trong `prototypes/` để chủ dự án duyệt rồi mới tạo gói `packages/themes/<id>/`.
- **Giữ nguyên kỷ luật kiến trúc SayHello:** Tuyệt đối không đưa React vào `packages/engine/` hay `packages/themes/`; giữ trần `pg_column_size(content) <= 12000` bytes trong bảng `invitations` (ứng dụng kiểm tra trước ở mức `<= 9.5–10KB` UTF-8 bằng `TextEncoder` để trừ hao cấu trúc JSONB); không tạo ảnh AI; giữ luật "mỗi ảnh một chỗ" và "tiêu đề là lời thiệp cưới".
- **Mọi đề xuất đều phải vượt Bộ tiêu chí team (`>= 8/10` và `4/4` Gate A–D)** tại Phần 4 trước khi đưa vào lộ trình triển khai tại Phần 7.

---

## Phần 2 — Hiện Trạng Dự Án: 7 Mẫu Thiệp & Nền Tảng Sản Phẩm

### 2.1. Bảng đối chiếu 7 mẫu thiệp hiện có (`packages/themes/`)

| ID mẫu (`packages/themes/<id>/`) | Tên | `layout` / `voice` / `tier` | Nghi thức mở bìa (`moment` & `gateMs`) | Hệ bảng màu (`palettes`) | Bộ chữ (`fonts`) | Ngôn ngữ hình ảnh & chuyển động | Số cảnh & cấu trúc chính |
|---|---|---|---|---|---|---|---|
| `duong-ruoc-dau` | Đường Rước Dâu | `scroll` · `trang-trong` · `premium` | `xe-hoa` (`drive`): "Bản đồ bung nếp, xe hoa chạy", `gateMs: 700`, `durationMs: 1950` (`data-ritual` + `data-skip`) | `son-kem`, `reu-co`, `man-do` | `Playfair Display`, `Be Vietnam Pro`, `Charm` | Bản đồ vẽ tay `art/*.webp` (tối đa 4 trạm), xe hoa chạy theo đường SVG khi cuộn, `ambient('canh')`, `reveal()`, `hoverFx()`, `burst()` | 10 cảnh (`bia`, `thiep`, `loi-moi`, `hanh-trinh`, `hai-nguoi`, `album-cuoi`, `xac-nhan`, `mung-cuoi`, `loi-chuc`, `cam-on`) |
| `gio-lanh` | Giờ Lành | `scroll` · `trang-trong` · `premium` | `open-moon-gate` (`open`): "Xoay mở mặt trời thếp vàng", `gateMs: 700`, `durationMs: 1800` (`data-ritual` + `data-skip`) | `nang-mat`, `son-tham`, `dao-phai` | `Cormorant Garamond`, `Be Vietnam Pro`, `Great Vibes` | Đĩa 8 cánh vàng + hạc/mây/hoa SVG, cung giờ mặt trời tương tác `6h–22h`, cuộn parallax nhẹ, `ambient('canh')`, `reveal()` | 11 cảnh (`bia`, `mo-dau`, `loi-moi`, `hai-nguoi`, `thoi-gian`, `lich-cuoi`, `album-cuoi`, `xac-nhan`, `mung-cuoi`, `loi-chuc`, `cam-on`) |
| `hy-khoi` | Hỷ Khối | `custom` · `trang-trong` · `premium` | `mo-cong` (`open`): "Mở cổng son thếp vàng", `gateMs: 520`, `durationMs: 1800` (`data-ritual` + `data-skip`) | `son-son`, `huyet-du`, `canh-gian` | `Playfair Display`, `Be Vietnam Pro`, `Great Vibes` | Hai cánh cổng son 3D tách chữ Song Hỷ vàng, hoạ tiết mây/sen/hoa chanh SVG mask, `ambient('canh')`, `reveal()`, `burst()` | 11 cảnh (`bia`, `thiep`, `loi-moi`, `hai-ho`, `thoi-gian`, `lich`, `album`, `xac-nhan`, `loi-chuc`, `mung-cuoi`, `cam-on`) |
| `khan-voan` | Khăn Voan | `scroll` · `trang-trong` · `premium` | `ven-voan` (`lift`): "Vén voan cưới", `gateMs: 540`, `durationMs: 1700` (`data-ritual` + `data-skip`) | `ngoc-trai`, `hong-dat`, `sam-panh` | `Great Vibes`, `Cormorant Garamond`, `Be Vietnam Pro` | WebGL2 voan lượn sóng (`voan.js` + `bindContextLoss`, fallback `voan-doc.webp`), khung ren vòm, chuỗi ngọc, rèm mở theo cuộn, `ambient('canh')` | 11 cảnh (`bia`, `thiep`, `loi-moi`, `hai-nguoi`, `thoi-gian`, `lich`, `album`, `xac-nhan`, `mung-cuoi`, `loi-chuc`, `cam-on`) |
| `song-hy` | Song Hỷ Gốc | `custom` · `trang-trong` · `premium` | `tach-thiep` (`open`): "Tách tấm thiệp đỏ làm đôi", `gateMs: 520`, `durationMs: 1700` (`data-ritual` + `data-skip`) | `do-vang`, `ruou-vang`, `do-cam` | `Playfair Display`, `Be Vietnam Pro`, `Pinyon Script`, `Dancing Script` | Thiệp đỏ lụa viền vàng đầu dự án tách đôi ngang, đèn lồng + huy hiệu Song Hỷ, `ambient('canh')`, `reveal()`, `burst()` | 11 cảnh (`bia`, `thiep`, `loi-moi`, `hai-ho`, `thoi-gian`, `lich`, `album`, `xac-nhan`, `loi-chuc`, `mung-cuoi`, `cam-on`) |
| `thap-ly` | Tháp Ly | `scroll` · `trang-trong` · `premium` | `thao-no-rot-ruou` (`untie`): "Tháo nơ, rót đầy tháp ly", `gateMs: 650`, `durationMs: 1950` (`data-ritual` + `data-skip`) | `vang-do`, `xanh-ruou`, `hong-dao` | `Cormorant Garamond`, `Be Vietnam Pro`, `Great Vibes` | Thiệp gập 2 cánh thắt nơ lụa + chai champagne rót 4 tầng ly `art/*.webp` qua `clip-path`, `ambient('bot', up)`, `reveal()` | 11 cảnh (`bia`, `mo-dau`, `loi-moi`, `chu-re-co-dau`, `dem-nguoc`, `thoi-gian`, `album`, `hoi-am`, `mung-cuoi`, `loi-chuc`, `cam-on`) |
| `vuon-trang` | Vườn Trắng | `scroll` · `trang-trong` · `premium` | `mo-cong-vuon` (`open`): "Cổng vườn mở ra", `gateMs: 700`, `durationMs: 1850` (`data-ritual` + `data-skip`) | `vuon-xanh`, `chieu-hong`, `dem-lam` | `Cormorant Garamond`, `Be Vietnam Pro`, `Alex Brush` | Cổng sắt trắng uốn hoa mở 3D (`cong.js` + `art/*.webp`), biển giờ nối dây leo, `ambient('canh')`, `reveal()`, `burst()` | 10 cảnh (`bia`, `thiep`, `loi-moi`, `hai-nguoi`, `thoi-gian`, `album`, `xac-nhan`, `mung-cuoi`, `loi-chuc`, `cam-on`) |

### 2.2. Sáu khoảng trống danh mục rút ra từ 7 mẫu

1. **Đơn điệu về giọng điệu (`7/7` dùng `voice: 'trang-trong'`):** Toàn bộ 7 mẫu đều xưng *"Quý khách / chúng tôi"* theo nghi lễ truyền thống. Danh mục thiếu hoàn toàn mẫu mang `voice: 'than-mat'` (*"bạn / chúng mình"*) cho cặp đôi trẻ mời bạn bè, tiệc báo hỷ, tiệc cocktail hoặc đám cưới quy mô nhỏ ấm cúng.
2. **Đơn điệu về kiến trúc bố cục (`5/7` `scroll`, `2/7` `custom`):** Dù `packages/engine/src/define-theme.js:7` định nghĩa 10 loại `LAYOUTS` (`scroll`, `pager`, `stage`, `hub`, `chat`, `folio`, `lookbook`, `deck`, `split`, `custom`), cả 7 mẫu hiện tại đều đi theo mạch cuộn dọc 10–11 cảnh gần giống nhau (*bìa -> thiệp -> lời mời -> hai người -> thời gian -> album -> xác nhận -> mừng cưới -> lời chúc -> cảm ơn*). Chưa có mẫu nào tận dụng cấu trúc trang đôi bất đối xứng `lookbook`, sách lật `pager`, bàn tiệc tương tác `custom` theo góc nhìn trên xuống, hay kiến trúc chữ làm khung lưới.
3. **Đơn điệu về hệ chữ (`7/7` dùng `Be Vietnam Pro` + serif cổ điển + chữ viết tay):** `duong-ruoc-dau` dùng `Playfair Display` + `Be Vietnam Pro` + `Charm` (`packages/themes/duong-ruoc-dau/theme.js:450`); 4 mẫu dùng `Great Vibes`; `song-hy` dùng `Pinyon Script` + `Dancing Script`; `vuon-trang` dùng `Alex Brush`. Danh mục thiếu hoàn toàn mẫu biên tập đương đại **không dùng chữ viết tay/script** (ví dụ `Prata`, `Fraunces`, `Bricolage Grotesque`, `Plus Jakarta Sans`, `Lexend` — tất cả đều có subset `vietnamese`).
4. **Đơn điệu về sắc độ bìa và thời lượng mở thiệp:** `6/7` mẫu mở bìa trên nền đậm bão hoà (đỏ son, rượu vang, nâu, xanh rêu) kèm nhũ vàng; chỉ `khan-voan` dùng tông phấn sáng. Chưa có mẫu nền giấy sáng trắng ngà chủ đạo ngay từ bìa (phong cách tạp chí biên tập hoặc gốm sứ đương đại). Đồng thời `7/7` mẫu đều dùng nghi thức `data-ritual` kéo dài `1700–1950ms`; chưa có mẫu mở nhanh xúc giác `<= 450ms` không cần chờ đợi.
5. **Thiếu mẫu tối ưu cho cặp đôi ít ảnh hoặc không có ảnh cưới studio:** Cả 7 mẫu hiện đặt trọng tâm vào 4 ô ảnh cố định (`hero`, `groom`, `bride`, `thanks`) cộng `album`. Ngoài ra, `packages/themes/song-hy/theme.js:366` vẫn còn sót câu sáo ngữ *"và hôm nay là ngày đầu tiên của mãi mãi"*.
6. **Chưa khai thác các năng lực sẵn có của `@sayhello/engine`:** Chưa mẫu nào trong 7 mẫu hiện tại dùng `topics[]` có biến đổi cấu trúc thực sự qua `html[data-topic]` (cả 7 mẫu mới dừng ở `palettes[]` đổi màu), chưa dùng `ctx.imgPair()` (`packages/engine/src/model.js:63-69`) để tạo chiều sâu 2.5D an toàn trong khung ảnh, và chưa dùng `composeInvitation()` (`packages/engine/src/define-theme.js:114-131`).

### 2.3. Hiện trạng nền tảng sản phẩm (`packages/engine/`, `apps/web/`, `supabase/`)

| Thành phần | Hiện trạng đã kiểm chứng trong mã nguồn | Khoảng trống & Ràng buộc kỹ thuật cần lưu ý |
|---|---|---|
| **Engine (`packages/engine/src/`)** | - JS thuần, không React; `renderDocument()` (`render.js:29-136`) chạy SSR, chèn `earlyScript` chống nhảy giao diện & chặn `__proto__`.<br>- `blocks.js`: `rsvpForm` (mặc định `note: true, wish: true` ở dòng 9), `wishForm`, `wishList`, `countdown`, `calendar`, `quickInfo`.<br>- `model.js:29-36`: `qrUrl()` dựng mã VietQR qua `compact2`.<br>- `client/runtime.js` & `client/services.js`: điền `?k=`, lọc `?n=`, `guest_key` trong `localStorage`, chép STK `data-sh="copy"`. | - **Lệch cấu hình RSVP giữa 7 mẫu:** 4/7 mẫu (`duong-ruoc-dau:658`, `gio-lanh:626`, `khan-voan:535`, `thap-ly:471`) truyền `wish: false` vào `rsvpForm`, trong khi `hy-khoi`, `song-hy`, `vuon-trang` giữ mặc định `wish: true` dù đều có `wishForm` riêng — làm khách thấy 2 ô lời chúc trùng nhau.<br>- `model.js:45` và `render.js:77` đều đọc `theme.voice` cố định, chưa hỗ trợ `invite.voice` tuỳ biến.<br>- `qrUrl()` dùng mẫu `compact2` mang logo VietQR/Napas/ngân hàng rườm rà chữ lặp lại (`phe-binh-18-mau.md:22`).<br>- `calendar()` đánh dấu ngày dương, chưa có tuần trăng/hiển thị âm lịch đồng bộ trên khối lịch. |
| **Trang chủ `/` & thử mẫu (`/thu/[theme]/`)** | - `apps/web/src/app/page.tsx:37`: nền tối `#14110F`, chữ `#F4EDE1`, nhấn `#D9A86C`, font `Cormorant Garamond`.<br>- `showcase.tsx`: 3 điện thoại hero, thanh `TryNames` (chú rể, cô dâu, `WeddingDatePicker`) dẫn tới `/thu/[theme]/?k=Khách+mời&chu=&dau=&ngay=`, lưới 7 mẫu có link topic `/demo/<mẫu>/<chủ-đề>/` và link `?tier=lite`. | - **Mâu thuẫn Sáng/Tối:** `docs/DESIGN.md:14` và `phe-binh-18-mau.md:184,191` khuyên nền giấy sáng `#FAF8F4`/`#FFFFFF`, nhưng `docs/CHI-DAO.md:97` ngày 27/11/2026 ghi nhận chủ dự án cho dựng lại `/` nền tối `#14110F` đồng bộ với `CoupleShell` (`couple-ui.tsx:14`).<br>- Chưa có bộ lọc theo giọng điệu (`trang-trong`/`than-mat`) hoặc tốc độ mở bìa, chưa có nút xem thử khổ desktop `1440px`, và thông tin nhập ở `TryNames` chưa mang sang `/tao-thiep/` (kể cả qua `/api/dang-nhap/route.ts:20` đang hardcode redirect `/dang-nhap/xac-nhan/`). |
| **Cổng cặp đôi (`/dang-nhap/`, `/quan-ly/`, `/tao-thiep/`, `/quan-ly/[slug]/`)** | - Magic Link Supabase; `InviteList` (`invite-list.tsx:11`) hardcode `LIMIT = 5` tách riêng với `MAX_INVITATIONS = 5` (`invite-input.js:13`) và `20261202131723_thiep_cua_cap_doi.sql:37`.<br>- `InviteEditor` (`invite-editor.tsx`) cho chọn mẫu, bảng màu, tên ngắn 2 bạn, 1–4 buổi lễ, thành phố, tối đa 2 tài khoản VietQR (`BANKS`), slug `/t/<slug>/` và checkbox `published`.<br>- `GuestView` (`guest-view.tsx`): 4 thẻ thống kê, tìm tên không dấu, lọc Tất cả/Đến/Không đến, tải CSV (`hoi-am/route.ts`), ẩn/hiện lời chúc (`loi-chuc/route.ts`). | - `buildInviteData()` (`invite-input.js:95-106`) gán cứng `families: []`, `guestGroups: []`, dùng nguyên ảnh `demo.json` (chưa có tải ảnh cưới). Không có chỗ nhập `groom.full`/`bride.full`, `order: 'bride-first'`, ngày Âm lịch `lunar`, `voice`, nhạc nền `music`, lời mời/cảm ơn tuỳ chỉnh.<br>- Chưa có Live Preview hay đổi `topic` trực tiếp trong `/tao-thiep/`.<br>- Chưa có nút xoá thiệp nháp (`delete_invitation`) để giải phóng hạn mức 5 thiệp.<br>- Chưa có công cụ sinh link `?k=`/`?n=` hay mã QR in thiệp giấy; `/quan-ly/[slug]/` chưa phân nhóm theo buổi/hai họ, chưa có ghi chú nội bộ/số bàn, chưa có nút xoá vĩnh viễn lời chúc rác. |
| **Route công khai `/t/[slug]/`, API & Supabase (`supabase/migrations/`)** | - 3 migration đã chạy: `20261201153340_nhan_hoi_am_va_loi_chuc.sql`, `20261202131723_thiep_cua_cap_doi.sql`, `20261202140444_xem_khach_cua_chu_thiep.sql`; danh sách RPC khai báo tại `apps/web/src/lib/guest-store.ts:12-15`, giả lập cục bộ qua `supabase/local.mjs:51-62` (`FUNCTIONS`) và kiểm thử tại `tests/db.test.mjs`.<br>- Rate limit 60 RSVP/phút (tối đa 3000) và 20 lời chúc/phút (tối đa 2000), JSON API `/api/thiep/[slug]/` chặn body `> 4000` ký tự (`route.ts:6`), còn API cặp đôi dùng `readJson(request, max = 12000)` (`apps/web/src/lib/api.ts:32`). | - `apps/web/src/app/t/[slug]/route.ts:41-43` gọi `renderDocument()` **không truyền `ogImage`**, khiến chia sẻ link lên Zalo thiếu ảnh xem trước; đồng thời `route.ts:47` cache `s-maxage=30` và Zalo cache mạnh theo URL.<br>- `create_invitation` và `update_invitation` (`20261202131723_thiep_cua_cap_doi.sql:41,63`) **gán cứng `accepting = p_published`**, không thể công khai thiệp để khách xem địa chỉ/ảnh nhưng khoá nhận RSVP.<br>- Cột `content` trong `invitations` có ràng buộc `pg_column_size(content) <= 12000` bytes (dòng 13); vì JSONB có ~6–10% overhead cấu trúc và `api.ts:32` chặn cả lớp bọc ngoài ở 12000 ký tự, không được lưu base64 ảnh hoặc URL quá dài vào `content`. |

> **Lưu ý độ lệch tài liệu cũ:** Khi đọc kho mã, cần ưu tiên hiện trạng thực tế đã kiểm chứng ở trên vì một số tài liệu cũ chưa cập nhật kịp: `docs/ARCHITECTURE.md:73` vẫn ghi *"Chưa có: giao diện đăng nhập cho chủ thiệp, trang xem danh sách khách"* (thực tế đã chạy ở `/dang-nhap/` và `/quan-ly/[slug]/`), còn `docs/DESIGN.md` và `docs/TEMPLATES-AND-TOPICS.md` vẫn nhắc 4 mẫu đã xoá (`thiep-gap-doi`, `chieu-sau`, `hop-ky-uc`, `song-gia`).

---

## Phần 3 — Bài Học Thẩm Mỹ Từ `lua-do`, `hai-dau-van` & Các Mẫu Đã Xoá

### 3.1. Bằng chứng kiểm chứng từ repo & lịch sử git
- **Minh bạch nguồn gốc `lua-do` và `hai-dau-van`:** Kiểm tra toàn bộ cây mã nguồn hiện tại và lịch sử `git log --all --name-only` xác nhận **không có bất kỳ commit hay mã nguồn nào của `packages/themes/lua-do` hoặc `packages/themes/hai-dau-van` từng được lưu vào git** (hai mẫu này đã bị loại bỏ từ giai đoạn dựng thử trước/ngoài commit).
- **Nguồn tài liệu nội bộ ghi nhận đầy đủ đặc tả và lý do rủi ro:**
  - `docs/de-xuat/chuan-dep-va-bien-the.md` (dòng 41–42) ghi cấu hình 7 trục của **`Lụa Đỏ`** (*"Dải lụa chéo, đèn lồng đơn sắc | Đỏ thắm, vàng nhạt | Chữ viết tay có tiếng Việt | Toàn màn hình, tên đè ảnh | Lụa trượt; cánh đào | Lịch tháng | Mảng đỏ và kem"*) và **`Hai Dấu Vân`** (*"Hai vân tay ghép tim | Sữa, chàm, son | Fraunces, Mulish | Trong nét vân | Ấn giữ; chấm mực | Con dấu | Nét vẽ nối"*).
  - `docs/de-xuat/y-tuong-tuong-tac.md` (dòng 118–217) đặc tả chi tiết **`Hai Dấu Vân`** và chỉ rõ 4 rủi ro khiến ý tưởng này dễ thất bại: tạo cảm giác máy chấm công/bảo mật, thành vệt bẩn trên màn nhỏ `320px`, thuật toán sinh vân xấu với một số cặp tên, và hình trái tim bị coi là sến.
  - `docs/de-xuat/phe-binh-18-mau.md` và `docs/CHI-DAO.md` (dòng 29–32, 113–125) ghi lại nguyên nhân xoá các mẫu cũ (`thiep-gap-doi`, `chieu-sau`, `hop-ky-uc`, `song-gia`, `photobooth`, `cuon-phim`, `bang-phim-tiep-xuc`, `ban-soi-anh-sang`, `the-len-may-bay`, `album-nhac`, `so-tay-nien-lich`, `thiep-ban-tiec`, v.v.).

### 3.2. Bảng phân tích rủi ro thẩm mỹ & Quy tắc thay thế bắt buộc cho Claude

| Nguồn bài học | Lỗi thẩm mỹ cụ thể đã bị đánh giá xấu / xoá | Hệ quả trên thiết bị & cảm nhận khách mời | Quy tắc thay thế bắt buộc khi Claude thiết kế mẫu mới |
|---|---|---|---|
| **`lua-do`** *(Lụa Đỏ)* | 1. Công thức đỏ thắm + vàng nhạt + đèn lồng + dải lụa chéo.<br>2. Đặt chữ viết tay mảnh trực tiếp lên ảnh cưới toàn màn hình không có lớp lót đặc.<br>3. Nhịp mảng đỏ–kem lặp lại giống phông rạp hội trường, trùng trực diện với `hy-khoi` và `song-hy`. | - Gây cảm giác sến, rạp cưới đại trà, không tạo được dấu ấn riêng.<br>- Mất tương phản `< 4.5:1`, dấu thanh tiếng Việt bị nuốt chửng trên nền váy trắng hoặc vùng tối của ảnh cưới. | - **Cấm phối đỏ-vàng-đèn-lồng-dải-lụa** thêm ở mẫu mới.<br>- Khi đặt chữ lên hoặc cạnh ảnh, bắt buộc đặt trên **mảng giấy đặc (`background-color`)** hoặc cột biên tập tách riêng, không dựa vào gradient mỏng.<br>- Ưu tiên bảng màu biên tập đương đại (giấy xương, trắng son, coban, mận trầm, gốm men lam, rừng sâu). |
| **`hai-dau-van`** *(Hai Dấu Vân)* | 1. Dùng ẩn dụ vân tay + động tác ấn giữ.<br>2. 18–24 đường nét đồng tâm thu hẹp trên màn `320×568` + sinh hình bằng thuật toán theo tên.<br>3. Hai dấu vân ghép thành trái tim.<br>4. Cắt lồng ảnh cưới vào hình thù vân tay rối nét. | - Gợi cảm giác máy chấm công hành chính hoặc khóa sinh trắc học điện thoại.<br>- Trên `320px` các đường cong sát nhau dính thành vệt bẩn đen/đỏ; một số cặp tên tạo dáng méo.<br>- Trái tim ghép và ảnh lồng hình thù bị xem là sến và làm xấu gương mặt cô dâu chú rể (`H2`). | - **Cấm ẩn dụ sinh trắc học/hành chính** (vân tay, mã vạch cá nhân, màn hình quét) và **cấm hình trái tim ghép làm vật thể trung tâm**.<br>- Nét SVG trên màn `320px` phải thưa, rõ khối (độ dày và khoảng hở tính cho `320px` trước), không sinh hình ngẫu nhiên dễ biến dạng.<br>- Giữ khung ảnh cưới sạch (chữ nhật, vòm, tròn gốm sứ) tôn trọng gương mặt (`H2`). |
| **Các mẫu đã xoá khác** *(`thiep-gap-doi`, `chieu-sau`, `hop-ky-uc`, `song-gia`, `photobooth`, `cuon-phim`, `so-tay-nien-lich`, `bang-phim-tiep-xuc`, `thiep-ban-tiec`, v.v.)* | - Thẻ nhỏ lồng hộp (`box-in-box`) nổi trên nền trống.<br>- Đóng vai đạo cụ quá đà (đếm 3-2-1 flash, bảng sân bay, máy chiếu clip-art CSS, vỏ lịch bloc giấy xé).<br>- Thanh tab ứng dụng điều hướng trong thiệp, nhãn kỹ thuật (`5000K`, tọa độ), tiêu đề lệch lời cưới, `splitText` bẻ đôi chữ giữa từ (`Trung Kiê / n`), sáo ngữ (*"ngày đầu tiên của mãi mãi"*). | - Làm thiệp giống giao diện web quản trị hoặc đồ chơi rẻ tiền thay vì tấm thiệp cưới sang trọng.<br>- Desktop `1440px` bị kéo giãn cột 500px hoặc chừa trống vô nghĩa. | - Bìa chiếm `>= 70%` màn hình hoặc kết cấu kiến trúc thực thụ, **0 hộp lồng hộp, 0 thanh tab ứng dụng, 0 clip-art đồ ăn/đồ vật**.<br>- Thiết kế bố cục `1440×900` độc lập với mobile (trang đôi, bàn tiệc 58/42, kiến trúc chữ tâm, 3 khe sáng song song).<br>- Luôn tách từ bằng `splitText()` (`<span class="split-w">` chống bẻ từ), giữ tiêu đề chuẩn lời thiệp cưới (`docs/RULES.md` luật 8). |

---

## Phần 4 — Bộ Tiêu Chí Đánh Giá Của Team (Sẵn Sàng Cho Claude Design & Triển Khai)

Mọi đề xuất mở rộng ở cả 3 hướng trước khi giao Claude dựng prototype hoặc viết code phải được chấm theo **Thang 5 tiêu chí (0–10 điểm)** và vượt qua **4 Cổng Bắt Buộc (Pass/Fail)**.

### 4.1. Thang điểm 5 tiêu chí (mỗi tiêu chí 0 / 1 / 2 điểm — tổng tối đa 10 điểm)

| # | Tiêu chí | Điểm 0 (Chưa đạt) | Điểm 1 (Đạt tối thiểu) | Điểm 2 (Đạt chuẩn sẵn sàng) |
|---|---|---|---|---|
| **1** | **Rõ bản sắc & Khác biệt cấu trúc (`H7`)** | Trùng công thức với 7 mẫu cũ hoặc chỉ đổi màu/sao chép ẩn dụ đã xoá. | Khác 2 trục nhưng bố cục tổng thể vẫn gần mạch cuộn 10 cảnh cũ. | Khác rõ tối thiểu **3–5 trục** (bố cục desktop/mobile, giọng văn, chất liệu/font, khoảnh khắc chữ ký) hoặc giải quyết nút thắt sản phẩm/UX cốt lõi. |
| **2** | **An toàn thẩm mỹ — Tránh `lua-do` & `hai-dau-van`** | Có dấu hiệu sến đỏ-vàng/tim ghép, chữ đè ảnh thiếu lót, nét bẩn `320px`, sáo ngữ hoặc clip-art. | Tránh được lỗi lớn nhưng phụ thuộc nhiều vào ảnh cưới đẹp mới sang. | An toàn tuyệt đối trước 6 rủi ro từ `lua-do`/`hai-dau-van` và mẫu đã xoá; **đẹp ngay cả khi thiếu ảnh (`H2`)** và thu nhỏ `25%` vẫn nhận ra thiệp cưới. |
| **3** | **Tính khả thi kỹ thuật trong SayHello** | Đòi hỏi React trong thiệp, Docker, phụ thuộc nặng hoặc vi phạm RLS / trần 12KB `content`. | Tương thích engine/Next.js nhưng còn điểm mù về schema, cache hoặc kích thước dữ liệu. | Tương thích sạch với `@sayhello/engine` (HTML/JS/CSS thuần, `defineTheme`/`composeInvitation`, `--sh-*`) hoặc Next.js 16 + Supabase, giữ nguyên bảo mật RLS & trần 12KB. |
| **4** | **Sẵn sàng Mobile, Zalo WebView & Đa thế hệ (`H1`–`H6`)** | Bìa che mất thông tin, chữ `< 13px`/`< 16px`, tương phản `< 4.5:1`, vỡ ngang `320px` hoặc hỏng ở `lite`. | Đọc được ở `390px` và có `lite`, nhưng `320px` còn chật hoặc thao tác Zalo/người lớn tuổi còn rườm rà. | Đọc thông tin cưới `<= 5s`, mở `<= 450ms` (hoặc `data-ritual` + `data-skip`), `>= 16px`/`>= 13px`, tương phản `>= 4.5:1`, font có subset `vietnamese`, `docOverflow = 0` ở `320×568` / `390×844` / `1440×900`, tối ưu Zalo WebView. |
| **5** | **Độ hoàn chỉnh đặc tả cho Claude triển khai** | Chỉ nêu ý tưởng chung chung, Claude phải tự đoán bố cục, API hoặc schema. | Có ý tưởng và danh sách việc chính nhưng thiếu wireframe/ca biên/tiêu chí nghiệm thu. | Đủ đầu vào thực thi ngay: wireframe `1440px` & `390px/320px`, khoảnh khắc `moment`, bảng `--sh-*`, fallback `lite`, ca biên tên dài 35+ ký tự, phạm vi tệp & tiêu chí nghiệm thu rõ ràng. |

### 4.2. Bốn Cổng Bắt Buộc (Pass/Fail Gates)
Vi phạm bất kỳ cổng nào dưới đây = **Chưa sẵn sàng giao triển khai**, bất kể tổng điểm bao nhiêu:
- **Gate A — Nhận diện thiệp cưới 5 giây (`H1`):** Ngay sau mở bìa (hoặc ngay trên bìa), khách đọc được lời mời, tên cặp đôi, ngày dương + âm, địa điểm và đường dẫn tới RSVP.
- **Gate B — Chống sến & Tránh vết xe đổ `lua-do` / `hai-dau-van`:** Đạt 100% chuẩn chống sến tại `docs/TEMPLATES-AND-TOPICS.md` §4.1 (0 clip-art, 0 sáo ngữ, 0 emoji trang trọng, 0 chữ thiếu nền đặc đè ảnh, 0 vân tay/tim ghép/đèn lồng đỏ-vàng).
- **Gate C — Tương đương `lite` & An toàn khổ `320×568`:** Đầy đủ 100% thông tin và chức năng RSVP/Quà ở `?tier=lite` và `prefers-reduced-motion`, không tràn ngang (`docOverflow = 0`) tại `320×568`, `390×844` và `1440×900`.
- **Gate D — Kỷ luật kiến trúc SayHello:** Không React trong `packages/engine/` và `packages/themes/`, không dùng ảnh AI, tôn trọng luật **"mỗi ảnh một chỗ"** và **"tiêu đề là lời thiệp cưới"** (`docs/RULES.md` luật 7, 8).

> **Ngưỡng sẵn sàng bàn giao cho Claude:** Đạt **4/4 Gate** và tổng điểm **`>= 8/10`**.

---

## Phần 5 — Đề Xuất Mở Rộng Cân Bằng Cả Ba Hướng (Đặc Tả Cho Claude)

### HƯỚNG 1 — Mẫu / Concept Thiệp Mới (4 Concept Bổ Sung Cho 7 Mẫu Hiện Có)

> **Quy tắc duyệt bắt buộc trước khi viết `packages/themes/<id>/`:** Theo `docs/TAO-MAU-MOI.md:34` và `docs/de-xuat/phe-binh-18-mau.md` §3.7, mọi mẫu mới bên dưới đều phải dựng **3 khung tĩnh** (*Bìa · Màn đã mở · Hồi âm*) ở `390×844` và `1440×900` trong `prototypes/` (đặt đối chiếu cạnh mẫu chuẩn hiện có) để chủ dự án duyệt đạt rồi mới đưa vào `packages/themes/`. Tuyệt đối không tái chế 4 mẫu đã xoá (`hop-ky-uc`, `song-gia`, `thiep-gap-doi`, `chieu-sau`).

#### Bảng tóm tắt 7 trục khác biệt của 4 concept mới (so với 7 mẫu cũ)

| Concept | Hình bìa (>60% màn) | Bảng màu & chất liệu | Cặp chữ (không script, có `vietnamese`) | Cách đặt ảnh (mỗi ảnh 1 chỗ) | Mở & Chuyển động (`<= 450ms`) | Trình bày ngày giờ | Nhịp chuyển phần |
|---|---|---|---|---|---|---|---|
| **`an-ban-cuoi`** | Trang nhất tạp chí đôi nền giấy sáng & chữ tên khổ áp phích | Giấy xương `#FAF8F4` / mực `#14161A` / nhấn son `#B3122E` hoặc chàm `#2239C4` | `Prata` + `Plus Jakarta Sans` (topic 3: `Newsreader` + `Plus Jakarta Sans`) | Khung biên tập tràn biên 62/38, tuỳ chọn `ctx.imgPair()` có `.no-fg` | `unfold-spread` (`420ms`, mở trang đôi tức thì) | Cột colophon `tabular-nums` bên lề phải | Dải giấy sáng/đậm tràn viền xen kẽ |
| **`ban-tiec-tron`** | Mặt bàn khăn lanh nhìn thẳng từ trên xuống + đĩa sứ trung tâm + thẻ tên khách `?k=` | Khăn lanh `#EDE6DA` / lam men sứ `#1C466E` / đồng chỉ trang trí `#B08A45` | `Prata` + `Be Vietnam Pro` | Ô ảnh tròn gốm sứ hoặc khung chữ nhật sạch trên tờ thực đơn | `seat-settle` (`450ms`, đặt thẻ tên vào ghế) | Thực đơn lễ căn cột chấm dẫn giờ–buổi | Mâm xoay 5 mốc (desktop 58/42; mobile giữ tin chính trên đầu) |
| **`long-ten-kien-truc`** | Hai chữ cái đầu tên cặp đôi cao `>= 80%` màn desktop (giữ nguyên `Đ`) trong khung cột & dầm | Mận trầm `#4E0F24` / ngà `#FBF3EA` / hồng sứ `#F0C4BB` (hoặc rừng `#103D2F`) | `Fraunces` (hoặc `Bricolage Grotesque` 800) + `Be Vietnam Pro` | Cửa sổ chữ nhật dóng thẳng theo khung lưới dầm cố định (đẹp khi 0 ảnh) | `interlock-snap` (`450ms`, lồng chữ bằng `transform`/`clip-path`) | Dóng dọc theo cột lưới bên phải khung chữ lồng | Hệ dầm ngang & lưới CSS Grid cố định ôm chữ lồng |
| **`ngay-lanh-khe-sang`** | Con số ngày cưới khổng lồ + 3 khe sáng đứng (`<= 48%` cao ở `320×568` để đủ chỗ tên & nút) | Trắng son `#FFFFFF` / `#14161A` / `#D63A1F` (hoặc coban `#2239C4`) | `Fraunces` (`opsz` lớn) + `Lexend` (hoặc `Big Shoulders Display` + `Be Vietnam Pro`) | Tấm ảnh duy nhất mở trong khe sáng rộng khi bấm/cuộn | `slit-expand` (`420ms`, 3 khe sáng mở ra dải thời gian) | Khối số cỡ lớn + tuần trăng âm lịch tối giản | 3–4 khe ánh sáng song song / lưới 2×2 (desktop) · băng màu tràn viền (mobile) |

---

#### Concept 1: `an-ban-cuoi` — Ấn Bản Biên Tập / Tạp Chí Đôi

1. **Định vị & Lý do bổ sung cho 7 mẫu hiện có:**
   - Lấp 3 khoảng trống lớn nhất của bộ 7 mẫu: dùng **`voice: 'than-mat'`** (7/7 mẫu cũ là `trang-trong`), **không sử dụng chữ viết tay/script** và **không dùng `Be Vietnam Pro`** (7/7 mẫu cũ đều dùng `Be Vietnam Pro` + script), và dùng **bìa nền giấy sáng đương đại** (`#FAF8F4` / `#EFECE6`) thay cho bìa tối nhũ vàng.
   - Khai thác `layout: { id: 'lookbook', split: '62-38', alternating: true }` qua `composeInvitation()`, hướng tới cặp đôi thành thị, chụp ảnh cưới phong cách editorial/ngoại cảnh hoặc ít thích nghi lễ nhũ vàng truyền thống.
2. **Khung kiến trúc & Wireframe:**
   - *Desktop (`1440×900`):* Trang đôi tạp chí bất đối xứng **62% khung ảnh hoặc khổ chữ áp phích / 38% cột thông tin biên tập** không bo tròn kiểu hộp (`border-radius: 0`), đường kẻ mảnh `1px hairline`, đánh số chương biên tập gọn nhưng tiêu đề vẫn giữ chuẩn lời thiệp cưới (*Lễ thành hôn*, *Thời gian và địa điểm*, *Album ảnh cưới*, *Xác nhận tham dự*, *Lời cảm ơn*).
   - *Mobile (`390×844` & `320×568`):* Không bóp nhỏ bản 2 cột; chuyển thành các dải giấy sáng/đậm tràn mép xen kẽ (`#FAF8F4` và `#EFECE6` hoặc `#0F172A`), ảnh đặt ở chân trang bìa hoặc riêng từng khung nhìn (mỗi ảnh 1 chỗ), cột chữ luôn nằm trên mảng màu đặc tách biệt. Bìa `320×568` chia nhịp rõ ràng: tên hai bạn `>= 44px` trên 2 dòng riêng + ngày/khách + nút CTA `48px` vừa gọn trong `568px` không tràn hay bị cắt.
   ```text
   [Bìa Mobile 390px / 320px]              [Desktop 1440px — Trang đôi 62/38]
   +-----------------------------------+   +-------------------------------------------+-------------------+
   | LỄ THÀNH HÔN · 24.10.2027         |   |                                           | Trân trọng kính   |
   |                                   |   |        NHẬT MINH                          | mời BẠN LAN       |
   |  NHẬT MINH                        |   |                 &                         |                   |
   |           &                       |   |        THANH TRÚC                         | 24 tháng 10, 2027 |
   |  THANH TRÚC                       |   |                                           | (25.09 Đinh Mùi)  |
   |                                   |   |  [ Ảnh bìa tràn biên 62% — mỗi ảnh 1 chỗ] | 17:30 · Bên Sông  |
   | [Ảnh bìa co giãn vừa khung 320px] |   |  (tuỳ chọn ctx.imgPair 2.5D có .no-fg)    | [Mở thiệp] [RSVP] |
   +-----------------------------------+   +-------------------------------------------+-------------------+
   | Trân trọng mời Bạn Lan · Huế      |
   | [         MỞ THIỆP         ]      |
   +-----------------------------------+
   ```
3. **Khoảnh khắc chữ ký (`moment`):**
   - `id: 'unfold-spread'`, `verb: 'unfold'`, `verbLabel: 'Mở trang tạp chí đôi'`, `trigger: 'click'`, `gateMs: 420`, `durationMs: 420`, `easing: 'cubic-bezier(0.22, 1, 0.36, 1)'`, `reducedFallback: 'instant-fade'`.
   - Mở tức thì không cần `data-ritual` dài dòng: trang bìa trượt gập nếp tạp chí sang trái (`transform` + `clip-path`), nhường chỗ ngay cho màn đầu có đủ tên, ngày dương+âm, giờ, địa điểm và nút dẫn xuống RSVP. Khi cuộn qua các khung ảnh có ảnh tách lớp, áp dụng đẩy tiêu cự nhẹ `ctx.imgPair()` với vùng đệm overscan `--ab-bleed: 10px` (chỉ dịch `scale`/`translate3d` bên trong khung phẳng, không xoay 3D hộp).
4. **Hệ 3 `topics` khác biệt cấu trúc, bảng màu `--sh-*` & cặp font có `vietnamese`:**
   - Cặp font mặc định (0% script, 0% `Be Vietnam Pro`): `Prata` (hiển thị) + `Plus Jakarta Sans` (thân bài) — đều có subset `vietnamese` trên Google Fonts.
   - **Topic 1 — `giay-xuong` (Ấn Bản Giấy Xương):** Cấu trúc trang đôi báo khổ lớn, lưới 12 cột bất đối xứng, ngày giờ kiểu colophon cuối trang. `--sh-bg: #FAF8F4`, `--sh-surface: #EFECE6`, `--sh-ink: #14161A` (~17.3:1), `--sh-accent: #B3122E`, `--sh-accent-ink: #FAF8F4` (~6.5:1), `--sh-foil: #7A5C35`, `--sh-soft: rgba(20,22,26,0.16)`, `--sh-panel: #EFECE6`.
   - **Topic 2 — `khung-luu-tru` (Ấn Bản Lưu Trữ Ép Phẳng):** Cấu trúc gắn thẻ chỉ mục lưu trữ dọc bên lề trái cột chữ kết hợp đường kẻ khung biên tập tối giản (không vẽ hoa vector clip-art). Ảnh dùng **ảnh chân dung/chi tiết tiệc của cặp đôi hoặc bộ `assets/anh-minh-hoa/` hiện có** (và vẫn đẹp ở trạng thái 0 ảnh `H2`; nếu chủ dự án muốn bổ sung phiên bản *Thảo Mộc Ép Khô* thì phải chụp và thêm ảnh macro thực vật thật vào `assets/anh-minh-hoa/` trước khi dựng gói mẫu, tuyệt đối không tạo ảnh AI). `--sh-bg: #F3F5F0`, `--sh-surface: #E6EBE2`, `--sh-ink: #18251E` (~14.5:1), `--sh-accent: #2C513D` (~9.1:1), `--sh-accent-ink: #F3F5F0`, `--sh-foil: #5C533D`.
   - **Topic 3 — `an-ban-dem` (Ấn Bản Đêm Mực Xanh):** Đổi cấu trúc sang khối giờ lớn `tabular-nums` in ngược trên nền mực xanh đêm (`#0F172A`) xen kẽ giấy ngà, bảng giờ lễ kéo dài theo hàng ngang hết 1440px (tránh hoàn toàn công thức tối-than `#121316` + vàng `#E2A86B` của `chieu-sau`/`dem-sai-gon` đã xoá và bộ lọc chống sến). `--sh-bg: #0F172A`, `--sh-surface: #1A2338`, `--sh-ink: #F7F4EC` (`16.24:1`), `--sh-accent: #F48B94` (`7.62:1`), `--sh-accent-ink: #0F172A` (`7.62:1`), `--sh-foil: #CBD5E1` (`12.02:1`), dùng cặp font **`Newsreader` + `Plus Jakarta Sans`** (giữ nhất quán không lặp `Be Vietnam Pro`).
5. **Ảnh, Trạng thái không ảnh (`H2`), `?tier=lite` & Ca biên tên dài (35+ ký tự):**
   - Nếu không có ảnh tách lớp cutout, `ctx.imgPair()` tự trả `fg: ''` -> gắn `.no-fg` hiển thị ảnh thường sắc nét. Nếu **không có ảnh hoàn toàn (0 ảnh)**, vùng 62% tự chuyển thành trang bìa typographic khổ đại (`font-size: clamp(44px, 12cqi, 136px)`) mang tên hai bạn + ngày tháng lớn, giữ nguyên phẩm chất tạp chí.
   - `?tier=lite` & `prefers-reduced-motion`: bìa mở ngay `80ms`, tắt đẩy tiêu cự `imgPair`, giữ trọn bộ nội dung và form RSVP (dùng `rsvpForm(ctx, { wish: false })` + `wishForm` riêng không trùng lặp).
   - Ca biên tên dài 35+ ký tự (ví dụ *"Nguyễn Hoàng Phương Thảo & Trần Ngọc Khánh Huyền Chi"*, tối đa 30 ký tự/người theo `invite-input.js:47-48`): bìa chỉ in `groom.short` & `bride.short` mỗi người một khối tách dòng với sàn bắt buộc **`clamp(44px, 14cqi, 96px)`** (`>= 44px` ở `320px` theo `phe-binh-18-mau.md:103`) trong `container-type: inline-size` + `splitText()`; khi tổng 2 tên `> 36` ký tự, bìa mobile `320×568` tự ẩn/thu gọn ảnh bìa phụ để giữ nguyên chiều cao cho khối tên `>= 44px`, ngày cưới và nút CTA không bị cắt.
6. **Rào chắn tránh `lua-do` / `hai-dau-van` & lỗi mẫu cũ đã xoá:**
   - **Tách biệt hoàn toàn khỏi `chieu-sau` đã xoá:** Cấm mọi hộp bo tròn xám-xanh, cấm bảng màu than-vàng (`#121316`/`#E2A86B`), cấm viền ảnh nhoè, cấm số thứ tự mờ đè lên mặt ảnh cưới; chỉ giữ kỹ thuật `ctx.imgPair()` trong khung chữ nhật biên tập sắc cạnh.
   - Không dùng thanh tab chuyển cảnh như `an-ban-kho-lon` cũ; không dùng chữ mờ đặt trực tiếp lên ảnh thiếu lớp lót đặc.
7. **Tệp & Engine touchpoints:**
   - `prototypes/an-ban-cuoi/` (3 khung tĩnh ở `390×844` & `1440×900` chờ duyệt) -> `packages/themes/an-ban-cuoi/{package.json,theme.js,theme.css,demo.json,images/,test/contract.test.js}`.
   - Dùng `composeInvitation()`, `ctx.imgPair()`, `splitText()`, `reveal()`, `rsvpForm(ctx, { wish: false })`, `wishForm()`, `wishList()`, `qrUrl()`.

---

#### Concept 2: `ban-tiec-tron` — Mâm Tiệc Tròn & Thẻ Tên Khách

1. **Định vị & Lý do bổ sung cho 7 mẫu hiện có:**
   - Lấy nghi thức rất Việt Nam — **ngồi bàn tiệc tròn đọc thực đơn, hoa giữa bàn và thẻ tên của mình** — làm kiến trúc không gian duy nhất trong 7 mẫu (`layout: 'custom'`, `voice: 'than-mat'`).
   - Phù hợp hoàn hảo cho cặp đôi tổ chức tiệc ấm cúng, báo hỷ hoặc có **rất ít ảnh cưới (0–6 ảnh)** vì mâm tiệc sứ trắng và tờ thực đơn tự thân đã đủ sức nặng thị giác.
2. **Khung kiến trúc & Wireframe:**
   - *Desktop (`1440×900`):* Bố cục 2 vùng rõ rệt: **58% bên trái** là bàn tiệc tròn trọn vẹn nhìn từ trên xuống (đĩa sứ trắng trung tâm, 5 mốc *Lời mời · Giờ lễ · Hai họ · Ảnh · Giữ ghế* gắn trên vòng mâm; có thể xoay bằng kéo/bấm/cuộn/phím mũi tên, **tuyệt đối không dựng thanh tab phần mềm**); **42% bên phải** là tờ thực đơn lịch lễ cố định luôn hiện tên đôi bạn, ngày dương+âm, địa điểm và nút xác nhận.
   - *Mobile (`390×844` & `320×568`):* Để tránh nén tên cặp đôi vào vòng tròn nhỏ `~150px` và tránh đụng nút nổi ở đáy màn hình, **bìa mobile tách tên cặp đôi (`>= 44px`) lên dải trên đầu** cùng lời mời, còn **mô-típ đĩa sứ nhỏ gọn + thẻ tên khách `?k=`** đặt ngay bên dưới rồi tới ngày/địa điểm + nút CTA `48px` nằm trọn trong `568px` (kể cả khi dùng trong Zalo WebView). Khi đã mở thiệp, **phần nửa trên luôn hiển thị sẵn thông tin mời/lịch/hồi âm** đọc được ngay không cần xoay; **thanh chọn 5 mốc dạng cung nhỏ đặt trong vùng thân bàn hoặc neo cao hơn đáy tối thiểu `76px`** (tuyệt đối không đè lên `.sh-quick-btn` hay `.sh-music` ở `base.css:125,158`).
   ```text
   [Bìa Mobile 390px / 320px]              [Desktop 1440px — Bàn tiệc 58/42]
   +-----------------------------------+   +----------------------------------------+------------------------+
   | Thiệp mời Lễ Thành Hôn            |   |           o     o     o                | Trân trọng mời CHỊ LAN |
   | NHẬT MINH & THANH TRÚC            |   |       o     .---------.     o          |                        |
   | (tách khỏi đĩa để không vỡ 320px) |   |           /  Lời mời    \              | NHẬT MINH & THANH TRÚC |
   |         o     .-------.     o     |   |     o    |       v       |    o        | 24.10.2027 · 17:30     |
   |      o       /  (hoa)  \       o  |   |  Ảnh  <--|   (  hoa  )   |--> Giờ lễ  | (25.09 Đinh Mùi)       |
   |             |  [LAN]    |         |   |     o    |               |    o        | Nhà hàng Bên Sông, Huế |
   |              '---------'          |   |           \   Hai họ    /              |                        |
   |            ^ ghế của bạn          |   |       o     '---------'     o          | [Chỉ đường]  [Hồi âm]  |
   | 24.10.2027 · 17:30 · Huế          |   |           o    [LAN]    o              | -----------------------|
   | [        MỞ THIỆP        ]        |   |  (Kéo/xoay chỉ trong vùng đĩa kính)   | (Tờ thực đơn lịch lễ   |
   +-----------------------------------+   +----------------------------------------+------------------------+
   ```
3. **Khoảnh khắc chữ ký (`moment`):**
   - `id: 'seat-settle'`, `verb: 'seat'`, `verbLabel: 'Đặt thẻ tên vào bàn tiệc'`, `trigger: 'click'`, `gateMs: 450`, `durationMs: 450`, `easing: 'cubic-bezier(0.22, 1, 0.36, 1)'`, `reducedFallback: 'instant-fade'`.
   - Khi bấm *"Mở thiệp"*, thẻ tên mang chữ `?k=` đặt nhẹ vào vị trí ghế danh dự ở đáy mâm, đồng thời tờ thực đơn lễ cưới mở sang bên phải/trên. Sau khi mở, khách bấm hoặc xoay mâm (`atan2` có quán tính nhẹ, một vệt phản quang đứng yên để tạo cảm giác kính xoay thật). **Ràng buộc chạm trên mobile:** vùng nhận cử chỉ `atan2` và `touch-action: none` được giới hạn chặt trong hình tròn mặt đĩa xoay bên trong (`hit-test` theo bán kính), tuyệt đối không chặn thao tác cuộn dọc trên phần còn lại của trang.
4. **Hệ 3 `topics` khác biệt cấu trúc, bảng màu `--sh-*` & cặp font có `vietnamese`:**
   - Cặp font (0% script): `Prata` (tên cặp đôi, tiêu đề thực đơn) + `Be Vietnam Pro` (giờ lễ, biểu mẫu).
   - **Topic 1 — `mam-men-lam` (Mâm Xoay Men Lam):** Cấu trúc bàn tròn xoay 58/42 kiểu mâm kính đặt giữa bàn lanh. `--sh-bg: #EDE6DA`, `--sh-surface: #FAF6EF`, `--sh-ink: #1F2023` (`13.13:1`), `--sh-accent: #1C466E` (`7.87:1`), `--sh-accent-ink: #FAF6EF`, `--sh-foil: #B08A45` (**lưu ý:** `#B08A45` trên `#EDE6DA` đạt `2.58:1` nên **cấm dùng cho chữ/nhãn**, chỉ dùng làm nét kẻ viền trang trí `1px`; nếu viết chữ màu đồng dùng `#7A5C24` đạt `>= 4.6:1`).
   - **Topic 2 — `ban-dai-vuon` (Bàn Dài Tiệc Vườn):** Đổi cấu trúc bàn tròn thành **một dãy bàn dài nhìn từ trên xuống** cuộn/vuốt ngang theo dãy ghế; mỗi vị trí đĩa sứ là một mốc (lời mời, lịch lễ, hai họ, ảnh, hồi âm). `--sh-bg: #E9EDE6`, `--sh-surface: #FAFBF8`, `--sh-ink: #1D2D24` (`12.20:1`), `--sh-accent: #8F3426` (`6.59:1`), `--sh-accent-ink: #FAFBF8`, `--sh-foil: #4F6346` (`>= 5.3:1`).
   - **Topic 3 — `so-do-sanh` (Sơ Đồ Sảnh Tiệc):** Đổi cấu trúc thành **3 bàn tròn theo nhóm khách** (*Bàn Nhà Trai · Bàn Nhà Gái · Bàn Bạn Bè*), tự làm nổi bàn khớp với tham số `?n=` trong URL; bấm bàn để mở chi tiết giờ đón & đường đi của nhóm đó. `--sh-bg: #F4EFE8`, `--sh-surface: #FFFFFF`, `--sh-ink: #221B18` (~15.1:1), `--sh-accent: #9F3828` (~5.8:1), `--sh-accent-ink: #FFFFFF`, `--sh-foil: #7A5C24` (đạt chuẩn AA cho cả chữ nhãn).
5. **Ảnh, Trạng thái không ảnh (`H2`), `?tier=lite` & Ca biên tên dài (`<= 30` ký tự/tên):**
   - Khi có 0 ảnh: mâm bàn tiệc sứ trắng, đường viền men lam mảnh và thực đơn chữ `Prata` đã tạo đủ thẩm mỹ cổ điển sạch sẽ. Nếu có ảnh (`hero`, `groom`, `bride`, `album`), đặt gọn trong khung đĩa tròn gốm sứ hoặc khung chữ nhật sạch cạnh tờ thực đơn — tuyệt đối mỗi ảnh một chỗ.
   - `?tier=lite` & `prefers-reduced-motion`: mâm tròn đứng yên như sơ đồ minh hoạ, toàn bộ 5 phần xếp thành mạch đọc thẳng kèm thực đơn giờ lễ và RSVP đầy đủ.
   - Tên cặp đôi dài (`<= 30` ký tự/người theo `invite-input.js:47-48`) không bao giờ nhét vào đĩa tròn nhỏ mà đứng riêng ở dải đầu màn hình (`clamp(44px, 13cqi, 72px)` trên mobile ở bìa, hoặc `>= 18px` trên thẻ tóm tắt cố định), đồng thời thu gọn đĩa bìa trên `320×568` xuống `<= 160px` để tổng chiều cao bìa luôn lọt trong `<= 490px`. Tên khách dài (`?k=Cô Nguyễn Thị Minh Phương`) dùng `overflow-wrap: anywhere` và giới hạn chiều rộng thẻ ghế tối đa `78%` mặt bàn ở `320px`.
6. **Rào chắn tránh `lua-do` / `hai-dau-van` & lỗi mẫu cũ đã xoá:**
   - **Khắc phục triệt để lỗi của `thiep-ban-tiec` và `hop-ky-uc` đã xoá:** Không vẽ món ăn, ly đĩa rườm rà kiểu clip-art (chỉ dùng hình tròn sứ trắng, đường kẻ mảnh và chữ); không để miếng bìa thò ra vô nghĩa; không giấu nội dung sau tab ứng dụng (nội dung vẫn nằm đủ trên trang, đọc được ngay không cần biết xoay mâm).
   - Tránh cảm giác game/menu app bằng cách luôn giữ dòng tên cặp đôi, ngày dương+âm và nút RSVP hiển thị cố định trong khung chính (`Gate A`).
7. **Tệp & Engine touchpoints:**
   - `prototypes/ban-tiec-tron/` (3 khung tĩnh ở `390×844` & `1440×900`, kiểm tra riêng `320×568` với tên 30 ký tự & vị trí cách ly `.sh-quick-btn`/`.sh-music`) -> `packages/themes/ban-tiec-tron/`.
   - Dùng `defineTheme()`, `rsvpForm(ctx, { wish: false })`, `wishForm()`, `wishList()`, `qrUrl()`, `splitText()`, lọc nhóm `?n=` tích hợp trực tiếp vào thẻ bàn/chỗ ngồi.

---

#### Concept 3: `long-ten-kien-truc` — Kiến Trúc Chữ Lồng Đôi

1. **Định vị & Lý do bổ sung cho 7 mẫu hiện có:**
   - Trong 7 mẫu hiện có, chưa có mẫu nào theo trường phái **kiến trúc chữ (kinetic & architectural typography)** — biến **2 chữ cái đầu tên cặp đôi** thành tâm điểm thị giác đặt trong khung cột/dầm kiến trúc cố định (`layout: 'custom'`, `voice: 'trang-trong'`, có thể tuỳ biến sang `than-mat`).
   - Tách biệt hoàn toàn khỏi mô-típ truyền thống đỏ-vàng-cổng-hoa (`hy-khoi`, `song-hy`), giải quyết bài toán cho cặp đôi **không muốn dùng ảnh cưới ở bìa hoặc chưa chụp ảnh cưới** nhưng vẫn muốn tấm thiệp có bản sắc độc nhất vô nhị cho riêng hai tên.
2. **Khung kiến trúc & Wireframe:**
   - *Desktop (`1440×900`):* Để bố cục chạy bền vững cho **mọi chữ cái đầu** kể cả chữ cong/chéo như `O`, `C`, `S`, `I`, `Q`, `V`, `W`, `X`, `Y`, `Đ`, sân khấu desktop dùng **khung kiến trúc CSS Grid cố định ôm quanh hộp chữ lồng trung tâm** (cột lưới trái, hộp chữ lồng giữa chiếm `~45%` rộng × `80%` cao, cột lưới phải, dầm ngang mảnh `2px` trên/dưới hộp trung tâm) thay vì phụ thuộc vào mép nét hay thanh ngang của từng glyph cụ thể. Lời mời và tên đầy đủ dóng theo cột lưới trái; ngày dương/âm, giờ lễ, địa điểm và nút hành động dóng theo cột lưới phải.
   - *Mobile (`390×844` & `320×568`):* Thanh cột trái và dầm ngang là khối CSS Grid đặc (`width: 12–14px`), chữ lồng nằm gọn trong vùng đầu phía trên tên đầy đủ, bảo đảm màn `320×568` có không gian rộng rãi (`>= 85%` chiều ngang) cho tên hai bạn (`>= 44px`), ngày giờ, địa điểm và nút mở thiệp.
   ```text
   [Bìa Mobile 390px / 320px]              [Desktop 1440px — Khung lưới cố định ôm chữ lồng]
   +-----------------------------------+   +-------------------+-------------------------+-------------------+
   | |##| LỄ THÀNH HÔN                 |   | Trân trọng        | +---------------------+ | 24 Tháng 10, 2027 |
   | |##|   +-------------------+      |   | kính mời          | |                     | | (25.09 Đinh Mùi)  |
   | |##|   |   Đ   &   N       |      |   | CHỊ LAN           | |      Đ    &    N    | |                   |
   | |##|   +-------------------+      |   |                   | |   (hộp chữ lồng     | | 17:30 · Bên Sông  |
   | |##|==============================|   | NHẬT MINH         | |    trong khung      | | Huế               |
   | |##| NHẬT MINH                    |   | & THANH TRÚC      | |    kiến trúc cố     | |                   |
   | |##| & THANH TRÚC                 |   |                   | |    định — chạy cho  | | [Chỉ đường]       |
   | |##| 24.10.2027 · 17:30 · Huế     |   | [  MỞ THIỆP  ]    | |    mọi O/C/S/Q/Đ)   | | [  HỒI ÂM  ]      |
   | |##| [        MỞ THIỆP        ]   |   +-------------------+-------------------------+-------------------+
   +-----------------------------------+
   ```
3. **Khoảnh khắc chữ ký (`moment`):**
   - `id: 'interlock-snap'`, `verb: 'interlock'`, `verbLabel: 'Khớp chữ lồng đôi vào khung kiến trúc'`, `trigger: 'click'`, `gateMs: 450`, `durationMs: 450`, `easing: 'cubic-bezier(0.22, 1, 0.36, 1)'`, `reducedFallback: 'instant-fade'`.
   - Hai chữ cái đầu giữ nguyên **chữ cái tiếng Việt chuẩn (tuyệt đối giữ nguyên chữ `Đ`, không bao giờ chuyển `Đ -> D`)**, dựng bằng 2 lớp SVG `<text>` đan chéo nhẹ trong khung kiến trúc qua `clipPath`; khi mở bìa, hai chữ trượt nhẹ `transform` khớp vào tâm trong `450ms` và dầm ngang trượt mở xuống màn thông tin chính.
4. **Hệ 3 `topics` khác biệt cấu trúc, bảng màu `--sh-*` & cặp font có `vietnamese`:**
   - Cặp font (0% script): `Fraunces` (hoặc `Bricolage Grotesque` 800 cho chữ lồng và tên) + `Be Vietnam Pro` (nội dung).
   - **Topic 1 — `dan-dam` (Đan Dầm Hai Chữ):** Khung cột & dầm ngang chia phần hai họ & lịch lễ theo lưới đối xứng. `--sh-bg: #4E0F24` (mận trầm, tránh đỏ tươi rạp cưới), `--sh-surface: #3A0A1A`, `--sh-ink: #FBF3EA` (~13.5:1), `--sh-accent: #F0C4BB` (~9.4:1), `--sh-accent-ink: #23080F` (~12.0:1), `--sh-foil: #EE7A52`.
   - **Topic 2 — `giao-nhip` (Giao Nhịp Hai Tầng):** Thay cho cách đặt tên dọc/ngang dễ vỡ chữ tiếng Việt nhiều dấu ở `320px`, cấu trúc Topic 2 dùng **hai dải tên ngang xếp so le hai tầng đối xứng** quanh trục dọc trung tâm (tầng trên tên chú rể, tầng dưới tên cô dâu, dấu `&` nằm ở nút giao trục dọc chia 4 góc *Lời mời · Thời gian · Ảnh · Hồi âm*). Chữ tiếng Việt luôn nằm ngang, không bị cắt hay chồng dấu ở `320×568` kể cả với tên dài 30 ký tự. `--sh-bg: #103D2F` (xanh rừng sâu), `--sh-surface: #0B2B21`, `--sh-ink: #F2F7EC` (~11.15:1), `--sh-accent: #E8F28C` (~10.12:1), `--sh-accent-ink: #103D2F`, `--sh-foil: #B9D4A6`.
   - **Topic 3 — `dau-va` (Dấu Và Dẫn Đường):** Đổi cấu trúc sang một dấu `&` khổ lớn làm trục dẫn dọc liên kết các buổi lễ từ sáng tới tối trên nền sáng. `--sh-bg: #F6F4EF`, `--sh-surface: #ECE8DF`, `--sh-ink: #1E2433` (`14.10:1`), `--sh-accent: #B02E26` (`5.85:1`), `--sh-accent-ink: #F6F4EF`, `--sh-foil: #4B5563` (`6.88:1`, đạt chuẩn AA cho nhãn và đường dẫn).
5. **Ảnh, Trạng thái không ảnh (`H2`), `?tier=lite` & Xử lý ca biên chữ cái khó / tên dài:**
   - **0 ảnh vẫn đạt điểm tối đa:** chữ lồng và khung dầm kiến trúc là nhân vật chính; nếu có ảnh cưới (`hero`, `groom`, `bride`, `album`), mỗi ảnh đặt vào đúng một ô cửa sổ chữ nhật trong khung lưới cố định.
   - **Xử lý cặp chữ khó:**
     - **Giữ nguyên tuyệt đối chữ `Đ`/`đ`** trong glyph chữ lồng (ví dụ *Đức & Đan* hiện `Đ & Đ`, không bao giờ đổi thành `D` gây sai chính tả/ngữ âm tiếng Việt).
     - Với chữ cái có dấu thanh/mũ (`Â`, `Ô`, `Ơ`, `Ư`, `Ă`, `Á`, `Ê`), tách lấy nguyên chữ cái cơ sở + mũ chuẩn (`Â`, `Ô`, `Ơ`, `Ư`, `Ă`, `Ê`) và chừa `padding-top` đủ cao trong hộp SVG (`viewBox` mở rộng lên trên `18%`) để không bị xén dấu; tên đầy đủ giữ nguyên 100% dấu tiếng Việt.
     - Hai chữ cái trùng nhau (ví dụ `M` & `M`, `Đ` & `Đ`) tự đảo sắc độ 2 lớp và lệch trục `14%` để tách biệt rõ hai chữ; chữ hẹp (`I`) dùng biến thể serif có chân ngang hoặc khung lồng giữ cân đối thị giác với chữ rộng (`W`, `M`, `O`).
   - `?tier=lite` & `prefers-reduced-motion`: chữ lồng nằm sẵn ở trạng thái khớp hoàn chỉnh, mở tức thì, đầy đủ RSVP/Quà.
6. **Rào chắn tránh `lua-do` / `hai-dau-van` & lỗi mẫu cũ đã xoá:**
   - **Tránh lỗi của `song-gia` đã xoá và cảnh báo ở `y-tuong-tuong-tac.md:415`:** Không làm hai cột + vạch kẻ dọc vô hồn; không dùng màu chói hay kiểu áp phích thời trang lạnh lẽo (giữ trang trọng bằng lời mời cưới rõ ràng ngay trên bìa và font serif ấm/đậm nét).
   - **Tránh lỗi `hai-dau-van` ở `320px`:** Chữ lồng chỉ gồm 2 hình khối to rõ, nét tối thiểu rộng rãi, tuyệt đối không tạo đường nét đồng tâm mảnh gây bệt bẩn; chữ nội dung chỉ đặt trên mảng nền đặc, không bao giờ đè lên đường giao của 2 chữ cái.
7. **Tệp & Engine touchpoints:**
   - `prototypes/long-ten-kien-truc/` (bắt buộc kiểm thử bằng ảnh chụp bộ 12 cặp chữ biên gồm `Đ`, `O`, `C`, `S`, `I`, `Q`, `V`, `W`, `Đ+Đ`, `M+M`, tên dài 30 ký tự/người) -> `packages/themes/long-ten-kien-truc/`.
   - Hàm helper JS thuần chuẩn hoá glyph giữ nguyên `Đ` + `splitText()`, `reveal()`, `rsvpForm(ctx, { wish: false })`, `wishForm()`.

---

#### Concept 4: `ngay-lanh-khe-sang` — Số Lịch & Khe Sáng Đương Đại

1. **Định vị & Lý do bổ sung cho 7 mẫu hiện có:**
   - Tách biệt hoàn toàn khỏi `gio-lanh` hiện có (truyền thống vàng-nâu, mặt trời 8 cánh, hạc/mây) và tránh xa vỏ lịch bloc giấy xé từng bị chê rẻ tiền (`docs/CHI-DAO.md:57`): tập trung thuần tuý vào **con số ngày cưới khổ lớn** và **các khe sáng kiến trúc** biểu trưng cho thời khắc ngày cưới.
   - Dùng `voice: 'than-mat'`, **0 chữ viết tay**, mở nhanh `420ms`, nền trắng-son sắc nét (`#FFFFFF` / `#14161A` / `#D63A1F`) hoặc coban (`#2239C4`), bổ sung đúng phân khúc thiệp cưới tối giản hiện đại mà 7 mẫu cũ chưa hề có.
2. **Khung kiến trúc & Wireframe:**
   - *Desktop (`1440×900`):* Hỗ trợ đầy đủ **`1` đến `MAX_EVENTS = 4` buổi lễ** (`invite-input.js:12`):
     - `1` buổi: 3 khe song song cho *Lời mời · Thời gian & Địa điểm · Xác nhận*.
     - `2–3` buổi: `2–3` khe sáng đứng song song (khe được chọn nở rộng `flex-grow` hiện ảnh và chi tiết, các khe khác thu gọn hiện giờ và tên buổi).
     - **`4` buổi (`MAX_EVENTS = 4`):** tự chuyển sang **lưới 2×2 bốn ô khe sáng đều nhau** (hoặc 3 khe lễ chính ở hàng trên + 1 dải sáng toàn chiều rộng cho buổi thứ 4), bảo đảm không bao giờ bị tràn cột hay thiếu chỗ cho buổi thứ 4.
   - *Mobile (`390×844` & `320×568`):* Do `.sh-gate` có `overflow: hidden` (`base.css:25`), trên bìa `320×568` vùng con số ngày cưới + 3 khe sáng **giới hạn chiều cao tối đa `42–48%` màn hình (`~220–245px`)**, phần còn lại (`~265–300px`) đủ rộng rãi cho dòng *"Lễ thành hôn · Mời [Khách]"*, tháng/năm/âm lịch, tên hai bạn `>= 44px` trên 2 dòng riêng và nút CTA `48–56px` nằm trọn trong `568px` không bị cắt mép dưới. Mở bìa xong là các băng màu tràn viền xen kẽ trắng/đậm cho đủ 1–4 buổi lễ, ngày âm lịch thể hiện bằng tuần trăng tối giản (`25.09 Đinh Mùi`) ngay cạnh con số ngày dương.
   ```text
   [Bìa Mobile 320px / 390px]              [Desktop 1440px — 3 khe (hoặc lưới 2x2 khi 4 buổi)]
   +-----------------------------------+   +-------------------+-------------------------+-------------------+
   | LỄ THÀNH HÔN · MỜI BẠN LAN        |   | 09:00             | 11:00 (ĐANG MỞ)         | 17:30             |
   | +-------------------------------+ |   | LỄ VU QUY         | LỄ THÀNH HÔN            | TIỆC CƯỚI         |
   | |  24   |  |  |  |  (~225px)    | |   | Tư gia nhà gái    | NHẬT MINH & THANH TRÚC  | NH Bên Sông       |
   | | THÁNG 10 · 2027 · (25.9 ÂL)   | |   | Huế               | 24.10.2027 (25.09 ÂL)   | 12 Lê Lợi, Huế    |
   | +-------------------------------+ |   |                   | [Ảnh cưới trong khe]    |                   |
   | NHẬT MINH                         |   | [Xem]             | [Hồi âm] [Chỉ đường]    | [Xem]             |
   | THANH TRÚC                        |   +-------------------+-------------------------+-------------------+
   | [         MỞ THIỆP         ]      |   (Khi có 4 buổi MAX_EVENTS=4: chuyển lưới 2x2 bốn ô ánh sáng)
   +-----------------------------------+
   ```
3. **Khoảnh khắc chữ ký (`moment`):**
   - `id: 'slit-expand'`, `verb: 'expand'`, `verbLabel: 'Khe sáng mở ra dải thời gian ngày cưới'`, `trigger: 'click'`, `gateMs: 420`, `durationMs: 420`, `easing: 'cubic-bezier(0.22, 1, 0.36, 1)'`, `reducedFallback: 'instant-fade'`.
   - Ở trạng thái tĩnh, 3 khe sáng như vệt nắng lọt qua khe cửa; khi bấm mở bìa, khe trung tâm nở rộng mượt bằng `clip-path` / `grid-template-columns` trong `420ms` (không giật layout), để lộ lời mời, tên cặp đôi và giờ tiệc chính.
4. **Hệ 3 `topics` khác biệt cấu trúc, bảng màu `--sh-*` & cặp font có `vietnamese`:**
   - Cặp font (0% script): `Fraunces` (`opsz` lớn cho số ngày & tên) + `Lexend` (hoặc `Big Shoulders Display` cho số giờ ở Topic 3 + `Lexend` cho thân bài).
   - **Topic 1 — `khe-sang-ngay` (Khe Sáng Ban Ngày):** 3 khe sáng đứng (hoặc 2×2 khi 4 buổi) trên desktop / băng màu xen kẽ trắng–son trên mobile. `--sh-bg: #FFFFFF`, `--sh-surface: #F5F3EE`, `--sh-ink: #14161A` (~18.11:1), `--sh-accent: #D63A1F` (~4.68:1), `--sh-accent-ink: #FFFFFF`, `--sh-foil: #14161A`.
   - **Topic 2 — `tuan-trang-dem` (Tuần Trăng Đêm Tiệc):** Đổi cấu trúc sang **lưới lịch tháng kết hợp tuần trăng âm lịch** tối giản (chỉ vẽ vòng tròn pha trăng hình học đơn sắc, không hoa văn rườm rà) làm trung tâm trên nền coban sâu. `--sh-bg: #2239C4`, `--sh-surface: #1A2C9B`, `--sh-ink: #FFFFFF` (~8.57:1), `--sh-accent: #FFE3EA` (~7.11:1), `--sh-accent-ink: #1A2C9B`, `--sh-foil: #BFCBFF`.
   - **Topic 3 — `nhip-so-toi-gian` (Nhịp Số Tối Giản):** Đổi cấu trúc sang **trục thời gian dọc chia tỷ lệ giờ** (`09:00` -> `11:00` -> `17:30` -> `19:30` cho đủ tới 4 buổi) kết hợp font `Big Shoulders Display` cho số giờ cỡ lớn và bảng màu hồng rượu trầm ấm. `--sh-bg: #F6C6D2`, `--sh-surface: #EED4DC`, `--sh-ink: #4A0E24` (~10.10:1), `--sh-accent: #4A0E24`, `--sh-accent-ink: #F6C6D2`, `--sh-foil: #8D2F45`.
5. **Ảnh, Trạng thái không ảnh (`H2`), `?tier=lite` & Ca biên số buổi / tên dài:**
   - **0 ảnh vẫn sắc nét:** số ngày + khe sáng + lịch tuần trăng tự tạo bố cục áp phích hoàn chỉnh. Khi có ảnh, đặt vừa đúng trong khe mở rộng hoặc từng băng ảnh riêng lẻ.
   - Hỗ trợ đủ 1–4 buổi (`MAX_EVENTS = 4`), không mất buổi nào trên cả desktop lẫn mobile. Ca biên tên dài 35+ ký tự: tách mỗi tên một dòng riêng dưới vùng số/khe sáng với sàn **`clamp(44px, 13cqi, 64px)`** (`>= 44px` ở `320px`) và `splitText()`, giữ tổng chiều cao vùng số + khe sáng `<= 220px` trên `320×568` để không cắt nút CTA.
   - `?tier=lite` & `prefers-reduced-motion`: các khe sáng hiển thị mở sẵn đầy đủ, không co giãn động, nút RSVP/lịch hoạt động bình thường.
6. **Rào chắn tránh `lua-do` / `hai-dau-van` & lỗi mẫu cũ đã xoá:**
   - **Khắc phục lỗi của `so-tay-nien-lich` và `ban-soi-anh-sang` đã xoá:** Tuyệt đối bỏ vỏ lịch bloc giấy xé, bỏ hoa thêu, bỏ nhãn kỹ thuật (`5000K`, `f/2.8`), bỏ đèn chiếu sáng kiểu màn hình đăng nhập. Số giờ và lịch là thông tin cưới thuần khiết có tiêu đề tiếng Việt quen thuộc.
   - Tương phản trắng–son (`#D63A1F` / `#FFFFFF` = 4.68:1) chỉ dùng cỡ chữ lớn/in đậm hoặc nền nút đạt chuẩn AA; chữ thân `#14161A` trên `#FFFFFF` đạt 18.11:1.
7. **Tệp & Engine touchpoints:**
   - `prototypes/ngay-lanh-khe-sang/` (3 khung tĩnh ở `390×844`, `1440×900` và kiểm tra riêng `320×568` + kịch bản 4 buổi `MAX_EVENTS=4`) -> `packages/themes/ngay-lanh-khe-sang/`.
   - Mở rộng nhỏ (tùy chọn) cho `calendar()` hoặc helper tính pha trăng đơn giản trong `theme.js`, dùng `rsvpForm(ctx, { wish: false })`, `wishForm()`, `qrUrl()`.

---

### HƯỚNG 2 — Tính Năng Sản Phẩm (6 Đề Xuất Gắn Với `apps/web/`, `packages/engine/`, `supabase/`)

#### Tính năng 1: Hoàn thiện dữ liệu cặp đôi trong `InviteEditor` & `buildInviteData()`
- **Vấn đề hiện trạng:** `packages/engine/src/invite-input.js:86-105` hiện chỉ nhận tên ngắn (`groom`, `bride` gán luôn cho cả `short` và `full`), `city`, `events` (1–4 buổi, không có `lunar`), `accounts` (0–2); đồng thời `buildInviteData()` gán cứng `order: 'groom-first'`, `families: []`, `guestGroups: []` và giữ nguyên `texts`/`music` mặc định của `demo.json`. Song song, cả `packages/engine/src/model.js:45` và `packages/engine/src/render.js:77` đều đọc trực tiếp `theme.voice` mà chưa nhận `d.voice` từ dữ liệu thiệp; còn `apps/web/src/lib/api.ts:32` đang giới hạn `readJson(request, max = 12000)` cho toàn bộ HTTP body (gồm cả `slug`, `theme`, `palette`, `published`, `main`). Giao diện `/tao-thiep/` (`apps/web/src/components/invite-editor.tsx`) chưa có ô nhập tên đầy đủ, nhà trai/nhà gái, âm lịch, chọn `voice`, nhạc nền hay lời mời/lời cảm ơn tuỳ chỉnh.
- **Giải pháp thiết kế:**
  - Bổ sung vào `InviteEditor` các nhóm trường tuỳ chọn (không bắt buộc để giữ biểu mẫu nhanh):
    1. *Hai bạn & thứ tự:* `groom.short` / `groom.full`, `bride.short` / `bride.full`, công tắc `order` (`groom-first` / `bride-first` — rất cần cho Lễ Vu Quy nhà gái).
    2. *Hai gia đình (`families`):* 2 khối Nhà trai / Nhà gái (Ông, Bà, địa chỉ gia đình nếu muốn hiện).
    3. *Buổi lễ:* thêm ô tuỳ chọn ngày Âm lịch (`lunar`, ví dụ *"25 tháng 9 năm Đinh Mùi"*).
    4. *Cá nhân hoá lời văn & âm thanh:* chọn giọng `voice` (`trang-trong` / `than-mat` cho mẫu hỗ trợ), chọn 1 trong 3 bản nhạc sẵn có ở `apps/web/public/assets/music/` (`binh-minh`, `dao-buoc`, `hop-nhac`, hoặc tắt), và sửa nhanh `texts.rsvpLead` / `texts.thanks`.
- **Phạm vi thay đổi:**
  - `packages/engine/src/invite-input.js`: mở rộng `parseInvitationInput()` và `buildInviteData()`.
  - `packages/engine/src/model.js:45` & `packages/engine/src/render.js:77`: đồng bộ cho phép `invite.voice` hợp lệ (`'trang-trong' | 'than-mat'`) ghi đè `theme.voice` cả lúc dựng HTML lẫn trong `#sh-data` gửi về `runtime.js`.
  - `apps/web/src/lib/api.ts:32`: tăng ngưỡng `readJson(request, max = 16000)` (hoặc truyền riêng `16000` ở API `/api/cua-toi/thiep/`) để lớp bọc ngoài của body không bị trả `413` sớm trước khi `parseInvitationInput()` kiểm tra kích thước `content`.
  - `apps/web/src/components/invite-editor.tsx`: thêm UI nhập liệu tương ứng.
- **Ràng buộc bảo mật, dung lượng & nghiệm thu:**
  - **Bắt buộc tôn trọng trần `pg_column_size(content) <= 12000` bytes** (`supabase/migrations/20261202131723_thiep_cua_cap_doi.sql:13`): kết quả đo thực nghiệm trên PGlite (`supabase/local.mjs`) cho thấy `pg_column_size(jsonb)` có overhead cấu trúc **~6–10%** so với UTF-8 JSON (ví dụ payload `9,786` UTF-8 bytes đo được `10,418` bytes JSONB). Do đó, `parseInvitationInput()` phải kiểm tra bằng **`new TextEncoder().encode(JSON.stringify(content)).length <= 9800`** (tuyệt đối **không dùng `Buffer.byteLength`** của Node để `@sayhello/engine` tiếp tục chạy sạch trên trình duyệt/Edge cho Live Preview), kèm cận trên từng trường (`full` <= 60 ký tự, `families` tối đa 2 mục × 160 ký tự, `lunar` <= 40 ký tự, `texts` tuỳ chỉnh <= 200 ký tự/trường).
  - Nghiệm thu: `parseInvitationInput` unit test (chạy được cả ở Node và browser bundle) đạt 100% ca biên (tên dài, XSS, `__proto__`, vượt trần 9.8KB UTF-8); `tests/db.test.mjs` xác nhận payload tối đa sau gộp F1+F2+F3 vẫn giữ `pg_column_size(content) <= 12000`; thiệp `/t/<slug>/` hiển thị đúng họ tên phụ huynh, `bride-first`, âm lịch, `voice` và nhạc đã chọn.

#### Tính năng 2: Tải ảnh cưới qua Supabase Storage & Gán đúng vị trí (`theme.slots`)
- **Vấn đề hiện trạng:** `buildInviteData()` (`packages/engine/src/invite-input.js:98`) giữ nguyên `demo.images` — nghĩa là cặp đôi tạo thiệp thật tại `/t/<slug>/` hiện vẫn chỉ thấy ảnh minh hoạ mặc định trong `packages/themes/<id>/images/`, không tải được ảnh cưới của mình.
- **Giải pháp thiết kế:**
  - Tạo **Supabase Storage bucket** dành cho ảnh thiệp cặp đôi, ghi và xoá chỉ thực hiện phía server qua `service_role` từ API Next.js đã xác thực `requireUser()`.
  - **Khắc phục lỗ hổng rò rỉ `owner_id` và phình dung lượng JSONB:**
    - **Tuyệt đối không dùng prefix `${user.id}/${slug}/` trong URL công khai** vì sẽ làm lộ UUID `owner_id` trong mã HTML `/t/<slug>/`, trái nguyên tắc ẩn `owner_id` (`supabase/migrations/20261202131723_thiep_cua_cap_doi.sql:104`). Thay bằng **khóa phương tiện ngẫu nhiên/ẩn (`m/<randomMediaId>.webp`, ví dụ 16–22 ký tự ngẫu nhiên gắn với `invitation_id` ở bảng/metadata server)** để không lộ `owner_id` lẫn không đoán được URL.
    - **Khắc phục dự toán byte sai:** Một URL Supabase Storage đầy đủ (`https://<ref>.supabase.co/storage/v1/object/public/...`) dài tới **~180–210 bytes** (tốn ~3.6–4.2KB nếu có 20 ảnh `hero/groom/bride/thanks` + 16 `album`, dễ làm vỡ trần 12KB JSONB khi cộng thêm sự kiện và gia đình). Giải pháp: **`content.images` chỉ lưu key ngắn tương đối** (ví dụ `m/<mediaId>.webp`, ~25–35 bytes/ảnh -> 20 ảnh chỉ tốn **`< 800 bytes`**), và `renderDocument()` / `buildContext()` (`model.js:39`) tự nối prefix gốc Storage cấu hình từ biến môi trường `MEDIA_BASE_URL` (hoặc route nội bộ) lúc render HTML.
  - **Bảo vệ thiệp nháp chưa công khai & hạn mức Storage Free (1GB):**
    - Khi thiệp còn `published = false`, giữ tệp ở trạng thái private / bucket không công khai hoặc phục vụ qua route/signed URL chỉ cấp cho chính chủ đã đăng nhập (chỉ mở URL công khai hoặc cấp quyền đọc khi `published = true`), tránh lộ ảnh cưới riêng tư của bản nháp trước khi xuất bản.
    - Giới hạn mỗi tài khoản tối đa **25MB** tổng dung lượng ảnh (và tối đa 20 ảnh/thiệp theo `slots.images`, nén/resize WebP/JPEG ở trình duyệt về cạnh dài `<= 1600px`, tệp gửi lên server `<= 1.5MB`), kèm rate limit lượt upload trên `api.ts:tooMany` để ngăn tạo tài khoản Magic Link miễn phí lạm dụng gói Storage 1GB.
  - **Cơ chế dọn ảnh mồ côi (Orphan cleanup):** Khi cặp đôi thay ảnh ở một slot hoặc xoá thiệp, API kiểm tra quyền sở hữu key trong DB và xoá tệp cũ trên Storage.
- **Phạm vi thay đổi:**
  - `supabase/migrations/`: tạo bảng metadata `invitation_media` (hoặc cột đối chiếu key thuộc `invitation_id`) + cấu hình Storage bucket & policy an toàn (chặn `anon`/`authenticated` ghi/liệt kê trực tiếp).
  - `apps/web/src/app/api/cua-toi/thiep/[slug]/anh/route.ts` (mới): xác thực `requireUser()`, kiểm tra quyền sở hữu `slug`, kiểm tra magic bytes nhị phân (`JPEG`, `WebP`, `PNG`), chặn tuyệt đối SVG, kiểm tra quota tài khoản/thiệp và rate limit.
  - `packages/engine/src/invite-input.js` & `packages/engine/src/model.js`: chấp nhận key ngắn `m/<id>.(webp|jpg|png)` (tuyệt đối chặn `data:image/...;base64` hoặc URL ngoài lạ) và mở rộng prefix lúc render.
  - `apps/web/src/components/invite-editor.tsx`: UI tải/gỡ/gán ảnh đúng từng ô `theme.slots.images` theo luật **"mỗi ảnh một chỗ"**.
- **Ràng buộc bảo mật, dung lượng & nghiệm thu:**
  - Không bao giờ để `owner_id` xuất hiện trong URL ảnh công khai; kiểm tra magic bytes MIME trên server; chặn SVG và `data:image/*`.
  - Nghiệm thu: Thiệp thật `/t/<slug>/` hiển thị ảnh cặp đôi theo đúng slot và tổng JSONB `content` với 20 ảnh vẫn nằm dưới `10KB`; ảnh thiệp nháp không truy cập trái phép được; thay/xoá ảnh dọn sạch tệp cũ trên Storage.

#### Tính năng 3: Xưởng đường dẫn mời khách theo tên & nhóm (`?k=` & `?n=`) + QR in thiệp giấy
- **Vấn đề hiện trạng:** Engine đã hỗ trợ hoàn chỉnh `?k=` (tên khách) và `?n=` (lọc buổi lễ `[data-ev]` + lời chào `.sh-group-note` trong `packages/engine/src/client/runtime.js:9-45`), nhưng `buildInviteData()` gán cứng `guestGroups: []` (`invite-input.js:104`) và `/quan-ly/` (`invite-list.tsx:91`) mới chỉ có 1 nút **"Chép đường dẫn"** chung `/t/<slug>/`. Cặp đôi muốn mời riêng từng người qua Zalo phải tự gõ tay `?k=...&n=...`.
- **Giải pháp thiết kế:**
  - Trong `/tao-thiep/`, cho phép cặp đôi tạo tối đa `6` nhóm khách (`guestGroups`: `id` ngắn không dấu, tên nhóm, các buổi lễ được mời `events: number[]`, `greeting`, `note`).
  - **Cảnh báo minh bạch về quyền riêng tư của `?n=`:** Vì `renderDocument()` (`packages/engine/src/render.js:82,126`) nhúng toàn bộ `events` và `guestGroups` vào DOM/`#sh-data`, còn `runtime.js:24-28` chỉ ẩn bằng `el.hidden = true` phía trình duyệt để tận dụng cache chung, giao diện khai báo nhóm khách phải ghi chú rõ cho cặp đôi: *lọc `?n=` chỉ để cá nhân hoá hiển thị cho từng nhóm gọn đẹp; không dùng tính năng này để giấu thông tin bí mật/địa chỉ tư gia tuyệt mật khỏi người đã có link thiệp*.
  - Trong `/quan-ly/[slug]/` (hoặc tab *"Gửi thiệp"* tại `/quan-ly/`), cung cấp **Xưởng tạo đường dẫn mời**:
    1. Chọn nhóm khách (`Nhà trai`, `Nhà gái`, `Bạn bè`...), dán danh sách tên khách (mỗi dòng 1 tên, xử lý ngay trên trình duyệt không tốn cột DB).
    2. Tự sinh danh sách thẻ từng khách gồm: câu chào mẫu kèm link `/t/<slug>/?k=...&n=...`, nút **"Chép lời mời gửi Zalo"** 1 chạm, và tuỳ chọn tải **ảnh mã QR của thiệp** để cặp đôi in lên góc thiệp giấy truyền thống.
- **Phạm vi thay đổi:**
  - `packages/engine/src/invite-input.js`: thêm kiểm tra & lưu `guestGroups` (tối đa 6 nhóm, mỗi nhóm `greeting`/`note` <= 120 ký tự để nằm gọn trong ngưỡng `9.8KB` UTF-8 của `content`).
  - `apps/web/src/components/invite-editor.tsx` & `apps/web/src/components/guest-view.tsx` (hoặc component mới trong trang quản lý).
- **Ràng buộc bảo mật, dung lượng & nghiệm thu:**
  - Danh sách tên khách dán vào để tạo link hàng loạt chỉ xử lý ở client (hoặc lưu tạm `localStorage` của cặp đôi), **không nhồi danh sách 300 tên khách vào `content` JSON**.
  - Nghiệm thu: Link tạo ra mở trên Zalo hiển thị đúng tên khách ở `[data-guest]`, tự điền vào ô tên trong form RSVP (`data-guest-value`), chỉ hiện đúng các buổi lễ của nhóm `?n=` và tự ghi tên khách vào nội dung chuyển khoản QR (`services.js:76-79`).

#### Tính năng 4: Ảnh xem trước chia sẻ Zalo / Messenger (`og:image`) cho `/t/[slug]/`
- **Vấn đề hiện trạng:** `packages/engine/src/render.js:108` đã hỗ trợ thẻ `<meta property="og:image" ...>` và `twitter:card`, nhưng `apps/web/src/app/t/[slug]/route.ts:41-43` gọi `renderDocument()` mà **không truyền `ogImage`**. Kết quả là khi cặp đôi gửi link `/t/<slug>/` qua Zalo hoặc Messenger, khung xem trước chỉ có chữ trơn, không hiện ảnh cặp đôi hay tên thiệp đẹp mắt.
- **Giải pháp thiết kế:**
  - Truyền `ogImage` vào `renderDocument()` trong `apps/web/src/app/t/[slug]/route.ts`.
  - Tạo route sinh ảnh OpenGraph nhẹ `apps/web/src/app/api/og/[slug]/route.tsx` (kích thước chuẩn `1200×630`):
    - Lấy thông tin công khai qua `get_public_invitation(slug)` (chỉ thiệp `published`, trả `404` với thiệp nháp).
    - Hiển thị tên hai bạn, ngày cưới, tên mẫu/bảng màu theo tông màu `topic` đang chọn và ảnh `hero` của cặp đôi (nếu có).
  - **Chống cache-busting DoS, SSRF và fallback poster an toàn:**
    1. **Chống DoS qua `?v=` tuỳ ý:** `/t/[slug]/route.ts` gắn `ogImage: preview ? '' : `${origin}/api/og/${slug}?v=${v}`` với `v` suy từ `updated_at` (ví dụ epoch giây hoặc mã ngắn 8 ký tự). Trong `GET /api/og/[slug]`, sau khi gọi `get_public_invitation`, nếu query `v` không khớp với version thực tế của bản ghi thì **trả redirect `302`/`307` về đúng URL chuẩn `?v=<actual>`** (hoặc dùng chính version thực tế khi render nhưng đặt header `Cache-Control: public, max-age=300, s-maxage=86400, stale-while-revalidate=604800` cho URL hợp lệ và `max-age=60` / redirect cho `?v=` sai) — ngăn kẻ xấu gửi `?v=1`, `?v=2`, ... ép render `ImageResponse` liên tục làm nghẽn serverless.
    2. **Chống SSRF khi nạp ảnh `hero`:** Trước khi fetch ảnh `hero` trong `/api/og/[slug]`, kiểm tra chặt **allowlist origin** (chỉ cho phép origin Supabase Storage đã cấu hình hoặc đường dẫn nội bộ `/_e/themes/...`), tuyệt đối không fetch URL tuỳ ý từ bên ngoài.
    3. **Fallback poster chuẩn như `apps/web/src/app/page.tsx:31`:** Không giả định `/posters/${theme}.jpg` luôn tồn tại (mẫu mới chưa chạy `tests/make-posters.mjs` có thể chưa có poster). Kiểm tra `existsSync` như `page.tsx:31`; nếu chưa có poster lẫn ảnh `hero`, dựng khung typography sạch `1200×630` trực tiếp từ bảng màu `topic` và tên hai bạn.
- **Phạm vi thay đổi:**
  - `supabase/migrations/`: cập nhật `get_public_invitation` trả thêm `updated_at`.
  - `apps/web/src/app/t/[slug]/route.ts`: truyền `ogImage`.
  - `apps/web/src/app/api/og/[slug]/route.tsx`: dùng `ImageResponse` (`next/og`) kèm font gọn có đầy đủ subset `vietnamese`, kiểm allowlist origin ảnh và đặt header `Cache-Control` chuẩn CDN.
- **Ràng buộc bảo mật, dung lượng & nghiệm thu:**
  - Không dùng `puppeteer`/`sharp` trong runtime route Vercel; thiệp `published = false` trả `404`.
  - Nghiệm thu: HTML `/t/<slug>/` có đủ `og:image`, `og:title`, `og:description`, `twitter:card`; gọi `/api/og/<slug>?v=<đúng>` trả PNG `1200×630` đọc rõ dấu tiếng Việt kèm header cache CDN; gọi `?v=gia-mao` không sinh cache miss độc lập.

#### Tính năng 5: Tách trạng thái "Đóng nhận hồi âm" (`accepting`) khỏi "Công khai thiệp" (`published`) & Xoá thiệp
- **Vấn đề hiện trạng:**
  1. Trong `supabase/migrations/20261202131723_thiep_cua_cap_doi.sql:41,63`, cả `create_invitation` và `update_invitation` đều gán cứng `accepting = p_published`. Khi đã sát ngày cưới và cặp đôi muốn chốt số lượng bàn tiệc (ngừng nhận RSVP mới) nhưng vẫn để khách mở thiệp xem giờ, chỉ đường và QR mừng cưới, hệ thống hiện buộc cặp đôi phải tắt `published` — làm cả thiệp biến thành `404`.
  2. Chưa có RPC `delete_invitation`: cặp đôi lỡ tạo thiệp nháp thử nghiệm sẽ bị kẹt vĩnh viễn trong giới hạn `MAX_INVITATIONS = 5` (`invite-input.js:13`, `couple.ts:22`, và `invite-list.tsx:11` đang hardcode `LIMIT = 5`).
- **Giải pháp thiết kế:**
  - **Migration Supabase mới & đồng bộ gateway cục bộ:**
    - Cập nhật `create_invitation` và `update_invitation` nhận tham số `p_accepting boolean default true` tách rời `p_published` (giữ mặc định tương thích ngược).
    - Cập nhật `list_my_invitations`, `get_my_invitation`, `get_public_invitation` trả thêm trường `accepting`.
    - Thêm hàm `delete_invitation(p_owner uuid, p_slug text) returns text` (so khớp `i.owner_id = p_owner`, xoá bản ghi để cascade `rsvps`/`wishes`/`invitation_media`, thu hồi quyền khỏi `anon`/`authenticated`, chỉ cấp `execute` cho `service_role`).
    - Cập nhật đồng bộ kiểu `StoreFunction` trong **`apps/web/src/lib/guest-store.ts:12-15`**, bản đồ `FUNCTIONS` trong **`supabase/local.mjs:51-62`**, và bổ sung test trong **`tests/db.test.mjs`**.
  - **Engine & Route thiệp:**
    - Truyền `accepting` vào `buildInviteData()` -> `renderDocument()` (`#sh-data` và `ctx.data.accepting`).
    - Khi `accepting === false`, `rsvpForm` / `wishForm` (`services.js`) hiển thị trạng thái *"Thiệp đã ngừng nhận hồi âm mới"* ngay trên trang thay vì để khách điền đầy đủ thông tin rồi bấm gửi mới nhận lỗi HTTP 403 (`apps/web/src/app/api/thiep/[slug]/route.ts:12`).
  - **Cổng cặp đôi:**
    - Thêm công tắc *"Nhận hồi âm và lời chúc từ khách"* tách biệt công tắc *"Công khai thiệp"* trong `/tao-thiep/`.
    - Thêm nút **"Xoá thiệp"** trong `/quan-ly/` (có hộp thoại xác nhận nhập lại slug hoặc tên thiệp để chống bấm nhầm, đồng thời kích hoạt dọn ảnh Storage của thiệp đó), và đồng bộ dùng `MAX_INVITATIONS` thay vì hardcode `LIMIT = 5` ở `invite-list.tsx:11`.
- **Phạm vi thay đổi:** `supabase/migrations/`, `supabase/local.mjs` (`FUNCTIONS`), `tests/db.test.mjs`, `apps/web/src/lib/guest-store.ts` (`StoreFunction`), `packages/engine/src/invite-input.js`, `packages/engine/src/render.js`, `packages/engine/src/client/services.js`, `apps/web/src/lib/couple.ts`, `apps/web/src/app/api/cua-toi/thiep/[slug]/route.ts` (thêm `DELETE`), `apps/web/src/app/t/[slug]/route.ts`, `apps/web/src/components/invite-editor.tsx`, `apps/web/src/components/invite-list.tsx`.
- **Ràng buộc bảo mật, dung lượng & nghiệm thu:**
  - RPC `delete_invitation` bắt buộc so khớp `owner_id = p_owner` và chỉ gọi qua `service_role` sau `requireUser()`.
  - Nghiệm thu: `tests/db.test.mjs` và `npm run test:api` pass đầy đủ; tắt `accepting` trong khi `published = true` -> khách vẫn xem được địa điểm, bản đồ, QR nhưng thấy trạng thái đã khoá RSVP; xoá 1 trong 5 thiệp -> số lượng về 4, tạo mới được tiếp, ảnh Storage tương ứng được thu dọn.

#### Tính năng 6: Xem trước trực tiếp (Live Preview) & Chọn Topic ngay trong `/tao-thiep/`
- **Vấn đề hiện trạng:** Ở `/tao-thiep/` (`apps/web/src/components/invite-editor.tsx:115-140`), cặp đôi chỉ nhìn thấy ảnh chụp poster nhỏ của mẫu và vòng tròn màu của chủ đề (`palette`), không biết chữ tên mình dài/ngắn trông thế nào hay `html[data-topic]` thay đổi bố cục ra sao cho tới khi bấm Lưu và mở sang `/t/<slug>/`.
- **Giải pháp thiết kế:**
  - Thêm khung **Xem trước trực tiếp** ngay cạnh biểu mẫu trên desktop (`sticky` cột phải) hoặc nút mở ngăn kéo *"Xem trước thiệp"* trên mobile, có công tắc chuyển nhanh **`390×844` (Điện thoại) / `1440×900` (Máy tính)** và bật/tắt `?tier=lite`.
  - Tận dụng chính `renderDocument()` chạy trên `@sayhello/engine` (qua endpoint xem thử `POST /api/cua-toi/xem-truoc/` hoặc debounce `300ms` cập nhật `iframe` kết hợp `postMessage` cho các thay đổi chữ/màu/topic tức thì — vì `invite-input.js` đã bỏ `Buffer` nên chạy mượt cả client lẫn server) để hiển thị **đúng HTML/CSS thật của mẫu**.
- **Phạm vi thay đổi:** `apps/web/src/components/invite-editor.tsx`, `apps/web/src/app/api/cua-toi/xem-truoc/route.ts` (dựng HTML bản nháp chưa lưu, header `X-Robots-Tag: noindex`, `Cache-Control: no-store`).
- **Ràng buộc bảo mật, dung lượng & nghiệm thu:**
  - Endpoint xem trước phải xác thực `requireUser()`, thoát mã XSS hoàn toàn qua `renderDocument()` và `parseInvitationInput()`, chặn body lớn (`readJson(request, 16000)`).
  - Nghiệm thu: Đổi tên cô dâu chú rể, đổi topic, thêm/bớt buổi lễ -> khung xem trước cập nhật trong `<= 500ms` ở cả `390px` và `1440px` mà không cần rời `/tao-thiep/`.

---

### HƯỚNG 3 — Trải Nghiệm Người Dùng (5 Đề Xuất Cho Khách Mời & Cặp Đôi)

#### UX 1: Trải nghiệm Khách mời trên Zalo WebView & Tải lịch / Chỉ đường / VietQR tin cậy
- **Đối tượng & Bối cảnh sử dụng:** Khách mời (bạn bè trẻ và người lớn tuổi) mở link `/t/<slug>/?k=...` trực tiếp bên trong trình duyệt nội bộ (WebView) của **Zalo / Messenger** trên mạng 4G di động.
- **Ma sát hiện tại:**
  1. `blocks.js:96` và các mẫu đang trỏ link **"Lưu vào lịch"** thẳng sang `gcalUrl()` (`date.js`) — trong Zalo WebView nhiều máy Android/iOS không tự mở ứng dụng Lịch hoặc bị kẹt màn đăng nhập Google.
  2. `packages/engine/src/model.js:34` dùng mẫu VietQR **`compact2`** khiến ảnh QR dính đầy logo VietQR, Napas, ngân hàng, chữ tên & số tài khoản nhỏ xíu lặp lại phần chữ vốn đã có trên thẻ mừng cưới (`phe-binh-18-mau.md:22`).
  3. Phản hồi chép số tài khoản (`services.js:70-72`) đổi chữ trên nút 2 giây nhưng thiếu cơ chế dự phòng mượt khi WebView chặn `navigator.clipboard` (đặc biệt trên iOS Safari/Zalo cũ).
- **Thiết kế UX mục tiêu:**
  - **VietQR sạch (`qr_only`):** Đổi `model.js:34` từ `-compact2.png` sang **`-qr_only.png`** (hoặc cấu hình kích thước QR rõ `220px` trên nền trắng đặc `#FFFFFF` có viền an toàn `quiet zone` để quét được trong ánh sáng tối của nhà hàng tiệc cưới); tên ngân hàng, số tài khoản, tên chủ tài khoản trình bày bằng chữ HTML sắc nét của từng mẫu.
  - **Lưu lịch đa nền tảng:** Cung cấp nút tải tệp **`.ics`** chuẩn (tạo chuỗi UTF-8 ngay từ dữ liệu buổi lễ) song song hoặc dự phòng cùng link Google Calendar, kèm hướng dẫn 1 dòng ngắn nếu đang mở trong Zalo bị chặn tải file (*"Bấm ⋯ góc trên -> Mở bằng Safari/Chrome để lưu lịch"*).
  - **Chép số tài khoản tin cậy:** Khi `clipboard.writeText` thất bại trong WebView hạn chế quyền, tự chọn vùng text số tài khoản và hiện thông báo hướng dẫn *"Chạm giữ số tài khoản để chép"* thay vì im lặng lỗi.
- **Tiêu chí kiểm chứng:** Quét thành công mã QR mới bằng ứng dụng ngân hàng thật trên màn hình điện thoại; bấm *"Chỉ đường"* mở đúng tọa độ/tên địa điểm; kiểm tra không còn logo VietQR/Napas rườm rà trong mọi thẻ mừng cưới.

#### UX 2: Hồi âm gọn, đồng bộ & Thân thiện người lớn tuổi (`blocks.js` + `base.css`)
- **Đối tượng & Bối cảnh sử dụng:** Khách mời mọi lứa tuổi, đặc biệt cô chú lớn tuổi dùng điện thoại cỡ chữ to hoặc khách bận rộn điền nhanh trong 15 giây.
- **Ma sát hiện tại:**
  1. **Lệch cấu hình giữa 7 mẫu:** 4 mẫu (`duong-ruoc-dau`, `gio-lanh`, `khan-voan`, `thap-ly`) truyền `wish: false` vào `rsvpForm()`, trong khi 3 mẫu (`hy-khoi`, `song-hy`, `vuon-trang`) để mặc định `wish: true` (`blocks.js:9`) dù vẫn có cả `wishForm` ở cảnh kế tiếp -> gây lặp 2 ô nhập lời chúc và làm form dài 6–7 trường.
  2. Nút nổi `.sh-quick-btn` (góc dưới trái) và `.sh-music` (góc dưới phải) đôi khi đè chữ ở phần cuối hoặc hiện lẫn khi chưa cần (`base.css:125,158`).
  3. Ở `packages/themes/song-hy/theme.js:366` vẫn còn sáo ngữ *"và hôm nay là ngày đầu tiên của mãi mãi"*.
- **Thiết kế UX mục tiêu:**
  - **Chuẩn hoá form RSVP còn tối đa 3 bước nhìn thấy trước (`phe-binh-18-mau.md` §3.6):**
    - Hai nút lựa chọn lớn **`Sẽ đến` / `Rất tiếc`** đặt nổi bật đầu form; nếu khách chọn *"Rất tiếc"*, ẩn gọn số người và chọn buổi lễ (đã có `[data-when-attend]`), chỉ giữ Tên + nút Gửi (và 1 ô lời nhắn ngắn).
    - Thống nhất tắt ô `wish` trùng lặp trong `rsvpForm` khi mẫu đã có cảnh `wishForm` riêng (hoặc gộp làm 1 khối duy nhất theo tuỳ chọn mẫu); nhóm các trường phụ (*Ghi chú ăn chay / em bé*) gọn vào nút mở rộng *"Thêm ghi chú (không bắt buộc)"* để không làm ngợp người lớn tuổi.
    - Nâng cấp `rsvpForm` hỗ trợ thuộc tính `variant` để từng mẫu dễ tạo hình đồng bộ (thẻ thực đơn, phiếu giấy, khung chữ) thay vì giữ nguyên viên thuốc xám mặc định.
  - **Thanh đáy nổi văn minh:** Gom `.sh-quick-btn` và `.sh-music` theo quy tắc không bao giờ che nút Gửi ở cuối trang (chừa `padding-bottom` an toàn ở cảnh cuối `finale` và ẩn thông minh khi bàn phím ảo trên mobile bật lên / focus vào `<input>`).
  - **Làm sạch ngôn từ:** Loại bỏ sáo ngữ ở `song-hy/theme.js:366` và rà soát 100% lời văn mặc định trong `voice.js` đảm bảo tự nhiên, chuẩn mực tiếng Việt.
- **Tiêu chí kiểm chứng:** Người dùng hoàn thành gửi RSVP `Có` trong `<= 15 giây`, gửi `Không` chỉ với 2 chạm + tên; 0 mẫu bị trùng 2 ô lời chúc; ở `320×568` không nút nổi nào che mất chữ hoặc nút bấm.

#### UX 3: Nghi thức mở bìa & Chuẩn chữ Việt đa thiết bị (`320×568` -> `1440×900`)
- **Đối tượng & Bối cảnh sử dụng:** Khách mở thiệp lần đầu trên điện thoại nhỏ (`320×568` SE/Android cũ), máy tầm trung (`390×844`) hoặc màn desktop lớn (`1440×900`), kể cả người bật `prefers-reduced-motion` hoặc mở `?tier=lite`.
- **Ma sát hiện tại:**
  - Toàn bộ 7 mẫu hiện tại đều dùng `data-ritual` dài `1700–1950ms`; người nhận nhiều thiệp hoặc người lớn tuổi dễ sốt ruột nếu không thấy rõ nút `data-skip` (*"Xem thiệp ngay"*), đặc biệt khi màn hình thấp `320×568` (lịch sử commit `c8e2808` từng phải sửa riêng lỗi màn thấp cho `gio-lanh` và `thap-ly`).
  - Tên cặp đôi dài (35+ ký tự) có nguy cơ co quá nhỏ hoặc rớt dòng xấu ở bìa.
- **Thiết kế UX mục tiêu:**
  - **Chuẩn hoá màn bìa 5 thành phần (`H1`):** Trước khi khách chạm mở, mọi bìa (cả 7 mẫu cũ và 4 mẫu mới) phải thấy rõ ngay không cần cuộn ở `320×568`: *(1) Lời mời / Lễ thành hôn, (2) Tên hai bạn, (3) Tên khách `?k=`, (4) Ngày giờ chính, (5) Nút Mở thiệp* (và nút `data-skip` *"Xem thiệp ngay"* có vùng chạm `>= 44×44px` với các mẫu `data-ritual`).
  - **Cân bằng tốc độ mở giữa các mẫu:** 4 mẫu mới đặt chuẩn `gateMs <= 450ms` mở tức thì không cần `data-ritual`; 7 mẫu cũ giữ nghi thức đặc trưng nhưng bảo đảm nút `data-skip` luôn nằm trong khung nhìn đầu tiên trên `320×568` với độ tương phản `>= 4.5:1`.
  - **Sàn chữ tiếng Việt & `container-type: inline-size`:** Áp dụng đồng bộ `clamp()` kết hợp `splitText()` (`<span class="split-w">` chống ngắt giữa từ) cho mọi tên bìa, kiểm thử tự động thêm trường hợp tên dài (ví dụ *"Nguyễn Hoàng Phương Thảo"*).
- **Tiêu chí kiểm chứng:** E2E tại `320×568`, `390×844`, `1440×900` đạt `docOverflow === 0`; `data-open` và `data-skip` luôn nằm trong viewport ban đầu; chụp ảnh kiểm tra tên 35+ ký tự không vỡ chữ hay tràn khung.

#### UX 4: UX Trang chủ `/` & Chuyển tiếp mượt sang `/tao-thiep/` *(Kèm quyết định Sáng/Tối cần chủ dự án chốt)*
- **Đối tượng & Bối cảnh sử dụng:** Cặp đôi chuẩn bị cưới vào trang `/` để chọn phong cách thiệp, gõ thử tên hai bạn và bấm sang tạo thiệp thật.
- **Ma sát hiện tại:**
  1. **Mâu thuẫn định hướng Sáng/Tối chưa chốt dứt điểm:** `docs/DESIGN.md:14` và `docs/de-xuat/phe-binh-18-mau.md:184,191` đề xuất đổi `/` sang nền giấy sáng `#FAF8F4` hoặc trắng `#FFFFFF` (vì `#14110F` + `#D9A86C` khiến các bìa thiệp tối màu chìm vào nền và dễ giống landing page mẫu chung). Tuy nhiên `docs/CHI-DAO.md:97` ngày 27/11/2026 ghi nhận chủ dự án đã yêu cầu dựng lại `/` theo bản gốc nền tối `#14110F` (`page.tsx:37`) và đồng bộ nền tối đó cho toàn bộ `CoupleShell` (`/dang-nhap/`, `/quan-ly/`, `/tao-thiep/`, `couple-ui.tsx:14`).
  2. **Đứt gãy giữa `TryNames` và `/tao-thiep/`:** Cặp đôi nhập tên chú rể, cô dâu và ngày cưới ở `TryNames` (`showcase.tsx:336-402`) xem thử xong, nhưng khi bấm **"Tạo thiệp của bạn"** (`/quan-ly/` -> `/tao-thiep/`) lại phải gõ lại từ đầu; nút trên từng thẻ mẫu cũng chưa có đường dẫn *"Dùng mẫu này để tạo thiệp"*.
  3. **Thiếu bộ lọc & xem thử Desktop:** Khi danh mục tăng từ 7 lên 11 mẫu (thêm 4 mẫu mới), lưới mẫu cần bộ lọc nhanh theo giọng điệu (`Trang trọng` / `Thân mật`), tốc độ mở (`Mở nhanh <= 450ms` / `Nghi thức đặc trưng`), và nút xem thử ở khổ **Desktop `1440px`** thay vì chỉ xem khung điện thoại `400×822` (`showcase.tsx:404`).
- **Thiết kế UX mục tiêu:**
  - **Điểm xin chủ dự án chốt (bắt buộc trước khi sửa UI `/`):**
    - *Phương án A (Sáng `#FAF8F4` / `#FFFFFF` theo `DESIGN.md` & `phe-binh-18-mau.md`):* Đổi `/` sang nền giấy sáng `#FAF8F4`, mực `#1C1917`, nhấn son `#8E1B2C` để cả mẫu bìa tối (như `hy-khoi`, `song-hy`, `long-ten-kien-truc`) lẫn mẫu bìa sáng (`an-ban-cuoi`, `ngay-lanh-khe-sang`) đều nổi bật rõ viền giấy trên trang chủ; đồng thời xác định rõ cổng cặp đôi `CoupleShell` chuyển sáng theo hay giữ tối dịu riêng.
    - *Phương án B (Giữ nền tối `#14110F` theo bản gốc ngày 27/11/2026):* Giữ màu nền `#14110F` + `#D9A86C` của `/` và `CoupleShell`, nhưng bổ sung khung viền giấy sáng/bóng đổ nhẹ quanh poster các mẫu bìa tối để không bị chìm viền.
  - **Nối mạch `TryNames` -> `/tao-thiep/`:** Gắn `?mau=<id>&chu=...&dau=...&ngay=...` vào nút **"Dùng mẫu này"** và **"Tạo thiệp của bạn"**, đồng thời cập nhật **`apps/web/src/app/dang-nhap/`**, **`apps/web/src/app/dang-nhap/xac-nhan/`** và **`apps/web/src/app/api/dang-nhap/route.ts:20`** (hiện đang hardcode redirect `/dang-nhap/xac-nhan/` chưa nhận tham số `next`) để giữ nguyên ngữ cảnh điền sẵn vào `InviteEditor`. **Ràng buộc an toàn:** chỉ chấp nhận đường dẫn nội bộ khớp allowlist chặt (ví dụ `^\/(?:tao-thiep|quan-ly)\/(?:\?.*)?$`), chặn tuyệt đối open-redirect sang domain ngoài hoặc `//`.
  - **Nâng cấp thẻ mẫu trên `/`:** Thêm thanh lọc gọn (Tất cả / Trang trọng / Thân mật / Mở nhanh), nhãn rõ 1 dòng phong cách + 1 nút mở xem thử khung Desktop `1440px` trong modal rộng.
- **Tiêu chí kiểm chứng:** Gõ tên ở `TryNames` -> bấm *"Dùng mẫu này"* -> đi qua `/dang-nhap/` (nếu chưa đăng nhập) tới `/tao-thiep/` vẫn giữ nguyên mẫu, tên và ngày cưới đã điền; thử `?next=https://evil.com` bị từ chối về `/quan-ly/`; chủ dự án chốt rõ Phương án A hoặc B cho nền trang `/`.

#### UX 5: Quy trình soạn, gửi thử & quản lý khách mời cho Cặp đôi (`/tao-thiep/`, `/quan-ly/`, `/quan-ly/[slug]/`)
- **Đối tượng & Bối cảnh sử dụng:** Cô dâu chú rể tự tạo thiệp trong 5–10 phút trên điện thoại hoặc laptop, kiểm tra trên Zalo rồi theo dõi phản hồi khách mời tới sát ngày cưới.
- **Ma sát hiện tại:**
  - `/tao-thiep/` (`invite-editor.tsx`) hiện là một trang biểu mẫu dài liền mạch 5 mục lớn, dễ gây ngợp trên màn điện thoại khi bổ sung thêm phần ảnh cưới, hai gia đình và nhóm khách.
  - Sau khi tạo thiệp xong, `InviteEditor` chuyển về `/quan-ly/` (`invite-editor.tsx:102`) mà chưa nhắc cặp đôi kiểm tra bản hiển thị khi gửi qua Zalo.
  - Ở `/quan-ly/[slug]/` (`guest-view.tsx`): chưa có thống kê số khách theo từng buổi lễ hoặc theo Nhà trai / Nhà gái; chưa có nút **xoá vĩnh viễn lời chúc rác** dù quyền `DELETE` và policy `"Chủ thiệp xoá lời chúc"` đã có sẵn trong `supabase/migrations/20261201153340_nhan_hoi_am_va_loi_chuc.sql:54,74-76`.
- **Thiết kế UX mục tiêu:**
  - **Chia biểu mẫu `/tao-thiep/` thành 5 bước rõ ràng (có thanh tiến độ nhảy tự do giữa các bước, không khoá bước sau):**
    1. *Chọn mẫu & Chủ đề* (kèm nút xem thử)
    2. *Hai bạn & Hai họ* (tên ngắn/đầy đủ, thứ tự, nhà trai/nhà gái)
    3. *Thời gian & Địa điểm* (1–4 buổi, ngày dương/âm, nhóm khách `?n=` kèm lưu ý rằng `?n=` chỉ lọc hiển thị phía trình duyệt chứ không mã hoá cách ly dữ liệu nguồn trang)
    4. *Ảnh cưới & Mừng cưới* (tải ảnh theo từng ô `slots`, nhạc nền, 0–2 tài khoản VietQR)
    5. *Đường dẫn, Xem trước & Công khai* (slug `/t/<slug>/`, bật/tắt `published` và `accepting`)
  - **Checklist sau xuất bản ở `/quan-ly/`:** Thẻ mới tạo hiện gợi ý 3 bước gọn: *(1) Chép link gửi thử cho chính mình trên Zalo -> (2) Kiểm tra tên khách qua `?k=` -> (3) Dùng xưởng tạo link theo nhóm*.
  - **Nâng cấp `/quan-ly/[slug]/`:**
    - Thêm thẻ tóm tắt theo buổi lễ (*Vu Quy: X người · Tiệc Cưới: Y người*) và lọc theo `side` (*Nhà trai / Nhà gái / Bạn bè*) bên cạnh lọc Đến/Không đến.
    - Thêm nút **"Xoá vĩnh viễn"** (có xác nhận 2 bước) bên cạnh nút *"Ẩn/Hiện"* ở Sổ lời chúc thông qua RPC `delete_wish` an toàn (khai báo thêm trong `guest-store.ts`, `local.mjs`, `tests/db.test.mjs`).
    - Thêm ghi chú nhanh / số bàn nội bộ (chỉ chủ thiệp thấy, lưu gọn nếu mở rộng schema `rsvps`).
- **Tiêu chí kiểm chứng:** Cặp đôi hoàn thành thiệp từ bước 1 đến bước 5 trên màn hình `390×844` không phải cuộn dò tìm; ở `/quan-ly/[slug]/` lọc đúng theo buổi/nhà, tải CSV giữ đủ cột và xoá được lời chúc rác ngay lập tức.

---

## Phần 6 — Ma Trận Tự Thẩm Định Đề Xuất Theo Bộ Tiêu Chí Team

Tất cả 15 đề xuất (4 concept mẫu + 6 tính năng + 5 hạng mục UX) được tự thẩm định theo **5 tiêu chí (0–2đ/tiêu chí)** và **4 Cổng Bắt Buộc A–D** tại Phần 4. Điểm số dưới đây phản ánh **trung thực độ rủi ro, công sức kiểm chứng thực tế và điều kiện còn phụ thuộc** trước khi triển khai (không chấm 10/10 đại trà):

| Mã | Tên đề xuất | Hướng | TC1: Khác biệt (0–2) | TC2: An toàn thẩm mỹ (0–2) | TC3: Khả thi kỹ thuật (0–2) | TC4: Mobile & Zalo (0–2) | TC5: Đủ đặc tả Claude (0–2) | Tổng (/10) | Cổng A–D | Đánh giá rủi ro thực tế & Điều kiện cần lưu ý |
|---|---|---|---|---|---|---|---|---|---|---|
| **M1** | `an-ban-cuoi` | Mẫu mới | 2 | 2 | 2 | 1 | 1 | **8/10** | Đạt 4/4 | Đạt ngưỡng sau khi bỏ bảng màu `#121316`/`#E2A86B` và nâng sàn tên `320px` lên `>= 44px`. Rủi ro còn lại: ảnh hưởng mật độ ở `320×568` khi tên `> 36` ký tự và cần xác nhận hướng ảnh Topic 2 (*Thảo Mộc* chỉ làm nếu bổ sung asset thật). |
| **M2** | `ban-tiec-tron` | Mẫu mới | 2 | 2 | 1 | 1 | 2 | **8/10** | Đạt 4/4 | Đạt ngưỡng sau khi tách tên cặp đôi khỏi đĩa nhỏ trên `320×568` và neo thanh chọn cao hơn đáy `>= 76px`. Rủi ro cần test kỹ: trải nghiệm xoay `atan2` không cướp cuộn dọc trên Zalo iOS/Android. |
| **M3** | `long-ten-kien-truc` | Mẫu mới | 2 | 2 | 1 | 1 | 2 | **8/10** | Đạt 4/4 | Đạt ngưỡng sau khi giữ nguyên `Đ`, đổi Topic 2 sang xếp tầng ngang và dùng khung CSS Grid cố định cho `O/C/S/Q/I`. Bắt buộc duyệt ảnh tĩnh 12 cặp chữ biên trong `prototypes/` trước khi code. |
| **M4** | `ngay-lanh-khe-sang` | Mẫu mới | 2 | 2 | 2 | 1 | 1 | **8/10** | Đạt 4/4 | Đạt ngưỡng sau khi hạ vùng số + khe sáng `<= 42–48%` ở `320×568` và bổ sung lưới `2×2` cho `MAX_EVENTS = 4`. Cần kiểm tra thực tế trên `320×568` để `.sh-gate` không cắt nút CTA. |
| **F1** | Hoàn thiện dữ liệu `InviteEditor` & `buildInviteData()` | Tính năng | 2 | 2 | 1 | 2 | 2 | **9/10** | Đạt 4/4 | Đạt chuẩn. Dùng `TextEncoder <= 9.8KB` trừ hao overhead JSONB (`pg_column_size <= 12000`), tăng `readJson` ở `api.ts:32` và đồng bộ `render.js:77`; cần test kỹ tổ hợp F1+F2+F3 cùng lúc. |
| **F2** | Tải ảnh cưới Supabase Storage & gán `slots` | Tính năng | 2 | 2 | 1 | 1 | 2 | **8/10** | Đạt 4/4 | Có nhiều điểm phức tạp kỹ thuật & vận hành: lưu key ngắn `m/<mediaId>.webp` (không lộ `owner_id`, không phình 12KB), bảo vệ ảnh thiệp nháp, kiểm magic bytes, quota 25MB/tài khoản & orphan cleanup. |
| **F3** | Xưởng link mời khách `?k=` / `?n=` & QR in giấy | Tính năng | 2 | 2 | 2 | 2 | 1 | **9/10** | Đạt 4/4 | Ít rủi ro kỹ thuật vì danh sách tên xử lý tại trình duyệt; cần ghi rõ cảnh báo quyền riêng tư của lọc `?n=` phía client và giới hạn tối đa 6 `guestGroups`. |
| **F4** | Ảnh xem trước Zalo/Messenger (`og:image` + `?v=`) | Tính năng | 2 | 2 | 1 | 1 | 2 | **8/10** | Đạt 4/4 | Phụ thuộc runtime font tiếng Việt trên Vercel serverless, kiểm tra `?v=` chống cache-busting DoS, allowlist chống SSRF và fallback khi mẫu chưa có `/posters/<theme>.jpg`. |
| **F5** | Tách `accepting` khỏi `published` & `delete_invitation` | Tính năng | 2 | 2 | 2 | 2 | 1 | **9/10** | Đạt 4/4 | Rõ ràng và an toàn; nhớ đồng bộ `apps/web/src/lib/guest-store.ts`, `supabase/local.mjs` (`FUNCTIONS`), `tests/db.test.mjs` và xoá `LIMIT = 5` hardcode ở `invite-list.tsx:11`. |
| **F6** | Live Preview & chọn `topic` trong `/tao-thiep/` | Tính năng | 2 | 2 | 1 | 1 | 1 | **7/10** | Đạt 4/4 | **Hạng mục phức tạp nhất về hiệu năng mobile (`< 8/10` ở bản nháp đầu — khuyến nghị làm ở Pha 3 sau khi ổn định F1/F5):** dễ giật trên điện thoại nếu nạp lại iframe liên tục; cần tách luồng debounce + cập nhật nhẹ qua `postMessage`. |
| **U1** | UX Khách mời trên Zalo WebView & VietQR `qr_only` | UX | 1 | 2 | 2 | 2 | 2 | **9/10** | Đạt 4/4 | Quick win tác động trực tiếp tới khách mời; cần kiểm tra quét thật `qr_only` trên các app ngân hàng phổ biến tại Việt Nam. |
| **U2** | UX Hồi âm gọn & Thân thiện người lớn tuổi | UX | 1 | 2 | 2 | 2 | 2 | **9/10** | Đạt 4/4 | Quick win rõ rệt (`wish: false` đồng bộ, thanh đáy không che nút, xoá sáo ngữ `song-hy/theme.js:366`). |
| **U3** | UX Nghi thức mở bìa & Chuẩn chữ Việt đa thiết bị | UX | 1 | 2 | 2 | 1 | 2 | **8/10** | Đạt 4/4 | Mở rộng Playwright kiểm tra `data-skip` và ca biên tên dài 30 ký tự/tên ở `320×568` cho cả 7 mẫu cũ lẫn 4 mẫu mới. |
| **U4** | UX Trang chủ `/` & Chuyển tiếp `TryNames` -> `/tao-thiep/` | UX | 2 | 2 | 1 | 2 | 1 | **8/10** | Đạt 4/4 | Đã bổ sung `/dang-nhap/`, `/api/dang-nhap/route.ts:20` & allowlist chống open-redirect; **vẫn chờ chủ dự án chốt Phương án A (Sáng) hay B (Tối)** trước khi sửa UI `/`. |
| **U5** | UX Quy trình 5 bước soạn & quản lý thiệp | UX | 2 | 2 | 2 | 1 | 2 | **9/10** | Đạt 4/4 | Sẵn sàng triển khai cùng F1, F2, F5; lưu ý kiểm tra trải nghiệm chuyển 5 bước trên màn hẹp `320–390px`. |

> **Tổng kết thẩm định:** **14/15 đề xuất** đạt ngưỡng sẵn sàng `8–9/10` và `4/4` Gate A–D sau khi sửa các lỗi `320×568`, JSONB 12KB và bảo mật Storage/OG/redirect; riêng **F6 (Live Preview, `7/10`)** được xếp vào **Pha 3** để ưu tiên xử lý xong nền tảng dữ liệu (`F1`, `F5`) và tối ưu kỹ thuật cập nhật nhẹ `postMessage` trước khi đưa vào `/tao-thiep/`.

---

## Phần 7 — Lộ Trình Triển Khai Đề Xuất Cho Claude (Priority Tiers)

Lộ trình được chia làm **3 pha** để không làm đứt gãy luồng hiện tại, luôn có bản chạy ổn định trên `main` và giữ đúng điểm dừng xin chủ dự án duyệt.

### Pha 1 — Nền Tảng Engine, UX Khách Mời & Hoàn Thiện Cổng Cặp Đôi Cốt Lõi *(Ưu tiên cao nhất — Quick Wins)*
1. **Tinh gọn Engine & Trải nghiệm khách (`U1`, `U2`, `U3`):**
   - Đổi `qrUrl()` sang `qr_only` (`model.js:34`), tối ưu `.ics`/bản đồ trong Zalo WebView và fallback chép STK.
   - Đồng bộ `rsvpForm` (`wish: false` ở `hy-khoi`, `song-hy`, `vuon-trang`), gọn bước chọn Có/Không, xử lý thanh đáy nổi không che nút, xoá sáo ngữ `song-hy/theme.js:366`.
   - Kiểm tra `data-skip` & ca biên tên dài `30` ký tự/người ở `320×568` cho cả 7 mẫu hiện tại.
2. **Mở rộng dữ liệu & Tách trạng thái Supabase (`F1`, `F5`):**
   - Migration tách `accepting` khỏi `published`, thêm `updated_at` cho `get_public_invitation`, thêm `delete_invitation` và `delete_wish`.
   - Cập nhật đồng bộ **`apps/web/src/lib/guest-store.ts`** (`StoreFunction`), **`supabase/local.mjs`** (`FUNCTIONS`), **`tests/db.test.mjs`**, **`apps/web/src/lib/api.ts:32`** (`readJson` max `16000`), và **`packages/engine/src/render.js:77`** + `model.js:45` (`voice`).
   - Cập nhật `parseInvitationInput()`, `buildInviteData()` (họ tên đầy đủ, `families`, `lunar`, `voice`, `music`, `bride-first`, kiểm tra trần bằng **`new TextEncoder().encode(JSON.stringify(content)).length <= 9800`**), đồng bộ `LIMIT` với `MAX_INVITATIONS` ở `invite-list.tsx:11`.
3. **Điểm dừng duyệt (Gate Pha 1):**
   - Chạy `npm test`, `npm run build`, `node --test tests/db.test.mjs`, `npm run test:api`, `npm run test:e2e`.
   - **Xin chủ dự án chốt 1 câu hỏi UX (`U4`):** Trang chủ `/` và cổng cặp đôi `CoupleShell` chuyển sang **nền sáng `#FAF8F4`/`#FFFFFF`** hay **giữ nền tối `#14110F`** có khung viền tách mẫu?

### Pha 2 — Dựng Nguyên Mẫu Thiệp Mới (`prototypes/` -> `packages/themes/`), Ảnh Cưới & Chia Sẻ Zalo
1. **Dựng 3 khung tĩnh kiểm chứng thẩm mỹ trong `prototypes/` (`M1`, `M2`, `M3`, `M4`):**
   - Làm **từng mẫu một**, không làm ồ ạt song song: khởi đầu với `an-ban-cuoi` (lấp khoảng trống *tạp chí sáng + `than-mat` + 0 script + 0 `Be Vietnam Pro`*) và `ngay-lanh-khe-sang` (lấp khoảng trống *tối giản đương đại + số lịch + 1–4 buổi*), sau đó tới `ban-tiec-tron` và `long-ten-kien-truc`.
   - **Điểm dừng duyệt bắt buộc:** Chụp màn hình 3 khung tĩnh (*bìa · đã mở · hồi âm*) ở `320×568`, `390×844` và `1440×900` (kèm ca biên tên dài 30 ký tự/người, 0 ảnh, và 12 cặp chữ biên `Đ/O/C/S/I/Q/M+M` cho `long-ten-kien-truc`) đặt cạnh mẫu hiện có để chủ dự án duyệt đạt 5 tiêu chí tại `phe-binh-18-mau.md` §3.7 rồi mới code `packages/themes/<id>/` (ra mắt topic đầu tiên thật hoàn hảo trước khi mở rộng topic 2–3).
2. **Tải ảnh cưới & Ảnh xem trước Zalo (`F2`, `F4`):**
   - Dựng Supabase Storage bucket + `invitation_media` (key ngắn `m/<mediaId>.webp` không lộ `owner_id`, bảo vệ ảnh thiệp nháp, quota 25MB/tài khoản, rate limit upload, kiểm tra magic bytes MIME, orphan cleanup).
   - Triển khai `/api/og/[slug]?v=<updated_at>` có font tiếng Việt đầy đủ, kiểm tra `?v=` chống cache-busting DoS, allowlist chống SSRF, fallback poster an toàn như `page.tsx:31`, và truyền `ogImage` vào `/t/[slug]/route.ts`.

### Pha 3 — Xưởng Gửi Thiệp, Live Preview & Tối Ưu Vận Hành Sau Ra Mắt
1. **Hoàn thiện quy trình cặp đôi (`F3`, `F6`, `U4`, `U5`):**
   - Chia `/tao-thiep/` thành 5 bước gọn + thiết kế kiến trúc Live Preview `postMessage` không giật iframe (`F6`) sau khi đã ổn định `parseInvitationInput()` chạy sạch trên trình duyệt.
   - Xưởng sinh link cá nhân hoá `?k=`/`?n=` (kèm cảnh báo quyền riêng tư hiển thị phía client) + QR in thiệp giấy và checklist gửi thử Zalo ở `/quan-ly/`.
   - Nâng cấp `/quan-ly/[slug]/`: thống kê theo buổi lễ/nhà trai–nhà gái, xoá vĩnh viễn lời chúc rác (`delete_wish`).
   - Áp dụng phương án nền Sáng hoặc Tối đã được chủ dự án chốt cho `/` (`U4`), bổ sung lọc phong cách/tốc độ mở, nút xem thử desktop `1440px` và truyền thẳng `chu`/`dau`/`ngay` qua `/dang-nhap/`, `/dang-nhap/xac-nhan/`, `/api/dang-nhap/route.ts:20` (với allowlist chống open-redirect) sang `/tao-thiep/`.
2. **Nghiệm thu tổng thể cuối pha:**
   - Rà soát 11 mẫu (7 cũ + 4 mới) cùng đạt 4/4 tiêu chí Rubric (`TEMPLATES-AND-TOPICS.md` §4.2), toàn bộ luồng `/`, `/tao-thiep/`, `/t/[slug]/`, `/api/og/[slug]`, `/quan-ly/[slug]/` chạy sạch trên Playwright E2E và Zalo WebView thực tế.
