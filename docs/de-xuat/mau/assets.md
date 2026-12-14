# Nguồn asset của ba pilot (14/12/2026)

Được tạo bằng built-in `imagegen` theo kế hoạch chủ dự án chốt. Tất cả là đồ vật hoặc thực vật; không có người giống thật. Ảnh gốc được giữ trong phiên tạo ảnh, bản sản phẩm nén bằng FFmpeg nằm trong package. Tạo ảnh không tất định; prompt mô tả hướng, không cam kết tái tạo từng pixel.

| Package/file | Nguồn / đề bài |
|---|---|
| mam-qua/art/trap-mo.webp | Từ `exec-1c5f379f-2948-447e-ac69-0bf9c12d6fce.png`: tráp sơn son gouache, lá trầu/cau, nhìn hơi từ trên; mở khăn từ ảnh tham chiếu cùng góc nhìn |
| mam-qua/art/khan-nhieu.webp | Từ `exec-442e41ec-179c-4c4b-9eb7-34a42c494b1e.png`: tách khăn nhiễu đỏ thêu và tua khỏi tráp tham chiếu, giữ vị trí/alpha |
| dam-sen/art/sen-mau-nuoc.webp | Từ `exec-8d6eba34-0d97-4410-b6aa-a262aa46fe0d.png`: sen hồng hé nở, lá cuộn và gương sen, màu nước trên lụa, nền alpha |
| hop-nhan/art/hop-nhung-dong.webp | Tĩnh vật hộp nhung olive trên lụa champagne, ánh cửa sổ một hướng, không hoa/viền/monogram |
| hop-nhan/art/hop-nhung-mo.webp | Chỉnh cùng ảnh đóng thành mở nắp, hai nhẫn vàng nhỏ, giữ góc máy/nền để chuyển cảnh |

Các tranh `dam-sen/images/anh1.jpg`–`anh6.jpg` đã có trong repo trước đợt này: bộ kiến trúc/thực vật minh hoạ, được tái dùng có chủ đích ở hai pilot còn lại để thay ảnh silhouette/bokeh và đạo cụ render cũ. Không coi đây là bộ ảnh cưới chân dung thật. Dữ liệu demo dùng tên hư cấu; khách dùng ảnh riêng. Kiểm thêm bằng bộ ảnh dọc/ngang/ít ảnh trong test fixture.

Nén: FFmpeg `-quality 86`, ảnh alpha giữ alpha, chiều ngang tranh sen 1200px, lớp tráp 1000px. Không dùng đổi hue để tạo biến thể. Poster và xem trước được chụp từ renderer, không thiết kế riêng khác sản phẩm.
