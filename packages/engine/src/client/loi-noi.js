// A single non-interactive excerpt at a time. The original messages remain in the guestbook.
export function bindFloatingWishes(data, ctx, doc = document) {
  const mode = data.wishMotion;
  if (!data.guestbook || !data.apiUrl || data.simulate || data.effects === false ||
      !['fly','toast','bubble'].includes(mode) || ctx.reduced) return;
  const list = doc.querySelector('[data-sh=wishes]');
  if (!list) return;
  const layer = doc.createElement('div');
  layer.className = 'sh-wish-motion';
  layer.dataset.style = mode;
  layer.setAttribute('aria-hidden','true');
  const button = doc.createElement('button');
  button.type = 'button';
  button.className = 'sh-wish-toggle';
  let index = 0, stopped = false, running = false;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const stop = () => {
    running = false;
    layer.replaceChildren();
    layer.remove();
    button.remove();
  };
  const next = () => {
    const wish = ctx.wishes[index++];
    if (!wish) {
      layer.replaceChildren();
      stopped = true;
      button.textContent = 'Xem lại hiệu ứng lời chúc';
      return;
    }
    const item = doc.createElement('p');
    const name = doc.createElement('b');
    name.textContent = wish.name;
    const text = doc.createElement('span');
    text.textContent = wish.message;
    item.append(name,text);
    layer.replaceChildren(item);
    if (mode === 'fly') {
      const seconds = Math.max(11,(doc.documentElement.clientWidth + item.offsetWidth)/55);
      item.style.setProperty('--wish-duration',seconds+'s');
    }
    item.addEventListener('animationend',next,{once:true});
  };
  const sync = () => {
    if (!ctx.opened || ctx.effectsOff || ctx.reduced || motion.matches || !ctx.wishes.length) {
      stop();
      return;
    }
    if (running) return;
    running = true;
    index = 0;
    list.before(button);
    doc.body.append(layer);
    button.textContent = stopped ? 'Bật hiệu ứng lời chúc' : 'Tắt hiệu ứng lời chúc';
    if (!stopped) next();
  };
  button.addEventListener('click',() => {
    stopped = !stopped;
    if (stopped) {
      layer.replaceChildren();
      button.textContent = 'Bật hiệu ứng lời chúc';
    } else {
      index = 0;
      button.textContent = 'Tắt hiệu ứng lời chúc';
      next();
    }
  });
  const visibility = () => layer.toggleAttribute('data-paused',doc.hidden);
  visibility();
  doc.addEventListener('visibilitychange',visibility);
  motion.addEventListener?.('change',sync);
  for (const event of ['open','wishes','motion','effects']) ctx.on(event,sync);
  sync();
}
