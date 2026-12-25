import {paperInvitation} from '../../../standard-kit/src/paper-invitation.js';
import {wildflower} from './art.js';
export {photographs} from '../../../standard-kit/src/paper-invitation.js';

export default paperInvitation({
  id:'botanical-pressed-wildflower',name:'Hoa Đồng Nội',art:wildflower,
  tagline:'Một cành hoa mảnh, một lời mời trên giấy kem.',
  topics:[{id:'sage',name:'Giấy Kem · Lá Xám',themeColor:'#f4f0e5',swatch:['#f4f0e5','#66745c','#414638']}],
  fx:{
    ambient:{shape:'canh',colors:['#ebe6d8','#c6cec0','#9aa68f'],count:10,size:.78},
    photoReveal:'curtain',
    scratchNote:true,
    closingRitual:{kind:'seal',label:'Đóng dấu lá ép',hint:'Nhấn giữ để in dấu hoa ép lưu niệm',done:'Dấu hoa ép đã lưu lại trên trang thiệp của bạn.',duration:650},
  },
});
