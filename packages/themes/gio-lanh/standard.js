import premium from './theme.js';

// Đưa giờ hẹn lên ngay sau lời mời, trước chân dung và album.
const scenes = premium.scenes.filter(scene => scene.id !== 'thoi-gian');
const invitation = scenes.findIndex(scene => scene.id === 'loi-moi');
scenes.splice(invitation + 1, 0, premium.scenes.find(scene => scene.id === 'thoi-gian'));

export default {
  ...premium,
  baseTheme: premium.id,
  id: 'gio-lanh-standard',
  name: 'Giờ Lành · Standard',
  tier: 'basic',
  tagline: 'Thiệp giấy sáng màu với lịch hẹn ngay sau lời mời và đồng hồ chọn lễ.',
  scenes,
};
