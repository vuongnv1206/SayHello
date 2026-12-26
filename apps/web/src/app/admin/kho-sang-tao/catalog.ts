import "server-only";
import ideas from "./ideas.json";

const sources = {
  stitch: {
    name: "Stitch", url: "https://xitie.co/demo/stitch/?to=An",
    style: "Vải lanh · thêu chữ thập · chỉ son",
    direction: "Chọn một điểm cá nhân hóa trên vải. Để tên khách là điểm kết và dành khoảng trống quanh khung thêu.",
  },
  vows: {
    name: "VOWS", url: "https://xitie.co/demo/?to=An&case=2",
    style: "Tạp chí · giấy in · ô liu",
    direction: "Dùng lưới bất đối xứng cho bộ ảnh phong phú. Phối một thao tác giấy ở đầu với con dấu ở cuối để khép lại câu chuyện đọc báo.",
  },
  exhibit: {
    name: "Exhibit", url: "https://xitie.co/demo/exhibit/",
    style: "Triển lãm · tối giản · vải",
    direction: "Dành khoảng trống quanh ảnh như một phòng tranh. Nếu dùng tường ảnh ghim khi cuộn, giữ các đoạn chữ liền kề tĩnh để mắt nghỉ.",
  },
  "hiyori-b": {
    name: "Hiyori B", url: "https://wedding.knittinghiyori.com/b/",
    style: "Nhật Bản · giấy · cành hoa",
    direction: "Giữ một trục đọc hẹp, dành lề rộng cho cành hoa. Có thể phối với hoa ép Botanical nếu giảm mật độ ở trung tâm.",
  },
  "botanical-pressed-wildflower": {
    name: "Botanical", url: "https://www.paperlesspost.com/card/botanical-pressed-wildflower?variant=48839",
    style: "Thư tay · hoa ép · đồng nội",
    direction: "Dùng phong bì dẫn vào lá thư, phối nét chữ mềm với hoa ép. Chọn một trong hai nghi thức mở phong bì hoặc mở cửa giấy.",
  },
};

type Source = keyof typeof sources;
// Mỗi kỹ thuật cần có tình huống dùng lại cụ thể trước khi đưa vào kho.
const applications = {
  "Thêu tên": "Hợp với chữ ký trên khăn tay hoặc nhãn vải của một món quà. Dùng tên ngắn để giữ rõ dấu tiếng Việt. Tên dài chuyển sang chữ tĩnh.",
  "Mở giấy": "Hợp với thiệp lấy cảm hứng từ văn phòng phẩm. Chọn lật trang cho tạp chí, mở hai cánh cho thiệp gấp hoặc chạm vào mặt giấy cho thư ngắn.",
  "Vén màn": "Dùng khi ảnh đầu tiên đủ sức làm điểm nhấn. Mở màn xong nên cho khách ngắm ảnh trước chuyển động tiếp theo.",
  "Cào để đọc": "Dành cho lời nhắn bất ngờ. Giữ nút mở ngay và đặt thông tin thời gian, địa điểm ở ngoài lớp cào.",
  "Đóng dấu": "Hợp với phần kết của nhật ký, hộ chiếu hoặc thư tay. Cho khách chọn biểu tượng gắn với câu chuyện của đôi cưới.",
  "Album": "Chọn tường ảnh cho bộ ảnh có cùng nhịp, bố cục lệch trục cho bộ ảnh có vài khung chủ đạo. Kiểm lại với một ảnh.",
  "Dòng thời gian": "Dùng khi câu chuyện có nhiều mốc cách nhau theo năm. Với một kỷ niệm duy nhất, ưu tiên đoạn kể ngắn.",
  "Trang trí thực vật": "Giữ cây ở lề khi ảnh là trọng tâm, ép hoa lên giấy khi lời mời là trọng tâm. Chừa khoảng cho tên dài.",
  "Tên đôi cưới": "Hợp với bìa biên tập có khoảng trống trên ảnh. Tách tên ra vùng giấy nếu ảnh kín mặt người.",
  "Thông tin đi lại": "Dùng dải thẻ khi khách ở xa có nhiều lựa chọn lưu trú. Một địa chỉ chỉ cần hiển thị trực tiếp.",
  "Lịch lễ": "Gom các buổi cùng ngày cho thiệp có nhiều lễ. Vẫn phải lọc đúng buổi từng khách được mời.",
  "Hồi âm": "Dùng phiếu rời cho thiệp kiểu vé hoặc triển lãm. Cho người dùng đổi lựa chọn trước khi gửi.",
};

function profile(theme: Source) {
  function scene(section: string, group: string, technique: keyof typeof applications, title: string, action: string,
    lesson: string, file = "theme.js", target = "", threshold = 0) {
    return { theme, section, group, technique, title, action, lesson, file, target, threshold };
  }
  return scene;
}
const vows = profile("vows");
const exhibit = profile("exhibit");
const paper = profile("hiyori-b");
const flower = profile("botanical-pressed-wildflower");

const entries = [
  profile("stitch")("cam-on", "Tương tác", "Thêu tên", "Thêu tên khách", "Nhấn giữ", "Giữ tay trên khung rồi thả và tiếp tục. Canvas lấy mẫu nét chữ trên lưới, mỗi điểm thành một mũi chéo.", "theme.js", ".hoop"),
  vows("bia", "Cơ chế mở", "Mở giấy", "Lật trang tạp chí", "Vuốt", "Chạm hoặc vuốt lên. Kéo chậm để hé góc giấy. Khi lật, chữ VOWS bay tới đầu ảnh và ba phần giấy xoay trong 820 ms. Tên đôi cưới hiện từng chữ."),
  exhibit("bia", "Cơ chế mở", "Vén màn", "Màn vải phòng tranh", "Chạm", "Chạm hoặc kéo màn lên rồi thả. Kéo ngắn để xem vải rủ về, kéo xa để gom nếp rồi buông màn."),
  paper("bia", "Cơ chế mở", "Mở giấy", "Hai cánh cửa giấy", "Chạm", "Hai cánh tách trong 1,6 giây. Quan sát cách khung cửa dẫn mắt vào trục giữa."),
  flower("bia", "Cơ chế mở", "Mở giấy", "Thiệp hoa ép", "Chạm", "Chạm vào mặt thiệp và theo dõi thứ tự các lớp giấy trước khi lời mời hiện ra.", "stationery.js"),
  vows("dia-diem", "Tương tác", "Cào để đọc", "Thư niêm phong", "Cào", "Gỡ dấu sáp riêng, chà nét rộng 44 px. Thư tự mở khi lớp phủ đã mất 60% diện tích. Có nút mở ngay.", "theme.js", ".letter", 60),
  exhibit("loi-nhan", "Tương tác", "Cào để đọc", "Thư trong khung tranh", "Cào", "Lớp giấy vân dọc dùng cùng bindScratch với VOWS. Mở sau khi đi qua 16 ô riêng biệt.", "visit.js", ".ex-note", 16),
  vows("cam-on", "Tương tác", "Đóng dấu", "Dấu độc giả", "Nhấn giữ", "Chọn một trong năm họa tiết, giữ 650 ms để in dấu. Bàn phím cho phép kích hoạt ngay.", "theme.js", ".choices"),
  exhibit("album", "Bố cục", "Album", "Tường ảnh phòng tranh", "Cuộn", "Ở màn hình rộng, cuộn qua vùng ghim ảnh. So với cách xếp ảnh trên màn hình hẹp."),
  vows("album", "Bố cục", "Album", "Trang ảnh lệch trục", "Cuộn", "Ảnh đầu nhóm mở từ giữa. Các khung kế tiếp nới bốn cạnh, ảnh dịch theo cuộn. Chạm mở ảnh nguyên khung."),
  vows("chuyen", "Thành phần", "Dòng thời gian", "Thước năm", "Cuộn", "Từ 760 px, tiêu đề bám bên trái. Cuộn hoặc chọn năm để đổi mốc."),
  paper("loi-moi", "Mỹ thuật", "Trang trí thực vật", "Cành hoa bên lề", "Cuộn", "Mở khung rộng để quan sát cành và cánh hoa ngoài cột đọc. Giữ trục chữ thông thoáng.", "theme.css"),
  flower("loi-moi", "Mỹ thuật", "Trang trí thực vật", "Lá thư hoa ép", "Cuộn", "Quan sát hoa vẽ riêng, khoảng thở quanh lời mời và chữ ký.", "art.js"),
  vows("loi-moi", "Kiểu chữ", "Tên đôi cưới", "Tên báo và tiêu đề", "Cuộn", "So sánh vị trí tên trên điện thoại và khung rộng. Chữ lớn tạo phân cấp như bìa báo.", "theme.css"),
  flower("luu-tru", "Thành phần", "Thông tin đi lại", "Gợi ý lưu trú", "Chạm", "Chọn từng nơi lưu trú để đọc thông tin theo nhóm. Hợp với thiệp mời khách từ xa.", "stationery.js"),
  flower("loi-nhan", "Tương tác", "Cào để đọc", "Giấy can mờ hoa ép", "Cào", "Tấm giấy can phủ bụi lá cào mở lời nhắn (bindScratch 44 px / 55%). Luôn kèm nút Mở ngay.", "paper-invitation.js", "#loi-nhan", 55),
  flower("cam-on", "Tương tác", "Đóng dấu", "Nghi thức nhấn giữ dùng chung", "Nhấn giữ", "Helper bindHoldAction trong @sayhello/engine: dùng cho dấu lá ép M21 (650 ms), hoa nở M22 (750 ms) và bàn phím Enter.", "paper-invitation.js", "#cam-on", 650),
  paper("loi-moi", "Mỹ thuật", "Trang trí thực vật", "Vẽ nét SVG khi cuộn", "Cuộn", "Helper strokeDraw trong @sayhello/engine dùng pathLength=\"1\" cho cành hoa tự vẽ khi cuộn (Hiyori B, Wild Stems).", "paper-invitation.js"),
  vows("lich", "Thành phần", "Lịch lễ", "Ngày cưới trên tạp chí", "Cuộn", "Các lễ cùng ngày dùng chung một lịch. Dấu tim gắn ngày cưới với lịch trình bên dưới."),
  exhibit("rsvp", "Thành phần", "Hồi âm", "Phiếu phòng tranh", "Chạm", "Mở phiếu và đổi lựa chọn tham dự để xem trạng thái biểu mẫu."),
];

export const catalog = { sources, entries, applications, ideas };
export type Catalog = typeof catalog;
export type Entry = typeof entries[number];
