# SayHello · Thiệp cưới online

Nền tảng thiệp cưới online lấy **tấm thiệp làm trung tâm** (*Card-as-Centerpiece*): mỗi mẫu có bố cục, chất liệu và nghi thức mở thiệp riêng (`Layout × Topic × Moment`), mở nhanh trên điện thoại qua Zalo, hiện ngay tên cô dâu chú rể, ngày dương và âm lịch, địa điểm và nút xác nhận tham dự.

## Cấu trúc

```text
apps/web/            Next.js 16 + Tailwind 4: trang chủ /, thiệp mẫu /demo/<mẫu>/[<chủ đề>|bao-hy|an-hoi|cam-on]/, xem thử /thu/<mẫu>/, thiệp thật /t/<slug>/[bao-hy|an-hoi|cam-on|anh]/, cổng cặp đôi (/dang-nhap/, /tao-thiep/, /quan-ly/), quản trị /admin/
packages/engine/     Bộ máy thiệp (JS thuần, không React)
packages/themes/     22 mẫu Claude đã duyệt chất lượng cao cấp
packages/themes-standard/ 3 mẫu Codex/Antigravity đang hoàn thiện
packages/standard-kit/ 3 mẫu Lụa Ngà dùng layout và topic chung
packages/themes-wip/ 18 mẫu chưa tích hợp; không quét vào danh mục
apps/web/public/assets/anh-cuoi/ Ảnh demo được chọn theo tông, dùng chung khi phù hợp
assets/anh-minh-hoa/ Ảnh minh hoạ mặc định để dựng mẫu và bản thử
prototypes/          Bản thử tĩnh gốc của các mẫu và thử nghiệm mới (mở thẳng index.html)
supabase/            6 migration PostgreSQL (hồi âm, lời chúc, thiệp cặp đôi, xem khách, đơn hàng/lượt xem, ảnh riêng/danh sách gửi khách) và database chạy thử trên máy (local.mjs)
tests/               smoke.mjs, guest-api.mjs, couple-flow.mjs, db.test.mjs và bộ kiểm thử Playwright e2e/
docs/                Tài liệu hiện hành
```

## Mẫu thiệp (29)

Đang [remake sâu 22 mẫu gốc](docs/de-xuat/remake-22-mau.md), bắt đầu Mâm Quả, Đầm Sen và Hộp Nhẫn. Đây là công việc đang triển khai, chưa phải 22 mẫu đã nghiệm thu lại. Review độc lập: `node tests/theme-review.mjs --serve`; ghi nhận hiện trạng: `node tests/theme-review.mjs --capture test-results/remake/before`.

Cả 29 mẫu hiện hành đều hỗ trợ **thiệp báo hỷ** (`/demo/<id>/bao-hy/`), hiệu ứng chạm và hoa rơi bật/tắt được, cùng bản đứng yên cho `?tier=lite` và `prefers-reduced-motion`. *(17 mẫu chưa tích hợp đang được thiết kế lại; `packages/themes-wip/` còn giữ bản làm việc đã tích hợp nguồn local.)*

| Mẫu (`/demo/<id>/`) | Khoảnh khắc chữ ký | Bảng màu / Chủ đề |
|---|---|---|
| Thiệp Cưới Giấy Ngà `bao-chi` | Mở nếp thiệp; ấn phẩm cưới, ảnh lớn và phong bao | `giay-bao`, `vogue-do`, `monochrome` |
| Cuộn Phim `cuon-phim` | Kéo cuộn phim 35mm; khung phim và minh hoạ cưới | `ho-phach`, `re-oliu`, `den-trang` |
| Hỷ Đỏ `hy-do` | Mở thiệp song hỷ; lụa đỏ và hoa nét vàng | `hy-do`, `ruou-vang`, `son-chau` |
| Ấm Trà `am-tra` | Nghiêng ấm, mở lời mời; phong bao mừng cưới | `tra-sen`, `bach-tra`, `hong-tra` |
| Biển Sớm `bien-som` | Chạm để mở, nắng dâng và voan vén ra | `binh-minh`, `ngoc-bich`, `hoang-hon` |
| Ô Cửa Đông Dương `cua-dong-duong` | Chạm để gạt then, mở hai cánh cửa | `la-sach`, `nghe-vang`, `lam-kem` |
| Đầm Sen `dam-sen` | Đánh thức đoá sen | `som-mai`, `giay-nga`, `dem-luc` |
| Đường Rước Dâu `duong-ruoc-dau` | Bản đồ bung nếp, xe hoa chạy | `son-kem`, `reu-co`, `man-do` |
| Giờ Lành `gio-lanh` | Xoay mở mặt trời thếp vàng | `nang-mat`, `son-tham`, `dao-phai` |
| Hiên Hoa Giấy `hoa-giay` | Kéo mở cửa hiên hoa giấy | `nang-hoi-an`, `xom-hoa-cam`, `hien-hoa-trang` |
| Hộp Nhẫn Nhung `hop-nhan` | Bật nắp hộp nhẫn | `luc-bao`, `lam-dem`, `nau-tram` |
| Hỷ Khối `hy-khoi` | Mở cổng son thếp vàng | `son-son`, `huyet-du`, `canh-gian` |
| Khăn Voan `khan-voan` | Vén voan cưới | `ngoc-trai`, `hong-dat`, `sam-panh` |
| Cổng Lá Dừa `la-dua` | Chạm để mở, rèm lá dừa tách sang hai bên | `dua-non`, `nuoc-lon`, `nang-vang` |
| Mâm Quả `mam-qua` | Kéo khăn mở tráp | `ngoc-son`, `lam-trieu`, `luc-tram` |
| Men Lam `men-lam` | Xoay đĩa, nét lam loang dần | `lam-co`, `men-ngoc`, `men-nau` |
| Thanh Lịch Ngọc Bích `ngoc-bich` | Mở khung đôi thanh lịch | `ngoc-bich`, `xanh-than`, `hong-tram` |
| Phong Thư `phong-thu` | Bẻ dấu sáp mở thư | `lam-khoi`, `reu-sau`, `nau-tram` |
| Sơn Mài `son-mai` | Mài sơn hiện tranh | `then-vang`, `son-do`, `canh-gian` |
| Song Hỷ Gốc `song-hy` | Tách tấm thiệp đỏ làm đôi | `do-vang`, `ruou-vang`, `do-cam` |
| Thánh Đường `thanh-duong` | Chạm để mở cửa và bước vào thánh đường | `troi-xanh`, `xo-thom`, `sam-panh` |
| Tháp Ly `thap-ly` | Tháo nơ, rót đầy tháp ly | `vang-do`, `xanh-ruou`, `hong-dao` |
| Thêu Tay `theu-tay` | Kéo kim, hoa thêu quanh khung | `lua-nga`, `lua-dao`, `lua-xanh` |
| Thiệp Nổi `thiep-noi` | Lật bìa, cảnh cưới dựng nổi | `nang-mai`, `hong-gach`, `troi-trong` |
| Trầu Cau `trau-cau` | Chạm để mở cơi trầu, lá xoè quạt | `ngoc-non`, `mam-dong`, `luc-kham` |
| Vườn Trắng `vuon-trang` | Cổng vườn mở ra | `vuon-xanh`, `chieu-hong`, `dem-lam` |
| Lụa Ngà · Tạp Chí `lua-nga-tap-chi` | Mở trang bìa tạp chí | `lua-nga`, `xanh-da`, `than-chi` |
| Lụa Ngà · Cổ Điển `lua-nga-co-dien` | Mở hai cánh thiệp | `lua-nga`, `xanh-da`, `than-chi` |
| Lụa Ngà · Thanh Lịch `lua-nga-thanh-lich` | Mở khung đôi thanh lịch | `lua-nga`, `xanh-da`, `than-chi` |

## Chạy và kiểm thử

```bash
npm install                       # cài phụ thuộc toàn repo
npx playwright install chromium   # trình duyệt cho kiểm thử (một lần)

npm run dev                       # http://localhost:3000
npm test                          # unit test engine + hợp đồng 46 mẫu + db test
npm run lint && npm run typecheck
npm run build
npm run test:smoke                # mở thử mọi mẫu ở :3000
npm run test:e2e                  # bộ Playwright đầy đủ
npm run test:api                  # hồi âm: thiệp -> API -> database (sau khi build)
npm run test:media                # ảnh riêng, chuyển thiết bị, quyền và giá cả 46 mẫu (sau khi build)
npm run test:couple               # luồng cặp đôi đầy đủ: đăng nhập -> tạo/sửa/xoá thiệp -> xem khách (sau khi build)
```

## Thiệp của cặp đôi

Đăng nhập bằng liên kết email (`/dang-nhap/`), tạo và sửa thiệp ở `/tao-thiep/`, khách mở ở `/t/<slug>/`. Ngoài tên, buổi lễ (tự điền ngày âm lịch theo ngày dương) và tài khoản mừng cưới, có các trường tuỳ chọn: họ tên đầy đủ, thứ tự nhà trai hoặc nhà gái trước, hai gia đình, cách xưng hô (`trang-trong` / `than-mat`), nhạc nền, lời mời xác nhận và lời cảm ơn.

Ở `/quan-ly/`, cặp đôi xoá được thiệp (gõ lại địa chỉ để xác nhận), **nhân bản thiệp** (tạo nhanh bản riêng cho nhà trai/nhà gái), ẩn hoặc xoá vĩnh viễn lời chúc, và tải bảng hồi âm CSV. Khi sửa thiệp có thể khoá nhận hồi âm (`accepting`) mà vẫn để thiệp công khai (`published`). Trong `/tao-thiep/` có khung **xem trước trực tiếp** (chuyển nhanh Thiệp mời / Báo hỷ), tự lưu bản nháp cục bộ, nghe thử nhạc nền và gợi ý lời văn 1 chạm.

Trang khách mời (`/quan-ly/<slug>/`) có **ước tính đặt mâm cỗ** theo từng buổi lễ và nhóm khách (6/10 người mỗi mâm), **in sổ lưu bút kỷ niệm** (lưu PDF), và mục **Gửi thiệp cho khách**: link chung, link riêng theo tên và nhóm (`?k=&n=`, hỗ trợ dán từ Excel/Google Sheets), mã QR tải về được, in tờ mã QR, nút chép lời mời, đánh dấu khách đã hồi âm và lọc khách chưa hồi âm kèm nút chép lời nhắc. Danh sách tên/nhóm lưu trên DB sau khi bấm **Lưu danh sách**, hỗ trợ chuyển dữ liệu localStorage cũ và chống xung đột giữa thiết bị. Link thiệp đã công khai kèm ảnh xem trước (`/t/<slug>/anh/`) mang tên hai người và ngày cưới khi gửi qua Zalo, Messenger.

**Thiệp báo hỷ** (`/t/<slug>/bao-hy/`, mẫu xem ở `/demo/<mẫu>/bao-hy/`) dành cho người được báo tin nhưng không mời tiệc: cùng mẫu, giữ bìa và hình, chỉ ghi lễ thành hôn (hoặc lễ vu quy), có sổ lời chúc, không có phiếu hồi âm và mừng cưới.

Mọi thiệp có hiệu ứng theo chuột và chạm (lướt qua rắc hạt, hoa đang rơi né ra, click bung một nắm) và nút ✦ để khách bật/tắt; cặp đôi cũng tắt được trong trình sửa thiệp. Bản nhẹ (`?tier=lite`) và chế độ giảm chuyển động không chạy hiệu ứng.

**Thiệp ăn hỏi** (`/t/<slug>/an-hoi/`) cần khai buổi Lễ ăn hỏi hoặc Lễ đính hôn; **thiệp cảm ơn** ở `/t/<slug>/cam-on/`. Trang `/admin/` duyệt đơn qua API yêu cầu email đã xác minh thuộc `ADMIN_EMAILS`.

## Nhận hồi âm và lời chúc

Thiệp gửi hồi âm tới `/api/thiep/<slug>/` khi dữ liệu thiệp khai `apiUrl: "/api/thiep"`; không khai thì chỉ lưu trên máy khách. Chỉ thiệp có trong bảng `invitations` (và bật công khai + nhận hồi âm) mới được nhận.

**Thử trên máy (không cần Docker):**

```bash
cp apps/web/.env.example apps/web/.env.local
npm run db:local                  # Postgres chạy trong Node, cổng 54321, có sẵn thiệp "thiep-thu"
npm run dev                       # ở cửa sổ khác
```

**Dự án thật:** tạo dự án Supabase, chạy `npx supabase link` rồi `npm run db:push`; đặt `SUPABASE_URL` và `SUPABASE_SECRET_KEY` trong Vercel. Khoá bí mật chỉ nằm ở máy chủ.

Triển khai Vercel: `vercel.json` ở gốc repo đã cấu hình sẵn, để **Root Directory** là thư mục gốc.

## Tài liệu (`docs/`)

- `PRD.md` — Sản phẩm đang xây dựng, đối tượng sử dụng và phạm vi tính năng.
- `ARCHITECTURE.md` — Cấu trúc mã nguồn, luồng dựng trang, API và CI.
- `DESIGN.md` — Hệ thiết kế thiệp (token `--sh-*`, chuẩn chữ Việt) và giao diện web cặp đôi.
- `RULES.md` — Quy trình git, ràng buộc mã nguồn, bảo mật.
- `TASKS.md` — Việc đang mở, thứ tự ưu tiên và tiêu chí hoàn thành.
- `PROGRESS.md` — Hiện trạng, kết quả kiểm thử và lịch sử các cột mốc.
- `CHI-DAO.md` — Trang điều hướng tới bộ 6 tài liệu chuẩn.
- `TEMPLATES-AND-TOPICS.md` — Danh mục 28 mẫu hiện hành, chuẩn chống sến và rubric 4 tiêu chí.
- `TAO-MAU-MOI.md` — Hướng dẫn tạo mẫu mới, chuyển động, thiệp báo hỷ và kiểm thử.
- `CLAUDE-HANDOFF.md` — Mục lục nhanh cho tác tử làm việc trên kho mã.
- `de-xuat/` — Tư liệu brainstorm lịch sử và đề xuất mở rộng sản phẩm.

## Xem thử remake dùng chung engine

Chỉ sửa bản chính trong `packages/themes/<id>/` (Claude/Cao cấp) hoặc `packages/themes-standard/<id>/` (Codex–Antigravity/Tiêu chuẩn). Duyệt bằng `node tests/preview-theme.mjs <thư-mục-mẫu> --shots test-results/review`; không tạo thêm bản `remake-*` khi đã có mẫu chính.

## Ảnh riêng, danh sách gửi khách và giá (07/12/2026)

- Sau khi tạo thiệp, chọn Sửa thiệp → Ảnh cưới của hai bạn. Có ảnh đôi, cô dâu, chú rể, 8 ảnh album và 3 ảnh tách nền tuỳ chọn. Mỗi ảnh JPEG/PNG/WebP tối đa 4 MB, 40 megapixel; máy chủ kiểm định dạng thực, xoay đúng chiều, bỏ metadata và nén WebP tối đa 2400 px. Ảnh lưu ngay, độc lập nút Lưu thay đổi. Người dùng chuẩn bị PNG trong suốt nếu cần tách nền; chưa tự động tách nền.
- Bucket `wedding-photos` riêng tư; metadata trong `invitation_photos`. API chủ thiệp GET/POST/DELETE `/api/cua-toi/thiep/[slug]/anh/`; đọc file qua `/api/thiep/[slug]/anh/[id]/` sau khi kiểm thiệp công khai hoặc phiên chủ. Trả no-store để không lộ ảnh sau khi ngừng công khai. Thiệp thật và xem trước ghép `withPhotos()` trước `buildInviteData()`. Khi có ảnh riêng, mọi khung dùng ảnh riêng. Nhân bản thiệp chỉ sao chép nội dung, không sao chép ảnh.
- Danh sách tên/nhóm tại `/quan-ly/[slug]/` lưu DB sau khi bấm **Lưu danh sách**, dùng tiếp trên thiết bị khác. Bảng `invitation_contacts`, tối đa 100 KB UTF-8; GET/PUT `/api/cua-toi/thiep/[slug]/danh-sach/`, có revision chống ghi đè giữa hai thiết bị (409). Danh sách localStorage cũ được khôi phục khi DB chưa từng lưu, người dùng bấm lưu để đồng bộ.
- Giá dùng nguồn duy nhất `theme.tier`: **6 basic / 22 premium** (28 mẫu hiện hành); `payment.ts` đọc registry, không có danh sách ID viết tay. Sync/build chặn mẫu thiếu tier. Giá tiền vẫn từ `PRICE_PER_INVITE` và `PRICE_PER_PREMIUM_INVITE`.
- Migration thứ 6 tạo các bảng trên và bucket khi có schema Storage. Bảng mới bật RLS, thu quyền anon/authenticated; RPC chỉ service_role, SECURITY INVOKER và search_path rỗng. **Áp migration trước khi triển khai mã mới.** Chưa xác nhận triển khai Supabase/Vercel thật trong lần sửa này.
- Ảnh thay thế, gỡ hoặc xoá cùng thiệp được đưa vào `photo_cleanup` bằng trigger. API thử dọn ngay; chạy `npm run photos:gc` định kỳ để thử lại khi Storage gián đoạn. Upload gián đoạn được ghi hàng đợi trước khi gửi file và có thể dọn sau một giờ. Gateway PGlite giả lập Storage bằng bytea cho kiểm thử cục bộ.

## Bộ sản phẩm và giá

| Bộ | Nguồn thực hiện | Thư mục chính | Giá | Trạng thái |
|---|---|---|---|---|
| Cao cấp | Claude, 22 mẫu chủ dự án đã duyệt | `packages/themes/` | `premium` → `PRICE_PER_PREMIUM_INVITE` | Giữ bộ 22 mẫu gốc |
| Tiêu chuẩn | Codex / Antigravity, 6 mẫu hiện tại | `packages/themes-standard/` + `packages/standard-kit/` | `basic` → `PRICE_PER_INVITE` | Không gộp với bộ Claude; cần hoàn thiện ảnh và kiểm tra tích hợp |
| Đang làm | Các mẫu chưa đạt | `packages/themes-wip/` | Không niêm yết | Không quét vào danh mục bán |

Giá Premium phải lớn hơn giá tiêu chuẩn. Phong cách Thanh lịch/Đặc sắc là bộ lọc thẩm mỹ, tách khỏi bộ sản phẩm và mức giá. ID/URL cũ giữ nguyên khi chuyển thư mục.
