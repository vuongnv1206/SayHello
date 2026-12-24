import {STANDARD_DEMOS} from '../catalog.js';
const coast = id => '/_e/themes/bien-som/images/coast/'+id+'.webp';
export default {
  ...STANDARD_DEMOS['lich-ban'],vowsDemo:true,slug:'demo-vows',music:'',
  bride:{short:'Minh Anh',full:'Nguyễn Minh Anh'},
  groom:{short:'Quang Huy',full:'Trần Quang Huy'},order:'bride-first',
  date:'2027-04-18T11:30:00+07:00',
  events:[
    {title:'Lễ thành hôn',date:'2027-04-18T09:00:00+07:00',venue:'Tư gia nhà trai',address:'18 Phan Đình Phùng, Hà Nội'},
    {title:'Tiệc cưới',main:true,date:'2027-04-18T11:30:00+07:00',venue:'Khách sạn Meliá Hà Nội',address:'44 Lý Thường Kiệt, Hà Nội'}
  ],
  images:{hero:coast('hero'),thanks:coast('thanks'),preview:coast('hero'),
    album:[...['walk','bride','groom','sail','dinner'].map(coast),...['3','7','6'].map(n=>'/_e/themes/gio-lanh/images/sunrise/anh'+n+'.jpg')]},
  // Fictional editorial copy supplied by the demo only.
  story:[
    {date:'2018.04',title:'Một chỗ ngồi cạnh cửa',text:'Quán cà phê chiều ấy chỉ còn một bàn trống. Chúng mình ngồi chung, rồi ở lại đến khi phố lên đèn.'},
    {date:'2020.07',title:'Chuyến đi đầu tiên',text:'Hai đứa dậy từ bốn giờ sáng để kịp ngắm bình minh. Trời đầy mây, nhưng ảnh chụp hôm ấy vẫn được giữ đến bây giờ.'},
    {date:'2024.10',title:'Căn bếp nhỏ',text:'Món đầu tiên chúng mình cùng nấu là một nồi canh chua. Hôm sau cả hai đều xin mẹ công thức.'},
    {date:'2026.06',title:'Lời hẹn bên biển',text:'Cũng trên bãi cát năm nào, chúng mình hẹn nhau một ngày có mặt cả hai gia đình.'}
  ],
  dressColors:['#8A9A7B','#F0E9DC','#C8B89A','#5F6B52'],dressCode:'Nếu bạn thích, hãy chọn một trong những gam màu thiên nhiên.',
  privateNote:'Hôm ấy, nhớ chụp cùng chúng mình một tấm ảnh nhé. Hẹn gặp bạn ở bàn đón khách!'
};
