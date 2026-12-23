import hong from './hong-thiep-premium.js';
import trau from './trau-cau.js';
import ao from './ao-dai-premium.js';
import {STANDARD_DEMOS} from '../catalog.js';
export const drafts=[hong,trau,ao].map(theme=>{
 const pic=n=>'/_e/themes/gio-lanh/images/sunrise/anh'+n+'.jpg';
 const demo={...STANDARD_DEMOS['ao-dai'],slug:'demo-'+theme.id,accounts:[{who:'Cô dâu',bank:'Vietcombank',bankCode:'VCB',number:'0000000000',name:'NGUYEN MINH ANH'},{who:'Chú rể',bank:'Techcombank',bankCode:'TCB',number:'0000000000',name:'TRAN QUANG HUY'}],images:{preview:pic(1),hero:pic(1),bride:pic(5),groom:pic(4),thanks:pic(6),album:[3,7,8,2,1,4,5,6].map(pic)}};
 return {id:theme.id,theme,demo};
});
