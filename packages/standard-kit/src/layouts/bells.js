import {html,qrUrl} from '@sayhello/engine';

// One hanging corolla, reused at different stages along the same stem.
export const bell=()=>html`<g class="corolla" stroke-linejoin="round" stroke-width=".85">
  <path fill="#fcfcf1" d="M0 0C-11 1-8 11-13 15Q-10 19-7 16Q-4 22 0 18Q4 22 7 16Q10 19 13 15C8 11 11 1 0 0Z"/>
  <path fill="currentColor" stroke="none" opacity=".15" d="M0 1Q-9 6-6 16L-11 15Q-8 3 0 1M3 3Q7 10 5 16L10 15Q9 7 3 3"/>
  <path fill="none" opacity=".45" d="M-2 5Q-4 12-2 16M2 6L3 14"/>
  <path fill="currentColor" d="M-4 0L0 -2L4 0L1 2Z"/>
</g>`;

export const spray=()=>html`<svg class="lily-arc" viewBox="0 0 240 288" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round">
  <path fill="currentColor" opacity=".9" d="M43 278C18 243 2 192 16 139Q52 166 43 278"/>
  <path fill="currentColor" opacity=".54" d="M45 278C45 220 58 195 95 172C66 212 93 227 45 278"/>
  <path stroke="#faf6dd" stroke-width=".8" opacity=".72" d="M42 274Q26 237 17 152M40 268Q16 222 17 182M42 265Q41 209 26 178M48 267Q63 204 85 183M51 266Q78 222 77 204"/>
  <path stroke-width="2.2" d="M45 281C47 221 23 149 58 78Q88 14 168 16Q206 18 224 43"/>
  ${[[48,103,65,130,1.25],[60,74,81,101,1.14],[80,48,100,76,1.08],[102,32,122,58,1],[131,20,146,46,.94],[161,16,171,41,.83],[187,20,193,42,.65]].map(([x,y,a,b,z],i)=>html`
    <path d="M${x} ${y}Q${a} ${y} ${a} ${b}"/>
    <g transform="translate(${a} ${b}) scale(${z})" style="--delay:${i*45}ms">${bell()}</g>`)}
  <path d="M206 29Q215 35 211 45"/><ellipse fill="#eef0dc" cx="211" cy="47" rx="4" ry="6"/><ellipse fill="#faf8ee" cx="225" cy="44" rx="3" ry="5" transform="rotate(-40 225 44)"/>
</svg>`;

export const marker=()=>html`<svg class="lily-mark" viewBox="0 0 54 55" stroke="currentColor" fill="none" aria-hidden="true">
 <path d="M1 0Q34 0 34 23" stroke-width="1.5"/><g transform="translate(34 23) scale(1.32)">${bell()}</g>
</svg>`;

export function bellGifts(c){
 return html`<div class="bell-gifts">${c.accounts.map(a=>{
   const qr=qrUrl(a,'Mung cuoi');
   return html`<details class="sk-fl-r" name="lily-recipient">
     <summary>${marker()}<span>${a.who||a.name||'Mừng cưới'}</span></summary>
     ${qr?html`<div data-qr-panel><img data-sh="qr" width="224" height="224" loading="lazy" src="${qr}" alt="Mã QR ${a.who||''}"><p role="status" hidden>Chưa tải được mã QR. Bạn có thể sao chép số tài khoản bên dưới.</p></div>`:''}
     <p>${a.bank||a.bankCode}</p><strong>${a.number}</strong><p>${a.name}</p>
     ${a.number?html`<button type="button" class="sk-fl-copy" data-sh="copy" data-copy="${a.number}">Sao chép số tài khoản</button>`:''}
   </details>`;
 })}</div>`;
}
