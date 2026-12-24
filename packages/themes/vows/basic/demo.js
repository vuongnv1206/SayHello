import {STANDARD_DEMOS} from '../../../standard-kit/src/catalog.js';
import {sampleWedding} from '../../../standard-kit/src/editions/shared-demo.js';
export default {
  ...STANDARD_DEMOS['lich-ban'],vowsDemo:true,slug:'demo-vows',music:'',
  bride:{short:'Minh Anh',full:'Nguyễn Minh Anh'},
  groom:{short:'Quang Huy',full:'Trần Quang Huy'},order:'bride-first',
  ...sampleWedding(),
  dressColors:['#8A9A7B','#F0E9DC','#C8B89A','#5F6B52'],dressCode:'Nếu bạn thích, hãy chọn một trong những gam màu thiên nhiên.',
  privateNote:'Hôm ấy, nhớ chụp cùng chúng mình một tấm ảnh nhé. Hẹn gặp bạn ở bàn đón khách!'
};
