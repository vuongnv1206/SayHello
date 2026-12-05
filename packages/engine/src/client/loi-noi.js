// Lời chúc của khách nổi dần ở góc trái màn hình sau khi thiệp mở, xoay vòng từng lời.
// Không chặn chạm; tắt theo nút ✦; bản đứng yên không dựng. Thiệp mẫu chưa có lời chúc thì chiếu vài lời
// ví dụ để cặp đôi thấy trước (không lưu, thiệp thật không bao giờ có lời ví dụ).

const VI_DU = [
  { name: 'Chị Lan', message: 'Chúc hai em trăm năm hạnh phúc, sớm đón tin vui!' },
  { name: 'Anh Khoa', message: 'Mừng ngày chung đôi của hai bạn.' },
  { name: 'Bích Ngọc', message: 'Cô dâu xinh quá, hẹn gặp trong ngày cưới nhé!' },
  { name: 'Gia đình bác Tư', message: 'Chúc hai cháu thuận vợ thuận chồng.' },
];
const NHIP = 3800, SONG = 7400;

export function bindFloatingWishes(data, ctx, doc = document) {
  if (data.effects === false || !doc.querySelector('[data-sh=wishes], form[data-sh=wish]')) return;
  const mau = !data.apiUrl && !data.sheetUrl && String(data.slug).startsWith('demo-');
  const nguon = () => {
    const that = ctx.wishes.filter(w => w?.message);
    return that.length || !mau ? that : VI_DU;
  };
  let lop = null, hen = 0, i = 0;
  const dua = w => {
    if (!lop || !w?.message) return;
    const p = doc.createElement('p');
    const ten = doc.createElement('b');
    ten.textContent = `${w.name || 'Khách mời'}: `;
    p.append(ten, doc.createTextNode(String(w.message)));
    lop.append(p);
    while (lop.children.length > 2) lop.firstElementChild.remove();
    setTimeout(() => p.remove(), SONG);
  };
  const nhip = () => {
    clearTimeout(hen);
    if (!lop) return;
    const ds = nguon();
    if (ds.length && !doc.hidden && doc.documentElement.dataset.fx !== 'off') dua(ds[i++ % ds.length]);
    hen = setTimeout(nhip, NHIP);
  };
  const bat = () => {
    if (lop || ctx.reduced) return;
    lop = doc.createElement('div');
    lop.className = 'sh-loi-noi';
    lop.setAttribute('aria-hidden', 'true'); // lời chúc đã đọc được ở sổ lời chúc
    doc.body.append(lop);
    hen = setTimeout(nhip, 3200);
  };
  const tat = () => { clearTimeout(hen); lop?.remove(); lop = null; };
  ctx.on('open', bat);
  ctx.on('wish', () => setTimeout(() => dua(ctx.wishes[0]), 600));
  ctx.on('motion', ({ motion }) => { if (motion === 'lite') tat(); });
  if (ctx.opened) bat();
}
