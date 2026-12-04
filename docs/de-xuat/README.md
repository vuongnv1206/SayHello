# Tư liệu đề xuất & Brainstorm (`docs/de-xuat/`)

Thư mục này lưu lại các đợt nghiên cứu, brainstorm thẩm mỹ và đề xuất mở rộng sản phẩm làm tư liệu tham khảo. Các quy tắc bắt buộc hiện hành luôn lấy theo `docs/RULES.md`, `docs/DESIGN.md` và `docs/TEMPLATES-AND-TOPICS.md`.

## Danh mục tài liệu

| Tệp | Thời điểm | Trạng thái & Vai trò hiện tại |
|---|---|---|
| `chuan-dep-va-bien-the.md` | 30/11/2026 | **Tư liệu tham khảo thẩm mỹ:** chuẩn đẹp rút ra từ mẫu chủ dự án khen và nguyên lý để nhiều mẫu không lặp. |
| `phe-binh-18-mau.md` | 30/11/2026 | **Lịch sử (đã hoàn tất):** phân tích 18 mẫu cũ; toàn bộ mẫu điểm thấp đã được xoá ngày 01/12/2026. |
| `y-tuong-cuoi-duong-dai.md` | 30/11/2026 | **Lịch sử (đã triển khai phần chọn):** Hỷ Khối, Giờ Lành, Khăn Voan đã thành mẫu chính trong `packages/themes/`. |
| `y-tuong-tuong-tac.md` | 30/11/2026 | **Lịch sử (đã triển khai phần chọn):** Tháp Ly, Đường Rước Dâu, Vườn Trắng đã thành mẫu chính trong `packages/themes/`. |
| `de-xuat-mo-rong-san-pham.md` | 02/12/2026 | **Đã triển khai phần lớn tính năng sản phẩm** (xem tóm tắt bên dưới); còn một số ý tưởng mẫu mới & nâng cấp UX để ngỏ. |
| `y-tuong-thiep-moi.md` | 04/12/2026 | **Kho ý tưởng làm dần:** 8 chủ đề thiệp cưới mới (không trùng 15 mẫu cũ) và hiệu ứng **Lời chúc bay** cho bộ máy. |

## Tình trạng triển khai

### Đợt brainstorm 30/11/2026 (đã chốt xong 3/3 câu hỏi)
1. **6 bản thử `prototypes/huong-moi/`:** cả 6 hướng (Tháp Ly, Hỷ Khối, Giờ Lành, Khăn Voan, Đường Rước Dâu, Vườn Trắng) đều đã dựng thành mẫu chính (cùng 7 mẫu bổ sung sau đó thành 13 mẫu).
2. **Xoá mẫu cũ:** đã xoá toàn bộ các mẫu cũ điểm thấp ngày 01/12/2026.
3. **Chuyển động & hoa rơi:** chủ dự án đã gỡ luật cấm chuyển động ngày 01/12/2026; mọi mẫu có hoa rơi `ambient()` và hiệu ứng chạm `touchFx()` bật/tắt được.

### Đề xuất mở rộng sản phẩm 02/12/2026 (`de-xuat-mo-rong-san-pham.md`)
- **Đã triển khai:** dữ liệu cặp đôi đầy đủ (họ tên, hai họ, âm lịch tự điền, giọng văn, nhạc nền, lời riêng), tách `accepting` khỏi `published` + xoá thiệp (`delete_invitation`), công cụ gửi khách (`?k=`, mã QR, in tờ mã QR, đánh dấu đã hồi âm & lọc lời nhắc), ảnh xem trước OG `/t/<slug>/anh/`, thiệp báo hỷ `/bao-hy/`, tối ưu VietQR & tệp `.ics`, nâng cấp giao diện cổng cặp đôi.
- **Tạm hoãn / Không làm:** tự tải ảnh cưới lên Supabase Storage (chủ dự án chốt ngày 04/12/2026 dùng ảnh minh hoạ cho web mẫu).
- **Còn để ngỏ (chờ ưu tiên):** xem trước trực tiếp (live preview) ngay trong `/tao-thiep/`, nối dữ liệu từ `TryNames` ở trang chủ sang `/tao-thiep/`, và các concept mẫu biên tập/tối giản mới.
