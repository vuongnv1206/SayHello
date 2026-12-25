---
name: wedding-motion-design
description: Nghiên cứu nguồn, dựng storyboard mở thiệp, chuyển động, chất liệu và bản tĩnh cho mẫu thiệp SayHello
---
# Thiết kế & kiểm chứng chuyển động thiệp cưới SayHello
Đọc [quy tắc dự án](../../../AGENTS.md), [tiến độ](../../../docs/STATUS.md), [định nghĩa 5 lớp và quy trình Source-First](../../../docs/THEMES.md#quy-tắc-bắt-buộc-khi-làm-hoặc-rà-mẫu-có-nguồn).

- **Với mẫu có nguồn (Source-First):** đọc trực tiếp HTML/CSS/`@keyframes`/JS/SVG/shader công khai **trước** để trích đúng cơ chế, thư viện, `duration`, `delay`, `overlap`, `easing`, `transform-origin`, bóng tiếp xúc động và vi chuyển động. Gắn nhãn `[nguồn]` / `[đo]` / `[ước lượng]` trong README. Sau khi dựng đúng cơ chế, mới dùng runtime & đối chiếu đồng bộ để xác minh (nhất là WebGL/Canvas, thao tác kéo/chạm và dữ liệu Việt `320/390/1440 px`).
- **Với ý tưởng mới:** vẽ sáu khung. Ghi tác nhân, phần tử nối, thời lượng, cách bỏ qua và bản tĩnh rõ ràng theo 5 lớp chuẩn (tách riêng cơ chế mở/tương tác khỏi hiệu ứng trang trí `fx` của nút `✦`).
- Kiểm tra cuộn ngược, chạm nhanh hai lần, kéo dở, mạng chậm và quay lại từ bản đồ.

- Ví dụ phù hợp — Kim giờ dừng đúng giờ lễ, giờ vẫn đọc được ngay khi tắt chuyển động.
- Loại hoặc sửa — Bắt khách xoay đủ vòng mới thấy địa chỉ, hoặc tắt nhầm cơ chế mở khi `data-fx="off"`.

Ghi quyết định, thông số (kèm nhãn `[nguồn]`/`[đo]`/`[ước lượng]`), bằng chứng và giới hạn vào README chủ đề theo hạng.
