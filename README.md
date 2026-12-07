# SayHello · Thiệp cưới online

Nền tảng thiệp cưới online lấy **tấm thiệp làm trung tâm** (*Card-as-Centerpiece*): mỗi mẫu có bố cục, chất liệu và nghi thức mở thiệp riêng (`Layout × Topic × Moment`), mở nhanh trên điện thoại qua Zalo, hiện ngay tên cô dâu chú rể, ngày dương và âm lịch, địa điểm và nút xác nhận tham dự.

## Cấu trúc

```text
apps/web/            Next.js 16 + Tailwind 4: trang chủ /, thiệp mẫu /demo/<mẫu>/[<chủ đề>|bao-hy|an-hoi|cam-on]/, xem thử /thu/<mẫu>/, thiệp thật /t/<slug>/[bao-hy|an-hoi|cam-on|anh]/, cổng cặp đôi (/dang-nhap/, /tao-thiep/, /quan-ly/), quản trị /admin/
packages/engine/     Bộ máy thiệp (JS thuần, không React)
packages/themes/     46 mẫu thiệp, tự đồng bộ vào apps/web khi dev và build
assets/anh-minh-hoa/ Ảnh minh hoạ mặc định để dựng mẫu và bản thử
prototypes/          Bản thử tĩnh gốc của các mẫu và thử nghiệm mới (mở thẳng index.html)
supabase/            6 migration PostgreSQL (hồi âm, lời chúc, thiệp cặp đôi, xem khách, đơn hàng/lượt xem, ảnh riêng/danh sách gửi khách) và database chạy thử trên máy (local.mjs)
tests/               smoke.mjs, guest-api.mjs, couple-flow.mjs, db.test.mjs và bộ kiểm thử Playwright e2e/
docs/                Tài liệu hiện hành
```

## Mẫu thiệp (46)

Cả 46 mẫu đều hỗ trợ **thiệp báo hỷ** (`/demo/<id>/bao-hy/`), hiệu ứng chạm và hoa rơi bật/tắt được, cùng bản đứng yên cho `?tier=lite` và `prefers-reduced-motion`.

| Mẫu (`/demo/<id>/`) | Khoảnh khắc chữ ký | Bảng màu / Chủ đề |
|---|---|---|
| Ấm Trà Tân Hôn `am-tra` | Rót trà mở thiệp | `tra-sen`, `bach-tra`, `hong-tra` |
| Tà Áo Dài Gấm `ao-dai` | Mở dải lụa áo dài | `gam-do`, `lua-ngoc`, `xanh-com` |
| Nhật Báo Hỷ Sự `bao-chi` | Mở trang nhất nhật báo | `giay-bao`, `vogue-do`, `monochrome` |
| Biển Sớm `bien-som` | Chạm để mở, nắng dâng và voan vén ra | `binh-minh`, `ngoc-bich`, `hoang-hon` |
| Chuông Gió Tre `chuong-gio` | Chạm chuông gió mở thiệp | `tre-truc`, `nau-dat`, `suong-som` |
| Chuyện Tình Nhắn Gửi `chuyen-nhan-gui` | Mở khoá tin nhắn hỷ sự | `mint-sang`, `tim-pastel`, `dark-chat` |
| Ô Cửa Đông Dương `cua-dong-duong` | Chạm để gạt then, mở hai cánh cửa | `la-sach`, `nghe-vang`, `lam-kem` |
| Cuộn Phim 35mm `cuon-phim` | Kéo cuộn phim 35mm | `kodak-gold`, `fuji-reu`, `bw-cine` |
| Đầm Sen `dam-sen` | Đánh thức đoá sen | `som-mai`, `giay-nga`, `dem-luc` |
| Đêm Hội An `dem-hoi-an` | Thả hoa đăng sông Hoài | `song-hoai`, `tuong-vang`, `den-do` |
| Đêm Tinh Vân `dem-tinh-van` | Nối chòm sao mở thiệp | `dem-xanh`, `tim-tinh-van`, `den-vu-tru` |
| Đĩa Than Tình Ca `dia-than` | Đặt kim đĩa than & phát nhạc | `vinyl-vang`, `nhung-do`, `kem-acoustic` |
| Đồng Lúa Chín `dong-lua-chin` | Rẽ sóng lúa chín mở thiệp | `vang-mua-gat`, `com-non`, `go-moc` |
| Đường Rước Dâu `duong-ruoc-dau` | Bản đồ bung nếp, xe hoa chạy | `son-kem`, `reu-co`, `man-do` |
| Giờ Lành `gio-lanh` | Xoay mở mặt trời thếp vàng | `nang-mat`, `son-tham`, `dao-phai` |
| Hà Nội Mùa Thu `ha-noi-mua-thu` | Tan sương thu mở thiệp | `thu-vang`, `nau-pho-co`, `suong-trang` |
| Hiên Hoa Giấy `hoa-giay` | Kéo mở cửa hiên hoa giấy | `nang-hoi-an`, `xom-hoa-cam`, `hien-hoa-trang` |
| Hoàng Hôn Biển Tím `hoang-hon` | Chạm mặt trời hoàng hôn | `tim-hoang-hon`, `ho-phach`, `chang-vang` |
| Hộp Nhẫn Nhung `hop-nhan` | Bật nắp hộp nhẫn | `luc-bao`, `lam-dem`, `nau-tram` |
| Hỷ Đỏ Truyền Thống `hy-do` | Mở cửa thiệp đỏ 3D | `do-tham`, `kem-vang`, `xanh-ngoc` |
| Hỷ Khối `hy-khoi` | Mở cổng son thếp vàng | `son-son`, `huyet-du`, `canh-gian` |
| Kem Vàng Cổ Điển `kem-vang` | Mở thiệp khung vòm | `kem-vang`, `vang-sam`, `hong-phan` |
| Khăn Voan `khan-voan` | Vén voan cưới | `ngoc-trai`, `hong-dat`, `sam-panh` |
| Cổng Lá Dừa `la-dua` | Chạm để mở, rèm lá dừa tách sang hai bên | `dua-non`, `nuoc-lon`, `nang-vang` |
| Mâm Quả `mam-qua` | Kéo khăn mở tráp | `ngoc-son`, `lam-trieu`, `luc-tram` |
| Màu Nước Hoa Cỏ `mau-nuoc` | Loang màu nước mở thiệp | `hong-xo-thom`, `oai-huong`, `cuc-hoa-mi` |
| Men Lam `men-lam` | Xoay đĩa, nét lam loang dần | `lam-co`, `men-ngoc`, `men-nau` |
| Lân Sư & Liễn Đỏ `mua-lan` | Kéo dải liễn đỏ mở hội | `do-hy`, `cam-lan`, `luc-bao` |
| Thanh Lịch Ngọc Bích `ngoc-bich` | Mở khung đôi thanh lịch | `ngoc-bich`, `xanh-than`, `hong-tram` |
| Xấp Ảnh Polaroid `nhat-ky-polaroid` | Tháo dây gai mở xấp ảnh | `go-soi`, `linen-xam`, `hong-phan` |
| Nón Bài Thơ `non-bai-tho` | Soi nắng nón bài thơ | `tim-hue`, `la-co`, `sen-hue` |
| Lăng Kính Pha Lê `pha-le` | Quét tia lăng kính mở thiệp | `bach-kim`, `ngoc-trai`, `xanh-bang` |
| Phin Cà Phê Sáng `phin-ca-phe` | Nhỏ giọt cà phê mở thiệp | `rang-xay`, `giay-kraft`, `bac-xiu` |
| Phong Thư `phong-thu` | Bẻ dấu sáp mở thư | `lam-khoi`, `reu-sau`, `nau-tram` |
| Sơn Mài `son-mai` | Mài sơn hiện tranh | `then-vang`, `son-do`, `canh-gian` |
| Song Hỷ Gốc `song-hy` | Tách tấm thiệp đỏ làm đôi | `do-vang`, `ruou-vang`, `do-cam` |
| Sương Mù Đà Lạt `suong-da-lat` | Lau hơi sương mở cửa kính | `thong-suong`, `cam-tu-cau`, `da-quy` |
| Thánh Đường `thanh-duong` | Chạm để mở cửa và bước vào thánh đường | `troi-xanh`, `xo-thom`, `sam-panh` |
| Tháp Ly `thap-ly` | Tháo nơ, rót đầy tháp ly | `vang-do`, `xanh-ruou`, `hong-dao` |
| Thêu Tay `theu-tay` | Kéo kim, hoa thêu quanh khung | `lua-nga`, `lua-dao`, `lua-xanh` |
| Thiệp Nổi `thiep-noi` | Lật bìa, cảnh cưới dựng nổi | `nang-mai`, `hong-gach`, `troi-trong` |
| Tranh Đông Hồ `tranh-dong-ho` | Đóng mộc bản mở thiệp | `giay-diep`, `hoa-hoe`, `cham-co` |
| Trầu Cau `trau-cau` | Chạm để mở cơi trầu, lá xoè quạt | `ngoc-non`, `mam-dong`, `luc-kham` |
| Thiệp Cào Nhũ Vàng `ve-cao` | Cào lớp nhũ vàng mở thiệp | `nhu-vang`, `bac-ngoc-trai`, `hong-champagne` |
| Vườn Trắng `vuon-trang` | Cổng vườn mở ra | `vuon-xanh`, `chieu-hong`, `dem-lam` |
| Trắng & Xanh Đá `xanh-da` | Mở thiệp tối giản | `xanh-da`, `xam-bac`, `reu-nhat` |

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
- `TEMPLATES-AND-TOPICS.md` — Danh mục 46 mẫu hiện hành, chuẩn chống sến và rubric 4 tiêu chí.
- `TAO-MAU-MOI.md` — Hướng dẫn tạo mẫu mới, chuyển động, thiệp báo hỷ và kiểm thử.
- `CLAUDE-HANDOFF.md` — Mục lục nhanh cho tác tử làm việc trên kho mã.
- `de-xuat/` — Tư liệu brainstorm lịch sử và đề xuất mở rộng sản phẩm.

## Ảnh riêng, danh sách gửi khách và giá (07/12/2026)

- Sau khi tạo thiệp, chọn Sửa thiệp → Ảnh cưới của hai bạn. Có ảnh đôi, cô dâu, chú rể, 8 ảnh album và 3 ảnh tách nền tuỳ chọn. Mỗi ảnh JPEG/PNG/WebP tối đa 4 MB, 40 megapixel; máy chủ kiểm định dạng thực, xoay đúng chiều, bỏ metadata và nén WebP tối đa 2400 px. Ảnh lưu ngay, độc lập nút Lưu thay đổi. Người dùng chuẩn bị PNG trong suốt nếu cần tách nền; chưa tự động tách nền.
- Bucket `wedding-photos` riêng tư; metadata trong `invitation_photos`. API chủ thiệp GET/POST/DELETE `/api/cua-toi/thiep/[slug]/anh/`; đọc file qua `/api/thiep/[slug]/anh/[id]/` sau khi kiểm thiệp công khai hoặc phiên chủ. Trả no-store để không lộ ảnh sau khi ngừng công khai. Thiệp thật và xem trước ghép `withPhotos()` trước `buildInviteData()`. Khi có ảnh riêng, mọi khung dùng ảnh riêng. Nhân bản thiệp chỉ sao chép nội dung, không sao chép ảnh.
- Danh sách tên/nhóm tại `/quan-ly/[slug]/` lưu DB sau khi bấm **Lưu danh sách**, dùng tiếp trên thiết bị khác. Bảng `invitation_contacts`, tối đa 100 KB UTF-8; GET/PUT `/api/cua-toi/thiep/[slug]/danh-sach/`, có revision chống ghi đè giữa hai thiết bị (409). Danh sách localStorage cũ được khôi phục khi DB chưa từng lưu, người dùng bấm lưu để đồng bộ.
- Giá dùng nguồn duy nhất `theme.tier`: **15 basic / 31 premium**; `payment.ts` đọc registry, không có danh sách ID viết tay. Sync/build chặn mẫu thiếu tier. Giá tiền vẫn từ `PRICE_PER_INVITE` và `PRICE_PER_PREMIUM_INVITE`.
- Migration thứ 6 tạo các bảng trên và bucket khi có schema Storage. Bảng mới bật RLS, thu quyền anon/authenticated; RPC chỉ service_role, SECURITY INVOKER và search_path rỗng. **Áp migration trước khi triển khai mã mới.** Chưa xác nhận triển khai Supabase/Vercel thật trong lần sửa này.
- Ảnh thay thế, gỡ hoặc xoá cùng thiệp được đưa vào `photo_cleanup` bằng trigger. API thử dọn ngay; chạy `npm run photos:gc` định kỳ để thử lại khi Storage gián đoạn. Upload gián đoạn được ghi hàng đợi trước khi gửi file và có thể dọn sau một giờ. Gateway PGlite giả lập Storage bằng bytea cho kiểm thử cục bộ.
