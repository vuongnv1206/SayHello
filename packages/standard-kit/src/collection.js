const picture = name => '/_e/standard-kit/assets/' + name + '.webp';
const demo = {
  groom: { short: 'Quang Huy', full: 'Trần Quang Huy' },
  bride: { short: 'Minh Anh', full: 'Nguyễn Minh Anh' },
  order: 'bride-first',
  city: 'Hà Nội',
  date: '2027-04-18T11:30:00+07:00',
  families: [
    { side: 'Nhà gái', father: 'Nguyễn Minh Đức', mother: 'Lê Thanh Mai' },
    { side: 'Nhà trai', father: 'Trần Quốc Hùng', mother: 'Phạm Thu Hà' },
  ],
  events: [
    { title: 'Lễ thành hôn', date: '2027-04-18T09:00:00+07:00', venue: 'Tư gia nhà trai', address: '18 Phan Đình Phùng, Hà Nội' },
    { title: 'Tiệc cưới', main: true, date: '2027-04-18T11:30:00+07:00', venue: 'Khách sạn Meliá', address: '44 Lý Thường Kiệt, Hà Nội' },
  ],
  engagementEvent: { title: 'Lễ ăn hỏi', date: '2027-04-10T09:00:00+07:00', venue: 'Tư gia nhà gái', address: 'Hà Nội' },
  images: {
    hero: picture('hero'), preview: picture('hero'), groom: picture('groom'),
    bride: picture('bride'), thanks: picture('thanks'),
    album: ['gate','street','tea','table'].map(picture),
  },
  music: '/assets/music/dao-buoc.mp3',
};

function palette(id, name, deep, accent, bg, ink) {
  return {
    id, name, themeColor: bg, swatch: [deep, accent, bg],
    vars: {
      '--sk-deep': deep, '--sk-accent': accent, '--sk-bg': bg, '--sk-ink': ink,
      '--sk-foil': '#ae9060', '--sk-muted': '#61584e', '--sk-surface': '#fffcf5',
      '--sh-panel': '#fffaf1', '--sh-surface': '#fffcf5', '--sh-bg': bg, '--sh-muted': '#61584e',
      '--sk-accent-ink': '#fff', '--sh-font-display': 'Georgia, serif',
    },
  };
}
const garden = palette('garden', 'Vườn xanh', '#193c31', '#32553e', '#faf7ed', '#20392f');
const wine = palette('wine', 'Đỏ rượu', '#461820', '#812c36', '#faf2ea', '#321b1c');
const ink = palette('ink', 'Mực đêm', '#152438', '#253f56', '#f5f3ed', '#162337');

const son = palette('son', 'Đỏ son', '#871c1b', '#9b2721', '#fff3da', '#531815');
const plum = palette('plum', 'Mận chín', '#592038', '#852f50', '#fff3eb', '#491b30');
const copper = palette('copper', 'Đồng đỏ', '#78321e', '#8c381f', '#fff1d5', '#512616');
const blue = palette('blue', 'Mực lam', '#203e59', '#265780', '#fcf8eb', '#193c5e');

export const STANDARD_CATALOG = [
  {
    id: 'hong-thiep', name: 'Hồng Thiệp', layoutId: 'scarlet',
    tagline: 'Hai họ cùng đứng tên trên tờ mời in son, ngày thành hôn ở giữa hai nếp gấp.',
    topic: { ...son, topics: [son, plum, copper], demo },
  },
  {
    id: 'thu-tay', name: 'Thư Tay', layoutId: 'letter',
    tagline: 'Viết lời mời của riêng hai người trên giấy kẻ dòng, kèm ảnh và chữ ký.',
    topic: { ...blue, topics: [blue, garden, wine], voice: 'than-mat', demo },
  },
  {
    id: 'linh-lan', name: 'Linh Lan', layoutId: 'folio',
    tagline: 'Những nhành linh lan trắng dẫn qua lời mời của hai nhà và ngày hẹn.',
    topic: { ...garden, topics: [garden, ink, wine], demo },
  },
  {
    id: 'tap-chi-cuoi', name: 'Tạp Chí Cưới', layoutId: 'lookbook',
    tagline: 'Ảnh bìa tràn trang, chân dung đôi và bộ ảnh cưới theo nhịp trang tạp chí.',
    topic: { ...wine, topics: [wine, ink, garden], demo: { ...demo, music: '/assets/music/binh-minh.mp3' } },
  },
];
