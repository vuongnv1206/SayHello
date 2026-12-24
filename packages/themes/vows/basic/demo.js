import {STANDARD_DEMOS} from '../../../standard-kit/src/catalog.js';
import {sampleWedding} from '../../../standard-kit/src/editions/shared-demo.js';
const sample=sampleWedding();
export default {
  ...STANDARD_DEMOS['lich-ban'],vowsDemo:true,slug:'demo-vows',music:'',
  bride:{short:'Minh Anh',full:'Nguyễn Minh Anh'},
  groom:{short:'Quang Huy',full:'Trần Quang Huy'},order:'bride-first',
  ...sample,
  story:sample.story.map((row,i)=>({...row,photo:[9,0,10,11][i]})),
  images:{...sample.images,album:[
    ...sample.images.album.slice(0,5),
    ...[3,7,6,1,4,8].map(i=>`/_e/themes/gio-lanh/images/sunrise/anh${i}.jpg`)
  ]},
  deadline:'Mong bạn hồi âm trước ngày 10 tháng 4 năm 2027.',
  paperInvite:true,
  tips:'Đón khách | Bạn ghé bàn đón khách trước giờ tiệc 15 phút để tìm chỗ ngồi nhé.\nGửi xe | Khi tới khách sạn, bạn hỏi lễ tân lối xuống hầm xe.',
  program:'11:45 | Nâng ly chúc mừng\n12:00 | Dùng tiệc',
  dressColors:[],dressCode:'',
  privateNote:'Hôm ấy, nhớ chụp cùng chúng mình một tấm ảnh nhé. Hẹn gặp bạn ở bàn đón khách!'
};
