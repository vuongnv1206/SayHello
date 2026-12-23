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
    album: ['gate','street','tea','table','linh-lan'].map(picture).concat(['sunrise-3','sunrise-5','sunrise-6'].map(n => '/_e/standard-kit/assets/' + n + '.jpg')),
  },
  music: '/assets/music/dao-buoc.mp3',
};

export function palette(id, name, deep, accent, bg, ink) {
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

const ivory = palette('ivory', 'Ngà ấm', '#43382b', '#725334', '#faf7ef', '#392f26');
const silver = palette('silver', 'Mực bạc', '#283637', '#395154', '#f5f5f1', '#18292e');
const sand = palette('sand', 'Cát biển', '#43372e', '#814331', '#f7f1e7', '#34271f');
const grove = palette('grove', 'Tán olive', '#253f30', '#41603d', '#f7f6e9', '#203429');
const coast = n => '/_e/themes/phong-thu/images/postcards/anh' + n + '.jpg';
const editionDemo = { ...demo, accounts: [
  { who:'Cô dâu', bank:'Techcombank', bankCode:'TCB', number:'0000000000', name:'NGUYEN MINH ANH' },
  { who:'Chú rể', bank:'Vietcombank', bankCode:'VCB', number:'0000000000', name:'TRAN QUANG HUY' },
]};
const filmDemo = { ...editionDemo, images: {
  preview: coast(3), hero: coast(3), bride: coast(5), groom: coast(4), thanks: coast(6),
  album: [1, 7, 8, 2].map(coast).concat([picture('gate'), picture('tea'), picture('table'), picture('street')]),
}};
const gardenAlbum = ['street','table','tea','gate','linh-lan'].map(picture).concat(['sunrise-3','sunrise-5','sunrise-6'].map(n => '/_e/standard-kit/assets/' + n + '.jpg'));
const gardenDemo = { ...editionDemo, events: [
  { title:'Lễ thành hôn', date:'2027-04-18T16:30:00+07:00', venue:'Vườn nhà', address:'18 Phan Đình Phùng, Hà Nội' },
  { title:'Tiệc tối', date:'2027-04-18T18:00:00+07:00', venue:'Sân trong', address:'18 Phan Đình Phùng, Hà Nội', main:true },
], date:'2027-04-18T18:00:00+07:00', images:{
  preview: picture('street'), hero: picture('hero'), groom: picture('groom'), bride: picture('bride'),
  album: gardenAlbum, thanks: picture('thanks'),
}};

const pearl = palette('pearl','Ngọc Trai','#4c4241','#877068','#fffaf4','#3e3432');
const silk = palette('silk','Lụa Đỏ','#731f2d','#953147','#fff6ed','#4a2426');
const moss = palette('moss','Rêu Cổ','#324439','#5b7153','#f7f5ec','#2d392c');
const rose = palette('rose','Hồng Phấn','#70444b','#94616a','#fff7f3','#483236');
const chapel = palette('chapel','Đá Vôi','#48433b','#80735c','#f7f5ee','#37352f');
const aoDemo = {...editionDemo, images:{preview:picture('hero'),hero:picture('hero'),bride:picture('bride'),groom:picture('groom'),album:gardenAlbum,thanks:picture('thanks')}};
const chapelDemo = {...filmDemo,images:{...filmDemo.images,hero:coast(1),preview:coast(1),album:[3,7,8,2].map(coast).concat([picture('gate'),picture('tea'),picture('table'),picture('street')])}};
const hometown = palette('que-nha','Giấy Quê','#4b4333','#77664c','#f5efdf','#35372f');
const fern = palette('la-vuon','Lá Vườn','#314438','#527052','#f5f3e8','#29372d');
const clay = palette('ngoi-cu','Ngói Cũ','#6d3930','#925a48','#fbf2e6','#4d322c');
const carbon = palette('muc-den','Mực Đen','#181818','#444444','#fafaf7','#202020');
const silverPrint = palette('bac-anh','Bạc Ảnh','#272727','#66615e','#f0efeb','#222222');
silverPrint.vars['--photo-filter']='grayscale(1)';
const warmPrint = palette('giay-am','Giấy Ấm','#252321','#57514c','#f5f0e7','#292522');
const homeDemo = {...gardenDemo, date:demo.date, city:'Hà Nội',
 texts:{letter:'Mời quý khách về nhà dùng bữa cơm thân mật, cùng hai gia đình mừng ngày thành hôn của'},
 images:{...gardenDemo.images,hero:picture('street'),preview:picture('street'),album:['hero','table','tea','gate','linh-lan'].map(picture).concat(['sunrise-3','sunrise-5','sunrise-6'].map(n => '/_e/standard-kit/assets/' + n + '.jpg'))}, events:[
 {title:'Lễ thành hôn',date:'2027-04-18T09:00:00+07:00',venue:'Tư gia nhà gái',address:'18 Phan Đình Phùng, Hà Nội'},
 {title:'Tiệc cưới',date:'2027-04-18T11:30:00+07:00',venue:'Tư gia nhà trai',address:'44 Lý Thường Kiệt, Hà Nội',main:true},
]};
const linen=palette('linen','Vải lanh','#653344','#814358','#faf4ea','#402831');
const river=palette('river','Xanh sông','#174b50','#23676b','#f8f7ef','#173b40');
const portico = palette('portico','Vòm Đá','#44382d','#78593d','#faf6ed','#392e24');
const dusk = palette('dusk','Lam Chiều','#182e42','#775630','#f8f5ee','#192e40');
const brick = palette('brick','Mái Ngói','#883d31','#934638','#fff6e8','#462b25');
const berry=palette('man-do','Mận Đỏ','#823b41','#a74742','#fff8ed','#502f2c');
const lake=palette('ho-thu','Hồ Thu','#294f60','#417586','#f5faf8','#253f47');
const honey=palette('mat-ong','Mật Ong','#734729','#956636','#fcf5e7','#593e2d');
const blush=palette('hong-tra','Hồng Trà','#813847','#b14956','#fff7ef','#553b39');
const lilac=palette('tu-dinh-huong','Tử Đinh Hương','#664367','#945c92','#faf5f7','#4e3948');
const apricot=palette('mo-vang','Mơ Vàng','#764021','#c2692c','#fff9eb','#57382b');
const deskDemo={...filmDemo,events:[{...filmDemo.events[0],date:'2027-04-17T09:00:00+07:00'},filmDemo.events[1]],
 images:{...filmDemo.images,album:[coast(1),coast(7),coast(2),coast(8),...['sail','walk','dinner'].map(k=>'/_e/themes/bien-som/images/coast/'+k+'.webp'),picture('gate')]}};
const pressedDemo={...gardenDemo,images:{...gardenDemo.images,album:[picture('tea'),picture('street'),coast(8),picture('table'),picture('gate'),picture('linh-lan'),'/_e/standard-kit/assets/sunrise-3.jpg','/_e/standard-kit/assets/sunrise-5.jpg']}};
export const STANDARD_CATALOG = [
 {id:'lich-ban',name:'Lịch Bàn',layoutId:'desk',tagline:'Ảnh đôi trên tờ lịch. Chọn từng buổi lễ để xem ngày, giờ và đường đi.',topic:{...berry,topics:[berry,lake,honey],demo:deskDemo}},
 {id:'hoa-ep',name:'Hoa Ép',layoutId:'pressed',tagline:'Cánh hoa trên giấy can, chân dung vòm và những trang ảnh ghép đôi.',topic:{...blush,topics:[blush,lilac,apricot],demo:pressedDemo}},
 {id:'le-duong-premium',name:'Lễ Đường Premium',layoutId:'program',tier:'premium',tagline:'Chương trình ngày cưới trên hai trang giấy in nét khắc.',topic:{...portico,topics:[portico,moss,linen],demo:chapelDemo}},
 {id:'le-duong-vip',name:'Lễ Đường VIP',layoutId:'hall',tier:'signature',tagline:'Qua hàng vòm đến phòng ảnh và bàn ký tên của đôi uyên ương.',topic:{...dusk,topics:[dusk,river,wine],demo:chapelDemo}},
 {id:'thiep-noi-anh-vip',name:'Thiệp Nổi · Ảnh đôi',layoutId:'relief',tier:'signature',
  tagline:'Mở hai cánh giấy, dựng ảnh đôi và vuốt qua từng trang của album gấp.',
  topic:{...brick,topics:[brick,fern,blue],demo:{...gardenDemo,images:{...gardenDemo.images,
    album:['tea','table','thanks','gate','linh-lan'].map(picture).concat(['sunrise-3','sunrise-5','sunrise-6'].map(n => '/_e/standard-kit/assets/' + n + '.jpg')),thanks:picture('street')}}}},
 {id:'thiep-noi-vip',name:'Thiệp Nổi VIP',layoutId:'popup',tier:'signature',tagline:'Mở nếp giấy, dựng mái nhà và lật từng bức ảnh ngày cưới.',topic:{...brick,topics:[brick,fern,blue],demo:gardenDemo}},
 {id:'so-luu-niem',name:'Sổ Lưu Niệm',layoutId:'journal',tagline:'Lật từng trang ảnh và viết lời chúc vào sổ của hai người.',topic:{...linen,topics:[linen,moss,blue],demo:gardenDemo}},
 {id:'ban-do-hen-uoc',name:'Bản Đồ Hẹn Ước',layoutId:'route',tagline:'Chọn buổi lễ, tìm đường đến nơi hẹn và hồi âm cho hai nhà.',topic:{...river,topics:[river,clay,fern],demo:editionDemo}},
 {id:'buu-thiep-que-nha',name:'Bưu Thiếp Quê Nhà',layoutId:'postcard',tagline:'Lời mời hai họ, nơi đón khách và những tấm ảnh mang theo ngày về.',topic:{...hometown,topics:[hometown,fern,clay],demo:homeDemo}},
 {id:'den-trang',name:'Đen Trắng',layoutId:'mono',tagline:'Ảnh cưới và tên đôi trên giấy sáng, nhịp đen trắng xuyên suốt lời mời.',topic:{...silverPrint,topics:[silverPrint,carbon,warmPrint],demo:filmDemo}},
  {id:'ao-dai', name:'Áo Dài', layoutId:'aodai', tagline:'Ảnh áo dài và lời mời hai họ, trang trọng như ngày lễ gia tiên.', topic:{...silk,topics:[silk,pearl,moss],demo:aoDemo}},
  {id:'hong-trang', name:'Hồng Trắng', layoutId:'rose', tagline:'Sắc giấy sáng, nét hoa thanh và những bức ảnh ngày thành hôn.', topic:{...pearl,topics:[pearl,rose,moss],demo:filmDemo}},
  {id:'le-duong', name:'Lễ Đường', layoutId:'aisle', tagline:'Lời mời dẫn đến nơi hai người cùng bước vào ngày thành hôn.', topic:{...chapel,topics:[chapel,pearl,moss],demo:chapelDemo}},
  { id:'trang-nga', name:'Trắng Ngà', layoutId:'ivory',
    tagline:'Tên đôi in trên giấy ngà, lịch cưới và hồi âm cùng một nếp giấy.',
    topic:{ ...ivory, topics:[ivory,silver,wine], demo:editionDemo } },
  { id:'cuon-phim', name:'Cuộn Phim', layoutId:'film', tier:'premium',
    tagline:'Ảnh cưới mở theo màn trập, từng khuôn hình giữ nguyên ánh sáng ban đầu.',
    topic:{ ...silver, topics:[silver,sand,ink], demo:filmDemo } },
  { id:'tiec-duoi-tan-cay', name:'Tiệc Dưới Tán Cây', layoutId:'canopy', tier:'premium',
    tagline:'Từ lời mời dưới vòm lá đến ánh đèn bên bàn tiệc.',
    topic:{ ...grove, topics:[grove,blue,copper], demo:gardenDemo } },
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
    topic: { ...garden, topics: [garden, ink, wine], demo: {...editionDemo,images:{
      ...filmDemo.images,album:[coast(1),coast(7),coast(8),coast(2),picture('street'),picture('table'),picture('tea'),picture('gate')]
    }} },
  },
  {
    id: 'tap-chi-cuoi', name: 'Tạp Chí Cưới', layoutId: 'lookbook',
    tagline: 'Ảnh bìa tràn trang, chân dung đôi và bộ ảnh cưới theo nhịp trang tạp chí.',
    topic: { ...wine, topics: [wine, ink, garden], demo: { ...demo, music: '/assets/music/binh-minh.mp3' } },
  },
];
