import {html,qrUrl,burst} from '@sayhello/engine';

// Theme presentation, using the same account model, QR helper and copy service
// as approved themes. Native details/radios provide keyboard interaction.
export function giftScene(ctx){
  const {accounts,names}=ctx;
  if(!accounts.length)return '';
  return html`<div class="gift-section">
    <header class="gift-heading reveal"><p class="eyebrow">${names.pair}</p><h2 class="section-title">Mừng cưới</h2><p>Sự hiện diện của quý khách là món quà quý giá nhất. <br>Nếu muốn gửi quà mừng, xin mở phong bao dưới đây.</p></header>
    <details class="gift-envelope">
      <summary>
        <span class="envelope-art" aria-hidden="true"><i class="envelope-letter"><span>${names.first}<br>&amp; ${names.second}</span></i><i class="envelope-back"></i><i class="envelope-flap"></i><i class="envelope-front"></i><i class="envelope-seal">囍</i><i class="envelope-inscription">Trân trọng cảm ơn</i></span>
        <span class="envelope-label"><span class="when-closed">Mở phong bao mừng cưới</span><span class="when-open">Khép phong bao</span></span>
      </summary>
      <div class="gift-letter">
        ${accounts.length>1?html`<fieldset class="gift-choices"><legend class="sh-sr">Chọn bên nhận quà mừng</legend>${accounts.map((a,i)=>html`<label><input type="radio" name="gift-recipient" value="${i}" aria-controls="gift-account-${i}"${i===0?html` checked`:''}><span>${a.who||`Người nhận ${i+1}`}</span></label>`)}</fieldset>`:''}
        ${accounts.map((a,i)=>{
          // Client services appends the guest name from the link, as in all themes.
          const qr=qrUrl(a,'Mung cuoi');
          return html`<section class="gift-account" id="gift-account-${i}" data-gift-account="${i}" aria-label="Thông tin mừng cưới ${a.who||a.name}"${i?html` hidden`:''}>
            <div class="gift-qr-wrap">${qr?html`<img class="gift-qr" src="${qr}" data-sh="qr" data-no-zoom alt="Mã QR mừng cưới ${a.who||a.name}" width="200" height="200" loading="lazy">`:html`<p>Thông tin nhận quà mừng</p>`}<span>Quét mã để gửi lời chúc mừng</span></div>
            <div class="gift-bank"><p class="eyebrow">${a.who}</p><h3>${a.name}</h3><p>${a.bank}</p><p class="gift-number">${a.number}</p><button class="sh-btn gift-copy" type="button" data-sh="copy" data-copy="${a.number}">Sao chép số tài khoản</button><p class="gift-gratitude">Cảm ơn tình cảm quý khách<br>dành cho hai gia đình.</p></div>
          </section>`;
        })}
        <p class="gift-demo-note">Thông tin minh hoạ · Không dùng để chuyển tiền</p>
      </div>
    </details>
  </div>`;
}

export function bindGift(el,ctx,colors){
  const envelope=el.querySelector('.gift-envelope');if(!envelope)return;
  el.querySelectorAll('[name=gift-recipient]').forEach(radio=>radio.addEventListener('change',()=>{
    el.querySelectorAll('[data-gift-account]').forEach(panel=>{panel.hidden=panel.dataset.giftAccount!==radio.value;});
  }));
  envelope.addEventListener('toggle',()=>{
    if(!envelope.open)return;
    const r=envelope.querySelector('.envelope-art').getBoundingClientRect();
    burst(ctx,r.left+r.width/2,r.top+r.height*.5,{colors,count:24,size:8,spread:130});
  });
}
