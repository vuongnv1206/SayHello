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

## Mẫu thiệp (18)

| Mẫu (`/demo/<id>/`) | Khoảnh khắc chữ ký | Chủ đề / bảng màu |
|---|---|---|
| Album Nhạc `album-nhac` | Rút đĩa khỏi bìa | `ruou-vang`, `dia-sai-gon`, `vai-bo`, `bang-cassette` |
| Ấn Bản Khổ Lớn `an-ban-kho-lon` | Căn lưới & hiện ảnh ấn bản | `thuc-vat-ep-kho`, `so-kien-truc`, `nha-hat-kich`, `an-ban-thu-vien` |
| Bàn Soi Ánh Sáng `ban-soi-anh-sang` | Rọi sáng bàn soi mẫu | `ban-soi-5000k`, `xuong-kien-truc-sang`, `bang-mau-vai-atelier`, `goc-ban-tra-gom` |
| Bảng Phim Tiếp Xúc `bang-phim-tiep-xuc` | Soi kính lúp & chuyển nét | `buong-toi-bac`, `nang-chieu-kodak`, `xuong-in-riso`, `ho-so-kien-truc` |
| Bình Phong Tam Bội `binh-phong-tam-boi` | Duỗi mở ba cánh bình phong | `truc-chi-hue`, `phap-lam-co-do`, `moc-ban-giay-diep`, `gio-bien-quy-nhon` |
| Chiều Sâu `chieu-sau` | Đẩy tiêu cự 2.5D trong khung hình | `suong-da-lat`, `dem-sai-gon`, `chang-vang-bien` |
| Cuộn Phim `cuon-phim` | Kéo cần mở rèm & xé vé | `nhung-do`, `luc-bao`, `hai-quan` |
| Giấy Can Xếp Lớp `giay-can-xep-lop` | Gạt lớp giấy can | `giay-can-muc-tau`, `suong-som-tam-dao`, `men-ngoc-thuy-tinh`, `lua-to-tam-bao-loc` |
| Hành Lang Phẳng `hanh-lang-trien-lam-ngang` | Lướt ngang dọc tường tranh | `bao-tang-my-thuat`, `phong-tranh-duong-dai`, `gac-xep-go-am`, `nha-kinh-thuc-vat` |
| Hộp Ký Ức `hop-ky-uc` | Chia thẻ & lật mặt sau | `hop-nhung`, `buu-thiep` |
| Phòng Triển Lãm Đêm `phong-trien-lam` | Bật đèn rọi phòng tranh | `xam-luc`, `nhung-man`, `thach-cao`, `men-lam` |
| Photobooth `photobooth` | Chụp ảnh và in thiệp | `dem-xanh`, `dem-ruou`, `rung-dem` |
| Sổ Tay Niên Lịch `so-tay-nien-lich` | Lật tờ lịch ngày lành | `lich-boc-co-dien`, `so-gia-pha-bia-vai`, `nien-lich-thien-van`, `thuc-don-hen-gap` |
| Song Gia `song-gia` | Hội tụ hai nhà & kết nút tơ | `gom-su`, `hai-thanh-pho` |
| Thẻ Lên Máy Bay `the-len-may-bay` | Xé cuống vé xác nhận | `hang-khong-co-dien`, `tau-thong-nhat`, `the-thong-hanh`, `ve-le-hoi` |
| Thiệp Bàn Tiệc & Sổ Lưu Bút `thiep-ban-tiec` | Đặt thẻ tên vào bàn tiệc | `tiec-toi-duoi-tan-cay`, `phong-tra-chieu`, `bistro-sai-gon`, `mam-com-gia-dinh` |
| Thiệp Gấp Đôi `thiep-gap-doi` | Mở niêm phong & ánh nhũ | `son-mai`, `giay-do`, `lua-nga` |
| Tơ Hồng `to-hong` | Gảy sợi tơ & thắt nút đồng tâm | `suong-som`, `dem-to-do` |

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
