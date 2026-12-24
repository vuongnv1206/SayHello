# SayHello · Thiệp cưới online

Nền tảng thiệp cưới online lấy **tấm thiệp làm trung tâm** (*Card-as-Centerpiece*): mỗi mẫu có bố cục, chất liệu và nghi thức mở thiệp riêng (`Layout × Topic × Moment`), mở nhanh trên điện thoại qua Zalo, hiện ngay tên cô dâu chú rể, ngày dương và âm lịch, địa điểm và nút xác nhận tham dự.

## Cấu trúc

```text
apps/web/              Next.js 16 + Tailwind 4: trang chủ /, thiệp mẫu /demo/<mẫu>/[<chủ đề>|bao-hy|an-hoi|cam-on]/, xem thử /thu/<mẫu>/, thiệp thật /t/<slug>/[bao-hy|an-hoi|cam-on|anh]/, cổng cặp đôi (/dang-nhap/, /tao-thiep/, /quan-ly/), quản trị /admin/
packages/engine/       Bộ máy thiệp (JS thuần, không React)
packages/themes/       Chủ đề, hồ sơ và mã theo từng hạng
packages/standard-kit/ Bộ dựng bố cục, thành phần và dữ liệu dùng chung
apps/web/public/assets/ Ảnh demo, nhạc nền và tài nguyên tĩnh phục vụ web
packages/shared-photos.mjs   Ánh xạ URL tranh demo dùng chung
supabase/              8 migration PostgreSQL và database chạy thử trên máy (local.mjs - PGlite)
tests/                 Automated tests (catalog, db, editions, guest-api, couple-flow, media-contacts, smoke, e2e)
scripts/tools/         Công cụ dev cục bộ (preview-theme, theme-review, make-posters, new-theme)
docs/                  Tài liệu chuẩn và thư mục nghiên cứu
```

## Mẫu thiệp

Tra cứu [danh mục và bảng màu](docs/TEMPLATES-AND-TOPICS.md), [hướng dẫn xây dựng](docs/THEMES.md) và [trạng thái](docs/STATUS.md). Mỗi chủ đề có README và thư mục hạng tại `packages/themes/`. Kiểm tra danh sách thực tế bằng `npm run themes` sau khi đồng bộ.

## Chạy và kiểm thử

```bash
npm install                       # cài phụ thuộc toàn repo
npx playwright install chromium   # trình duyệt cho kiểm thử (một lần)

npm run dev                       # http://localhost:3000
npm test                          # engine, hợp đồng mẫu, DB, danh mục và cấu trúc
npm run lint && npm run typecheck
npm run build
npm run test:smoke -- --mode=start # tự mở và đóng máy chủ từ bản build
npm run test:e2e -- --mode=start --json=test-results/full/e2e.json
npm run test:api                  # hồi âm: thiệp -> API -> database (sau khi build)
npm run test:media                # ảnh riêng, chuyển thiết bị, quyền và giá (sau khi build)
npm run test:couple               # luồng cặp đôi đầy đủ: đăng nhập -> tạo/sửa/xoá thiệp -> xem khách (sau khi build)
```

Chạy `npm run build` sau khi sửa nguồn và trước khi dùng `--mode=start`. Chế độ này giữ nguyên tài sản của bản build. Khi kiểm tra cục bộ, `SAYHELLO_WORKERS` nhận từ 1 đến 8, mặc định 1. Chạy lại lỗi thời gian với 1 worker. Sau khi sửa, dùng `npm run test:e2e -- --mode=start --failed-from=test-results/full/e2e.json --json=test-results/full/retry.json` hoặc `npm run test:smoke -- --mode=start --themes=gio-lanh,vows`. Giữ báo cáo gốc để phân biệt chạy lại một phần với kiểm tra toàn bộ.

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
- [docs/TEMPLATES-AND-TOPICS.md](docs/TEMPLATES-AND-TOPICS.md) — Tra cứu danh mục và bảng màu từ bản đồng bộ
- [docs/THEMES.md](docs/THEMES.md) — Hướng dẫn tạo mẫu và chủ đề mới
- [docs/RULES.md](docs/RULES.md) — Quy tắc git, kỹ thuật và bảo mật
- [docs/STATUS.md](docs/STATUS.md) — Hiện trạng và kết quả kiểm thử mới nhất
