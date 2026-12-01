# SayHello · Thiệp cưới online

Nền tảng thiệp cưới online lấy **tấm thiệp làm trung tâm** (*Card-as-Centerpiece*): mỗi mẫu là một kiến trúc bố cục riêng (`Layout × Topic × Moment`), mở nhanh trên điện thoại qua Zalo, hiện ngay tên cô dâu chú rể, ngày dương và âm lịch, địa điểm và nút xác nhận tham dự.

## Cấu trúc

```text
apps/web/            Next.js 16 + Tailwind 4: trang chủ /, thiệp mẫu /demo/<mẫu>/[<chủ đề>/], xem thử theo tên /thu/<mẫu>/
packages/engine/     Bộ máy thiệp (JS thuần, không React)
packages/themes/     Các mẫu thiệp, tự đồng bộ vào apps/web khi dev và build
assets/anh-minh-hoa/ Ảnh minh hoạ mặc định để dựng mẫu và bản thử
prototypes/          Bản thử topic đang chờ duyệt (mở thẳng index.html)
supabase/            Migration (hồi âm, lời chúc) và database chạy thử trên máy (local.mjs)
tests/               smoke.mjs và bộ kiểm thử Playwright e2e/
docs/                Tài liệu hiện hành
```

## Mẫu thiệp (6)

| Mẫu (`/demo/<id>/`) | Khoảnh khắc chữ ký | Bảng màu |
|---|---|---|
| Hỷ Khối `hy-khoi` | Ghép chữ Song Hỷ | `son-nga`, `man-chin`, `ngoc-bich` |
| Vườn Trắng `vuon-trang` | Cổng hoa nở | `vuon-xanh`, `dem-lam`, `man-hong` |
| Tháp Ly `thap-ly` | Rót đầy tháp ly | `xanh-coban`, `ngoc-luc-bao`, `man-chin` |
| Khăn Voan `khan-voan` | Vén khăn voan | `reu-voan`, `man-chin`, `lam-dem` |
| Đường Rước Dâu `duong-ruoc-dau` | Xe hoa chạy tới tiệc | `giay-cat`, `son-tham`, `dem-den` |
| Giờ Lành `gio-lanh` | Kéo mặt trời tới giờ lành | `nang-hue`, `bien-lam`, `sen-hong` |

## Chạy và kiểm thử

```bash
npm install                       # cài phụ thuộc toàn repo
npx playwright install chromium   # trình duyệt cho kiểm thử (một lần)

npm run dev                       # http://localhost:3000
npm test                          # unit test engine + hợp đồng các mẫu
npm run lint && npm run typecheck
npm run build
npm run test:smoke                # mở thử mọi mẫu ở :3000
npm run test:e2e                  # bộ Playwright đầy đủ
npm run test:api                  # hồi âm: thiệp -> API -> database (sau khi build)
```

## Nhận hồi âm và lời chúc

Thiệp gửi hồi âm tới `/api/thiep/<slug>/` khi dữ liệu thiệp khai `apiUrl: "/api/thiep"`; không khai thì chỉ lưu trên máy khách. Chỉ thiệp có trong bảng `invitations` mới được nhận.

**Thử trên máy (không cần Docker):**

```bash
cp apps/web/.env.example apps/web/.env.local
npm run db:local                  # Postgres chạy trong Node, cổng 54321, có sẵn thiệp "thiep-thu"
npm run dev                       # ở cửa sổ khác
```

**Dự án thật:** tạo dự án Supabase, chạy `npx supabase link` rồi `npm run db:push`; đặt `SUPABASE_URL` và `SUPABASE_SECRET_KEY` trong Vercel; thêm dòng vào `invitations` (cột `slug`, `owner_id`). Khoá bí mật chỉ nằm ở máy chủ.

Triển khai Vercel: `vercel.json` ở gốc repo đã cấu hình sẵn, để **Root Directory** là thư mục gốc.

## Tài liệu (`docs/`)

- `CHI-DAO.md` — Bảng chỉ đạo và hiện trạng.
- `RULES.md` — Quy trình git, ràng buộc mã nguồn, bảo mật.
- `de-xuat/` — Đề xuất nâng cấp giao diện, chờ duyệt.
- `ARCHITECTURE.md` — Cấu trúc và luồng dựng trang.
- `DESIGN.md` — Hệ thiết kế, token `--sh-*`, chuẩn chữ tiếng Việt.
- `TEMPLATES-AND-TOPICS.md` — Kiến trúc mẫu, chủ đề, tiêu chí duyệt.
- `TAO-MAU-MOI.md` — Hướng dẫn tạo mẫu và chủ đề mới.
