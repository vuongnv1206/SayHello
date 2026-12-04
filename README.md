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

## Mẫu thiệp (10)

| Mẫu (`/demo/<id>/`) | Khoảnh khắc chữ ký | Bảng màu |
|---|---|---|
| Mâm Quả `mam-qua` | Kéo khăn mở tráp ăn hỏi | `ngoc-son`, `lam-trieu`, `luc-tram` |
| Phong Thư `phong-thu` | Bẻ dấu sáp, rút thiệp khỏi phong bì | `lam-khoi`, `reu-sau`, `nau-tram` |
| Đầm Sen `dam-sen` | Chạm mở, đoá sen nở từng lớp cánh giữa đầm | `som-mai`, `giay-nga`, `dem-luc` |
| Hỷ Khối `hy-khoi` | Mở cổng son thếp vàng | `son-son`, `huyet-du`, `canh-gian` |
| Vườn Trắng `vuon-trang` | Cổng vườn mở ra |  |
| Tháp Ly `thap-ly` | Tháo nơ, rót đầy tháp ly | `vang-do`, `xanh-ruou`, `hong-dao` |
| Khăn Voan `khan-voan` | Vén voan cưới |  |
| Đường Rước Dâu `duong-ruoc-dau` | Bản đồ bung nếp, xe hoa chạy | `son-kem`, `reu-co`, `man-do` |
| Giờ Lành `gio-lanh` | Xoay mở mặt trời thếp vàng | `nang-mat`, `son-tham`, `dao-phai` |
| Song Hỷ Gốc `song-hy` | Tách tấm thiệp đỏ làm đôi | `do-vang`, `ruou-vang`, `do-cam` |
| Đèn Kéo Quân `den-keo-quan` | Vuốt cho đèn quay, nến sáng, thiệp hiện | `dem-ram`, `son-then`, `giay-nga` |
| Sơn Mài `son-mai` | Mài mặt sơn, tranh vàng quỳ hiện dần | `then-vang`, `son-do`, `canh-gian` |
| Thiệp Nổi `thiep-noi` | Kéo mép bìa, sách giấy nổi mở ra | `nang-mai`, `hong-gach`, `troi-trong` |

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

## Thiệp của cặp đôi

Đăng nhập bằng liên kết email, tạo thiệp ở `/tao-thiep/`, khách mở ở `/t/<slug>/`. Ngoài tên, buổi lễ và tài khoản mừng cưới, có các trường tuỳ chọn: họ tên đầy đủ, thứ tự nhà trai hoặc nhà gái trước, hai gia đình, ngày âm lịch, cách xưng hô, nhạc nền, lời mời xác nhận và lời cảm ơn.

Ở `/quan-ly/`, cặp đôi xoá được thiệp (gõ lại địa chỉ để xác nhận) và xoá vĩnh viễn lời chúc. Khi sửa thiệp có thể khoá nhận hồi âm mà vẫn để thiệp công khai.

Trang khách mời của mỗi thiệp có mục **Gửi thiệp cho khách**: link chung, link riêng theo tên từng khách, mã QR tải về được và nút chép lời mời. Danh sách tên chỉ lưu trên máy của cặp đôi. Link thiệp đã công khai kèm ảnh xem trước (`/t/<slug>/anh/`) mang tên hai người và ngày cưới khi gửi qua Zalo, Messenger.

**Thiệp báo hỷ** (`/t/<slug>/bao-hy/`, mẫu xem ở `/demo/<mẫu>/bao-hy/`) dành cho người được báo tin nhưng không mời tiệc: cùng mẫu, chỉ ghi lễ thành hôn, có sổ lời chúc, không có phiếu hồi âm và mừng cưới.

Mọi thiệp có hiệu ứng theo chuột và chạm (lướt qua rắc hạt, hoa đang rơi né ra, click bung một nắm); cặp đôi tắt được trong trình sửa thiệp. Bản nhẹ và chế độ giảm chuyển động không chạy hiệu ứng.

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
