# Remake 22 mẫu — kế hoạch hiện hành

Quyết định 14/12/2026: remake đủ 22 mẫu trong `packages/themes/`, gồm Ngọc Bích. Giữ bản sắc; được đổi bố cục/cách mở. Không đổi ID, dữ liệu, giá hay bộ engine chung. Bản 2/3 là tài liệu lịch sử, không còn quyết định phạm vi. Chưa coi các lần giảm độ bóng/đổi font trước là nghiệm thu remake này.

## Quy trình

1. Chụp hiện trạng 22 mẫu qua renderer: `node tests/theme-review.mjs --capture test-results/remake/before`.
2. Brief có palette, hai họ phông tiếng Việt, cấu trúc và nguồn tranh. Tự soi bằng frontend-design trước code.
3. Làm lần lượt Mâm Quả, Đầm Sen, Hộp Nhẫn; hoàn thiện cả bìa và thân, không thay mỗi poster. Review ba bản chạy được để chủ dự án chốt hướng trước 19 mẫu tiếp theo.
4. Mỗi mẫu còn lại đi đủ brief → tranh → toàn trang → tương tác → kiểm thử → ảnh trước/sau. Không mở hai mẫu dở cùng lúc. Không tự sinh nhiều mẫu cùng một khung.
5. Áp dụng design-critique, design-system, imagegen và accessibility-review theo kế hoạch đã duyệt. Tính năng dùng engine; phong cách riêng từng mẫu.

## Danh sách nghiệm thu

| # | ID | Hướng | Trạng thái |
|---|---|---|---|
| 1 | mam-qua | Tráp gouache, đỏ son và giấy dó; kéo khăn, tên rõ | Bản làm việc, chưa nghiệm thu |
| 2 | dam-sen | Sen màu nước, khoảng sương cho chữ; bỏ khung trăng | Bản làm việc, chưa nghiệm thu |
| 3 | hop-nhan | Tĩnh vật nhung/lụa, ánh kim ở nhẫn, bố cục lệch | Bản làm việc, chưa nghiệm thu |
| 4 | hy-khoi | Cổng gỗ sơn son, then và chữ chạm | Chờ pilot |
| 5 | song-hy | Giấy cắt, khoảng âm, mở theo đường tách | Chờ pilot |
| 6 | gio-lanh | Đồng khắc và thiệp in, ngày giờ dẫn mắt | Chờ pilot |
| 7 | son-mai | Then/son/vỏ trứng, mài hiện tranh, vùng chữ yên | Chờ pilot |
| 8 | duong-ruoc-dau | Bản đồ gấp nối sự kiện, địa chỉ thật dễ đọc | Chờ pilot |
| 9 | vuon-trang | Cổng sắt, thực vật tiết chế, ảnh lớn | Chờ pilot |
| 10 | cua-dong-duong | Cửa lá sách, tường vôi, nắng xiên | Chờ pilot |
| 11 | hoa-giay | Nhịp hiên nhà và hoa lệch tự nhiên | Chờ pilot |
| 12 | thanh-duong | Kiến trúc đá ấm, kính màu, chữ trang trọng | Chờ pilot |
| 13 | la-dua | Lá đan, xanh trầm, nước phù sa, vén rèm | Chờ pilot |
| 14 | bien-som | Ảnh và đường chân trời, cát ấm, sóng nhẹ | Chờ pilot |
| 15 | trau-cau | Cơi trầu nhìn gần, têm cánh phượng | Chờ pilot |
| 16 | men-lam | Bút lam/men rạn/khoảng trắng, xoay đĩa | Chờ pilot |
| 17 | theu-tay | Vải lanh và sợi chỉ, kéo kim | Chờ pilot |
| 18 | thap-ly | Letterpress/nơ lụa/nét khắc, rót ly tuỳ chọn | Chờ pilot |
| 19 | khan-voan | Voan ngà/ren một mép, vén mở ảnh | Chờ pilot |
| 20 | phong-thu | Tên khách trên phong bì, sáp tự nhiên, rút thiệp | Chờ pilot |
| 21 | thiep-noi | Giấy cắt và nếp gấp thống nhất, mở sách | Chờ pilot |
| 22 | ngoc-bich | Xanh khoáng, chữ rõ, ảnh cưới trung tâm | Chờ pilot |

## Sàn chất lượng

- Một điểm nhấn, ít trang trí có lý do; không hoa góc/nhũ/vầng sáng dùng chung. Chữ và ảnh có nhịp riêng, không dùng lại chuỗi tên → vật → hộp mời → nút ở mọi mẫu.
- Tạo ảnh tĩnh vật/chất liệu và minh hoạ được phép; không tạo người giống thật. Asset nằm trong package, không chỉ ở thư mục công cụ. Không có chữ dữ liệu cá nhân trong tranh.
- Giữ 3 bảng màu và dữ liệu cũ. Form, lịch, album/viewer, ảnh, lời chúc, QR, nhóm khách và các loại thiệp vẫn hoạt động; không giảm tính năng để làm tối giản.
- Mở nhanh ≤900ms; nghi thức dài có bỏ qua. Lite/reduced motion đầy đủ và tĩnh; chữ ≥16px, nhãn ≥13px, tương phản ≥4.5:1, vùng chạm ≥44px.
- Ảnh trước/sau ở 320/390/1440, toàn trang và palette. Kiểm tên dài/thiếu ảnh/ít ảnh/ảnh trùng/nhà gái trước/nhóm sự kiện. Xem ảnh thật, không coi bài kiểm tra xanh là bằng chứng đẹp.
- Mỗi mẫu chạy contract + preview; cover-fit và bộ kiểm tra repo trước đẩy. Kiểm Zalo/thiết bị thật phải ghi rõ đã/ chưa thực hiện. Chưa qua pilot thì không triển khai 19 mẫu còn lại.
