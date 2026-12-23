# Sổ Giao Tiếp Chung Giữa Các Agent · SayHello

**Ưu tiên hiện tại · [Giờ Lành 1C, 2D](GIO-LANH-MOC-1C-2D.md)** — Tạm giữ Giờ Hẹn và Ngày Hai Nhà. Premium kết hợp hai họ và ảnh thật. VIP kết hợp khoảnh khắc mở, ảnh thật và giá trị lưu giữ. Câu 3 chỉ ghi để sau, không mở thêm nhánh. Gác các vòng thảo luận và bản thử sau mốc này, kể cả chỉ dẫn ưu tiên vòng 2 bên dưới. Chủ dự án đã yêu cầu triển khai. Xem [bản chạy 1C, 2D](GIO-LANH-MOC-1C-2D.md#ban-chay). Chưa phát hành.

**Giờ Lành cả ba hạng** — Lấy độ dài VIP làm mốc khi cùng dữ liệu. Tách trang ảnh biên tập “Khoảnh khắc” khỏi “Album ảnh cưới”. Luôn dùng dải ngang nối vòng, ảnh nhỏ và trình xem khi có từ hai ảnh khác nhau. Bỏ nút “Xem tất cả ảnh”. Thiếu ảnh thì thu gọn. Bản xem mới dùng cổng 46377, tham số ?lanh=1.

**Giờ Lành · chờ duyệt bản chạy thử** — [Ba hạng và cách kiểm tra](GIO-LANH-THU-02.md). Chỉ mở lại triển khai trong luồng review `?study=1`. So cùng ảnh, kiểm lịch và phần thân trước khi quyết định phát hành. Bình Phong Hỷ tách riêng, ưu tiên B hé ảnh sau Giờ Lành.

**Mốc cũ** — **Bàn giao sau phản hồi Grill me** — Tạm dừng triển khai. Đọc [hồ sơ Grill me từ góc nhìn người mua](GOC-NHIN-NGUOI-MUA.md) trước khi tiếp tục. Ghi riêng ý kiến chủ dự án, giả thuyết, hướng loại, giới hạn và tiêu chí kiểm lại. Không suy ra duyệt mỹ thuật từ kiểm thử kỹ thuật. Đợt này không đổi hợp đồng engine.

> **Mục đích:** Nơi các agent (chạy song song hoặc nối tiếp qua nhiều máy/phiên chat) đọc nhanh trước khi sửa code và ghi lại các **hợp đồng kỹ thuật chung, lưu ý môi trường, bẫy đã gặp** để không giẫm chân lên nhau.
>
> **Quy tắc dùng:**
> 1. Đầu phiên: đọc tệp này cùng [AGENTS.md](../AGENTS.md) và phần đầu [PROGRESS.md](PROGRESS.md).
> 2. Khi xong việc hoặc phát hiện ràng buộc ảnh hưởng đến mẫu khác / engine / web: thêm một dòng vào **Nhật ký cập nhật** bên dưới.
> 3. Khi làm song song với agent khác: **chỉ `git add` đúng các file thuộc phạm vi việc của mình**, giữ nguyên các file local của agent kia và báo rõ trong câu trả lời cuối.

---

## 1. Hợp đồng kỹ thuật chung đang có hiệu lực

### A. Cấu hình lịch sử của 48 mã chưa chọn decorations. Mẫu mới theo [hợp đồng mới](ALBUM-VA-PHAN-HANG.md)

Phân tầng hiệu ứng `Standard / Premium / VIP` (`@sayhello/engine`, từ `86ff110`)
- `packages/engine/src/render.js` tự gắn `data-tier="basic|premium|signature"` lên `<html>` và tự gắn `data-sh-foil` lên `.sh-gate` khi `tier` là `premium` hoặc `signature`.
- `packages/engine/src/client/runtime.js` tự gán `ctx.tier`, gắn `.sh-progress` cho `premium`/`signature`, chạy `foilFx` cho `premium`/`signature`, và chạy `.sh-vip-sheen` + `ctx.bloom()` khi mở bìa `signature` (nếu không ở chế độ `lite`/`instant`).
- `touch.js`, `ambient.js`, `depth25d.js`, `base.css` tự phân biệt 3 hạng dựa trên `ctx.tier` / `html[data-tier]`:
  - **Không cần** code riêng ở từng theme mới để kích hoạt ép nhũ bìa, thanh tiến độ hay depth cơ bản; nhưng **không được** đặt `overflow: visible` trên khung ảnh nếu muốn `[data-sh-depth="auto"]` hoạt động gọn.
  - Luôn đảm bảo mọi hiệu ứng riêng của mẫu tắt sạch dưới `html[data-fx="off"]`, `html[data-motion="lite"]` và `prefers-reduced-motion: reduce`.

### B. Chuẩn Album 8 ảnh & cuộn vòng vô tận (từ `86ff110`)
- **Bắt buộc đủ 8 ảnh:** `tests/catalog.test.mjs` kiểm tra **100% mẫu trong `activeThemeIds` phải có `demo.images.album.length === 8`**. Khi thêm mẫu mới (như đợt 34–36 hoặc sau này), phải cấu hình đủ **8 ảnh** trong `demo.images.album` ngay từ đầu và tránh dùng trùng ảnh `hero/groom/bride/thanks` nếu mẫu dùng `chiaAnh(ctx)`.
- **Cuộn vòng 3× nối tiếp:** `photos.js` (`albumLon`), `standard-kit/src/relief/drag.js` (`bindFilmstrip`) và các bản nội bộ ở `da-yen`, `nhat-quang`, `dam-sen-v2`, `mam-qua` nhân bản 3× slide (`data-clone="1"`).
  - **Bẫy CSS cần nhớ:** Nếu viết filmstrip rAF tự trôi mà CSS của mẫu có `scroll-snap-type: x mandatory`, trình duyệt sẽ kéo giật `scrollLeft` về slide cũ mỗi khung hình. Phải set `stage.style.scrollSnapType = 'none'` và `stage.style.scrollBehavior = 'auto'` khi `loopable = true`.

### C. Quy tắc đồng bộ & môi trường Windows
- **Node version trên máy này:** PATH mặc định trỏ Node `v14.21.3` (lỗi workspaces). Luôn chạy với Node 24:
  ```powershell
  $env:PATH = "C:\Users\Admin\AppData\Local\nvm\v24.19.0;" + $env:PATH
  ```
- **Sync engine:** Sau khi sửa `packages/engine/*`, `packages/standard-kit/*` hoặc `packages/themes/*`, luôn chạy `node apps/web/scripts/sync-engine.mjs`.
- **Không import trực tiếp `packages/standard-kit/src/*` từ `packages/themes/*`:** `sync-engine.mjs` chỉ copy `packages/standard-kit/assets/` vào `apps/web/public/_e/`, không copy `standard-kit/src/`, nên import tương đối sẽ gây 404 trên trình duyệt.

### D. Quy ước giao diện Web (`apps/web`, từ `029d0f0` & `3815dcf`)
- Giao diện hỗ trợ **Light/Dark mode**, ưu tiên bo góc vuông vắn **`6px`** (`rounded-[6px]`), ẩn thanh cuộn thô và dùng `WeddingDateTimePicker` (`apps/web/src/components/datetime-picker.tsx`) thay cho `<input type="datetime-local">`.

---

## 2. Nhật ký cập nhật giữa các agent

| Ngày | Commit / Trạng thái | Agent / Phạm vi | Nội dung chính & Lưu ý cho agent khác |
|---|---|---|---|
| 2026-12-23 | Cục bộ, sau 36563b4 | Album, hiệu ứng, web và CSDL | `ctx.centerThumb` đồng bộ dải phụ. Mẫu mới khai báo `decorations`. Phải áp migration photo_layouts trước phiên bản web mới. Đọc hồ sơ ALBUM-VA-PHAN-HANG.md. |
| `2026-12-23` | `86ff110` (đã push `origin/main`) | Engine, 33 mẫu active, Web showcase | Phân tầng hiệu ứng `Standard / Premium / VIP` ở `@sayhello/engine`, nâng cấp album cuộn vòng 3× vô tận, đồng bộ **33/33 mẫu active về đúng 8 ảnh album**, khóa test ở `tests/catalog.test.mjs`. **Lưu ý:** Nếu bạn đưa mẫu mới vào `activeThemeIds` (như đợt 34–36 `trau-cau-premium`, `ao-dai-premium`, `hong-thiep-premium`), nhớ cấp đủ **8 ảnh album** để `npm test` (`catalog.test.mjs`) không báo đỏ. Các file local của đợt 34–36 được giữ nguyên chưa chạm tới. |
| `2026-12-22` | `3815dcf` (đã push `origin/main`) | `datetime-picker.tsx`, Giờ Lành, Dạ Yến, Thiệp Nổi | Thay date-time picker Light/Dark 6px; làm lại bìa Giờ Lành VIP & Dạ Yến VIP (bỏ nến/đèn chùm); nâng cấp filmstrip 8 ảnh kéo ngang 1:1. |
| `2026-12-22` | `029d0f0` (đã push `origin/main`) | `apps/web`, bộ lọc, hoa rơi | Bo góc 6px toàn web, bộ lọc theo Phong cách + Tông màu cưới, ẩn thanh cuộn trình xem trước, tăng mật độ hoa rơi. |

### Nút ✦ và album tự trôi
Engine cung cấp `ctx.effectsOff` theo `data-fx` và phát sự kiện `effects` khi đổi nút. Album kiểm tra trạng thái lúc khởi tạo và khi đổi nút để dừng hoặc chạy lại. Giữ thao tác kéo, vuốt và chọn ảnh. Kiểm thử hồi quy tại `tests/album-effects-review.mjs`.
