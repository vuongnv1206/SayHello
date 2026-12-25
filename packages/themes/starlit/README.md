# M08 · Starlit (Đêm Sao)

Mã công khai `starlit`. Hạng kỹ thuật tạm `basic`. [Mã](basic/theme.js) · [Bầu trời & chòm sao](basic/night.js) · [CSS](basic/theme.css) · [Kiểm thử](test/contract.test.js).

[Nguồn · Xitie Starlit case 10](https://xitie.co/demo/starlit/?case=10&to=An) · [Quy trình Source-First](../../../docs/THEMES.md) · [Tiến độ](../../../docs/STATUS.md)

## Hồ sơ 5 lớp (ngày 25/12/2026)

| Lớp | Nguồn và bản Việt |
|---|---|
| **1. Cơ chế / Nghi thức** | `[nguồn]` Màn đêm kéo lên/chạm (`intro-drag.js`: `threshold: 0.35`, `tapSlop: 8`,阻力 `1-(1-d)^1.5`). Chòm sao SVG nối 2 chữ cái đầu từ bảng `GLYPH` 4×6 (xử lý dấu tiếng Việt `NFD` và `Đ/đ → D`, trùng chữ đầu có sao ngăn giữa, thiếu chữ A–Z rơi về chòm Bắc Đẩu). Cuối thiệp giữ **`900 ms`** để thắp sáng chòm sao tên khách (`[nguồn]` `render.js`: `WK.press(..., { duration: 900 })`). Tái dùng `bindCoverPull` (`standard-kit`) và `bindScratch` (`engine`, `brush: 44, coverage: 0.6`). |
| **2. Chuyển động** | `[nguồn]` Chòm sao bay một mạch tới tên đôi cưới (`800 ms cubic-bezier(.5,0,.16,1)`, trễ `120 ms`), vòm sao hero hiện `2.2 s`, đường sao timeline `--trail` scrub theo cuộn (GSAP ScrollTrigger qua `ctx.lib('scroll')`), đèn sao album sáng dần `brightness(.45 → 1)` `0.9 s` stagger `0.1 s`. Thiếu CDN/lite/giảm chuyển động giữ nội dung đọc được ngay. |
| **3. Chất liệu vi mô** | `[nguồn]` Nền xanh đêm `#101b30` + 4 biến thể (`midnight`, `wine-night`, `pine-night`, `ember-night`), tinh vân `fbm` Canvas 2D, `spill` hào quang màu ảnh thật sau khung, dây đèn `swags` SVG nối từng hàng ảnh album. `[ước lượng]` Bổ sung của SayHello: vòm sao và pha trăng tính bằng công thức chu kỳ giao hội (thay bảng sao `d3-celestial` 20 KB ngoài để giữ nhẹ và tự chủ). |
| **4. Bố cục** | Giữ trục `bia` → `loi-moi` → `chuyen` → `album` → `su-kien` (2 gia đình, lịch tháng, Google Calendar / `.ics`, chỉ đường ngoài) → `loi-nhan` (cào tinh vân) → `rsvp` (tùy chọn thiệp giấy) → `mung-cuoi` → `luu-but` → `cam-on` (thắp sao lưu niệm, chân trời núi đêm). |
| **5. Trang trí (`fx`)** | Bầu trời sao động, bụi chạm (`mode: 'dust'`), sao băng easter egg, `sl-float` và tia sáng đếm ngược tắt sạch khi `data-fx="off"`, `?tier=lite` hoặc `prefers-reduced-motion`. Mọi thao tác mở bìa, cào thư (*Mở ngay*) và thắp sao (*Thắp sáng ngay*) vẫn chạy đầy đủ. |

## Việt hoá & Giới hạn

- Rà lại bản đầu trên máy hiện tại. Đã sửa việc tắt ✦ tự mở lời nhắn cào, bỏ qua chuyển chòm sao khi mở bìa và rút thao tác giữ thắp sao thành chạm. Các nghi thức này chỉ rút gọn theo chế độ giảm chuyển động.
- [đo] Bản nhẹ từng báo 11 canvas lớn. Đã bỏ vẽ vòm, quầng ảnh và tinh vân cuối ở chế độ nhẹ, dùng nền tĩnh và giữ trăng nhỏ. Đã qua 16/16 lượt (4 bảng màu × 320, 390, 1440, bản nhẹ) trên bản sao tài nguyên cố định và trên thư mục đồng bộ. Lỗi 404 ảnh kết từng xảy ra khi có các lượt đồng bộ đồng thời. Chưa xác lập nguyên nhân duy nhất.
- [nguồn] Mở Xitie case 10 với tên An tại 390 × 844, đọc render.js, so chòm sao giữa bìa, tên khách, tên đôi, ngày và ảnh đầu. Đã thu khung ảnh và chỉnh góc, giữ hai lối tắt tiếng Việt. Chữ trên sao lấy tên ngắn hoặc ký tự đầu khi thắp. Lịch dùng chung engine với thời lượng mặc định 3 giờ.
- [đo] Chrome cảm ứng 320/390/1440, không tự bật hộp thoại khi chạm. Nhả ở 350 ms chưa thắp, giữ 970 ms đã thắp. Đã kiểm lưu qua parseInvitationInput và buildInviteData cho lịch trình, lưu ý, liên hệ, thư, hạn hồi âm và thiệp giấy. Chưa đối chiếu sai số từng khung, chưa đo hết phần thân, chưa thử lưu ảnh qua trình tạo trên máy thật.

- Nâng độ sáng `--sl-soft` trên cả 4 bảng màu để đảm bảo tương phản `>= 4.5:1` trên bề mặt `#1a2740`.
- Chưa dùng bộ lọc SVG `feDisplacementMap` vải ướt khi kéo màn (chỉ dùng lớp nếp gấp `repeating-conic-gradient` nhẹ để tránh giật 220–290 ms khung đầu trên mobile).
- Chưa thêm vào `activeThemeIds` (giữ bản xem thử nội bộ tới khi chủ dự án duyệt bước ⑥).
- Chưa kiểm Safari iOS và Zalo WebView thật.
