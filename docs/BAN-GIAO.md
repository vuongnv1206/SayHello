# SayHello · Hướng dẫn bàn giao & đồng bộ giữa các máy

24/12/2026 · [M13 Stitch](san-xuat/M13.md) đã tích hợp local, kiểm Chrome 320/390/1440. Tiếp tục đối chiếu thân và kết, tên dài, lite, trình tạo và thiết bị thật trước M14. Chưa duyệt, chưa phát hành.

> **Mục đích:** Đảm bảo mọi phiên làm việc trên bất kỳ máy nào đều nắm nhanh bối cảnh, đồng bộ sạch với Git và tiếp tục đúng việc còn mở mà không phụ thuộc vào lịch sử chat cũ.

## 1. Thứ tự đọc đầu phiên

1. [AGENTS.md](../AGENTS.md) — Quy tắc cốt lõi lâu dài của dự án.
2. [AGENT-NOTES.md](AGENT-NOTES.md) — Hợp đồng kỹ thuật chung, lưu ý môi trường và nhật ký thay đổi gần nhất.
3. [PROGRESS.md](PROGRESS.md) & [TASKS.md](TASKS.md) — Hiện trạng code, kết quả kiểm thử và các đầu việc đang mở.
4. Khi thiết kế hoặc đánh giá mẫu thiệp: đọc [GOC-NHIN-NGUOI-MUA.md](GOC-NHIN-NGUOI-MUA.md), [ALBUM-VA-PHAN-HANG.md](ALBUM-VA-PHAN-HANG.md) và [DESIGN.md](DESIGN.md).

## 2. Kiểm tra Git & môi trường trước khi làm

```powershell
git status -sb
git remote -v
git fetch origin
git log -5 --oneline --decorate
git rev-list --left-right --count HEAD...origin/main
```

- Nếu `main` sạch và chỉ chậm hơn `origin/main`, cập nhật bằng `git pull --ff-only origin main`.
- Nếu đang có thay đổi cục bộ hoặc phân nhánh, đối chiếu trước để không ghi đè công việc giữa các máy. Không `push --force` lên `main`.
- Trên Windows, nếu PATH mặc định trỏ Node cũ (< 22), luôn thêm Node 24 vào PATH trước khi chạy lệnh `node` / `npm`:
  ```powershell
  $env:PATH = "C:\Users\Admin\AppData\Local\nvm\v24.19.0;" + $env:PATH
  ```
- Sau khi sửa `packages/engine/*`, `packages/standard-kit/*` hoặc `packages/themes/*`, chạy `node apps/web/scripts/sync-engine.mjs` trước khi chạy test hoặc build.

## 3. Quy tắc ghi chép bàn giao

| Khi nào | Nơi cập nhật | Nội dung cần ghi |
|---|---|---|
| Có quyết định sản phẩm / thiết kế mới | `AGENTS.md` hoặc `docs/DESIGN.md` | Quyết định hiệu lực, lý do chọn/loại, phạm vi áp dụng |
| Đổi hợp đồng dùng chung (`@sayhello/engine`, DB, API) | `docs/AGENT-NOTES.md` | Thay đổi hợp đồng, lưu ý tương thích, lệnh kiểm tra |
| Hoàn tất hoặc tạm dừng một đợt việc | `docs/PROGRESS.md` & `docs/TASKS.md` | Việc đã xong, lệnh kiểm thử đã chạy, giới hạn/lỗi còn lại, bước kế tiếp |

- Chỉ ghi thông tin có giá trị tái sử dụng; không chép nguyên văn nhật ký chat, khoá bí mật, `.env` hay dữ liệu thật của cặp đôi.
- Khi được yêu cầu commit và push, luôn báo rõ commit SHA, nhánh và phần nào còn giữ cục bộ (nếu có).

### Mẫu ghi chú bàn giao nhanh
```md
## Mốc công việc · nhánh & commit gần nhất
- Mục tiêu & quyết định đã chốt
- Thay đổi chính (tệp/module liên quan)
- Kiểm chứng đã chạy (lệnh, kết quả, phạm vi)
- Phần chưa kiểm chứng / giới hạn còn lại
- Bước kế tiếp
```
