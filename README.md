# SayHello · Thiệp cưới online

Nền tảng thiệp cưới online lấy **tấm thiệp làm trung tâm** (*Card-as-Centerpiece*): mỗi mẫu có bố cục, chất liệu và nghi thức mở thiệp riêng (`Layout × Topic × Moment`), mở nhanh trên điện thoại qua Zalo, hiện ngay tên cô dâu chú rể, ngày dương và âm lịch, địa điểm và nút xác nhận tham dự.

## Cấu trúc

```text
apps/web/            Next.js 16 + Tailwind 4: trang chủ /, thiệp mẫu /demo/<mẫu>/[<chủ đề>|bao-hy]/, xem thử /thu/<mẫu>/, thiệp thật /t/<slug>/[bao-hy|anh]/, cổng cặp đôi (/dang-nhap/, /tao-thiep/, /quan-ly/)
packages/engine/     Bộ máy thiệp (JS thuần, không React)
packages/themes/     24 mẫu thiệp, tự đồng bộ vào apps/web khi dev và build
assets/anh-minh-hoa/ Ảnh minh hoạ mặc định để dựng mẫu và bản thử
prototypes/          Bản thử tĩnh gốc của các mẫu và thử nghiệm mới (mở thẳng index.html)
supabase/            5 migration PostgreSQL (hồi âm, lời chúc, thiệp cặp đôi, xem khách, đơn hàng và lượt xem) và database chạy thử trên máy (local.mjs)
tests/               smoke.mjs, guest-api.mjs, couple-flow.mjs, db.test.mjs và bộ kiểm thử Playwright e2e/
docs/                Tài liệu hiện hành
```

## Mẫu thiệp (16)

Cả 24 mẫu đều hỗ trợ **thiệp báo hỷ** (`/demo/<id>/bao-hy/`), hiệu ứng chạm và hoa rơi bật/tắt được, cùng bản đứng yên cho `?tier=lite` và `prefers-reduced-motion`.

| Mẫu (`/demo/<id>/`) | Khoảnh khắc chữ ký | Bảng màu / Chủ đề |
|---|---|---|
| Mâm Quả `mam-qua` | Kéo khăn mở tráp | `ngoc-son`, `lam-trieu`, `luc-tram` |
| Phong Thư `phong-thu` | Bẻ dấu sáp mở thư | `lam-khoi`, `reu-sau`, `nau-tram` |
| Đầm Sen `dam-sen` | Đánh thức đoá sen | `som-mai`, `giay-nga`, `dem-luc` |
| Hỷ Khối `hy-khoi` | Mở cổng son thếp vàng | `son-son`, `huyet-du`, `canh-gian` |
| Vườn Trắng `vuon-trang` | Cổng vườn mở ra | `vuon-xanh`, `chieu-hong`, `dem-lam` |
| Tháp Ly `thap-ly` | Tháo nơ, rót đầy tháp ly | `vang-do`, `xanh-ruou`, `hong-dao` |
| Khăn Voan `khan-voan` | Vén voan cưới | `ngoc-trai`, `hong-dat`, `sam-panh` |
| Đường Rước Dâu `duong-ruoc-dau` | Bản đồ bung nếp, xe hoa chạy | `son-kem`, `reu-co`, `man-do` |
| Giờ Lành `gio-lanh` | Xoay mở mặt trời thếp vàng | `nang-mat`, `son-tham`, `dao-phai` |
| Song Hỷ Gốc `song-hy` | Tách tấm thiệp đỏ làm đôi | `do-vang`, `ruou-vang`, `do-cam` |
| Trầu Cau `trau-cau` | Chạm mở cơi trầu; dây trầu quấn thân cau; khách têm trầu nhận lời | `ngoc-non`, `mam-dong`, `luc-kham` |
| Hộp Nhẫn Nhung `hop-nhan` | Chạm bật nắp hộp nhung; đôi nhẫn 3D được chế tác dần theo lượt lướt | `luc-bao`, `lam-dem`, `nau-tram` |
| Ấm Trà `am-tra` | Lễ dâng trà của hai họ: ấm nghiêng rót theo suốt thiệp, chén đầy dần qua từng mục, cuối thiệp hai chén chạm nhau | `tra-sen`, `bach-tra`, `hong-tra` |
| Thanh Lịch Ngọc Bích `ngoc-bich` | Nhóm Hiện đại: bố cục chia đôi, khung viền mảnh vát góc, hoa nét trắng, tiêu đề viết tay | `ngoc-bich`, `xanh-than`, `hong-tram` |
| Hỷ Đỏ Truyền Thống `hy-do` | Nhóm Hiện đại: thiệp cuộn dọc quen thuộc, bìa đỏ thẫm Song Hỷ và đèn lồng, ảnh đôi tràn viền | `do-tham`, `kem-vang`, `xanh-ngoc` |
| Hiên Hoa Giấy `hoa-giay` | Kéo mở cửa hiên, giàn hoa giấy leo dọc thiệp; mái hiên được trang hoàng dần tới lúc lên đèn | `nang-hoi-an`, `xom-hoa-cam`, `hien-hoa-trang` |
| Thánh Đường `thanh-duong` | Chạm mở cửa thánh đường, chuông ngân; đôi bồ câu mang nhẫn bay theo suốt thiệp | `troi-xanh`, `xo-thom`, `sam-panh` |
| Ô Cửa Đông Dương `cua-dong-duong` | Chạm gạt then đồng, hai cánh lá sách mở ra ban công; đôi uyên ương dẫn đi qua từng ô cửa | `la-sach`, `nghe-vang`, `lam-kem` |
| Cổng Lá Dừa `la-dua` | Chạm vén rèm lá dừa; ghe hoa trôi theo rạch | `dua-non`, `nuoc-lon`, `nang-vang` |
| Sơn Mài `son-mai` | Mài sơn hiện tranh | `then-vang`, `son-do`, `canh-gian` |
| Thiệp Nổi `thiep-noi` | Lật bìa, cảnh cưới dựng nổi; cuốn sách lật trang theo suốt thiệp | `nang-mai`, `hong-gach`, `troi-trong` |
| Biển Sớm `bien-som` | Sóng trào cuốn lời mời; vẽ lên cát | `binh-minh`, `ngoc-bich`, `hoang-hon` |
| Thêu Tay `theu-tay` | Kéo kim, hoa thêu quanh khung | `lua-nga`, `lua-dao`, `lua-xanh` | Vải lanh căng khung gỗ; một sợi chỉ liền khâu suốt thiệp, mỗi mục thêu một hình, cuối là chữ hỷ |
| Men Lam `men-lam` | Xoay đĩa, nét lam loang dần | `lam-co`, `men-ngoc`, `men-nau` | Gốm sứ hoa lam vẽ tay: đĩa men trắng, tấm sứ vòm mang ảnh cưới, gạch men cho từng buổi lễ |

## Chạy và kiểm thử

```bash
npm install                       # cài phụ thuộc toàn repo
npx playwright install chromium   # trình duyệt cho kiểm thử (một lần)

npm run dev                       # http://localhost:3000
npm test                          # unit test engine + hợp đồng 24 mẫu + db test
npm run lint && npm run typecheck
npm run build
npm run test:smoke                # mở thử mọi mẫu ở :3000
npm run test:e2e                  # bộ Playwright đầy đủ
npm run test:api                  # hồi âm: thiệp -> API -> database (sau khi build)
npm run test:couple               # luồng cặp đôi đầy đủ: đăng nhập -> tạo/sửa/xoá thiệp -> xem khách (sau khi build)
```

## Thiệp của cặp đôi

Đăng nhập bằng liên kết email (`/dang-nhap/`), tạo và sửa thiệp ở `/tao-thiep/`, khách mở ở `/t/<slug>/`. Ngoài tên, buổi lễ (tự điền ngày âm lịch theo ngày dương) và tài khoản mừng cưới, có các trường tuỳ chọn: họ tên đầy đủ, thứ tự nhà trai hoặc nhà gái trước, hai gia đình, cách xưng hô (`trang-trong` / `than-mat`), nhạc nền, lời mời xác nhận và lời cảm ơn.

Ở `/quan-ly/`, cặp đôi xoá được thiệp (gõ lại địa chỉ để xác nhận), **nhân bản thiệp** (tạo nhanh bản riêng cho nhà trai/nhà gái), ẩn hoặc xoá vĩnh viễn lời chúc, và tải bảng hồi âm CSV. Khi sửa thiệp có thể khoá nhận hồi âm (`accepting`) mà vẫn để thiệp công khai (`published`). Trong `/tao-thiep/` có khung **xem trước trực tiếp** (chuyển nhanh Thiệp mời / Báo hỷ), tự lưu bản nháp cục bộ, nghe thử nhạc nền và gợi ý lời văn 1 chạm.

Trang khách mời (`/quan-ly/<slug>/`) có **ước tính đặt mâm cỗ** theo từng buổi lễ và nhóm khách (6/10 người mỗi mâm), **in sổ lưu bút kỷ niệm** (lưu PDF), và mục **Gửi thiệp cho khách**: link chung, link riêng theo tên và nhóm (`?k=&n=`, hỗ trợ dán từ Excel/Google Sheets), mã QR tải về được, in tờ mã QR, nút chép lời mời, đánh dấu khách đã hồi âm và lọc khách chưa hồi âm kèm nút chép lời nhắc. Danh sách tên chỉ lưu trên máy của cặp đôi (`localStorage`). Link thiệp đã công khai kèm ảnh xem trước (`/t/<slug>/anh/`) mang tên hai người và ngày cưới khi gửi qua Zalo, Messenger.

**Thiệp báo hỷ** (`/t/<slug>/bao-hy/`, mẫu xem ở `/demo/<mẫu>/bao-hy/`) dành cho người được báo tin nhưng không mời tiệc: cùng mẫu, giữ bìa và hình, chỉ ghi lễ thành hôn (hoặc lễ vu quy), có sổ lời chúc, không có phiếu hồi âm và mừng cưới.

Mọi thiệp có hiệu ứng theo chuột và chạm (lướt qua rắc hạt, hoa đang rơi né ra, click bung một nắm) và nút ✦ để khách bật/tắt; cặp đôi cũng tắt được trong trình sửa thiệp. Bản nhẹ (`?tier=lite`) và chế độ giảm chuyển động không chạy hiệu ứng.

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

- `CHI-DAO.md` — Bảng chỉ đạo, hiện trạng và nhật ký dự án.
- `RULES.md` — Quy trình git, ràng buộc mã nguồn, bảo mật.
- `ARCHITECTURE.md` — Cấu trúc mã nguồn, luồng dựng trang, API và CI.
- `DESIGN.md` — Hệ thiết kế thiệp (token `--sh-*`, chuẩn chữ Việt) và giao diện web cặp đôi.
- `TEMPLATES-AND-TOPICS.md` — Danh mục 24 mẫu hiện hành, chuẩn chống sến và rubric 4 tiêu chí.
- `TAO-MAU-MOI.md` — Hướng dẫn tạo mẫu mới, chuyển động, thiệp báo hỷ và kiểm thử.
- `CLAUDE-HANDOFF.md` — Mục lục nhanh cho tác tử làm việc trên kho mã.
- `de-xuat/` — Tư liệu brainstorm lịch sử và đề xuất mở rộng sản phẩm.
