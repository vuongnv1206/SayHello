# SayHello — Chỉ dẫn nhanh

Monorepo thiệp cưới online. **Một bộ mã duy nhất trên nhánh `main`.**

## Tài liệu chuẩn
- `AGENTS.md` — Quy tắc cốt lõi khi phát triển và bàn giao.
- `docs/PRD.md` — Phạm vi sản phẩm, đối tượng sử dụng và phân khúc giá.
- `docs/ARCHITECTURE.md` — Kiến trúc monorepo, luồng `sync-engine` → `renderDocument` → `runtime`, API và DB.
- `docs/DESIGN.md` — Hệ thiết kế, token `--sh-*`, Anti-Cringe & Quality Gates.
- `docs/THEMES.md` — Hướng dẫn tạo mẫu mới, cấu trúc chuẩn và checklist duyệt.
- `docs/RULES.md` — Quy trình Git, ràng buộc kỹ thuật và bảo mật.
- `docs/PROGRESS.md` & `docs/TASKS.md` — Hiện trạng và đầu việc đang mở.

## Lệnh chính (Node >= 22 / khuyến nghị Node 24)
- `npm run dev` · `npm run build` · `npm run lint` · `npm run typecheck`
- `npm test` — unit test engine + hợp đồng mẫu + DB & catalog test.
- `npm run db:local` — chạy PostgreSQL cục bộ qua PGlite (không cần Docker).
- `npm run test:api` · `npm run test:couple` · `npm run test:media` · `npm run test:smoke` · `npm run test:e2e`.
