import { raw } from '@sayhello/engine';

const HOA_LA_MANH = raw(`<svg viewBox="0 0 120 40" fill="none" aria-hidden="true">
  <g stroke="currentColor" stroke-width="1.2" stroke-linecap="round">
    <path d="M10 20h34M76 20h34"/>
    <path d="M60 8c5 5 5 19 0 24-5-5-5-19 0-24Z"/>
    <path d="M48 20c5-5 19-5 24 0-5 5-19 5-24 0Z"/>
    <circle cx="60" cy="20" r="2.2" fill="currentColor"/>
  </g>
</svg>`);

const KHUNG_GOC = raw(`<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
  <path d="M8 54V16c0-4.4 3.6-8 8-8h38M16 54V22c0-3.3 2.7-6 6-6h32" stroke="currentColor" stroke-width="1.2"/>
</svg>`);

export const luaNgaTopic = {
  id: 'lua-nga',
  name: 'Lụa Ngà Studio',
  voice: 'trang-trong',
  themeColor: '#FBF7F0',
  fonts: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Be+Vietnam+Pro:wght@400;500;600&display=swap',
  ornament: HOA_LA_MANH,
  corner: KHUNG_GOC,
  ambientColors: {
    'lua-nga': ['#d4b27a', '#f3e5cc', '#b88b4a'],
    'xanh-da': ['#9eb7c4', '#dce6ec', '#4a6b7c'],
    'than-chi': ['#d9a86c', '#f4ede1', '#a87d44'],
  },
  topics: [
    {
      id: 'lua-nga',
      name: 'Kem Lụa Ngà',
      desc: 'Nền kem lụa ấm, chữ nâu trầm và nét nhũ vàng cổ điển.',
      swatch: ['#FBF7F0', '#9A6F32'],
      themeColor: '#FBF7F0',
      vars: {
        '--sh-bg': '#FBF7F0',
        '--sh-surface': '#FFFFFF',
        '--sh-panel': '#FFFFFF',
        '--sh-ink': '#261D17',
        '--sh-accent': '#8F6226',
        '--sh-accent-ink': '#FFFFFF',
        '--sh-foil': '#B88B4A',
        '--sh-soft': 'rgba(38, 29, 23, 0.12)',
        '--sh-font-display': "'Cormorant Garamond', Georgia, serif",
        '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
        '--sk-bg': '#FBF7F0',
        '--sk-alt': '#F3EBDD',
        '--sk-surface': '#FFFFFF',
        '--sk-ink': '#261D17',
        '--sk-muted': '#5B4D42',
        '--sk-accent': '#8F6226',
        '--sk-accent-ink': '#FFFFFF',
        '--sk-foil': '#B88B4A',
        '--sk-deep': '#2C221B',
        '--sk-deep-ink': '#FBF7F0',
      },
    },
    {
      id: 'xanh-da',
      name: 'Trắng Xanh Đá',
      desc: 'Trắng sứ thanh lịch phối xanh đá và xám mực dịu mắt.',
      swatch: ['#F6F8F9', '#2E5266'],
      themeColor: '#F6F8F9',
      vars: {
        '--sh-bg': '#F6F8F9',
        '--sh-surface': '#FFFFFF',
        '--sh-panel': '#FFFFFF',
        '--sh-ink': '#1B2830',
        '--sh-accent': '#2E5266',
        '--sh-accent-ink': '#FFFFFF',
        '--sh-foil': '#597D91',
        '--sh-soft': 'rgba(27, 40, 48, 0.12)',
        '--sh-font-display': "'Cormorant Garamond', Georgia, serif",
        '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
        '--sk-bg': '#F6F8F9',
        '--sk-alt': '#EBF0F3',
        '--sk-surface': '#FFFFFF',
        '--sk-ink': '#1B2830',
        '--sk-muted': '#465864',
        '--sk-accent': '#2E5266',
        '--sk-accent-ink': '#FFFFFF',
        '--sk-foil': '#597D91',
        '--sk-deep': '#1B2E3B',
        '--sk-deep-ink': '#F6F8F9',
      },
    },
    {
      id: 'than-chi',
      name: 'Than Chì Champagne',
      desc: 'Nền than chì sang trọng với chữ kem ngà và ánh vàng champagne.',
      swatch: ['#171513', '#D9A86C'],
      themeColor: '#171513',
      vars: {
        '--sh-bg': '#171513',
        '--sh-surface': '#221E1A',
        '--sh-panel': '#221E1A',
        '--sh-ink': '#F4EDE1',
        '--sh-accent': '#D9A86C',
        '--sh-accent-ink': '#1A140E',
        '--sh-foil': '#D9A86C',
        '--sh-soft': 'rgba(244, 237, 225, 0.14)',
        '--sh-font-display': "'Cormorant Garamond', Georgia, serif",
        '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
        '--sk-bg': '#171513',
        '--sk-alt': '#1F1B17',
        '--sk-surface': '#24201C',
        '--sk-ink': '#F4EDE1',
        '--sk-muted': '#C8BBA5',
        '--sk-accent': '#D9A86C',
        '--sk-accent-ink': '#1A140E',
        '--sk-foil': '#D9A86C',
        '--sk-deep': '#0F0D0C',
        '--sk-deep-ink': '#F4EDE1',
      },
    },
  ],
  demo: {
    slug: 'demo-lua-nga',
    groom: { short: 'Minh Khôi', full: 'Nguyễn Minh Khôi' },
    bride: { short: 'Thanh Hà', full: 'Trần Thanh Hà' },
    order: 'groom-first',
    city: 'Hà Nội',
    date: '2027-11-14T11:30:00+07:00',
    engagementEvent: {
      title: 'Lễ ăn hỏi',
      date: '2027-11-06T09:00:00+07:00',
      venue: 'Tư gia nhà gái',
      address: '28 Phan Đình Phùng, Ba Đình, Hà Nội',
      lunar: 'Nhằm ngày 17 tháng 10 năm Đinh Mùi',
    },
    families: [
      { side: 'Nhà trai', father: 'Nguyễn Văn Hải', mother: 'Lê Thu Hương', address: '15 Lý Thường Kiệt,\nHoàn Kiếm, Hà Nội' },
      { side: 'Nhà gái', father: 'Trần Quốc Hưng', mother: 'Phạm Ngọc Mai', address: '28 Phan Đình Phùng,\nBa Đình, Hà Nội' },
    ],
    events: [
      {
        title: 'Lễ ăn hỏi',
        date: '2027-11-06T09:00:00+07:00',
        venue: 'Tư gia nhà gái',
        address: '28 Phan Đình Phùng, Ba Đình, Hà Nội',
        lunar: 'Nhằm ngày 17 tháng 10 năm Đinh Mùi',
      },
      {
        title: 'Lễ thành hôn',
        date: '2027-11-14T09:30:00+07:00',
        venue: 'Tư gia nhà trai',
        address: '15 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội',
        lunar: 'Nhằm ngày 25 tháng 10 năm Đinh Mùi',
      },
      {
        title: 'Tiệc cưới',
        date: '2027-11-14T11:30:00+07:00',
        venue: 'Khách sạn Metropole',
        address: '15 Ngô Quyền, Hoàn Kiếm, Hà Nội',
        main: true,
        lunar: 'Nhằm ngày 25 tháng 10 năm Đinh Mùi',
      },
    ],
    images: {
          "hero": "/assets/anh-cuoi/giay-nga/giay-nga-hero.webp",
          "groom": "/assets/anh-cuoi/giay-nga/giay-nga-groom.webp",
          "bride": "/assets/anh-cuoi/giay-nga/giay-nga-bride.webp",
          "thanks": "/assets/anh-cuoi/giay-nga/giay-nga-thanks.webp",
          "preview": "/assets/anh-cuoi/giay-nga/giay-nga-hero.webp",
          "album": [
                "/assets/anh-cuoi/giay-nga/giay-nga-walk.webp",
                "/assets/anh-cuoi/giay-nga/giay-nga-embrace.webp",
                "/assets/anh-cuoi/giay-nga/giay-nga-close.webp",
                "/assets/anh-cuoi/giay-nga/giay-nga-hands.webp",
                "/assets/anh-cuoi/giay-nga/giay-nga-bouquet.webp"
          ]
    },
    accounts: [
      { who: 'Mừng cưới chú rể', bank: 'Vietcombank', bankCode: 'VCB', number: '0000000000', name: 'NGUYEN MINH KHOI' },
      { who: 'Mừng cưới cô dâu', bank: 'Techcombank', bankCode: 'TCB', number: '0000000000', name: 'TRAN THANH HA' },
    ],
    guestGroups: [
      { id: 'nha-trai', events: [0, 1], greeting: 'Trân trọng kính mời bạn tới chung vui cùng gia đình nhà trai.' },
      { id: 'nha-gai', events: [1], greeting: 'Trân trọng kính mời bạn tới dự tiệc cưới chung vui cùng gia đình nhà gái.' },
      { id: 'khong-co', events: [], note: 'Cảm ơn bạn đã luôn đồng hành và gửi lời chúc phúc cho hai chúng mình.' },
    ],
  },
};
