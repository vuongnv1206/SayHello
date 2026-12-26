import { html, parts } from '@sayhello/engine';
import premium, { cacLe, buoiMoi, chiaAnh } from '../premium/theme.js';

function invitationPage(ctx) {
  const photo = chiaAnh(ctx).hero;
  return html`<div class="stationery">
    ${ctx.invitation?html`<p>${ctx.invitationLine()}</p>`:html`<p>${ctx.texts.inviteTitle}</p>`}
    <h1>${ctx.names.first} <i>&amp;</i> ${ctx.names.second}</h1>
    ${cacLe(ctx).map(({ e, i, chinh, le, gio }) => {
      const date = parts(e.date);
      return html`<div class="appointment gl-hen" data-ev="${i}"${chinh ? html` data-chinh` : ''}>
        <strong>${le}</strong>
        ${date ? html`<p>${date.weekday}, ${date.dd} · ${date.mm} · ${date.y}</p>` : ''}
        ${gio && !ctx.announce ? html`<b>${gio}</b>` : ''}
        <p>${e.venue}</p>
      </div>`;
    })}
    ${photo ? html`<img src="${photo}" alt="${ctx.names.pair}">` : ''}
    ${ctx.has('rsvp') ? html`<a href="#xac-nhan">${ctx.texts.rsvpTitle}</a>` : ''}
  </div>`;
}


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
  scenes: scenes.map(scene => scene.id === 'mo-dau' ? {
    ...scene,
    render: invitationPage,
    mount(el, ctx) {
      const dates = [...el.querySelectorAll('.appointment')];
      const selected = buoiMoi(ctx, dates);
      dates.forEach(date => { date.hidden = date !== selected; });
      scene.mount(el, ctx);
    },
  } : scene),
};
