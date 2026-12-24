import {drafts as heritageEditions} from './editions/heritage-catalog.js';
import twin from './editions/hai-mien.js';
import report from './editions/phong-su-cuoi.js';
import notice from './editions/tin-hy.js';
import {STANDARD_CATALOG as baseCatalog, STANDARD_THEMES as baseThemes, STANDARD_DEMOS as baseDemos} from './catalog.js';
import silver from './editions/den-trang-bac.js';
import film from './editions/cuon-phim-am-ban.js';
import canopy from './editions/tan-cay-chang-vang.js';
import magazine from './editions/tap-chi-an-pham.js';

export {createStandardTheme} from './catalog.js';

// Keep the original editions addressable for invitations already sent.
export const STANDARD_CATALOG=[...baseCatalog];
export const STANDARD_THEMES={...baseThemes};
export const STANDARD_DEMOS={...baseDemos};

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
