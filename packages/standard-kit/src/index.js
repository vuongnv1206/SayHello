import hiyori from '../../themes/hiyori-b/basic/theme.js';
import vows from '../../themes/vows/basic/theme.js';
import vowsDemo from '../../themes/vows/basic/demo.js';
import {sampleWedding} from './editions/shared-demo.js';
import {drafts as heritageEditions} from './editions/heritage-catalog.js';
import twin from '../../themes/hai-mien/premium/theme.js';
import report from '../../themes/phong-su-cuoi/premium/theme.js';
import notice from '../../themes/tin-hy/basic/theme.js';
import {STANDARD_CATALOG as baseCatalog, STANDARD_THEMES as baseThemes, STANDARD_DEMOS as baseDemos} from './catalog.js';
import silver from '../../themes/den-trang-bac/basic/theme.js';
import film from '../../themes/cuon-phim-am-ban/premium/theme.js';
import canopy from '../../themes/tan-cay-chang-vang/premium/theme.js';
import magazine from '../../themes/tap-chi-an-pham/premium/theme.js';

export {createStandardTheme} from './catalog.js';

const ARCHIVED_STANDARD = new Set(['thiep-noi-vip', 'den-trang', 'cuon-phim', 'tiec-duoi-tan-cay']);
export const STANDARD_CATALOG=baseCatalog.filter(entry=>!ARCHIVED_STANDARD.has(entry.id));
export const STANDARD_THEMES=Object.fromEntries(Object.entries(baseThemes).filter(([id])=>!ARCHIVED_STANDARD.has(id)));
export const STANDARD_DEMOS=Object.fromEntries(Object.entries(baseDemos).filter(([id])=>!ARCHIVED_STANDARD.has(id)));

function release(theme,source,tagline,images){
  const {id,name,tier,topics}=theme;
  const demo={...baseDemos[source],slug:'demo-'+id,images};
  STANDARD_CATALOG.push({id,name,tier,layoutId:id,tagline,topic:{...topics[0],topics,demo}});
  STANDARD_THEMES[id]={...theme,tagline};
  STANDARD_DEMOS[id]=demo;
}
const still=name=>'/_e/standard-kit/assets/'+name+'.webp';
const sun=n=>'/_e/themes/gio-lanh/images/sunrise/anh'+n+'.jpg';
const beach=name=>'/_e/themes/bien-som/images/coast/'+name+'.webp';
function extended(id,details){
  const images=baseDemos[id].images;
  const [first,...rest]=images.album;
  return {...images,album:[...new Set([first, ...details, ...rest])].slice(0, 8)};
}
release(silver,'den-trang','Ảnh cưới trên giấy sáng. Vuốt xem album và chạm để xem ảnh lớn.',
  extended('den-trang',['sail','walk','dinner'].map(beach)));
release(film,'cuon-phim','Lướt dải phim cưới và chọn bức ảnh khép lại lời cảm ơn.',
  extended('cuon-phim',['sail','walk','dinner'].map(beach)));
release(canopy,'tiec-duoi-tan-cay','Từ vòm lá ban ngày đến ánh đèn ấm bên bàn tiệc.',
  extended('tiec-duoi-tan-cay',[sun(7),still('table'),sun(8)]));
release(magazine,'tap-chi-cuoi','Chân dung đôi, mục lục và những trang ảnh cưới có chú thích riêng.',{
  hero:sun(1),preview:sun(1),bride:sun(5),groom:sun(4),thanks:sun(6),
  album:[sun(3),still('table'),still('tea'),still('street'),sun(7),sun(8),sun(2),still('gate')]
});

for(const [theme,tagline] of [
  [twin,'Hai nơi đón khách, mỗi buổi có lịch riêng và một lời hồi âm chung.'],
  [report,'Chia album theo từng chương, xem ảnh toàn cảnh và từng khoảnh khắc nhỏ.'],
  [notice,'Tờ báo hỷ gửi người thân, có ảnh gia đình và sổ lời chúc.'],
]){
  const {id}=theme;
  const demo={...baseDemos['lich-ban'],events:baseDemos['lich-ban'].events.map(e=>({...e}))};
  const pic=n=>'/_e/themes/'+(id!=='phong-su-cuoi'?'phong-thu/images/postcards':'gio-lanh/images/sunrise')+'/anh'+n+'.jpg';
  demo.slug='demo-'+id;
  demo.images={hero:pic(id==='hai-mien'?3:1),bride:pic(5),groom:pic(4),thanks:pic(6),
    album:id==='hai-mien'
      ?[1,2,7,8].map(pic).concat(['gate','tea','table','street'].map(still))
      :id==='tin-hy'
        ?[3,2,8,7].map(pic).concat(['gate','tea','table','street'].map(still))
        :[pic(3),pic(7),pic(8),pic(2),still('gate'),still('tea'),still('street'),still('linh-lan')]};
  if(id==='phong-su-cuoi'){
    demo.images.chapterStarts={0:'Ảnh đôi',4:'Không gian lễ cưới'};
    demo.images.interlude=still('table');
  }
  demo.events[0]={...demo.events[0],region:'Huế',familyRole:'bride',venue:'Nhà gái · Huế',address:'12 Nguyễn Du, thành phố Huế'};
  demo.events[1]={...demo.events[1],region:'Hà Nội',familyRole:'groom',venue:'Nhà trai · Hà Nội'};
  demo.guestGroups=[{id:'first',events:[0]},{id:'second',events:[1]}];
  if(id==='tin-hy'){
    demo.kind='bao-hy';
    demo.date='2026-10-18T09:00:00+07:00';
    demo.events=[{title:'Lễ thành hôn',date:demo.date,main:true}];
    demo.guestGroups=[];
  }
  demo.images.preview=demo.images.hero;
  release(theme,'lich-ban',tagline,demo.images);
  Object.assign(STANDARD_DEMOS[id],demo);
}

export function getStandardTheme(id){
  if(!Object.hasOwn(STANDARD_THEMES,id))throw new Error('Không tìm thấy mẫu '+id);
  return STANDARD_THEMES[id];
}

// Approved for creation. Existing Standard and legacy editions keep their IDs.
for(const {theme,demo} of heritageEditions){
 release(theme,'ao-dai','Lời mời hai họ, ảnh cưới và lịch lễ được thiết kế xuyên suốt.',demo.images);
 Object.assign(STANDARD_DEMOS[theme.id],demo);
}

release(vows,'lich-ban','Một số báo cưới dành cho bạn, từ bìa lật đến dấu độc giả.',vowsDemo.images);
Object.assign(STANDARD_DEMOS.vows,vowsDemo);

release(hiyori,'lich-ban','Cửa giấy, dấu son và một lời mời giữa vườn hoa.',{
 preview:'/_e/standard-kit/assets/garden-couple.webp',album:sampleWedding().images.album
});
Object.assign(STANDARD_DEMOS['hiyori-b'],{
 hiyoriDemo:true,music:'',accounts:[],guestGroups:[],date:'2027-03-20T17:30:00+07:00',
 groom:{short:'Minh',full:'Đỗ Hoàng Minh'},bride:{short:'An',full:'Lê Tú An'},
 events:[{title:'Đón khách',date:'2027-03-20T17:30:00+07:00',main:true,venue:'Khách sạn Meliá Hà Nội',address:'44 Lý Thường Kiệt, Hà Nội'}],
 story:[['2018.09','Lần đầu gặp nhau','Một buổi chiều ở câu lạc bộ nhiếp ảnh.'],['2019.04','Chuyến đi đầu tiên','Hai đứa cùng lên tàu đi Huế.'],['2022.03','Một góc nhà chung','Ban công nhỏ có thêm hai chậu hồng.'],['2025.06','Lời cầu hôn','Bên biển, An đã gật đầu.'],['2027.03','Ngày chúng mình cưới','Hẹn gặp bạn trong ngày vui.']].map(([date,title,text])=>({date,title,text})),
 privateNote:'Từ lần đầu gặp nhau năm ấy, chúng mình đã đi cùng nhau qua bao mùa hoa. Mong bạn sẽ đến chung vui trong ngày hai đứa nên duyên.',
 program:'18:00|Lễ thành hôn|Trao nhẫn\n18:30|Khai tiệc|Dùng bữa cùng hai gia đình\n19:30|Nâng ly|Lời chúc của bạn bè\n20:00|Điệu nhảy đầu tiên\n20:30|Chụp ảnh lưu niệm',
 tips:'Thực đơn|Hãy báo trước nếu bạn cần món chay.\nĐồ uống|Có nước trái cây và trà.\nGửi xe|Lối xuống hầm bên cạnh sảnh.\nChụp ảnh|Mời bạn chụp cùng chúng mình trước giờ lễ.',
 deadline:'Mong bạn hồi âm trước ngày 10 tháng 3.',
 dressCode:'Nếu muốn, bạn có thể chọn một trong bốn sắc màu dịu nhẹ của khu vườn mùa xuân.',dressColors:['#d8ada9','#aec0ac','#afc0d2','#dcc3a5']
});
import heritage from '../../themes/heritage/basic/theme.js';
const heritageSample = sampleWedding();
release(heritage,'lich-ban','Lời mời qua vòm cổng, lịch lễ trên nền ngọc bích.',{...heritageSample.images});
const reception = {
  program:'11:30 | Đón khách | Chụp hình cùng hai gia đình\n12:00 | Lễ thành hôn | Trao nhẫn và nâng ly\n12:15 | Khai tiệc | Dùng bữa cùng chúng mình',
  tips:'Đường đến sảnh | Từ sảnh chính, bạn đi theo bảng tên Minh Anh và Quang Huy.\nThực đơn | Nếu bạn ăn chay, hãy nhắn cho chúng mình khi hồi âm nhé.',
  deadline:'Mong bạn hồi âm trước ngày 10 tháng 4 năm 2027.',
};
Object.assign(STANDARD_DEMOS.heritage,{
  ...reception, music:'', guestGroups:[], accounts:[], events:heritageSample.events, date:heritageSample.date,
  privateNote:'Từ buổi chiều ngồi chung một chiếc bàn bên cửa sổ đến ngày cùng nhau dựng một mái nhà, chúng mình đã đi qua nhiều mùa vui. Trong ngày cưới, chúng mình mong được ngồi lại cùng những người thân thương nhất.',
  story:heritageSample.story,
});

import stitch from '../../themes/stitch/basic/theme.js';
const stitchSample = sampleWedding();
release(stitch,'lich-ban','Mở đường chỉ son, theo từng chiếc cúc đến ngày chung đôi.',{...stitchSample.images,captions:['Lối ra biển','Nắng trên vai','Người đứng đợi','Cánh buồm xa','Dưới những dây đèn','Chiều bên hồ','Góc cửa sổ','Khi mặt trời lặn']});
Object.assign(STANDARD_DEMOS.stitch,{
  ...reception, music:'', guestGroups:[], accounts:[], events:stitchSample.events, date:stitchSample.date, story:stitchSample.story,
  privateNote:'Đến sớm một chút nhé. Chúng mình muốn có một tấm ảnh cùng bạn trước khi vào tiệc.',
  dressCode:'Nếu thích, bạn có thể chọn một màu trong hộp chỉ của chúng mình.',
  dressColors:['#963326','#d39885','#eadcc4','#526853'],
});

import exhibit from '../../themes/exhibit/basic/theme.js';
const exhibitSample = sampleWedding();
release(exhibit,'lich-ban',exhibit.tagline,{
  ...exhibitSample.images,
  captions:['','','','','Lối ra biển','Nắng trên vai','Người đứng đợi','Cánh buồm xa','Dưới những dây đèn','Chiều bên hồ','Góc cửa sổ','Khi mặt trời lặn'],
  album:[...[1,2,4,5].map(n=>`/_e/themes/gio-lanh/images/sunrise/anh${n}.jpg`),...exhibitSample.images.album],
});
Object.assign(STANDARD_DEMOS.exhibit,{
  music:'',guestGroups:[{id:'le',events:[0]},{id:'tiec',events:[1]}],accounts:[],
  tips:'Gửi xe | Bạn nhớ giữ vé xe để tiện lấy xe sau buổi tiệc.\nĐón khách | Nếu tới sớm, mời bạn ghé bàn đón khách chụp một tấm ảnh cùng chúng mình.',
  privateNote:'Sau này, khi giở lại những tấm ảnh của ngày cưới, điều chúng mình mong nhất là thấy bạn cũng đang cười trong đó. Cảm ơn bạn đã dành một ngày cho hai đứa.',
  paperInvite:true,deadline:'Mong nhận hồi âm trước ngày 10 tháng 4 năm 2027.',
  events:exhibitSample.events,date:exhibitSample.date,story:exhibitSample.story,
});

import botanicalTheme from '../../themes/botanical-pressed-wildflower/basic/theme.js';
import wildStems from '../../themes/wild-stems/basic/theme.js';
import wisteria from '../../themes/wisteria-canopy/basic/theme.js';
for (const botanical of [botanicalTheme,wildStems,wisteria]) {
const botanicalSample = sampleWedding();
release(botanical,'lich-ban',botanical.tagline,{...botanicalSample.images});
Object.assign(STANDARD_DEMOS[botanical.id],{
  music:'',guestGroups:[{id:'le',events:[0]},{id:'tiec',events:[1]}],accounts:[],
  stays:'Ở gần nơi tổ chức | Nếu muốn về phòng sau tiệc chỉ vài phút đi bộ, bạn có thể chọn chỗ nghỉ quanh phố Lý Thường Kiệt.\nỞ gần hồ Hoàn Kiếm | Phù hợp nếu bạn ở lại Hà Nội thêm một ngày để dạo phố.\nĐi cùng gia đình | Khi đặt phòng, bạn nhớ hỏi trước về giường phụ và giờ nhận phòng.',
  travel:'Đường đến buổi tiệc | Hãy chọn đúng địa chỉ của buổi lễ bạn tham dự ở phần lịch cưới.\nNếu đi ô tô | Bạn có thể hỏi lễ tân về chỗ gửi xe khi đến sảnh.',
  events:botanicalSample.events,date:botanicalSample.date,story:[],
});
}

import starlit from '../../themes/starlit/basic/theme.js';
const starlitSample = sampleWedding();
release(starlit,'lich-ban',starlit.tagline,{...starlitSample.images});
Object.assign(STANDARD_DEMOS.starlit,{
  music:'',guestGroups:[{id:'le',events:[0]},{id:'tiec',events:[1]}],accounts:[],
  program:'17:30 | Đón khách | Chụp ảnh lưu niệm dưới ánh đèn\n18:30 | Lễ thành hôn | Trao nhẫn và nâng ly\n19:00 | Khai tiệc | Chung vui cùng hai gia đình',
  tips:'Gửi xe | Bạn vui lòng giữ vé xe tại sảnh đón tiếp.\nThời tiết | Tiệc tối có không gian mở, bạn có thể mang thêm áo khoác mỏng.',
  privateNote:'Cảm ơn bạn đã dành buổi tối quý giá đến chung vui cùng chúng mình. Giữa bầu trời đêm rộng lớn, sự hiện diện của bạn là ngôi sao sáng nhất.',
  paperInvite:true,deadline:'Mong nhận hồi âm trước ngày 10 tháng 4 năm 2027.',
  events:starlitSample.events,date:starlitSample.date,story:starlitSample.story,
});
