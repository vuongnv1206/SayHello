# Bàn giao & Phối hợp với Claude (`CLAUDE-HANDOFF.md`)

> Tài liệu ngữ cảnh nhanh giúp trợ lý AI (Claude ở panel bên cạnh) nắm đúng hiện trạng `D:\MyCode\SayHello` sau các cột mốc **M1**, **M2**, **E2E Track** và **M3**, không phải đọc lại kho tài liệu cũ trong `docs/archive/`.
>
> **Định hướng thiết kế v3 mới nhất (ĐỌC TRƯỚC KHI CODE MẪU/TOPIC MỚI):** Xem chi tiết tại [`docs/DESIGN-BRIEF.md`](./DESIGN-BRIEF.md) — gồm đánh giá hiện trạng các mẫu hiện hành (7 mẫu M1/M2 + `photobooth` đang có trên đĩa) cùng trang trưng bày `/` (`apps/web/src/app/page.tsx`, trước đây là `/v2/`), chuẩn vệ sinh chuyển động & kiểm tra 10 điểm, danh mục **11 Template mới × 44 Topic có cấu trúc khác biệt thực chất** (nâng cấp tại chỗ `photobooth`, nâng tầm `the-len-may-bay`, `album-nhac` và 8 kiến trúc mới), cùng **2 điểm quản trị cần chốt** từ `docs/CHI-DAO.md` (nâng cấp `photobooth` và tái mã hóa ảnh từ `assets/anh-minh-hoa/` bằng `sharp`).

---

## 1. Bản đồ Kho mã nguồn hiện hành

- **`apps/web/` (`@sayhello/web`)**: Next.js `16.4.6` + React `19.3.0` + Tailwind `4.3.3` (`apps/web/AGENTS.md` lưu ý đọc `node_modules/next/dist/docs/`).
  - `apps/web/scripts/sync-engine.mjs`: Tự động quét `packages/themes/*`, chép sang `apps/web/public/_e/` và sinh `apps/web/src/lib/themes.generated.ts` + `apps/web/public/_e/manifest.json`.
  - Routes hoạt động: `/` (`apps/web/src/app/page.tsx`), `/demo/[theme]/` (`apps/web/src/app/demo/[theme]/route.ts`), `/demo/[theme]/[topic]/` (`apps/web/src/app/demo/[theme]/[topic]/route.ts`).
  - Nhạc nền tự chứa: `apps/web/public/assets/music/` (`binh-minh.mp3`, `dao-buoc.mp3`, `hop-nhac.mp3`).
- **`packages/engine/` (`@sayhello/engine`)**: Bộ máy thiệp ESM thuần (**không React**).
  - `packages/engine/src/define-theme.js`: `defineTheme`, `composeInvitation`, `composeTheme`, `LAYOUTS` (`scroll`, `pager`, `stage`, `hub`, `chat`, `folio`, `lookbook`, `deck`, `split`, `custom`).
  - `packages/engine/src/model.js`: `buildContext`, `qrUrl` (VietQR `%20`), `imgPair` (tách lớp 2.5D).
  - `packages/engine/src/render.js` & `packages/engine/src/client/runtime.js`: Hỗ trợ `?topic=` / `?p=` kèm bảo vệ chống `__proto__`. (`ctx.topic` chỉ có và dùng được trong `mount(el, ctx)` kèm `ctx.on('topic', ...)`, không truyền vào `render(ctx)`).
  - `packages/engine/src/base.css`: Token `--sh-*`, sàn chữ `16px`/`13px`, `.sh-gate[hidden]`, responsive `.sh-cd`.
- **`packages/themes/`**:
  - **8 mẫu đang đăng ký trên `/` (`apps/web/src/lib/themes.generated.ts`):**
    1. `packages/themes/thiep-gap-doi/` (`folio` × `unseal-gleam`, 3 topics: `son-mai`, `giay-do`, `lua-nga`)
    2. `packages/themes/chieu-sau/` (`lookbook` × `optical-push` 2.5D, 3 topics: `suong-da-lat`, `dem-sai-gon`, `chang-vang-bien`)
    3. `packages/themes/hop-ky-uc/` (`deck` × `deal-flip`, 2 topics: `hop-nhung`, `buu-thiep`)
    4. `packages/themes/song-gia/` (`split` × `seam-converge`, 2 topics: `gom-su`, `hai-thanh-pho`)
    5. `packages/themes/cuon-phim/` (`scroll`, 3 palettes, ảnh tự chứa trong `packages/themes/cuon-phim/images/`)
    6. `packages/themes/phong-trien-lam/` (`stage`, 4 palettes, `gallery3d.js` camera phẳng)
    7. `packages/themes/to-hong/` (`stage`, 2 palettes, `thread3d.js` camera phẳng + `motion2d.js`)
    8. `packages/themes/photobooth/` (đã được giữ lại trong `HEAD` `b3ebf11` và hiện diện trên đĩa: hiện `layout: 'scroll'`, `3 palettes`, **chưa có `test/contract.test.js`** và vẫn mang 5 lỗi tiền-M2 — sẵn sàng nâng cấp tại chỗ theo **Mẫu 01** trong `docs/DESIGN-BRIEF.md`)
- **`assets/anh-minh-hoa/` & `prototypes/`** *(thay thế thư mục `legacy/` đã gỡ bỏ trong cây làm việc hiện tại; lịch sử nguyên gốc ở commit `b7e0524` / `b3ebf11`)*:
  - `assets/anh-minh-hoa/<theme>/`: 10 bộ ảnh minh họa mặc định đã duyệt (`ca-phe-phin`, `cuon-phim`, `den-long`, `khoa-tinh`, `khung-theu`, `song-hy`, `thiep-gap`, `thu-tay`, `tin-nhan`, `ve-may-bay`).
  - `prototypes/`: 2 nguyên mẫu tham chiếu còn giữ lại trên đĩa (`prototypes/album-nhac/`, `prototypes/the-len-may-bay/`).
- **`supabase/`**: `supabase/config.toml` (PostgreSQL 17, Anonymous Sign-ins bật) + `supabase/migrations/` (chưa có SQL migration).
- **`tests/e2e/` & `tests/smoke.mjs`**: Bộ kiểm thử Playwright Tiers 1–4 (`tests/e2e/run.mjs`) và smoke test `tests/smoke.mjs` (`npm run test:smoke`).
- **`docs/`**: Bộ tài liệu chuẩn đã đồng bộ + `docs/archive/` chứa 12 tài liệu lịch sử cũ.

---

## 2. Tóm tắt thay đổi đã hoàn thành qua M1 → M3 & Cây làm việc hiện tại

- **M1 (Hoàn thành):** Dọn tệp rác/nguyên mẫu cũ, gộp `plain()`/`qrUrl()` vào `@sayhello/engine`, khử xoay/rung camera 3D ở `phong-trien-lam` (`gallery3d.js`) và `to-hong` (`thread3d.js`), nối `to-hong` vào `apps/web`, sửa 6 lỗi `cuon-phim` (`gateMs: 450`, nhãn `>=13px`, `.flicker` hữu hạn, `overflow-x: clip`, ảnh riêng, VietQR `%20`), tự chứa nhạc nền.
- **M2 (Hoàn thành):** Chuẩn hóa hợp đồng `Layout × Topic × Moment` (`composeInvitation`), thay đăng ký 5 tệp bằng `apps/web/scripts/sync-engine.mjs`, nâng cấp trang trưng bày (nay là `/`) và thêm route SSG `/demo/[theme]/[topic]/`, dựng 4 mẫu mới (`thiep-gap-doi`, `chieu-sau`, `hop-ky-uc`, `song-gia`) đạt 4/4 tiêu chí Rubric nhị phân và E2E `PASS=150 / PENDING_MILESTONE=7 / FAIL=0`. *(Lưu ý: các tệp tinh chỉnh M2 Iter 2–4 trong `packages/engine/` và `packages/themes/` nằm trên nhánh `redesign` cùng đợt cập nhật M3.)*
- **E2E Track (Hoàn thành):** Hoàn thiện khung kiểm thử 4 tầng tại `tests/e2e/run.mjs`.
- **M3 (Hoàn thành):** Di chuyển 12 tài liệu lỗi thời sang `docs/archive/` kèm `docs/archive/README.md`, viết mới và đồng bộ toàn bộ `docs/ASSESSMENT-AND-RESTRUCTURING-PLAN.md`, `docs/TEMPLATES-AND-TOPICS.md`, `docs/DESIGN.md`, `docs/ARCHITECTURE.md`, `docs/TAO-MAU-MOI.md`, `docs/RULES.md`, `docs/CLAUDE-HANDOFF.md`, `README.md`, và `CLAUDE.md`.
- **Giữ lại `photobooth` & Đồng bộ cây làm việc hiện tại (`b3ebf11` + working tree):** Commit `b3ebf11` giữ lại `packages/themes/photobooth/` làm mẫu thứ 8 (hiện vẫn ở trạng thái tiền-M2, chưa có `test/contract.test.js`); cây làm việc hiện tại chuyển trang trưng bày về `/` (`apps/web/src/app/page.tsx`), route demo về `/demo/[theme]/` và `/demo/[theme]/[topic]/`, dọn `legacy/` và chuyển ảnh minh họa về `assets/anh-minh-hoa/`, giữ lại `prototypes/album-nhac/` và `prototypes/the-len-may-bay/`, đồng thời chuyển smoke test về `tests/smoke.mjs` (`npm run test:smoke`).

---

## 3. Các lệnh kiểm tra đã xác minh chạy được

```powershell
# 1. Unit test bộ máy @sayhello/engine
npm test -w @sayhello/engine

# 2. Hợp đồng các mẫu có bộ test riêng (hiện 7/8 mẫu — photobooth cần bổ sung khi nâng cấp)
node --test packages/themes/*/test/contract.test.js

# 3. Lint & Typecheck Next.js (@sayhello/web)
npm run lint -w @sayhello/web
npx --prefix apps/web tsc --noEmit --incremental false -p apps/web/tsconfig.json

# 4. Build Next.js SSG (chạy sync-engine.mjs trước đó) & kiểm tra toàn repo
npm run build
npm test

# 5. Kiểm thử Playwright E2E (tự động khởi chạy/dò server)
node tests/e2e/run.mjs --tier=all

# 6. Smoke test toàn bộ mẫu (khi Next.js server đang chạy ở http://localhost:3000)
npm run test:smoke
```

---

## 4. Các đầu việc mở cần phối hợp xử lý tiếp

0. **Đọc & thực thi theo Design Brief v3 (`docs/DESIGN-BRIEF.md`):**
   Chốt nhanh 2 điểm quản trị (nâng cấp tại chỗ `packages/themes/photobooth/` theo Mẫu 01 + dùng `sharp` tái mã hóa ảnh từ `assets/anh-minh-hoa/<theme>/` để giữ MD5 duy nhất, lưu ý `sharp` chưa khai báo trong `package.json` `devDependencies`), triển khai 3 nguyên mẫu nâng tầm (`photobooth`, `the-len-may-bay`, `album-nhac`) + 8 mẫu kiến trúc mới (tổng 11 template × 44 topic cấu trúc thực thụ), nâng cấp `topics[]` của 4 mẫu M2 hiện hữu và trang trưng bày `/` (`apps/web/src/app/page.tsx`).
1. **Hoàn thiện Milestone M4 (Tier-5 Hardening & Rubric cuối):**
   Bổ sung kiểm thử đối kháng Tier-5, đánh giá độc lập 4 tiêu chí Rubric nhị phân và kiểm toán toàn kho mã nguồn.
2. **Triển khai Template 5 — *Editorial Monograph* (đã mở rộng thành Mẫu 06 `an-ban-kho-lon` trong `docs/DESIGN-BRIEF.md`):**
   Phác thảo nền tảng ở `docs/TEMPLATES-AND-TOPICS.md` (3 chủ đề) đã được mở rộng và chuẩn hóa thành đặc tả **Mẫu 06 (`an-ban-kho-lon`, 4 topic cấu trúc thực thụ)** trong `docs/DESIGN-BRIEF.md`: lưới 12 cột Thụy Sĩ, khoảnh khắc *Develop & Register*, và 4 chủ đề *Thực Vật Ép Khô (`thuc-vat-ep-kho`)*, *Sổ Lưu Bút Kiến Trúc (`so-kien-truc`)*, *Ấn Bản Chương Trình Kịch (`nha-hat-kich`)*, *Ấn Bản Lưu Trữ Thư Viện (`an-ban-thu-vien`)*.
3. **Pha Supabase SaaS Backend (`supabase/migrations/` + Studio v2):**
   Thiết kế lược đồ CSDL PostgreSQL 17, tích hợp trình chỉnh sửa tự phục vụ trên `apps/web/` và kích hoạt lại thư viện `@supabase/*` khi bắt đầu viết tính năng lưu trữ thực tế.

---

## 5. Quy ước cộng tác khi làm việc tiếp

- **Luôn đọc `CLAUDE.md` và `docs/RULES.md` trước khi sửa code**; mọi thay đổi thực hiện trên nhánh `redesign`, không đẩy thẳng `main`.
- **Không tự tạo lại tệp README mặc định của `create-next-app` trong `apps/web/`** (theo quy định vệ sinh mã nguồn tại `docs/RULES.md`).
- **Không dùng các thuật ngữ bị cấm theo R1** trong bất kỳ tệp mã nguồn hoặc `docs/*.md`, `README.md`, `CLAUDE.md`.
- **Mọi mẫu mới hoặc topic mới** phải chấm đạt **4/4 tiêu chí Rubric nhị phân** trong `docs/TEMPLATES-AND-TOPICS.md` và vượt qua kiểm thử Playwright ở `320×568`, `390×844`, `1440×900`.
