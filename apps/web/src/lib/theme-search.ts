// Gu, bảng màu, ảnh phù hợp, không gian và chuyển động là gợi ý chọn thiệp.
const profiles: Record<string, string> = {
 "le-duong-premium":"nghi lễ chương trình nét khắc", "le-duong-vip":"đại sảnh vòm kiến trúc", "thiep-noi-anh-vip":"ảnh đôi album gấp giấy dựng nổi gia đình",
 "lich-ban": "lịch để bàn nhiều ngày nghi lễ ảnh đôi lật giấy",
 "hoa-ep": "hoa khô giấy can cúc cánh bướm sân vườn lãng mạn",
 "so-luu-niem": "sổ ảnh lời chúc lật trang hồi ức",
 "ban-do-hen-uoc": "đường đi nhiều buổi lễ bản đồ địa điểm",
 "buu-thiep-que-nha": "bưu thiếp quê nhà tư gia gia đình giấy quê lá vườn ngói cũ",
 "den-trang-bac": "phổ biến album ảnh màu ảnh cưới ngọc trai hồng phấn lá ổi sứ xanh giấy sáng",
 "cuon-phim-am-ban": "nhiếp ảnh phim phóng sự màn trập chọn ảnh kết",
 "tan-cay-chang-vang": "sân vườn ngoài trời lá cây tiệc tối đèn",
 "hiyori-b": "Nhật Bản tranh vẽ hoa lá cửa giấy triện son Hiyori B",
 "vows": "tạp chí báo cưới ảnh editorial lật bìa độc giả ô liu",
 "tap-chi-an-pham": "ảnh cưới tạp chí ấn phẩm chân dung mục lục",
 "den-trang": "đen trắng đơn sắc nhiếp ảnh mực đen bạc ảnh giấy ấm",
  "ao-dai": "áo dài lụa đỏ hai họ gia tiên truyền thống",
  "hong-trang": "hoa hồng trắng ngọc trai hồng phấn sáng",
  "le-duong": "lễ đường nghi lễ đá vôi trắng ngà trang trọng",
  "hong-thiep": "chữ hỷ truyền thống hai họ đỏ son cha mẹ thiệp gấp",
  "trang-nga": "tối giản giấy ngà chữ nổi không ảnh thanh lịch",
  "cuon-phim": "nhiếp ảnh ảnh phim phóng sự màn trập album",
  "tiec-duoi-tan-cay": "sân vườn ngoài trời lá cây tiệc tối",
  "thu-tay": "viết thư mực giấy chữ ký thân mật lời nhắn riêng",
  "linh-lan": "hoa trắng vườn xanh lá thiên nhiên",
  "tap-chi-cuoi": "ảnh cưới hiện đại tạp chí thời trang",
  "bien-som": "hiện đại xanh biển trắng ảnh ngoài trời bãi biển resort sóng",
  "cua-dong-duong": "hoài cổ xanh ngọc kem áo dài tư gia sân vườn mở cửa",
  "da-yen": "dạ tiệc đèn pha lê nến sang trọng ảnh cưới tối",
  "dam-sen-v2": "bình minh lễ cưới hồ sen đèn sen trăng truyền thống",
  "dam-sen": "truyền thống hồng xanh lá áo dài ngoài trời hồ sen hoa nở",
  "gio-lanh": "truyền thống đỏ vàng áo dài tư gia gia tiên xoay mặt trời",
  "hop-nhan": "sang trọng xanh đậm vàng chân dung studio khách sạn mở hộp",
  "khan-voan": "lãng mạn hồng trắng chân dung studio nhà hàng vén voan",
  "mam-qua": "truyền thống đỏ vàng áo dài tư gia ăn hỏi mở tráp",
  "phong-thu": "cổ điển xanh lam trắng chân dung nhà hàng mở thư",
  "son-mai": "mỹ nghệ đen vàng ảnh tối studio đại sảnh mài tranh",
  "thap-ly": "sang trọng đỏ rượu vàng ảnh đêm khách sạn tiệc tối rót ly",
  "trau-cau": "truyền thống xanh lá áo dài tư gia sân vườn rước dâu",
}

function normalize(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d")
}

export function matchesTheme(item: {id: string; name: string; tagline: string; variants: {name: string}[]}, query: string) {
  const motion = ["le-duong-vip", "thiep-noi-anh-vip", "khan-voan", "son-mai", "son-mai-vip", "thap-ly", "gio-lanh", "gio-lanh-nhat-quang"].includes(item.id)
    ? "chuyển động nổi bật" : "chuyển động nhẹ"
  const text = normalize([item.name, item.tagline, profiles[item.id.startsWith('gio-lanh-') ? 'gio-lanh' : item.id === 'son-mai-vip' ? 'son-mai' : item.id], motion, ...item.variants.map(v => v.name)].join(" "))
  return normalize(query).trim().split(/\s+/).every(word => text.includes(word))
}
