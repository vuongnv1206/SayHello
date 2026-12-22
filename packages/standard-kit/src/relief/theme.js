import { createStandardTheme, STANDARD_CATALOG } from '../catalog.js';

const original = STANDARD_CATALOG.find(entry => entry.id === 'thiep-noi-vip');
export default createStandardTheme({
  ...original, id: 'thiep-noi-anh-vip', layoutId: 'relief',
  name: 'Thiệp Nổi · Ảnh đôi',
  tagline: 'Hai cánh giấy mở ra, dựng ảnh đôi ngay trên trang thư mời.',
});
