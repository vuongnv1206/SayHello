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
const garden=name=>'/_e/themes/dao-xuan/images/'+name+'.webp';
const beach=name=>'/_e/themes/bien-som/images/coast/'+name+'.webp';
function extended(id,details){
  const images=baseDemos[id].images;
  const [first,...rest]=images.album;
  return {...images,album:[first,...details,...rest]};
}
release(silver,'den-trang','Ảnh cưới trên giấy sáng. Vuốt xem album và chạm để xem ảnh lớn.',
  extended('den-trang',['sail','walk','dinner'].map(beach)));
release(film,'cuon-phim','Lướt dải phim cưới và chọn bức ảnh khép lại lời cảm ơn.',
  extended('cuon-phim',['sail','walk','dinner'].map(beach)));
release(canopy,'tiec-duoi-tan-cay','Từ vòm lá ban ngày đến ánh đèn ấm bên bàn tiệc.',
  extended('tiec-duoi-tan-cay',[sun(7),still('table'),sun(8)]));
release(magazine,'tap-chi-cuoi','Chân dung đôi, mục lục và những trang ảnh cưới có chú thích riêng.',{
  hero:sun(1),preview:sun(1),bride:sun(5),groom:sun(4),thanks:sun(6),
  album:[sun(3),still('table'),garden('still'),still('street'),sun(7),sun(8),sun(2)]
});

export function getStandardTheme(id){
  if(!Object.hasOwn(STANDARD_THEMES,id))throw new Error('Không tìm thấy mẫu '+id);
  return STANDARD_THEMES[id];
}
