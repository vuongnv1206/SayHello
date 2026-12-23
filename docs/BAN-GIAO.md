# SayHello · Bắt đầu khi đổi máy hoặc đổi cuộc trò chuyện

Khi tiếp tục đợt phân hạng, đọc [hồ sơ Grill me từ góc nhìn người mua](GOC-NHIN-NGUOI-MUA.md) và trạng thái mới nhất trong [tiến độ](PROGRESS.md). Giữ cả những câu hỏi chưa có bằng chứng khi chuyển phiên.

Chủ dự án làm việc trên nhiều máy. Mỗi lần có quyết định hoặc hoàn tất một đợt việc, lưu phần cần tiếp tục vào repo ngay trong đợt đó. Một máy mới phải đọc được lý do chọn, lý do loại, bằng chứng và bước kế tiếp dù không có lịch sử chat, bộ nhớ riêng hay skill cài trên máy trước.

## Đọc theo thứ tự

1. [AGENTS.md](../AGENTS.md) chứa quy tắc lâu dài và phản hồi trực tiếp của chủ dự án. Yêu cầu mới nhất của chủ dự án có ưu tiên khi thay đổi quyết định cũ. Ghi lại phần đã thay thế.
2. [PROGRESS.md](PROGRESS.md) ghi mốc code và phần đã kiểm chứng. [TASKS.md](TASKS.md) ghi việc mở. Đọc phần đầu trước, các mục lịch sử chỉ dùng để tra cứu.
3. [MOC-60.md](MOC-60.md) ghi ứng viên và lý do thử. [TEMPLATES-AND-TOPICS.md](TEMPLATES-AND-TOPICS.md) liệt kê mã thực tế. Kiểm tra lại activeThemeIds trong apps/web/src/lib/themes.ts và registry sinh ra trước khi báo số.
4. Khi làm thiệp, dùng [quy trình thiết kế dùng chung](QUY-TRINH-THIEP.md), [hướng dẫn thêm mẫu](TAO-MAU-MOI.md) và [kết quả rà toàn trang](AUDIT-30.md). Khi nâng cấp, xem thêm [quyết định nhóm A–D](CATALOG-AUDIT.md), [bản VIP](VIP-REVIEW.md) và [các phiên bản](EDITIONS.md).

## Trạng thái luồng tạo mới

Đợt 34–36 đã tích hợp cả ba mẫu Premium. Đọc [hồ sơ kiểm chứng](THU-34-36.md) để tiếp tục. Mã Trầu Cau mới là trau-cau-premium, mã trau-cau cũ vẫn được giữ.

## Đồng bộ giữa các máy

Kiểm tra nhánh, thay đổi cục bộ và lịch sử trước khi sửa. Chạy từ gốc repo.

```sh
git status -sb
git remote -v
git fetch origin
git log -5 --oneline --decorate
git rev-list --left-right --count HEAD...origin/main
git ls-files .agents/skills
```

Trên main sạch và chỉ đang chậm hơn origin/main, dùng `git pull --ff-only origin main`. Nếu đang ở nhánh khác, có thay đổi chưa lưu hoặc lịch sử đã phân nhánh, đối chiếu trước để giữ công việc ở cả hai máy. Không tự reset, ghi đè, đẩy ép hay đưa thay đổi ngoài phạm vi vào commit.

Tệp chỉ lưu cục bộ và commit chưa push đều chưa đến máy khác. Khi được phép push, đưa tài liệu đi cùng phần việc tương ứng, kiểm tra nhánh và SHA trên remote. Báo rõ phần nào chưa đồng bộ. Push Git và triển khai production là hai trạng thái riêng.

### Dựng lại môi trường

- Máy đã kiểm thử dùng Node 24 và npm có hỗ trợ workspaces. Kiểm tra `node -v` và `npm -v` trước. Tránh Node 14 và npm 6. Máy mới dùng `npm ci` từ gốc có package-lock.json. Không đưa khóa, .env, dữ liệu khách, ảnh cưới riêng hay thông tin ngân hàng thật vào hồ sơ.
- Chạy `node apps/web/scripts/sync-engine.mjs` sau khi đổi theme, rồi xem diff của registry. Không sửa tay file sinh. Kiểm tra `npm run build` khi thay đổi ảnh hưởng ứng dụng.
- Chromium có thể cài bằng `npx playwright install chromium` hoặc dùng CHROMIUM_PATH của máy nếu cần. Ảnh và video trong test-results thường chỉ có ở máy chạy. Xem cách tái tạo trong [AUDIT-30.md](AUDIT-30.md). Đổi cổng nếu bị chiếm, dùng cùng REVIEW_PORT ở máy chủ và tiến trình chụp.
- Lượt 313 kiểm thử ở mốc 30 dùng lệnh dưới đây. Đây là phạm vi kiểm thử cụ thể, chưa bao gồm thiết bị thật, thanh toán và Supabase production.

```sh
node --test packages/engine/test/*.test.js packages/themes/*/test/*.test.js packages/standard-kit/test/*.test.js tests/catalog.test.mjs tests/editions.test.mjs
```

## Nội dung cần lưu mỗi lần làm việc

| Khi nào | Nơi cập nhật | Cần ghi |
|---|---|---|
| Chủ dự án thay đổi ý kiến | AGENTS.md và hồ sơ liên quan | Quyết định đang có hiệu lực, lý do, hướng đã loại, phạm vi và ngoại lệ |
| Có bản dựng hoặc sửa lỗi | PROGRESS.md và hồ sơ đợt | ID, hạng, luồng demo hay tạo thật, dữ liệu thử, bằng chứng, lệnh chạy, kết quả và giới hạn |
| Thay đổi danh mục | TEMPLATES-AND-TOPICS.md, PROGRESS.md, tài liệu mốc | Mã mới, mã lưu trữ, số chủ đề độc lập, phiên bản, giá và tương thích thiệp cũ |
| Chuyển máy hoặc dừng giữa chừng | Đầu PROGRESS.md và TASKS.md | Bước tiếp theo thực hiện được ngay, tệp liên quan, nhánh, mốc Git gần nhất, phần còn local, lỗi và phép thử lại |
| Tìm ra cách làm tốt nhờ skill riêng | QUY-TRINH-THIEP.md hoặc skill dự án tương ứng | Phương pháp có thể tái hiện, đầu ra và tiêu chí kiểm tra kể cả khi thiếu công cụ |

Chắt lọc phần có giá trị sử dụng lại. Không chép nguyên đoạn chat, nhật ký riêng, đường dẫn tạm theo tài khoản hoặc mã truy cập. Khi phản hồi dựa trên ảnh gửi trong chat, mô tả cụ thể chi tiết được thích hoặc bị chê để máy khác hiểu dù ảnh không còn. Dùng đường dẫn tương đối cho tài liệu và bằng chứng đã được phép lưu.

### Mẫu ghi bàn giao

```md
## Mốc công việc · nhánh và commit code gần nhất
- Yêu cầu và quyết định của chủ dự án
- Phương án đề xuất, điều còn chờ duyệt, hướng đã loại và lý do
- Đã làm, tệp hoặc mã liên quan, ảnh hưởng thiệp cũ
- Đã thử trên thiết bị nào, lệnh, kết quả và nơi xem bằng chứng
- Chưa kiểm chứng, lỗi còn lại, phần chỉ có ở máy này
- Bước kế tiếp, điều kiện hoàn thành và cách thử lại
```

## Câu mở đầu cho chat mới

> Tiếp tục SayHello. Đọc AGENTS.md, docs/BAN-GIAO.md, phần hiện tại trong docs/PROGRESS.md và docs/TASKS.md. Đối chiếu Git trên máy này, đọc hồ sơ mốc đang làm và các skill trong .agents/skills. Tiếp tục đúng việc còn mở, giữ các quyết định đã chốt và cập nhật tài liệu sau khi làm.
