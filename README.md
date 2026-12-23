# SayHello · Thiệp cưới online

Nền tảng thiệp cưới online lấy **tấm thiệp làm trung tâm** (*Card-as-Centerpiece*): mỗi mẫu có bố cục, chất liệu và nghi thức mở thiệp riêng (`Layout × Topic × Moment`), mở nhanh trên điện thoại qua Zalo, hiện ngay tên cô dâu chú rể, ngày dương và âm lịch, địa điểm và nút xác nhận tham dự.

## Cấu trúc

```text
apps/web/              Next.js 16 + Tailwind 4: trang chủ /, thiệp mẫu /demo/<mẫu>/[<chủ đề>|bao-hy|an-hoi|cam-on]/, xem thử /thu/<mẫu>/, thiệp thật /t/<slug>/[bao-hy|an-hoi|cam-on|anh]/, cổng cặp đôi (/dang-nhap/, /tao-thiep/, /quan-ly/), quản trị /admin/
packages/engine/       Bộ máy thiệp (JS thuần, không React)
packages/themes/       12 mẫu gốc (basic, premium & signature; riêng gio-lanh có 3 phiên bản: gio-lanh-standard, gio-lanh, gio-lanh-vip)
packages/standard-kit/ 30 mẫu (16 Standard, 11 Premium, 3 VIP) dùng chung khung bố cục (trang-nga, cuon-phim, tiec-duoi-tan-cay, hong-thiep, thu-tay, linh-lan, tap-chi-cuoi)
packages/themes-wip/   Mẫu đang làm dở cục bộ (git bỏ qua, không quét vào danh mục bán)
apps/web/public/assets/ Ảnh demo, nhạc nền và tài nguyên tĩnh phục vụ web
assets/anh-minh-hoa/   10 bộ ảnh minh hoạ mặc định để dựng mẫu
supabase/              6 migration PostgreSQL và database chạy thử trên máy (local.mjs - PGlite)
tests/                 smoke.mjs, guest-api.mjs, couple-flow.mjs, media-contacts.mjs, db.test.mjs, catalog.test.mjs, preview-theme.mjs, theme-review.mjs và e2e/
docs/                  Tài liệu chuẩn hiện hành (8 tệp cốt lõi)
```

## Mẫu thiệp (42)

Đợt 31–33 gồm Hai Miền (`hai-mien`, Premium), Phóng Sự Cưới (`phong-su-cuoi`, Premium) và Tin Hỷ (`tin-hy`, Standard). Xem [danh mục tạo mới](docs/TEMPLATES-AND-TOPICS.md).

Nguồn gồm **12 mẫu** trong `packages/themes/` và **30 mẫu (16 Standard, 11 Premium, 3 VIP)** trong `packages/standard-kit/` (`hai-mien`, `phong-su-cuoi`, `tin-hy`, `den-trang-bac`, `tan-cay-chang-vang`, `cuon-phim-am-ban`, `tap-chi-an-pham`, `le-duong-premium`, `le-duong-vip`, `thiep-noi-anh-vip`, `lich-ban`, `hoa-ep`, `so-luu-niem`, `ban-do-hen-uoc`, `buu-thiep-que-nha`, `den-trang`, `ao-dai`, `hong-trang`, `le-duong`, `trang-nga`, `cuon-phim`, `tiec-duoi-tan-cay`, `hong-thiep`, `thu-tay`, `linh-lan`, `tap-chi-cuoi`). Riêng Giờ Lành có 3 phiên bản đang chọn được (`gio-lanh-standard` · `basic`, `gio-lanh` · `premium`, `gio-lanh-nhat-quang` · `signature`), cùng với Dạ Yến (`da-yen`), Đầm Sen Bình minh (`dam-sen-v2`) và Sơn Mài VIP (`son-mai-vip`), tạo thành **36 lựa chọn bán mới** trên trình tạo ([apps/web/src/lib/themes.ts](apps/web/src/lib/themes.ts)) và **12 mã lưu trữ** vẫn phục vụ các thiệp cũ.

Mọi mẫu đều hỗ trợ **thiệp báo hỷ** (`/demo/<id>/bao-hy/`), **thiệp ăn hỏi**, **thiệp cảm ơn**, hiệu ứng chạm và hoa rơi bật/tắt được (`✦`), cùng bản đứng yên cho `?tier=lite` và `prefers-reduced-motion`.

### Đang mở bán (36 lựa chọn từ 29 chủ đề)

| Mẫu (`/demo/<id>/`) | Hạng (`tier`) | Khoảnh khắc mở | Bảng màu / Chủ đề |
|---|---|---|---|
| Hai Miền `hai-mien` | `premium` | Mở hai cánh | man-do, ho-thu, mat-ong |
| Phóng Sự Cưới `phong-su-cuoi` | `premium` | Mở trang ảnh | ivory, silver, wine |
| Tin Hỷ `tin-hy` | `basic` | Nhấc tờ tin | pearl, rose, moss |
| Hồng Thiệp · Bản in `hong-thiep-premium` | `premium` | Lật tờ thiệp | son, plum, copper |
| Trầu Cau `trau-cau-premium` | `premium` | Mở hai lớp | son, plum, copper |
| Áo Dài · Lụa `ao-dai-premium` | `premium` | Vén lớp lụa | silk, pearl, moss |
| Trắng Ngà `trang-nga` | `basic` | Mở nếp giấy | ivory, silver, wine |
| Lịch Bàn `lich-ban` | `basic` | Lật tờ lịch | man-do, ho-thu, mat-ong |
| Hoa Ép `hoa-ep` | `basic` | Mở giấy can | hong-tra, tu-dinh-huong, mo-vang |
| Sắc Ảnh `den-trang-bac` | basic | Album vuốt ngang | ngoc-trai, hong-phan, la-oi, su-xanh |
| Tạp Chí Cưới · Ấn phẩm `tap-chi-an-pham` | premium | Mục lục và trang ảnh | wine, ink, garden |
| Cuộn Phim · Bản in `cuon-phim-am-ban` | `premium` | Mở màn trập | silver, sand, ink |
| Tiệc Dưới Tán Cây · Chạng vạng `tan-cay-chang-vang` | `premium` | Vén tán lá | grove, blue, copper |
| Hồng Thiệp `hong-thiep` | `basic` | Mở nếp thiệp son | `son`, `plum`, `copper` |
| Thư Tay `thu-tay` | `basic` | Mở phong thư giấy kẻ dòng | `blue`, `garden`, `wine` |
| Linh Lan `linh-lan` | `basic` | Mở cánh thiệp hoa linh lan | `garden`, `ink`, `wine` |
| Tạp Chí Cưới `tap-chi-cuoi` | `basic` | Mở bìa tạp chí | `wine`, `ink`, `garden` |
| Đào Xuân `dao-xuan` | `basic` | Mở cửa chớp giấy dó hai mặt | `giay-do`, `moc-thanh`, `chu-sa` |
| Giờ Lành · Standard `gio-lanh-standard` | `basic` | Mở tờ lời mời giấy sáng | `nang-mat`, `son-tham`, `dao-phai` |
| Biển Sớm `bien-som` | `premium` | Chạm để mở, sóng quét lên rồi rút | `binh-minh`, `ngoc-bich`, `hoang-hon` |
| Giờ Lành `gio-lanh` | `premium` | Xoay mở mặt trời thếp vàng | `nang-mat`, `son-tham`, `dao-phai` |
| Mâm Quả `mam-qua` | `premium` | Kéo khăn mở tráp | `ngoc-son`, `lam-trieu`, `luc-tram` |
| Phong Thư `phong-thu` | `premium` | Bẻ dấu sáp mở thư | `lam-khoi`, `reu-sau`, `nau-tram` |
| Thiệp Nổi · Ảnh đôi `thiep-noi-anh-vip` | `signature` | Dựng ảnh đôi, vuốt trang | brick, la-vuon, blue |
| Giờ Lành · VIP `gio-lanh-nhat-quang` | `signature` | Chân dung thu về giờ lễ | `nang-mat`, `son-tham`, `dao-phai` |
| Sơn Mài · VIP `son-mai-vip` | `signature` | Mở tranh dưới trăng | Son và vàng |
| Dạ Yến `da-yen` | `signature` | Chân dung dưới ánh đèn pha lê | Nhung đỏ và vàng |
| Đầm Sen · Bình minh `dam-sen-v2` | `premium` | Gợn sóng đón bình minh | Ngà và xanh hồ |

### Lưu trữ phục vụ thiệp cũ (12 mẫu)

Hai mã VIP cũ `thiep-noi-vip` và `gio-lanh-vip` vẫn mở và sửa được.

| Mẫu (`/demo/<id>/`) | Hạng (`tier`) | Khoảnh khắc mở | Bảng màu / Chủ đề |
|---|---|---|---|
| Ô Cửa Đông Dương `cua-dong-duong` | `premium` | Chạm để gạt then, mở hai cánh cửa | `la-sach`, `nghe-vang`, `lam-kem` |
| Đầm Sen `dam-sen` | `premium` | Đánh thức đoá sen | `som-mai`, `giay-nga`, `dem-luc` |
| Trầu Cau `trau-cau` | `premium` | Chạm để mở thiệp | `ngoc-non`, `mam-dong`, `luc-kham` |
| Hộp Nhẫn Nhung `hop-nhan` | `signature` | Bật nắp hộp nhẫn | `luc-bao`, `lam-dem`, `nau-tram` |
| Khăn Voan `khan-voan` | `signature` | Vén voan cưới | `ngoc-trai`, `hong-dat`, `sam-panh` |
| Sơn Mài `son-mai` | `signature` | Mài sơn hiện tranh | `then-vang`, `son-do` |
| Tháp Ly `thap-ly` | `signature` | Tháo nơ, rót đầy tháp ly | `vang-do`, `xanh-ruou`, `hong-dao` |

## Chạy và kiểm thử

```bash
npm install                       # cài phụ thuộc toàn repo
npx playwright install chromium   # trình duyệt cho kiểm thử (một lần)

npm run dev                       # http://localhost:3000
npm test                          # unit test engine + hợp đồng 15 mẫu nguồn + db & catalog test
npm run lint && npm run typecheck
npm run build
npm run test:smoke                # mở thử mọi mẫu ở :3000
npm run test:e2e                  # bộ Playwright đầy đủ
npm run test:api                  # hồi âm: thiệp -> API -> database (sau khi build)
npm run test:media                # ảnh riêng, chuyển thiết bị, quyền và giá (sau khi build)
npm run test:couple               # luồng cặp đôi đầy đủ: đăng nhập -> tạo/sửa/xoá thiệp -> xem khách (sau khi build)
```

## Thiệp của cặp đôi

Đăng nhập bằng liên kết email (`/dang-nhap/`), tạo và sửa thiệp ở `/tao-thiep/`, khách mở ở `/t/<slug>/`. Ngoài tên, buổi lễ (tự điền ngày âm lịch theo ngày dương) và tài khoản mừng cưới, cặp đôi có thể chỉnh họ tên đầy đủ, thứ tự nhà trai hoặc nhà gái trước, hai gia đình, cách xưng hô (`trang-trong` / `than-mat`), nhạc nền, lời mời xác nhận, lời cảm ơn và tải ảnh cưới riêng (`wedding-photos`).

Ở `/quan-ly/`, cặp đôi xoá thiệp (gõ lại slug để xác nhận), **nhân bản thiệp**, ẩn hoặc xoá vĩnh viễn lời chúc, khoá nhận hồi âm (`accepting`) mà vẫn để thiệp công khai (`published`), và tải CSV hồi âm. Trang `/quan-ly/<slug>/` có **ước tính mâm cỗ**, **in sổ lưu bút PDF**, và công cụ **Gửi thiệp cho khách** (link chung, link riêng `?k=&n=`, mã QR, lời nhắc, lưu DB kèm `revision` chống ghi đè).

## Nhận hồi âm và chạy database cục bộ

Thiệp gửi hồi âm tới `/api/thiep/<slug>/` khi khai `apiUrl: "/api/thiep"`. Để thử trên máy mà không cần Docker:

```bash
cp apps/web/.env.example apps/web/.env.local
npm run db:local                  # Postgres chạy trong Node (PGlite), cổng 54321, có sẵn "thiep-thu"
npm run dev                       # ở cửa sổ khác
```

## Tài liệu

- [docs/PRD.md](docs/PRD.md) — Phạm vi sản phẩm và phân khúc
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — Kiến trúc monorepo, sync-engine, API và DB
- [docs/DESIGN.md](docs/DESIGN.md) — Chuẩn thiết kế, token `--sh-*`, Anti-Cringe & Quality Gates
- [docs/TEMPLATES-AND-TOPICS.md](docs/TEMPLATES-AND-TOPICS.md) — Danh mục 15 mẫu nguồn và 12 lựa chọn bán
- [docs/TAO-MAU-MOI.md](docs/TAO-MAU-MOI.md) — Hướng dẫn tạo mẫu và chủ đề mới
- [docs/RULES.md](docs/RULES.md) — Quy tắc git, kỹ thuật và bảo mật
- [docs/PROGRESS.md](docs/PROGRESS.md) — Hiện trạng và kết quả kiểm thử mới nhất
- [docs/TASKS.md](docs/TASKS.md) — Việc đang mở và ưu tiên tiếp theo
