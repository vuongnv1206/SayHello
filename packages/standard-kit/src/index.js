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
const floralDemos = {
  'botanical-pressed-wildflower': {
    story: [
      ['2019.05', 'Buổi chiều ở thư viện', 'Hai đứa cùng mượn một cuốn sách thực vật học, rồi ngồi đọc đến tận lúc trời ngả vàng.'],
      ['2021.02', 'Tấm bưu thiếp hoa ép', 'Mùa xuân năm ấy, giữa trang sách gửi từ Đà Lạt có một nhành hoa nhỏ còn nguyên hương giấy.'],
      ['2024.08', 'Góc ban công đầu tiên', 'Vài chậu hương thảo, bình gốm trắng và những buổi sáng bình yên cuối tuần.'],
      ['2027.04', 'Về chung một nhà', 'Chúng mình chọn sắc lá xanh xám và giấy kem giản dị cho ngày mời bạn tới chung vui.'],
    ].map(([date,title,text])=>({date,title,text})),
    program: '10:30 | Đón khách | Trà hoa và chụp hình lưu niệm\n11:30 | Lễ thành hôn | Trao nhẫn trước hai gia đình\n12:00 | Tiệc thân mật | Dùng bữa và nâng ly chúc mừng\n13:30 | Gửi lời chúc | Lưu lại chữ ký trên sổ hoa ép',
    tips: 'Trang phục | Bạn có thể chọn các gam màu nhẹ nhàng, gần với giấy kem và xanh lá xám.\nThực đơn | Vui lòng nhắn trước khi hồi âm nếu bạn dùng thực đơn chay.\nGửi xe | Bãi đỗ xe rộng ngay phía sau sảnh chính.',
    dressCode: 'Gợi ý bảng màu đồng điệu với thiệp hoa đồng nội.',
    dressColors: ['#f4f0e5', '#9aa68f', '#66745c', '#414638'],
    privateNote: 'Những điều giản dị nhất thường ở lại lâu nhất. Cảm ơn bạn đã là một phần thật đẹp trong chặng đường chúng mình đã đi qua.',
    deadline: 'Mong nhận hồi âm của bạn trước ngày 10 tháng 4 năm 2027.',
    stays: 'Khu vực gần nhà hát | Tiện đi bộ đến sảnh tiệc trong 5 phút và nhiều quán cà phê sáng.\nGần hồ Hoàn Kiếm | Phù hợp nếu bạn muốn dạo phố cùng gia đình dịp cuối tuần.\nHomestay vườn cây | Không gian yên tĩnh cho nhóm bạn thân đi cùng nhau.',
    travel: 'Từ trung tâm thành phố | Đi theo chỉ dẫn bản đồ ở từng buổi lễ để đến đúng sảnh.\nĐi xe riêng | Có nhân viên đón và hướng dẫn gửi xe ngay trước cổng.',
  },
  'wild-stems': {
    story: [
      ['2018.10', 'Mùa hoa cỏ ven đường', 'Chuyến đi xe máy ngoại thành vô tình dừng lại bên một triền đồi đầy hoa dại tím nhạt.'],
      ['2020.12', 'Chiếc bình gốm nhỏ', 'Bó hoa dại cắm vội trong chiếc lọ thủy tinh cũ thành thói quen mỗi cuối tuần của hai đứa.'],
      ['2023.06', 'Lời hẹn dưới hiên', 'Một bữa tối tự nấu bên bàn vải lanh mộc mạc, ánh nến dịu và câu nói đồng ý.'],
      ['2027.04', 'Ngày hái hoa chung đôi', 'Mời bạn đến dự buổi tiệc mộc mạc, tự nhiên như chính những nhành hoa dại quanh mép giấy.'],
    ].map(([date,title,text])=>({date,title,text})),
    program: '17:00 | Đón khách | Nhạc acoustic và cocktail nhẹ ngoài sân\n18:00 | Nghi thức cưới | Đọc lời hẹn ước giữa vòng tay người thân\n18:30 | Khai tiệc tối | Bàn dài ánh nến và trò chuyện thân mật\n20:30 | Cắt bánh & chụp hình | Lưu lại những khung hình tự nhiên nhất',
    tips: 'Không gian tiệc | Tiệc có phần sân vườn ngoài trời, giày đế thấp sẽ dễ di chuyển hơn.\nThời tiết | Buổi tối có gió nhẹ, bạn có thể mang thêm khăn choàng hoặc áo khoác mỏng.\nTrẻ nhỏ | Hai gia đình luôn chào đón các bé đến chung vui.',
    dressCode: 'Tông vải lanh ấm áp hoặc sắc tím – hồng đất nhẹ từ bó hoa dại.',
    dressColors: ['#eeebdf', '#cb9187', '#89749b', '#626c44'],
    privateNote: 'Chúng mình không cần một buổi tiệc quá cầu kỳ, chỉ mong bàn tiệc có thật nhiều tiếng cười của những người mình thương quý.',
    deadline: 'Rất mong bạn xác nhận trước ngày 10 tháng 4 năm 2027 để hai nhà chuẩn bị chu đáo.',
    stays: 'Gần sân vườn tiệc | Chỉ mất 7 phút đi taxi, phù hợp cho gia đình có người lớn tuổi.\nKhách sạn boutique trung tâm | Gần nhiều hàng ăn ngon để bạn khám phá thêm.\nĐi theo nhóm bạn | Có lựa chọn căn hộ 2–3 phòng ngủ rộng rãi.',
    travel: 'Hướng di chuyển | Mở bản đồ ngay dưới từng buổi lễ để xem cung đường nhanh nhất.\nHỗ trợ đón xe | Nếu về muộn, lễ tân luôn hỗ trợ gọi xe đưa tận nơi.',
  },
};
for (const botanical of [botanicalTheme,wildStems]) {
  const botanicalSample = sampleWedding();
  release(botanical,'lich-ban',botanical.tagline,{...botanicalSample.images});
  Object.assign(STANDARD_DEMOS[botanical.id],{
    music:'',guestGroups:[{id:'le',events:[0]},{id:'tiec',events:[1]}],accounts:[],
    events:botanicalSample.events,date:botanicalSample.date,
    ...floralDemos[botanical.id],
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

import chinese from '../../themes/xitie-chinese/basic/theme.js';
release(chinese,'lich-ban',chinese.tagline,sampleWedding().images);
Object.assign(STANDARD_DEMOS['xitie-chinese'],sampleWedding(),{music:'',accounts:[],guestGroups:[]});

import winter from '../../themes/hiyori-winter/basic/theme.js';
release(winter,'lich-ban',winter.tagline,sampleWedding().images);
Object.assign(STANDARD_DEMOS['hiyori-winter'],sampleWedding(),{music:'',accounts:[],guestGroups:[]});

import hiyoriA from '../../themes/hiyori-a/basic/theme.js';
import lanna from '../../themes/lanna/basic/theme.js';
import jardim from '../../themes/jardim/basic/theme.js';
import korean from '../../themes/korean/basic/theme.js';
import gamSon from '../../themes/gam-son/basic/theme.js';
import herbier from '../../themes/herbier/basic/theme.js';
import goodDay from '../../themes/a-good-day/basic/theme.js';
import papercloud from '../../themes/papercloud/basic/theme.js';
import kappan from '../../themes/kappan/basic/theme.js';
import omniweb from '../../themes/omniweb/basic/theme.js';
import alwaysus from '../../themes/alwaysus/basic/theme.js';
import ecardgarden from '../../themes/ecardgarden/basic/theme.js';
import everafter from '../../themes/everafter/basic/theme.js';
import chiHong from '../../themes/chi-hong/basic/theme.js';
import mocBan from '../../themes/moc-ban/basic/theme.js';
import saoRoi from '../../themes/sao-roi/basic/theme.js';
import trangNon from '../../themes/trang-non/basic/theme.js';
import butNghien from '../../themes/but-nghien/basic/theme.js';
for(const [theme,hero,thanks] of [
  [herbier,beach('hero'),beach('thanks')],
  [goodDay,beach('hero'),beach('thanks')],
  [papercloud,still('thanks'),still('hero')],
  [kappan,sun(3),sun(1)],
  [omniweb,still('hero'),still('thanks')],
  [alwaysus,beach('hero'),still('garden-couple')],
  [ecardgarden,still('garden-couple'),still('thanks')],
  [everafter,still('hero'),still('thanks')],
  [chiHong,sun(3),sun(1)],
  [mocBan,still('hero'),still('thanks')],
  [saoRoi,sun(1),sun(3)],
  [trangNon,still('thanks'),still('hero')],
  [butNghien,sun(3),sun(1)],
  [gamSon,still('hero'),still('thanks')],
  [hiyoriA,still('thanks'),still('hero')],
  [lanna,sun(3),sun(1)],
  [jardim,beach('hero'),beach('thanks')],
  [korean,beach('hero'),beach('thanks')],
]){
  const sample=sampleWedding();
  const album=sample.images.album.map(src=>src===hero?sample.images.hero:src);
  sample.images={hero,preview:hero,thanks,album};
  if(theme.id==='everafter'){
    sample.images={...sample.images,bride:beach('bride'),groom:beach('groom'),venue:still('table'),
      album:[still('garden-couple'),still('gate'),still('street'),still('tea'),sun(2),sun(6),sun(7),sun(8)]};
    sample.program='09:00 | Lễ gia tiên\n10:00 | Gặp mặt hai gia đình\n11:00 | Đón khách\n11:30 | Khai tiệc';
    sample.dressColors=['#f2c5c6','#f7e7ca','#ebc7be','#fadade'];
    sample.dressCode='Mời bạn chọn những gam màu dịu nhẹ cho ngày chung vui.';
  }
  if(theme.id==='ecardgarden'){
    sample.images={...sample.images,bride:beach('bride'),groom:beach('groom'),
      album:[still('hero'),still('gate'),still('tea'),still('street'),still('table'),sun(2),sun(6),sun(7),sun(8)]};
    sample.program='09:00 | Lễ gia tiên\n10:00 | Gặp mặt hai gia đình\n11:00 | Đón khách\n11:30 | Khai tiệc\n12:00 | Nâng ly\n13:00 | Chụp ảnh lưu niệm';
    sample.dressColors=['#788697','#acc9da','#96bc93','#338557','#305251'];
    sample.dressCode='Nếu thích, bạn có thể chọn một trong những màu dưới đây.';
  }
  if(['ecardgarden','everafter'].includes(theme.id)){
    Object.assign(sample.images,{storyPhoto:beach('dinner'),storyPhoto2:beach('sail'),storyPhoto3:beach('hero'),storyPhoto4:beach('walk')});
  }
  if(theme.id==='omniweb')sample.images={...sample.images,bride:still('bride'),groom:still('groom')};
  if(['gam-son','but-nghien','trang-non','sao-roi','moc-ban','chi-hong'].includes(theme.id)){
    const scroll=['but-nghien','sao-roi','chi-hong'].includes(theme.id);
    sample.images={...sample.images,bride:scroll?sun(5):still('bride'),groom:scroll?sun(4):still('groom'),
      album:[still('gate'),still('street'),still('tea'),still('table'),sun(2),sun(6),sun(7),sun(8)]};
    sample.program='09:00 | Lễ gia tiên\n11:00 | Đón khách\n11:30 | Khai tiệc\n13:00 | Chụp ảnh cùng hai gia đình';
    sample.tips='Tìm đường đến tiệc thế nào? | Bạn chọn Chỉ đường ở phần Lịch cưới để mở bản đồ.\nMình đi cùng người thân được không? | Khi hồi âm, bạn cho chúng mình biết tổng số khách để hai nhà chuẩn bị nhé.';
  }
  if(theme.id==='a-good-day'||theme.id==='alwaysus'){
    sample.images={...sample.images,bride:beach('bride'),groom:beach('groom'),
      album:[beach('walk'),beach('sail'),beach('dinner'),sun(6),sun(7),sun(8),still('garden-couple'),still('tea')]};
    sample.program='09:00 | Đón khách và chụp ảnh\n09:30 | Lễ thành hôn\n11:00 | Gặp mặt hai gia đình\n11:30 | Khai tiệc';
    if(theme.id==='alwaysus'){
      sample.images.storyPhoto=beach('thanks');
      sample.images.album[6]=still('table');
    }
    sample.story=[];
  }
  if(theme.id==='korean'){
    sample.images.photoNotes=['Lúc này bọn mình vẫn còn đi chân trần.','Gió thổi tung cả bó hoa trên tay.','Anh cứ đứng thế đến lúc em gọi.','Thuyền qua đúng lúc máy ảnh bấm.','Cả bàn ngồi nghe sóng đến tận khuya.','Nắng vừa kịp lọt qua tán cây.','Mình đi thật chậm, chẳng ai giục.','Chỉ còn hai đứa và tiếng sóng.'];
    sample.images.captions=['Đi dọc bờ biển','Gió vén tóc em','Đứng chờ em một chút','Cánh buồm phía xa','Bữa tối bên bờ cát','Nắng cuối chiều','Mình về cùng nhau','Khép lại một ngày'];
    sample.images.album=[beach('walk'),beach('bride'),beach('groom'),beach('sail'),beach('dinner'),sun(7),sun(8),sun(6)];
    sample.story=[
      {date:'2018.04',title:'Trận cầu đầu tiên',text:'Anh giao cầu, em đỡ hụt. Cả sân đã về hết mà hai đứa vẫn ở lại tập thêm một chút.'},
      {date:'2020.07',title:'Chiếc xe cũ',text:'Xe hỏng ngay ngày đầu đi biển. Chờ bác sửa xe, hai đứa ngồi bên đường ăn hết nửa quả dưa.'},
      {date:'2023.05',title:'Ô cửa đầy nắng',text:'Ngày dọn về nhà mới, mình treo bóng bay ngoài ban công. Gió kéo cả chùm sang nhà bên.'},
      {date:'2026.06',title:'Bó hoa trên sân',text:'Anh mang hoa về sân cầu năm ấy. Em vẫn đỡ hụt quả đầu tiên, nhưng lần này đã kịp nói đồng ý.'}
    ];
    sample.dressCode='Nếu thích, bạn có thể chọn màu áo theo những sắc trời, nắng và mây của buổi tiệc.';
    sample.dressColors=['#577dac','#f8f6f0','#e7ae61','#a6c3d8'];
    sample.tips='Đón khách | Mời bạn đến sớm 15 phút để cùng chụp ảnh.\nGửi xe | Có chỗ gửi xe tại sảnh chính.';
    sample.deadline='Mong bạn hồi âm trước ngày 10 tháng 4.';
    sample.privateNote='Hôm ấy, nhớ tìm chúng mình giữa đám đông nhé.\n\nCó rất nhiều điều muốn kể, nhưng điều đầu tiên vẫn là cảm ơn bạn đã có mặt trong những năm tháng ấy.\n\nHẹn nhau một tấm ảnh thật vui!';
  }
  if(theme.id==='jardim')sample.deadline='Hồi âm trước 10 tháng 4';
  if(theme.id==='lanna'){
    sample.images={...sample.images,bride:sun(5),groom:sun(4),storyPhoto:sun(6),venue:sun(2),
      album:[still('thanks'),still('gate'),still('tea'),still('hero'),still('street'),still('table'),sun(7),sun(8),still('garden-couple')]};
    sample.story=[{text:'Chúng mình gặp nhau trong một quán cà phê nhỏ vào chiều mưa. Từ lời hẹn gặp lại hôm ấy, hai đứa đã đi qua bao mùa nắng, để hôm nay cùng nhau về một nhà.'}];
    sample.program='09:00 | Lễ thành hôn | Tư gia nhà trai\n11:00 | Đón khách | Sảnh tiệc\n11:30 | Khai tiệc | Cùng nâng ly chúc mừng\n13:00 | Chụp ảnh | Cùng bạn bè và hai gia đình';
    sample.dressCode='Nếu bạn muốn chọn màu áo cùng tông với tiệc cưới, chúng mình gợi ý những sắc nâu, đất nung và kem.';
    sample.dressColors=['#ce8a44','#884518','#9f5231','#d2b58f'];
  }
  release(theme,'lich-ban',theme.tagline,sample.images);
  Object.assign(STANDARD_DEMOS[theme.id],sample,{music:'',accounts:[],guestGroups:[]});
}

Object.assign(STANDARD_DEMOS['hiyori-a'],{
  program:'08:30 | Đón gia đình\n09:00 | Lễ thành hôn\n11:00 | Đón khách\n11:30 | Khai tiệc\n12:30 | Chụp ảnh\n13:30 | Tiễn khách',
  dressCode:'Những sắc màu dịu nhẹ của mùa xuân',
  dressColors:['#F6C0D1','#FBE3A8','#BFE3CF','#C9DFF5'],
  tips:'Gửi xe | Theo biển hướng dẫn tại sảnh\nChụp ảnh | Cùng lưu lại khoảnh khắc đẹp\nThực đơn | Báo trước nếu bạn ăn chay\nĐi cùng | Ghi số khách khi hồi âm',
  deadline:'Mong bạn hồi âm trước 10.04.2027',
});
