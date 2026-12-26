# SayHello · Quy tắc phát triển dự án

## 1. Nguyên tắc cốt lõi

- **Một nhánh `main` duy nhất:** không chia nhánh phát triển song song hay giữ phiên bản cũ trong mã nguồn.
- Giữ bản sắc từng nguồn, cho khách truy cập nhanh ngày giờ, địa điểm, chỉ đường và RSVP từ bìa hoặc lối tắt ở 320, 390 và 1440 px. Không ép đủ nội dung lên bìa.
- **Ảnh thật của khách là nhân vật chính:** mọi vị trí ảnh phải tách khỏi nền, chữ và họa tiết; thiếu ảnh thì tự thu gọn, tuyệt đối không để ảnh demo lọt vào thiệp giao khách. Cấm dùng ảnh người do AI tạo trông như ảnh chụp người thật trong demo hay fixture.
- **Không React trong trang thiệp:** `packages/engine/` và `packages/themes/*` chạy bằng HTML/JS/CSS thuần qua `renderDocument()` + `runtime.js`.
- **Không dùng control mặc định trên `apps/web/`:** tuyệt đối không để lộ `<select>` menu native, `date`, `range`, `file`, `checkbox`/`radio` thô hay dấu `<summary>` mặc định của trình duyệt; dùng bộ điều khiển xây trên **`radix-ui`** đồng bộ Light/Dark tại `apps/web/src/components/ui/` theo [Hệ thiết kế](docs/DESIGN.md).

## 2. Sản xuất

- **Linh hoạt chọn công cụ & thư viện:** kiểm tra giải pháp sẵn có trước (`@sayhello/engine`, `standard-kit`, `client/lib.js`, DevTools, Playwright). Nếu công cụ/thư viện sẵn có đáp ứng tốt thì dùng lại; **nếu cài/nạp thêm thư viện ngoài (nhất là đúng thư viện mẫu gốc dùng) giúp sát nguồn và nhanh hơn thì chủ động dùng**, cân nhắc giấy phép, dung lượng (lazy-load sau bìa), hiệu năng Safari iOS/Zalo, fallback và chi phí bảo trì. Chỉ tránh tự code lại công cụ/thư viện đã có sẵn. Giữ script đo tạm ngoài Git và ngoài mã giao khách.
- **Mẫu có nguồn (Source-First):** Trong ngữ cảnh sản xuất, chỉ cần link mẫu thiệp là đủ để triển khai trọn mẫu theo [quy trình](docs/THEMES.md#quy-tắc-bắt-buộc-khi-làm-hoặc-rà-mẫu-có-nguồn). Giữ biến thể, tự tìm ID đã có để tránh trùng, chạy `npm run inspect:source -- "<URL>"` và đọc mã công khai trước. Áp dụng cả khi rà mẫu cũ.
- **Reuse → Port → Rebuild.** Dùng lại mã, tài nguyên và thư viện có quyền phù hợp. Khi chuyển sang engine, giữ cơ chế, hình học, nhịp và responsive của nguồn. Chỉ dựng lại phần có trở ngại cụ thể. Ưu tiên độ sát nguồn hơn sự tiện lợi của helper nội bộ. Không đoán bằng ảnh khi đọc được mã. Tự kiểm tra, sửa và kiểm lại đến bước ⑤.

- [Chọn cách làm theo từng phần](docs/THEMES.md#chọn-cách-làm-theo-từng-phần). Giữ phần có nguồn, tự phát triển phần thiếu theo bản sắc mẫu. Khi được giao phong cách, tự chọn hướng. Tra [kho](docs/san-xuat/KHO.md) theo nhu cầu trước khi thiết kế thêm. Dùng chung nghiệp vụ, chỉ dùng lại giao diện khi phù hợp.

- Theo [quyết định sản xuất](docs/san-xuat/README.md) và [tiến độ](docs/STATUS.md). Làm trọn từng mẫu từ khảo sát đến nghiệm thu và tích lũy, chủ động chuyển tiếp sau bước ⑤. Chỉ chủ dự án xác nhận bước ⑥. Duyệt phát hành riêng.
- Mẫu mới tạm Standard (basic). Theme quyết định bố cục và hiệu ứng. Mở theo nhịp nguồn, phản hồi ngay, nghi thức dài có data-skip dễ tìm. Tôn trọng ✦, ?tier=lite và prefers-reduced-motion.
- [Album](docs/ALBUM-VA-PHAN-HANG.md) demo tối thiểu 8 ảnh khác nhau. Tự do bố cục, dùng lại kỹ thuật phù hợp của engine.
- Giữ ID, URL, dữ liệu và trải nghiệm cũ. Mỗi theme có một README, mã trong packages/themes/<ten-chu-de>/<basic|premium|signature>. Không import nội bộ theme khác, sao chép logic chung hay sửa tay mã sinh. Đề xuất riêng thay đổi kiến trúc lớn và sáng tạo vượt nguồn.

## 3. Kiểm chứng và bàn giao

- **Chữ & an toàn:** thân bài `>= 16px`, nhãn `>= 13px`, tương phản `>= 4.5:1`; escape HTML qua ``html`...` ``; kiểm tra đầu vào qua `parseInvitationInput()` và `parseGuestInput()`.
- **Đồng bộ & kiểm thử:** sau khi sửa `packages/*`, chạy `node apps/web/scripts/sync-engine.mjs` (dùng Node 24) và kiểm chứng `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` trước khi commit/push.
- Khi nhận “Tiếp tục”, kiểm Git, đọc STATUS, README theme, [quy trình](docs/THEMES.md) và [hợp đồng](docs/AGENT-NOTES.md). Đối chiếu code, xử lý việc dở, kiểm thử, cập nhật kho và STATUS. Hỏi khi vượt phạm vi, thiếu quyền hoặc có rủi ro mất dữ liệu.
- Tự commit và push main tại mốc ổn định sau khi các kiểm tra đạt. Rà diff, chỉ đưa tệp liên quan vào Git. Không lưu bí mật, dữ liệu khách, video nặng, tệp tạm hay báo cáo phiên. Mỗi quy định có một nguồn chính, các tài liệu khác dẫn chiếu.
