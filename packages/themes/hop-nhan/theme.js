// Mẫu "Hộp Nhẫn Nhung" (hop-nhan):
//   1. Mở thiệp riêng: bật nắp hộp nhung 3D (chạm hoặc kéo lên), lộ lót lụa xếp ly rẻ quạt & cặp nhẫn vàng,
//      nối cảnh noiCanh liền mạch vào #mo-man.
//   2. Yếu tố sống suốt trang khi lướt: hai chiếc nhẫn vàng lăn dọc hai ray lụa khi lướt trang,
//      khép dần vào nhau và lồng vào nhau ở #cam-on.
//   3. Tương tác khách: lời chúc của khách khắc trực tiếp lên lòng nhẫn vàng trong #loi-chuc
//      (xem trước khi gõ, tia sáng chạm khắc khi gửi, chạm vào lời chúc cũ để khắc thử).
//   4. Bố cục hộp trang sức nhung sang trọng xen nền nhung đậm / lụa ngà sáng qua :nth-of-type.
import {
  defineTheme, html, br, splitText, plain,
  rsvpForm, wishForm, wishList, calendar, countdown,
  reveal, perform, ambient, hoverFx, mapUrl, qrUrl, parts, canhCuon,
} from '@sayhello/engine';
import { khoiTaoBia, theoDoiNhanLan, khacLongNhan, NGHI_THUC } from './nhan.js';
import { banTho } from './ban-tho.js';

const motDong = s => String(s || '').replace(/\s*\n\s*/g, ', ').trim();
const ngayDu = p => (p ? `${p.weekday}, ${p.d} tháng ${p.mo} năm ${p.y}` : '');
const gioCua = iso => {
  const p = parts(iso);
  return p && /T\d{2}:/.test(iso) ? (Number(p.mi) ? `${Number(p.h)} giờ ${p.mi}` : `${Number(p.h)} giờ`) : '';
};
const dauChu = s => ([...(String(s || '').trim().split(/\s+/).at(-1) || '')][0] || '').toUpperCase();
const thuTu = ctx => (ctx.data.order === 'bride-first' ? ['bride', 'groom'] : ['groom', 'bride']);

// Mỗi ảnh đúng một chỗ: đầu trang, chú rể, cô dâu, cảm ơn lấy riêng; album chỉ gồm ảnh còn lại
function chiaAnh(ctx) {
  const rieng = k => (ctx.data.images?.[k] ? ctx.img(k) : '');
  const dung = new Set();
  const nhan = s => (s && !dung.has(s) ? (dung.add(s), s) : '');
  let hero = nhan(rieng('hero'));
  let groom = nhan(rieng('groom'));
  let bride = nhan(rieng('bride'));
  let thanks = nhan(rieng('thanks'));
  const kho = [...new Set(ctx.album)].filter(s => !dung.has(s));
  hero ||= kho.shift() || '';
  groom ||= kho.shift() || '';
  bride ||= kho.shift() || '';
  if (!thanks && kho.length > 1) thanks = kho.pop();
  return { hero, groom, bride, thanks, album: kho };
}

function giaDinh(ctx, vai) {
  const ben = x => String(x?.side || '').normalize('NFC');
  if (ctx.families.some(x => /trai|gái/i.test(ben(x)))) {
    return ctx.families.find(x => (vai === 'groom' ? /trai/i : /gái/i).test(ben(x))) || null;
  }
  return ctx.families[thuTu(ctx).indexOf(vai)] || null;
}

const vao = (thu = 0) => html` data-vao style="--thu:${thu}"`;
const tungTu = ten => String(ten).trim().split(/\s+/).map((w, i) => html`${i ? ' ' : ''}<span class="hn-tu">${w}</span>`);
const ten2 = ({ names: n }) => html`
  <span class="hn-ten-doi">
    <span class="ten-dong">${tungTu(n.first)}</span>
    <i>&amp;</i>
    <span class="ten-dong">${tungTu(n.second)}</span>
  </span>`;

const dauMuc = (nhan, tieuDe) => html`
  <header class="hn-dau-muc">
    <p class="hn-nhan hn-r"${vao(0)}>${nhan}</p>
    <h2 class="hn-r"${vao(1)}>${tieuDe}</h2>
    <div class="hn-chia hn-r" aria-hidden="true"${vao(2)}></div>
  </header>`;

function chuBuoi(ctx, e) {
  const when = e?.date || ctx.date;
  const p = parts(when);
  const noi = String(e?.venue || String(e?.address || '').split('\n')[0] || '').trim();
  const tp = ctx.city && !noi.includes(ctx.city) ? ctx.city : '';
  const gio = ctx.kind === 'cam-on' ? '' : gioCua(when);
  const macDinh = ctx.kind === 'an-hoi' ? 'Lễ ăn hỏi' : 'Lễ thành hôn';
  return {
    thu: p?.weekday || '',
    cham: p ? `${p.d} . ${p.mo} . ${p.y}` : '',
    so: p ? String(p.d) : '',
    thang: p ? `Tháng ${p.mo}, ${p.y}` : '',
    buoi: e?.title || macDinh,
    gio,
    noi: noi && tp ? `${noi},` : noi,
    tp,
  };
}
const dienBuoi = ctx => JSON.stringify(ctx.events.map(e => chuBuoi(ctx, e)));
const o = (chu, ten, tag = 'span') => (tag === 'b' ? html`<b data-o="${ten}">${chu[ten]}</b>` : html`<span data-o="${ten}">${chu[ten]}</span>`);

function theoNhom(root, ctx) {
  const khung = root.querySelector('[data-buoi]');
  const moi = ctx.group?.events || [];
  if (!khung || !moi.length || moi.includes(+khung.dataset.chinh)) return;
  const ds = JSON.parse(khung.dataset.buoi || '[]');
  const chu = ds[[...moi].sort((a, b) => a - b).find(i => ds[i])];
  if (!chu) return;
  khung.querySelectorAll('[data-o]').forEach(el => { el.textContent = chu[el.dataset.o] ?? ''; });
}

/* ---------- 3 chủ đề nhung (KHÔNG tím, KHÔNG đỏ tràn lan) ---------- */
const FONTS = 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Great+Vibes&display=swap';
const chuDe = (id, name, desc, { dam, dam2, dam3, sang, sang2, inkLight, inkDark, gold, goldLo }) => ({
  id,
  name,
  desc,
  swatch: [dam, sang, gold],
  themeColor: dam,
  vars: {
    '--hn-dam': dam,
    '--hn-dam2': dam2,
    '--hn-dam3': dam3,
    '--hn-sang': sang,
    '--hn-sang2': sang2,
    '--hn-ink-light': inkLight,
    '--hn-ink-dark': inkDark,
    '--hn-gold': gold,
    '--hn-gold-lo': goldLo,
    '--sh-bg': sang,
    '--sh-surface': '#fffdf7',
    '--sh-panel': '#fffdf7',
    '--sh-ink': inkDark,
    '--sh-accent': goldLo,
    '--sh-accent-ink': '#fffdf7',
    '--sh-foil': gold,
    '--sh-soft': 'rgba(230, 195, 108, 0.48)',
    '--sh-font-display': "'Cormorant Garamond', Georgia, serif",
    '--sh-font-body': "'Be Vietnam Pro', system-ui, sans-serif",
  },
});

export default defineTheme({
  id: 'hop-nhan',
  name: 'Hộp Nhẫn Nhung',
  version: '1.0.0',
  tier: 'signature',
  layout: 'scroll',
  voice: 'trang-trong',
  themeColor: '#0a2820',
  fonts: FONTS,
  tagline: 'Đôi nhẫn được chế tác ngay trên thiệp: uốn vàng thành vòng, khắc tên, khắc ngày, đính đá rồi lồng vào nhau.',
  gateMs: 600,
  libs: ['three'],
  moment: {
    id: 'bat-nap-hop-nhung',
    verb: 'unlatch',
    verbLabel: 'Bật nắp hộp nhẫn',
    trigger: 'click',
    durationMs: NGHI_THUC,
    easing: 'cubic-bezier(.22, .8, .24, 1)',
    reducedFallback: 'instant-fade',
  },
  touch: { shape: 'sao', colors: ['#f5d882', '#fff4cc', '#d4a64a'] },
  features: {
    when: 'required', where: 'required', rsvp: 'required',
    map: 'optional', album: 'optional', gift: 'optional',
    guestbook: 'optional', countdown: 'optional', story: 'off',
  },
  slots: {
    images: {
      hero: { aspect: '3:4', label: 'Ảnh hộp nhẫn đầu thiệp' },
      groom: { aspect: '3:4', label: 'Ảnh chú rể' },
      bride: { aspect: '3:4', label: 'Ảnh cô dâu' },
      thanks: { aspect: '3:4', label: 'Ảnh ở lời cảm ơn' },
      album: { min: 0, ideal: 2, max: 16 },
    },
  },
  topics: [
    chuDe('luc-bao', 'Nhung Lục Bảo', 'Nhung xanh lục bảo phối lụa ngà và nhũ đồng vàng.', {
      dam: '#0a2820', dam2: '#123d31', dam3: '#071e18',
      sang: '#faf4e6', sang2: '#efe3cb',
      inkLight: '#f8f0df', inkDark: '#1a2d25',
      gold: '#e6c36c', goldLo: '#6e480d',
    }),
    chuDe('lam-dem', 'Nhung Lam Đêm', 'Nhung xanh lam đêm sâu phối lụa ngọc trai và vàng champagne.', {
      dam: '#0c1a32', dam2: '#162b4d', dam3: '#081224',
      sang: '#f6f4ec', sang2: '#e7e2d4',
      inkLight: '#f4efe2', inkDark: '#17243b',
      gold: '#dfba64', goldLo: '#6a460c',
    }),
    chuDe('nau-tram', 'Nhung Nâu Trầm', 'Nhung nâu gỗ trầm ấm phối lụa hạnh nhân và đồng cổ.', {
      dam: '#231610', dam2: '#38231a', dam3: '#180f0b',
      sang: '#f8f0e2', sang2: '#eadbc4',
      inkLight: '#f7efe0', inkDark: '#2b1b13',
      gold: '#e0b55c', goldLo: '#6c450d',
    }),
  ],

  defaults: {
    texts: {
      moiCuoi: 'Thiệp mời cưới',
      inviteKicker: 'Trân trọng kính mời',
      inviteLine: 'đến chung vui cùng hai gia đình',
      ceremony: 'Lễ thành hôn',
      giftLead: 'Sự hiện diện của quý khách là món quà quý nhất. Nếu muốn gửi quà mừng, xin dùng thông tin dưới đây.',
      thanks: 'đã dành thời gian chung vui cùng hai gia đình trong ngày hạnh phúc.',
    },
  },

  announce: {
    texts: {
      moiCuoi: 'Thiệp báo hỷ',
      inviteKicker: 'Trân trọng báo tin tới',
      inviteLine: 'lễ thành hôn của chúng tôi',
      thanks: 'đã chung niềm vui cùng hai gia đình.',
    },
    drop: ['thoi-gian', 'lich-ngay'],
  },

  engagement: {
    texts: {
      moiCuoi: 'Thiệp ăn hỏi',
      inviteKicker: 'Trân trọng kính mời',
      inviteLine: 'đến chung vui lễ ăn hỏi cùng hai gia đình',
      ceremony: 'Lễ ăn hỏi',
      cdDone: 'Hai họ đã trao lễ ăn hỏi',
      thanks: 'đã dành thời gian chung vui cùng hai gia đình.',
    },
    drop: [],
  },

  thankyou: {
    texts: {
      moiCuoi: 'Thiệp cảm ơn',
      inviteKicker: 'Trân trọng cảm ơn',
      inviteLine: 'đã chung vui trong ngày cưới của chúng tôi',
      thanks: 'đã gửi lời chúc và chung vui cùng hai gia đình.',
    },
    drop: ['loi-moi', 'thoi-gian', 'lich-ngay'],
  },

  scenes: [
    /* ===== 1. Bìa Hộp Nhẫn Nhung ===== */
    {
      id: 'bia',
      kind: 'gate',
      render: ctx => {
        const { texts: t, main, events, names: n } = ctx;
        const chu = chuBuoi(ctx, main);
        const mono = `${dauChu(n.first)} & ${dauChu(n.second)}`;
        return html`
        <div class="hn-bia" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}">
          <span class="hn-goc tl" aria-hidden="true"></span>
          <span class="hn-goc tr" aria-hidden="true"></span>
          <span class="hn-goc bl" aria-hidden="true"></span>
          <span class="hn-goc br" aria-hidden="true"></span>

          <header class="b-dau">
            <p class="hn-nhan">${t.moiCuoi}</p>
            <h2>${ten2(ctx)}</h2>
            <p class="b-ngay">${o(chu, 'thu')}<span>|</span>${o(chu, 'cham', 'b')}</p>
          </header>

          <div class="b-san">
            <div class="san-hop">
              <div class="vong-nen" aria-hidden="true"></div>
              <div class="hop-box" aria-hidden="true">
                <div class="lop hop-than"></div>
                <div class="hop-nhan-doi"></div>
                <div class="hop-nap-wrap">
                  <div class="lop nap-ngoai">
                    <span class="monogram-nap" aria-hidden="true">${mono}</span>
                  </div>
                  <div class="lop nap-trong"></div>
                </div>
                <button type="button" class="khoa-dong" tabindex="-1" aria-label="Mở khóa hộp nhẫn"></button>
              </div>
              <div class="cum-hoa" aria-hidden="true"></div>
              <button type="button" class="cham-hop" aria-label="Chạm hoặc kéo lên để bật nắp hộp nhẫn">Chạm để bật nắp hộp nhẫn</button>
            </div>
          </div>

          <div class="b-chan">
            <p class="b-moi">${t.inviteKicker}</p>
            <p class="b-khach">${ctx.guest('Quý khách')}</p>
            ${ctx.kind === 'cam-on' ? '' : ctx.announce
              ? html`<p class="b-noi">${o(chu, 'buoi')} · ${o(chu, 'tp')}</p>`
              : html`<p class="b-noi">${o(chu, 'buoi')} ${o(chu, 'gio')} · ${o(chu, 'noi')} ${o(chu, 'tp')}</p>`}
            <div class="b-nut">
              <button type="button" class="hn-nut vang dai" data-open data-ritual>Mở thiệp</button>
              <button type="button" class="hn-nut chu" data-skip>Xem thiệp ngay</button>
            </div>
          </div>
        </div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        ctx.hnHat = khoiTaoBia(el, ctx);
      },
    },

    /* ===== 2. Màn đầu (#mo-man): Nối cảnh từ hộp nhẫn mở ===== */
    {
      id: 'mo-man',
      label: 'Mở màn',
      provides: ['when', 'where'],
      render: ctx => {
        const { texts: t, main, events, date } = ctx;
        const chu = chuBuoi(ctx, main);
        const cungNgay = e => e?.lunar && String(e.date).slice(0, 10) === String(date).slice(0, 10);
        const am = (cungNgay(main) ? main : events.find(cungNgay))?.lunar || '';
        const { hero } = chiaAnh(ctx);
        const hop = html`<div class="hn-hop-dich" aria-hidden="true">
            <div class="vong-nen"></div>
            <div class="nap-mo-sau"></div>
            <div class="hop-than-mo"></div>
            <div class="nhan-trong-mo"></div>
            <div class="cum-hoa"></div>
          </div>`;
        const chuMo = html`<div class="md-chu">
            <p class="hn-nhan hn-r"${vao(0)}>${t.ceremony}</p>
            <h1 class="hn-r"${vao(1)}>${ten2(ctx)}</h1>
            <div class="md-ngay hn-r"${vao(2)}>
              ${o(chu, 'thu')}
              ${o(chu, 'so', 'b')}
              ${o(chu, 'thang')}
            </div>
            ${am ? html`<p class="md-am hn-r"${vao(3)}>${am}</p>` : ''}
            <p class="md-moi hn-r"${vao(4)}>${t.inviteKicker} <b>${ctx.guest('quý khách')}</b> ${t.inviteLine}</p>
            ${ctx.has('rsvp') ? html`<p><a class="hn-nut vang" href="#xac-nhan">Xác nhận tham dự</a></p>` : ''}
          </div>`;
        // Có ảnh đôi: camera đi vào hộp, tròng nhẫn mở dần thành ảnh cưới toàn khung (cuộn để mở)
        const noi = hero ? html`<div class="sh-canh-khung">
            <div class="hn-iris" aria-hidden="true"><img src="${hero}" alt="" decoding="async"></div>
            <div class="hn-hop-cam sh-lop">${hop}</div>
            ${chuMo}
          </div>` : html`${hop}${chuMo}`;
        return html`
        <div class="hn-boc${hero ? ' hn-canh' : ''}" data-chinh="${events.indexOf(main)}" data-buoi="${dienBuoi(ctx)}" data-re="${ctx.names.groom}" data-dau="${ctx.names.bride}" data-ngay="${chu.cham}">${noi}</div>`;
      },
      mount(el, ctx) {
        theoNhom(el, ctx);
        el.querySelector('a[href="#xac-nhan"]')?.addEventListener('click', e => {
          const dich = ctx.scene('xac-nhan');
          if (!dich) return;
          e.preventDefault();
          dich.scrollIntoView({ behavior: ctx.reduced ? 'auto' : 'smooth' });
          dich.focus({ preventScroll: true });
        });
        reveal(ctx, '.theme-hop-nhan .sh-scene .hn-r', { step: 70 });
        perform(ctx, '.theme-hop-nhan', { colors: ['#fff4c4', '#ecc66c', '#d4a64a'] });
        ambient(ctx, { shape: 'canh', colors: ['#fff9ec', '#f5e4bc', '#ecc66c'], direction: 'down', count: 14, size: 0.9 });
        hoverFx(ctx, '.theme-hop-nhan .khung-da, .theme-hop-nhan .khay-anh', { tilt: 5 });
        theoDoiNhanLan(ctx);
        banTho(ctx);
        const canh = el.querySelector('.hn-canh');
        if (canh) { (el.closest('.sh-scene') || el).classList.add('hn-scene-canh'); canhCuon(ctx, canh, { giu: 1.5 }); }
      },
    },

    /* ===== 3. Hai họ: Khay lụa xếp ly & bảng nẹp đồng ===== */
    {
      id: 'loi-moi',
      label: 'Hai họ',
      when: ctx => ctx.families.length > 0,
      render: ctx => {
        const tieuDe = ctx.announce
          ? 'Hai gia đình chia sẻ niềm vui'
          : ctx.kind === 'an-hoi'
            ? 'Hai gia đình trân trọng kính mời lễ ăn hỏi'
            : 'Hai gia đình trân trọng kính mời';
        const loi = ctx.announce
          ? html`Hai gia đình trân trọng báo tin vui cùng <b>${ctx.guest('quý khách')}</b>.`
          : html`Sự hiện diện của <b>${ctx.guest('quý khách')}</b> là niềm vinh hạnh của hai gia đình.`;
        return html`
        <div class="hn-boc">
          ${dauMuc('Trân trọng báo tin', tieuDe)}
          <div class="hn-khay hn-r"${vao(1)}>
            <p>${loi}</p>
            <div class="hai-ho">
              ${ctx.families.slice(0, 2).map((f, i) => html`
              <article class="nha-khay">
                <h3>${f.side || (i ? 'Nhà gái' : 'Nhà trai')}</h3>
                ${f.father ? html`<p>Ông <b>${f.father}</b></p>` : ''}
                ${f.mother ? html`<p>Bà <b>${f.mother}</b></p>` : ''}
                ${f.address ? html`<p class="que">${br(f.address)}</p>` : ''}
              </article>`)}
            </div>
          </div>
        </div>`;
      },
    },

    /* ===== 4. Chú rể và cô dâu: Khung đá quý vát cạnh ===== */
    {
      id: 'doi-lua',
      label: 'Chú rể và cô dâu',
      render: ctx => {
        const anh = chiaAnh(ctx);
        const ds = thuTu(ctx);
        const tieuDe = ds[0] === 'groom' ? 'Chú rể và cô dâu' : 'Cô dâu và chú rể';
        return html`
        <div class="hn-boc">
          ${dauMuc('Hai chúng mình', tieuDe)}
          <div class="luoi-doi">
            ${ds.map((vai, i) => {
              const p = ctx.data[vai] || {};
              const ten = p.full || p.short;
              const nhan = vai === 'groom' ? 'Chú rể' : 'Cô dâu';
              const f = giaDinh(ctx, vai);
              const con = [f?.father ? `ông ${f.father}` : '', f?.mother ? `bà ${f.mother}` : ''].filter(Boolean).join(' và ');
              return html`
              <article class="chan-dung hn-r"${vao(i)}>
                ${anh[vai] ? html`<div class="khung-da"><img src="${anh[vai]}" alt="Ảnh ${nhan.toLowerCase()} ${ten}" loading="lazy"></div>` : ''}
                <p class="hn-nhan">${nhan}</p>
                <h3>${p.short}</h3>
                <p>${ten}</p>
                ${con ? html`<p>Con của ${con}</p>` : ''}
              </article>`;
            })}
          </div>
        </div>`;
      },
    },

    /* ===== 5. Thời gian & địa điểm: Thẻ nhung bản lề đồng ===== */
    {
      id: 'thoi-gian',
      label: 'Thời gian và địa điểm',
      provides: ['when', 'where', 'map'],
      render: ctx => {
        const { events, places, date, city, main } = ctx;
        const duong = e => places.find(p => p.address && p.address === e.address)?.url
          || (e.address || e.venue ? mapUrl({ address: [e.venue, motDong(e.address)].filter(Boolean).join(', ') }) : '');
        const ds = events.length ? events : [{ title: ctx.kind === 'an-hoi' ? 'Lễ ăn hỏi' : 'Lễ thành hôn', date, venue: city }];
        const chinh = events.length ? events.indexOf(main) : 0;
        return html`
        <div class="hn-boc">
          ${dauMuc('Ngày lành tháng tốt', 'Thời gian và địa điểm')}
          <div class="luoi-su-kien">
            ${ds.map((e, i) => {
              const p = parts(e.date);
              const gio = ctx.kind === 'cam-on' ? '' : gioCua(e.date);
              const url = events.length ? duong(e) : '';
              return html`
              <article class="the-nhung hn-r${i === chinh ? ' chinh' : ''}" data-ev="${i}"${vao(i)}>
                <span class="khuy" aria-hidden="true"></span>
                <h3>${e.title}</h3>
                ${gio ? html`<p class="gio">${gio}</p>` : ''}
                ${p ? html`<p>${ngayDu(p)}</p>` : ''}
                ${e.lunar ? html`<p style="font-style:italic">${e.lunar}</p>` : ''}
                ${e.venue ? html`<p><b>${e.venue}</b></p>` : ''}
                ${e.address ? html`<p>${br(e.address)}</p>` : ''}
                <p class="lk">
                  ${url ? html`<a class="hn-nut vang" target="_blank" rel="noopener" href="${url}">Chỉ đường</a>` : ''}
                  ${e.gcal ? html`<a class="hn-nut vien" target="_blank" rel="noopener" href="${e.gcal}">Lưu vào lịch</a>` : ''}
                </p>
              </article>`;
            })}
          </div>
        </div>`;
      },
    },

    /* ===== 6. Lịch & đếm ngược ===== */
    {
      id: 'lich-ngay',
      label: 'Lịch và đếm ngược',
      provides: ['countdown'],
      render: ctx => html`
      <div class="hn-boc">
        ${dauMuc('Đánh dấu ngày vui', 'Lịch và đếm ngược')}
        <div class="tg-lich">
          <div class="lich-khay hn-r"${vao(0)}>${calendar(ctx)}</div>
          ${countdown(ctx, { done: ctx.texts.cdDone || 'Chúng tôi đã về chung một nhà' })}
        </div>
      </div>`,
    },

    /* ===== 7. Album: Khay ảnh lụa ===== */
    {
      id: 'album',
      label: 'Album ảnh kỷ niệm',
      provides: ['album'],
      when: ctx => chiaAnh(ctx).album.length > 0,
      render: ctx => html`
      <div class="hn-boc">
        ${dauMuc('Khoảnh khắc', 'Album ảnh kỷ niệm')}
        <div class="album-luoi">
          ${chiaAnh(ctx).album.map((src, i) => {
            const chu = ctx.captions[ctx.album.indexOf(src)];
            return html`
            <figure class="khay-anh hn-r"${vao(i)}>
              <img src="${src}" alt="Ảnh kỷ niệm ${i + 1}" loading="lazy">
              ${chu ? html`<figcaption>${chu}</figcaption>` : ''}
            </figure>`;
          })}
        </div>
      </div>`,
    },

    /* ===== 8. Xác nhận tham dự ===== */
    {
      id: 'xac-nhan',
      label: 'Xác nhận tham dự',
      provides: ['rsvp'],
      render: ctx => html`
      <div class="hn-boc">
        ${dauMuc('Hồi âm', 'Xác nhận tham dự')}
        <div class="phieu hn-r"${vao(0)}>
          <p class="phieu-dan">${ctx.texts.rsvpLead || `Xin vui lòng xác nhận để ${ctx.families.length ? 'hai gia đình' : 'chúng tôi'} đón tiếp chu đáo.`}</p>
          ${rsvpForm(ctx, { yes: 'Sẽ đến chung vui', no: 'Xin cáo lỗi', submit: 'Gửi xác nhận', wish: false })}
        </div>
      </div>`,
    },

    /* ===== 9. Mừng cưới ===== */
    {
      id: 'mung-cuoi',
      label: 'Quà mừng',
      provides: ['gift'],
      when: ctx => ctx.has('gift'),
      render: ({ accounts, names, texts: t }) => {
        const noiDung = 'Mung cuoi ' + plain(names.pair);
        return html`
        <div class="hn-boc">
          ${dauMuc('Quà mừng', 'Mừng cưới')}
          <p class="hn-r"${vao(0)} style="max-width:560px;margin:0 auto">${t.giftLead}</p>
          <div class="accounts">
            ${accounts.map((a, i) => {
              const qr = qrUrl(a, noiDung);
              return html`
              <article class="the-qua hn-r"${vao(i)}>
                ${a.who ? html`<h3>${a.who}</h3>` : ''}
                ${qr ? html`<img class="qr" data-sh="qr" src="${qr}" alt="Mã QR chuyển khoản tới ${a.name || a.who}" loading="lazy" width="180" height="180">` : ''}
                ${a.bank ? html`<p>${a.bank}</p>` : ''}
                ${a.number ? html`<p class="stk">${a.number}</p>` : ''}
                ${a.name ? html`<p>${a.name}</p>` : ''}
                ${a.number ? html`<button type="button" class="hn-nut vang" data-sh="copy" data-copy="${a.number}">Chép số</button>` : ''}
              </article>`;
            })}
          </div>
        </div>`;
      },
    },

    /* ===== 10. Sổ lời chúc: Khắc lời chúc lên lòng nhẫn ===== */
    {
      id: 'loi-chuc',
      label: 'Sổ lời chúc',
      provides: ['guestbook'],
      render: ctx => {
        const loiMau = ctx.kind === 'an-hoi'
          ? '“Chúc đôi bạn lễ ăn hỏi trọn niềm vui”'
          : '“Chúc đôi bạn trăm năm viên mãn”';
        const tenMau = html`— ${ctx.guest('Quý khách')} —`;
        return html`
        <div class="hn-boc">
          ${dauMuc('Sổ lời chúc', 'Gửi lời chúc tới đôi uyên ương')}
          <div class="so-chuc-wrap">
            <div class="hn-long-nhan hn-r"${vao(0)}>
              <div class="hn-long-nhan-ruot">
                <p class="hn-khac-chu" data-default="${loiMau}">${loiMau}</p>
                <p class="hn-khac-ten" data-default="— Quý khách —">${tenMau}</p>
              </div>
            </div>
            <div class="phieu hn-r"${vao(1)}>
              ${wishForm(ctx, { submit: 'Gửi lời chúc' })}
            </div>
            ${wishList(ctx)}
          </div>
        </div>`;
      },
      mount(el, ctx) {
        khacLongNhan(el, ctx);
      },
    },

    /* ===== 11. Lời cảm ơn: Hai chiếc nhẫn lồng vào nhau ===== */
    {
      id: 'cam-on',
      kind: 'finale',
      label: 'Lời cảm ơn',
      render: ctx => {
        const { names: n, date, texts: t } = ctx;
        const { thanks } = chiaAnh(ctx);
        return html`
        <div class="hn-boc">
          <div class="hn-nhan-long-cuoi hn-r" aria-hidden="true"${vao(0)}></div>
          ${thanks ? html`<figure class="co-anh hn-r"${vao(1)}><img src="${thanks}" alt="Ảnh kỷ niệm của ${n.first} và ${n.second}" loading="lazy"></figure>` : ''}
          ${dauMuc('Trân trọng cảm ơn', 'Lời cảm ơn')}
          <p class="hn-r"${vao(2)} style="max-width:540px;margin:0 auto">
            ${t.thanksCustom || html`Cảm ơn <b>${ctx.guest('quý khách')}</b> ${t.thanks}`}
          </p>
          <p class="co-ky hn-r"${vao(3)}>${n.first} &amp; ${n.second}</p>
          <p class="hn-r"${vao(4)}>${ngayDu(parts(date))}</p>
        </div>`;
      },
    },
  ],
});
