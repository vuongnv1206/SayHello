import {
  defineTheme, html, br, plain, rsvpForm, wishForm, wishList, calendar, countdown,
  reveal, perform, ambient, hoverFx, dragOpen, burst, mapUrl, qrUrl, parts,
} from '@sayhello/engine';

const motDong = (s) => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
const gioCua = (iso) => {
  const p = parts(iso);
  return p && /T\d{2}:/.test(iso) ? (Number(p.mi) ? `${Number(p.h)}:${p.mi}` : `${Number(p.h)}:00`) : '';
};

function chiaAnh(ctx) {
  const rieng = (k) => (ctx.data.images?.[k] ? ctx.img(k) : '');
  const dung = new Set();
  const nhan = (s) => (s && !dung.has(s) ? (dung.add(s), s) : '');
  const hero = nhan(rieng('hero'));
  const groom = nhan(rieng('groom'));
  const bride = nhan(rieng('bride'));
  const thanks = nhan(rieng('thanks'));
  const pool = [...new Set(ctx.album || [])].filter((s) => !dung.has(s));
  return { hero: hero || pool[0] || '', groom: groom || pool[1] || hero || '', bride: bride || pool[2] || hero || '', thanks: thanks || pool[3] || hero || '', album: pool.length ? pool : (ctx.album || []) };
}

const chuDe = (id, name, desc, swatch, vars) => ({ id, name, desc, swatch, themeColor: swatch[0], vars });

export default defineTheme({
  id: 'chuyen-nhan-gui',
  name: 'Chuyện Tình Nhắn Gửi',
  version: '1.0.0',
  tier: 'basic',
  category: 'hien-dai',
  layout: { id: 'chat' },
  voice: 'than-mat',
  themeColor: '#eef7f4',
  fonts: 'https://fonts.googleapis.com/css2?family=Quicksand:wght@500;700&family=Be+Vietnam+Pro:wght@400;500;600&display=swap',
  tagline: 'Màn hình khoá tin nhắn mới: mở khoá để đọc cuộc trò chuyện ngày cưới qua bong bóng chat và ảnh đính kèm.',
  gateMs: 550,
  moment: { id: 'mo-khoa-tin-nhan', verb: 'unlock', verbLabel: 'Mở khoá tin nhắn hỷ sự', trigger: 'click', durationMs: 550, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', reducedFallback: 'instant-fade' },
  touch: { shape: 'tim', colors: ['#10b981', '#f43f5e', '#f59e0b'] },
  features: { when: 'required', where: 'required', rsvp: 'required', map: 'optional', album: 'optional', gift: 'optional', guestbook: 'optional', countdown: 'optional', story: 'off' },
  slots: { images: { hero: { aspect: '3:4', label: 'Ảnh đại diện cặp đôi' }, groom: { aspect: '3:4', label: 'Ảnh chú rể' }, bride: { aspect: '3:4', label: 'Ảnh cô dâu' }, thanks: { aspect: '4:3', label: 'Ảnh cảm ơn' }, album: { min: 0, ideal: 4, max: 12 } } },
  topics: [
    chuDe('mint-sang', 'Xanh Mint Sáng', 'Tươi trẻ, nhẹ nhàng với xanh bạc hà và bong bóng trắng.', ['#eef7f4', '#0d9488', '#134e4a'], {
      '--sh-bg': '#eef7f4', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#132a27',
      '--sh-accent': '#0d9488', '--sh-accent-ink': '#ffffff', '--sh-foil': '#f59e0b', '--sh-soft': 'rgba(13,148,136,.18)',
      '--cn-bg': '#eef7f4', '--cn-card': '#ffffff', '--cn-ink': '#132a27', '--cn-accent': '#0d9488', '--cn-muted': '#4b6b66',
    }),
    chuDe('tim-pastel', 'Tím Pastel Ngọt', 'Bong bóng chat tím oải hương dịu mắt và hồng đào.', ['#f6f3fc', '#7c3aed', '#2e1065'], {
      '--sh-bg': '#f6f3fc', '--sh-surface': '#ffffff', '--sh-panel': '#ffffff', '--sh-ink': '#261a3b',
      '--sh-accent': '#7c3aed', '--sh-accent-ink': '#ffffff', '--sh-foil': '#f472b6', '--sh-soft': 'rgba(124,58,237,.18)',
      '--cn-bg': '#f6f3fc', '--cn-card': '#ffffff', '--cn-ink': '#261a3b', '--cn-accent': '#7c3aed', '--cn-muted': '#645282',
    }),
    chuDe('dark-chat', 'Chế Độ Tối (Dark)', 'Giao diện chat ban đêm hiện đại với xanh dương neon.', ['#0f172a', '#38bdf8', '#f8fafc'], {
      '--sh-bg': '#0f172a', '--sh-surface': '#1e293b', '--sh-panel': '#1e293b', '--sh-ink': '#f8fafc',
      '--sh-accent': '#38bdf8', '--sh-accent-ink': '#0f172a', '--sh-foil': '#38bdf8', '--sh-soft': 'rgba(56,189,248,.22)',
      '--cn-bg': '#0f172a', '--cn-card': '#1e293b', '--cn-ink': '#f8fafc', '--cn-accent': '#38bdf8', '--cn-muted': '#94a3b8',
    }),
  ],
  defaults: { texts: { moiCuoi: 'TIN NHẮN MỚI · THIỆP CƯỚI', inviteKicker: 'Gửi tới', ceremony: 'Lễ thành hôn', giftLead: 'Sự góp mặt của bạn là tin nhắn vui nhất với tụi mình!' } },
  announce: { texts: { moiCuoi: 'Thiệp báo hỷ', inviteKicker: 'Báo tin vui tới' }, drop: ['thoi-gian', 'lich-ngay'] },
  engagement: { texts: { moiCuoi: 'Thiệp ăn hỏi', inviteKicker: 'Gửi tới', ceremony: 'Lễ ăn hỏi', cdDone: 'Hai họ đã trao lễ ăn hỏi' }, drop: [] },
  thankyou: { texts: { moiCuoi: 'Thiệp cảm ơn', inviteKicker: 'Trân trọng cảm ơn' }, drop: ['loi-moi', 'thoi-gian', 'lich-ngay'] },

  scenes: [
    {
      id: 'bia',
      label: 'Màn hình khoá',
      kind: 'gate',
      render(ctx) {
        const { texts: t, main, names: n } = ctx;
        const dp = parts(main?.date || ctx.date);
        return html`
          <div class="cn-bia" data-cn-bia>
            <div class="cn-lock-card">
              <p class="cn-lock-time">${dp ? `${dp.d}.${dp.mo}` : '24.10'}</p>
              <p class="cn-lock-date">${dp ? `${dp.weekday}, ${dp.d} tháng ${dp.mo} năm ${dp.y}` : ''}</p>
              <div class="cn-noti">
                <div class="cn-noti-top">
                  <span>💬 ${t.moiCuoi || 'TIN NHẮN MỚI'}</span>
                  <span>Bây giờ</span>
                </div>
                <strong>${n.first} &amp; ${n.second}</strong>
                <p>${t.inviteKicker || 'Gửi tới'} <b>${ctx.guest('bạn')}</b>: "Tụi mình sắp về chung một nhà rồi nè!"</p>
              </div>
              <button type="button" class="cn-nut" data-open>Mở khoá xem tin nhắn →</button>
            </div>
          </div>
        `;
      },
      mount(el, ctx) {
        const bia = el.querySelector('[data-cn-bia]');
        const btn = el.querySelector('[data-open]');
        dragOpen(ctx, bia, { handle: bia, direction: 'up', distance: 90 });
        btn?.addEventListener('click', () => {
          if (ctx.reduced) return ctx.open();
          bia.classList.add('mo');
          burst(ctx, innerWidth / 2, innerHeight * 0.5, { colors: ['#10b981', '#f43f5e', '#f59e0b'], count: 28, size: 8, spread: 190 });
          setTimeout(() => ctx.open(), 500);
        });
      },
    },
    {
      id: 'mo-man',
      label: 'Cuộc trò chuyện',
      provides: ['when', 'where'],
      render(ctx) {
        const { names: n, main, texts: t, city } = ctx;
        const dp = parts(main?.date || ctx.date);
        const gio = ctx.kind === 'cam-on' ? '' : gioCua(main?.date || ctx.date);
        const anh = chiaAnh(ctx);
        return html`
          <div class="cn-thread">
            <div class="cn-chat-bar">
              <div class="cn-avatar">${n.first[0]}${n.second[0]}</div>
              <div>
                <strong>${n.first} &amp; ${n.second}</strong>
                <small><i class="cn-dot"></i> Đang hoạt động</small>
              </div>
            </div>
            <div class="cn-bubbles">
              <div class="cn-bubble left cn-r">
                <small>${n.first}</small>
                <p>Chào <b>${ctx.guest('bạn')}</b>! Tụi mình có một tin cực vui muốn khoe nè.</p>
              </div>
              <div class="cn-bubble right cn-r">
                <small>${n.second}</small>
                <p>${t.ceremony || 'Lễ thành hôn'} của tụi mình sẽ diễn ra vào ${dp ? `${dp.weekday}, ${dp.d}/${dp.mo}/${dp.y}` : ''}${gio ? ` lúc ${gio}` : ''}!</p>
                ${main?.lunar ? html`<span class="cn-sub">${main.lunar}</span>` : ''}
                ${main?.venue || city ? html`<span class="cn-sub">Tại: ${[main?.venue, city].filter(Boolean).join(' · ')}</span>` : ''}
              </div>
              ${anh.hero ? html`
                <div class="cn-bubble left cn-media cn-r">
                  <img src="${anh.hero}" alt="${n.first} và ${n.second}" />
                </div>` : ''}
              <div class="cn-typing cn-r" aria-hidden="true"><i></i><i></i><i></i></div>
            </div>
          </div>
        `;
      },
      mount(_el, ctx) {
        ambient(ctx, { shape: 'tim', colors: ['#10b981', '#f43f5e', '#f59e0b'], count: 12, size: 0.85 });
        reveal(ctx, '.theme-chuyen-nhan-gui .sh-scene .cn-r', { step: 95 });
        perform(ctx, '.theme-chuyen-nhan-gui', { colors: ['#10b981', '#f43f5e', '#f59e0b'] });
        hoverFx(ctx, '.theme-chuyen-nhan-gui .sh-scene .cn-card', { tilt: 4 });
      },
    },
    {
      id: 'loi-moi',
      label: 'Hai gia đình',
      render(ctx) {
        const fams = ctx.families || [];
        return html`
          <div class="cn-sec">
            <p class="cn-kicker cn-r">HAI GIA ĐÌNH</p>
            <h2 class="cn-h2 cn-r">${ctx.announce ? 'Hai gia đình trân trọng báo tin' : (ctx.group?.greeting || 'Trân trọng báo tin')}</h2>
            ${ctx.group?.note ? html`<p class="cn-note cn-r">${ctx.group.note}</p>` : ''}
            <div class="cn-grid2">
              ${fams.slice(0, 2).map((f, i) => html`
                <article class="cn-card cn-r">
                  <p class="cn-kicker">${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</p>
                  ${f.father ? html`<p class="cn-ph">Ông <b>${f.father}</b></p>` : ''}
                  ${f.mother ? html`<p class="cn-ph">Bà <b>${f.mother}</b></p>` : ''}
                  ${f.address ? html`<p class="cn-dc">${br(f.address)}</p>` : ''}
                </article>`)}
            </div>
          </div>
        `;
      },
    },
    {
      id: 'hai-nguoi',
      label: 'Chú rể & Cô dâu',
      render(ctx) {
        const anh = chiaAnh(ctx);
        const ds = ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride'];
        return html`
          <div class="cn-sec">
            <p class="cn-kicker cn-r">CHỦ NHÂN BUỔI TIỆC</p>
            <h2 class="cn-h2 cn-r">${ds[0] === 'groom' ? 'Chú rể & Cô dâu' : 'Cô dâu & Chú rể'}</h2>
            <div class="cn-grid2">
              ${ds.map((vai) => {
                const p = ctx.data[vai] || {};
                const src = anh[vai];
                return html`
                  <figure class="cn-card cn-portrait cn-r">
                    ${src ? html`<div class="cn-p-img"><img src="${src}" alt="${p.full || p.short}" loading="lazy" /></div>` : ''}
                    <figcaption><span class="cn-kicker">${vai === 'groom' ? 'Chú rể' : 'Cô dâu'}</span><h3>${p.full || p.short}</h3></figcaption>
                  </figure>`;
              })}
            </div>
          </div>
        `;
      },
    },
    {
      id: 'thoi-gian',
      label: 'Sự kiện',
      provides: ['when', 'where', 'map'],
      render(ctx) {
        const { events, places, date, city } = ctx;
        const ds = events.length ? events : [{ title: 'Lễ thành hôn', date, venue: city }];
        const duong = (e) => places.find((p) => p.address && p.address === e.address)?.url || (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : '');
        return html`
          <div class="cn-sec">
            <p class="cn-kicker cn-r">LỊCH HẸN</p>
            <h2 class="cn-h2 cn-r">Sự kiện cưới</h2>
            <div class="cn-grid2">
              ${ds.map((e, i) => {
                const p = parts(e.date);
                const gio = ctx.kind === 'cam-on' ? '' : gioCua(e.date);
                const url = events.length ? duong(e) : '';
                return html`
                  <article class="cn-card cn-r" data-ev="${i}">
                    <p class="cn-kicker">${e.title}</p>
                    ${p ? html`<p class="cn-ngay-lon">${gio ? `${gio} · ` : ''}${p.weekday}, ${p.d}/${p.mo}/${p.y}</p>` : ''}
                    ${e.lunar ? html`<p class="cn-am">${e.lunar}</p>` : ''}
                    ${e.venue ? html`<p>${e.venue}</p>` : ''}
                    ${e.address ? html`<p class="cn-dc">${br(e.address)}</p>` : ''}
                    ${url ? html`<a class="cn-link" target="_blank" rel="noopener" href="${url}">Chỉ đường ↗</a>` : ''}
                  </article>`;
              })}
            </div>
          </div>
        `;
      },
    },
    {
      id: 'lich-ngay',
      label: 'Lịch & Đếm ngược',
      provides: ['countdown'],
      render(ctx) {
        return html`
          <div class="cn-sec">
            <p class="cn-kicker cn-r">ĐẾM NGƯỢC</p>
            <h2 class="cn-h2 cn-r">Lịch &amp; Đếm ngược</h2>
            <div class="cn-grid2">
              <div class="cn-card cn-r">${calendar(ctx)}</div>
              <div class="cn-card cn-r">${countdown(ctx, { done: ctx.texts.cdDone || 'Tụi mình đã về chung một nhà!' })}</div>
            </div>
          </div>
        `;
      },
    },
    {
      id: 'album',
      label: 'Ảnh đã gửi',
      provides: ['album'],
      when: (ctx) => chiaAnh(ctx).album.length > 0,
      render(ctx) {
        const pics = chiaAnh(ctx).album;
        return html`
          <div class="cn-sec">
            <p class="cn-kicker cn-r">ALBUM TRONG NHÓM</p>
            <h2 class="cn-h2 cn-r">Ảnh đính kèm</h2>
            <div class="cn-grid2">
              ${pics.map((src, i) => html`<figure class="cn-card cn-gal cn-r"><div class="cn-p-img"><img src="${src}" alt="Ảnh cưới ${i + 1}" loading="lazy" /></div></figure>`)}
            </div>
          </div>
        `;
      },
    },
    {
      id: 'xac-nhan',
      label: 'Xác nhận tham dự',
      provides: ['rsvp'],
      render(ctx) {
        return html`
          <div class="cn-sec">
            <p class="cn-kicker cn-r">TRẢ LỜI TIN NHẮN</p>
            <h2 class="cn-h2 cn-r">Xác nhận tham dự</h2>
            <div class="cn-card cn-form cn-r">
              <p class="cn-note">${ctx.texts.rsvpLead || 'Nhắn lại cho tụi mình biết bạn có tới được không nhé!'}</p>
              ${rsvpForm(ctx, { yes: 'Sẽ có mặt nha', no: 'Tiếc quá, không tới được', submit: 'Gửi phản hồi', wish: false })}
            </div>
          </div>
        `;
      },
    },
    {
      id: 'mung-cuoi',
      label: 'Mừng cưới',
      provides: ['gift'],
      when: (ctx) => ctx.has('gift'),
      render({ accounts, guest, texts: t }) {
        const noiDung = 'Mung cuoi ' + plain(guest(''));
        return html`
          <div class="cn-sec">
            <p class="cn-kicker cn-r">CHIA VUI</p>
            <h2 class="cn-h2 cn-r">Mừng cưới</h2>
            ${t.giftLead ? html`<p class="cn-note cn-r">${t.giftLead}</p>` : ''}
            <div class="cn-grid2">
              ${accounts.map((acc) => {
                const qr = qrUrl(acc, noiDung.trim());
                return html`
                  <article class="cn-card cn-acc cn-r">
                    ${acc.who ? html`<p class="cn-kicker">${acc.who}</p>` : ''}
                    ${qr ? html`<img class="cn-qr" data-sh="qr" src="${qr}" alt="Mã QR tới ${acc.name || acc.who}" loading="lazy" width="160" height="160" />` : ''}
                    ${acc.bank ? html`<p>${acc.bank}</p>` : ''}
                    ${acc.number ? html`<p class="cn-tk">${acc.number}</p>` : ''}
                    ${acc.name ? html`<p>${acc.name}</p>` : ''}
                    ${acc.number ? html`<button type="button" class="cn-link" data-sh="copy" data-copy="${acc.number}">Chép số tài khoản</button>` : ''}
                  </article>`;
              })}
            </div>
          </div>
        `;
      },
    },
    {
      id: 'loi-chuc',
      label: 'Sổ lưu bút',
      provides: ['guestbook'],
      render(ctx) {
        return html`
          <div class="cn-sec">
            <p class="cn-kicker cn-r">NHÓM CHAT CHÚC MỪNG</p>
            <h2 class="cn-h2 cn-r">Sổ lưu bút</h2>
            <div class="cn-card cn-form cn-r">${wishForm(ctx, { submit: 'Gửi lời chúc' })}<div class="cn-wishes">${wishList(ctx)}</div></div>
          </div>
        `;
      },
    },
    {
      id: 'cam-on',
      label: 'Cảm ơn',
      kind: 'finale',
      render(ctx) {
        const anh = chiaAnh(ctx);
        const { names: n, texts: t } = ctx;
        const src = anh.thanks || anh.hero;
        return html`
          <div class="cn-sec cn-finale">
            ${src ? html`<figure class="cn-finale-img cn-r"><img src="${src}" alt="Cảm ơn quý khách" loading="lazy" /></figure>` : ''}
            <p class="cn-kicker cn-r">SEEN WITH LOVE ❤</p>
            <h2 class="cn-h2 cn-r">${t.thanksCustom || html`Cảm ơn ${ctx.guest('bạn')} đã đọc hết đoạn tin nhắn này.`}</h2>
            <p class="cn-sign cn-r">${n.first} &amp; ${n.second}</p>
          </div>
        `;
      },
    },
  ],
});
