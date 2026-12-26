import { decorationsFor } from '../decoration.js';
// Khởi động thiệp trong trình duyệt. HTML đã được máy chủ dựng sẵn (render.js); ở đây chỉ gắn hành vi:
// điền tên khách, chọn mức chuyển động, gắn dịch vụ, gọi mount của từng cảnh, xử lý bìa (gate).
import { pickMotion, detectSignals, measureFps } from '../tier.js';
import { touchFx } from '../touch.js';
import { depth25d } from '../depth25d.js';
import { foilFx } from '../foil.js';
import { createVoice } from '../voice.js';
import { createBackend } from './backend.js';
import { bindServices } from './services.js';
import { bindPlayback, musicOptions } from "../music.js";
import { bindPhotos, setupThumbs } from './photos.js';
import { bindFilmstrip } from './filmstrip.js';
import { bindFloatingWishes } from './loi-noi.js';
import { lib, prefetch } from './lib.js';

import { guestDisplayName } from '../guest-input.js';

function guestName() {
  const q = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.slice(1));
  return guestDisplayName(q.get('k') || q.get('khach') || h.get('k') || h.get('khach'));
}

// Nhóm khách (?n=nha-gai): chỉ giữ các buổi lễ của nhóm (phần tử [data-ev]), hiện lời chào riêng.
// Mã nhóm không khớp thì bỏ qua, khách vẫn thấy toàn bộ thiệp.
function applyGroup(data, ctx) {
  const q = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.slice(1));
  const id = (q.get('n') || q.get('nhom') || h.get('n') || h.get('nhom') || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30);
  const group = id && (data.groups || []).find(g => g.id === id);
  if (!group) return;
  ctx.group = group;
  if (group.events.length) {
    const keep = new Set(group.events);
    document.querySelectorAll('[data-ev]').forEach(el => {
      if (keep.has(+el.dataset.ev)) return;
      el.hidden = true;
      el.querySelectorAll('input[type=checkbox]').forEach(c => { c.checked = false; });
    });
    // Địa điểm chỉ dùng cho buổi khách không được mời thì ẩn đường đi
    document.querySelectorAll('[data-evs]').forEach(el => {
      const at = el.dataset.evs.split(' ').filter(Boolean).map(Number);
      if (at.length && !at.some(i => keep.has(i))) el.hidden = true;
    });
  }
  const text = [group.greeting, group.note].filter(Boolean).join(' · ');
  const note = document.querySelector('[data-sh=group-note]');
  if (note && text) {
    note.querySelector('p').textContent = text;
    note.hidden = false;
    note.querySelector('button')?.addEventListener('click', () => { note.hidden = true; });
    // Ghi chú cố định ở mép trên: khách đã cuộn qua gần một màn hình thì tự ẩn, để không che nội dung (nút gửi, form)
    const away = () => { if (scrollY > innerHeight * .8) { note.hidden = true; removeEventListener('scroll', away); } };
    addEventListener('scroll', away, { passive: true });
  }
}

// Nhạc nền: mặc định tắt để khách tự chọn nghe; chỉ phát khi khách bấm nút ♪.
function bindFilm(button, ctx) {
  button.addEventListener('click', () => {
    const dialog = document.createElement('dialog');
    dialog.className = 'sh-film-player';
    dialog.setAttribute('aria-label','Video cưới');
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = 'Đóng video ×';
    const direct = button.dataset.player === 'file';
    const player = document.createElement(direct ? 'video' : 'iframe');
    if (direct) {
      player.controls = true;
      player.playsInline = true;
      player.addEventListener('ended', () => dialog.close());
      player.addEventListener('error', () => {
        if (dialog.open) {
          const note = document.createElement('p');
          note.textContent = 'Không phát được video. Hãy thử lại sau.';
          player.replaceWith(note);
        }
      }, {once:true});
    } else {
      player.title = 'Video cưới';
      player.allow = 'autoplay; fullscreen; picture-in-picture';
      player.referrerPolicy = 'strict-origin-when-cross-origin';
    }
    dialog.append(close,player);
    document.body.append(dialog);
    dialog.showModal();
    const resume = ctx.music?.playing;
    if (resume) ctx.music.pause();
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      if (direct) {
        player.pause();
        player.removeAttribute('src');
        player.load();
      }
      dialog.remove();
      if (resume && !ctx.music.playing) ctx.music.play();
      button.focus({preventScroll:true});
    }, {once:true});
    player.src = button.dataset.source;
    if (direct) player.play().catch(() => {});
  });
}

function bindMusic(ctx) {
  const audio = document.getElementById('sh-audio'), btn = document.querySelector('[data-sh=music]');
  if (!audio || !btn) return;
  const KEY = 'sayhello:music-off';
  const sync = () => { const on = !audio.paused; btn.setAttribute('aria-pressed', String(on)); btn.setAttribute('aria-label', on ? 'Tắt nhạc nền' : 'Bật nhạc nền'); };
  const start = ctx.data.musicStart || 0;
  bindPlayback(audio, start, musicOptions(ctx.data.musicOptions, start));
  const play = () => {
    const promise = audio.play();
    promise.catch(() => {});
    return promise;
  };
  audio.addEventListener('play', sync); audio.addEventListener('pause', sync);
  btn.addEventListener('click', () => {
    if (audio.paused) { play(); try { sessionStorage.removeItem(KEY); } catch {} }
    else { audio.pause(); try { sessionStorage.setItem(KEY, '1'); } catch {} }
  });
  sync();
  ctx.music = { play, pause: () => audio.pause(), get playing() { return !audio.paused; } };
}

// Keep a demo handoff anchored while fonts and images above it settle.
// Never correct the position once the visitor starts interacting.
function restoreReadingPosition(y, anchor) {
  if (!Number.isFinite(y) || y < 0) return;
  const match = /^([\w-]{1,80}):(-?\d{1,7})$/.exec(anchor || '');
  const scene = match && document.querySelector('[data-scene="'+match[1]+'"]');
  const events = ['wheel','touchstart','pointerdown','keydown','pagehide'];
  let done = false, raf, observer;
  const restore = () => {
    raf = 0;
    if (done) return;
    let top = y;
    if (scene && scene.offsetHeight) {
      const offset = Math.max(1-scene.offsetHeight, Number(match[2]));
      top = scrollY + scene.getBoundingClientRect().top - offset;
    }
    if (Math.abs(top-scrollY)>1) scrollTo({top,behavior:'instant'});
  };
  const schedule = () => { if (!done && !raf) raf = requestAnimationFrame(restore); };
  const stop = () => {
    done = true;
    clearTimeout(timer);
    if (raf) cancelAnimationFrame(raf);
    observer?.disconnect();
    document.removeEventListener('load',schedule,true);
    for (const event of events) window.removeEventListener(event,stop,true);
  };
  const timer = setTimeout(stop,5000);
  for (const event of events) window.addEventListener(event,stop,{capture:true,passive:true});
  document.addEventListener('load',schedule,true);
  if (window.ResizeObserver) {
    observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    for (const section of document.querySelectorAll('[data-scene]')) observer.observe(section);
  }
  document.fonts?.ready.then(schedule);
  restore();
  schedule();
}

// Nút ✦ điều khiển hiệu ứng và lưu lựa chọn trên trình duyệt.
// Khi đôi cưới tắt hiệu ứng trong dữ liệu thiệp, nút không xuất hiện.
function bindEffects(data, ctx) {
  const root = document.documentElement, btn = document.querySelector('[data-sh=fx]');
  const KEY = 'sayhello:fx-off';
  let saved = false;
  try { saved = localStorage.getItem(KEY) === '1'; } catch {}
  const set = off => {
    if (off) root.dataset.fx = 'off'; else delete root.dataset.fx;
    btn?.setAttribute('aria-pressed', String(!off));
    btn?.setAttribute('aria-label', off ? 'Bật hiệu ứng thiệp' : 'Tắt hiệu ứng thiệp');
  };
  set(data.effects === false || saved);
  btn?.addEventListener('click', () => {
    const off = root.dataset.fx !== 'off';
    set(off);
    try { off ? localStorage.setItem(KEY, '1') : localStorage.removeItem(KEY); } catch {}
    ctx.emit('effects', { on: !off });
  });
}

// Nút bỏ qua nghi thức mở phải luôn bấm được ở màn đầu. Bố cục bìa nào đẩy nó ra ngoài khung nhìn thì ghim lại.
function keepSkipOnScreen(gate, ctx) {
  const btn = gate?.querySelector('[data-skip]');
  if (!btn) return;
  const check = () => {
    if (ctx.opened) return;
    btn.classList.remove('sh-skip-noi');
    if (!btn.getClientRects().length) return;
    const r = btn.getBoundingClientRect();
    if (r.top < -1 || r.left < -1 || r.bottom > window.innerHeight + 1 || r.right > window.innerWidth + 1) btn.classList.add('sh-skip-noi');
  };
  check();
  // đổi cỡ màn: đợi bìa chuyển động xong mới đo, đo lại lần nữa cho chắc
  let timers = [];
  window.addEventListener('resize', () => { timers.forEach(clearTimeout); timers = [150, 700].map(ms => setTimeout(check, ms)); });
  window.addEventListener('load', check, { once: true });
  document.fonts?.ready.then(check);
  setTimeout(check, 1500); // sau hiệu ứng vào của bìa
}

export async function boot(theme) {
  const root = document.documentElement;
  const data = JSON.parse(document.getElementById('sh-data')?.textContent || '{}');
  const params = new URLSearchParams(location.search);
  const say = createVoice(data.voice, data.voiceText);
  const guest = guestName();

  // Tên khách: chỉ đổi chữ hiển thị (textContent), không bao giờ chèn HTML từ đường dẫn
  function applyGuest(value) {
    const name = guestDisplayName(value);
    const used = new Set();
    document.querySelectorAll('[data-guest]').forEach(el => {
      const zone = el.closest('.sh-gate') ? 'cover' : 'invitation';
      el.textContent = name && !used.has(zone) ? name : el.dataset.fallback || '';
      used.add(zone);
    });
    document.querySelectorAll('[data-guest-value]').forEach(input => {
      if (!input.value || input.value === input.defaultValue) {
        input.defaultValue = name;
        input.value = name;
      }
    });
  }
  applyGuest(guest);

  const signals = detectSignals(window);
  let motion = pickMotion(signals);
  root.dataset.motion = motion;

  const topicMap = new Map();
  for (const t of data.topics || []) {
    if (t?.id) topicMap.set(t.id, t);
  }
  for (const list of [theme.topics, theme.palettes]) {
    for (const t of list || []) {
      if (t?.id && !topicMap.has(t.id)) topicMap.set(t.id, t);
    }
  }
  const appliedVarKeys = new Set();
  let activeTopic = root.dataset.topic || root.dataset.palette || data.defaultTopic || '';

  const applyTopic = (topicId, emitEvent = true) => {
    const entry = topicId && topicMap.get(topicId);
    if (!entry) return false;
    for (const k of appliedVarKeys) root.style.removeProperty(k);
    appliedVarKeys.clear();
    const vars = entry.vars || {};
    for (const [k, v] of Object.entries(vars)) {
      if (/^--[\w-]+$/.test(k) && typeof v === 'string') {
        const ok = /^--sh-font-/i.test(k) ? /^[a-zA-Z0-9\s,'-]+$/.test(v) : /^[#\w(),.% -]+$/.test(v);
        if (ok) { root.style.setProperty(k, v); appliedVarKeys.add(k); }
      }
    }
    activeTopic = entry.id;
    root.dataset.topic = entry.id;
    root.dataset.palette = entry.id;
    if (entry.themeColor && /^#[0-9a-fA-F]{3,8}$/.test(entry.themeColor)) {
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', entry.themeColor);
    }
    if (entry.fonts && /^https:\/\/fonts\.googleapis\.com\/css2\?[^\s"'<>\\]+$/.test(entry.fonts)) {
      if (!document.querySelector(`link[href="${entry.fonts}"]`)) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = entry.fonts;
        document.head.appendChild(link);
      }
    }
    if (emitEvent) ctx.emit('topic', entry);
    return true;
  };

  const listeners = {};
  const tier = theme.tier || data.tier || 'basic';
  root.dataset.tier = tier;
  const ctx = {
    decoration: decorationsFor(theme), theme, tier, data, say, guest, applyGuest, lib, root,
    announce: !!data.announce,
    kind: data.kind || '',
    get motion() { return motion; },
    get effectsOff() { return root.dataset.fx === 'off'; },
    get reduced() { return motion === 'lite'; },
    get topic() { return activeTopic; },
    setTopic: id => applyTopic(id, true),
    wishes: [],
    backend: createBackend({ apiUrl: data.apiUrl, sheetUrl: data.sheetUrl, slug: data.slug, simulate: data.simulate === true }),
    on(ev, fn) { (listeners[ev] ||= []).push(fn); },
    emit(ev, x) { (listeners[ev] || []).forEach(fn => { try { fn(x); } catch (e) { console.error(e); } }); },
    scene: id => document.getElementById(id),
    open: () => openInvite(false),
    resumeAt(y,anchor) {
      openInvite(true);
      restoreReadingPosition(y,anchor);
    },
    opened: false,
    downgrade(reason = 'fallback') {
      if (motion === 'lite') return;
      motion = 'lite';
      root.dataset.motion = 'lite';
      root.dataset.motionWhy = reason;
      ctx.emit('motion', { motion: 'lite', reason });
    },
  };
  window.__sayhello = ctx; // để kiểm tra tự động và gỡ lỗi

  const reqTopic = params.get('topic') || params.get('p') || '';
  if (reqTopic) applyTopic(reqTopic, false);
  else if (activeTopic && topicMap.has(activeTopic)) applyTopic(activeTopic, false);

  setupThumbs(ctx);
  ctx.bindFilmstrip = bindFilmstrip;
  applyGroup(data, ctx);
  bindMusic(ctx);
  const film = document.querySelector('[data-film-play]');
  if (film) bindFilm(film,ctx);
  bindEffects(data, ctx);
  bindServices(document, ctx);
  if ((!ctx.data.apiUrl && !ctx.data.simulate) || ctx.data.guestbook) ctx.backend.wishes().then(list => { ctx.wishes.splice(0, ctx.wishes.length, ...list); ctx.emit('wishes', ctx.wishes); });

  // Gắn từng cảnh. Lỗi ở một cảnh không được làm hỏng cả thiệp.
  const scenes = theme.scenes.map(s => ({ def: s, el: document.getElementById(s.id) })).filter(x => x.el);
  for (const { def, el } of scenes) {
    try { def.mount?.(el, ctx); } catch (e) { console.error(`[thiệp] cảnh ${def.id}:`, e); }
  }

  if (theme.touch !== false) touchFx(ctx, ctx.decoration.touch);
  if (ctx.decoration.depth) depth25d(document, ctx);
  if (ctx.decoration.foil) foilFx(document, ctx);
  bindPhotos(data, ctx);
  const covers = document.querySelectorAll('img[data-contrast-photo="personal"]');
  if (covers.length) import('./photo-contrast.js').then(({bindPhotoContrast}) => {
    covers.forEach(bindPhotoContrast);
  }).catch(() => { /* Original theme gradients remain available offline. */ });
  bindFloatingWishes(data, ctx);

  // Thanh tiến độ đọc ánh kim cho hạng Premium và VIP
  if (ctx.decoration.progress && !ctx.reduced) {
    const bar = document.createElement('div');
    bar.className = 'sh-progress';
    bar.setAttribute('aria-hidden', 'true');
    const fill = document.createElement('i');
    bar.append(fill);
    document.body.append(bar);
    const updateProgress = () => {
      if (!ctx.opened || ctx.reduced || root.dataset.fx === 'off') { bar.hidden = true; return; }
      bar.hidden = false;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.max(0, Math.min(1, window.scrollY / max));
      fill.style.transform = `scaleX(${pct.toFixed(4)})`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    ctx.on('open', updateProgress);
    ctx.on('effects', updateProgress);
    ctx.on('motion', ({ motion: m }) => { if (m === 'lite') bar.hidden = true; });
    updateProgress();
  }

  const gate = scenes.find(x => x.def.kind === 'gate');
  // Đo sức máy trong lúc khách nhìn bìa; chỉ được hạ mức, không nâng (tránh nhảy giao diện)
  // Đợi trang tải xong (font, ảnh bìa) mới đo, để lúc trình duyệt đang bận tải không bị tính là máy yếu
  if (gate && motion !== 'lite' && !signals.override) {
    const probe = () => !ctx.opened && measureFps(600, window).then(fps => {
      const m = pickMotion({ ...signals, fps });
      if (ctx.opened || ['cinematic', 'standard', 'lite'].indexOf(m) <= ['cinematic', 'standard', 'lite'].indexOf(motion)) return;
      // xuống bản nhẹ thì phải báo cho các cảnh: khối đang chờ hiệu ứng vào được hiện lại
      if (m === 'lite') return ctx.downgrade('fps');
      motion = m;
      root.dataset.motion = m;
    });
    document.readyState === 'complete' ? probe() : addEventListener('load', probe, { once: true });
  }
  if (motion !== 'lite') {
    const warm = () => theme.libs?.forEach(prefetch);
    'requestIdleCallback' in window ? requestIdleCallback(warm, { timeout: 1500 }) : setTimeout(warm, 800);
  }

  // Chuyển động theo mức máy: chỉ chạy sau khi thiệp đã mở (bìa luôn là HTML/CSS nhẹ)
  async function runMotion() {
    for (const { def, el } of scenes) {
      const m = def.motion?.[motion] ?? def.motion?.standard;
      if (typeof m !== 'function') continue;
      try { await m.call(def.motion, el, ctx); } catch (e) { console.error(`[thiệp] chuyển động cảnh ${def.id}:`, e); }
    }
  }

  function openInvite(instant) {
    if (ctx.opened) return;
    ctx.opened = true;
    root.classList.remove('sh-locked');
    root.classList.add('sh-open');
    if (gate) {
      gate.el.classList.add('is-open');
      gate.el.setAttribute('aria-hidden', 'true');
      const hide = () => { gate.el.hidden = true; };
      instant || motion === 'lite' ? hide() : setTimeout(hide, theme.gateMs ?? 900);
    }
    if (!instant && motion !== 'lite' && ctx.decoration.sheen && root.dataset.fx !== 'off') {
      const sheen = document.createElement('div');
      sheen.className = 'sh-vip-sheen';
      sheen.setAttribute('aria-hidden', 'true');
      document.body.append(sheen);
      setTimeout(() => sheen.remove(), 950);
    }
    if (!instant && motion !== 'lite' && ctx.decoration.bloom && !ctx.effectsOff) {
      setTimeout(() => { if (!ctx.effectsOff && !ctx.reduced) ctx.bloom?.(); }, 180);
    }
    document.querySelector('.sh-scene')?.focus?.({ preventScroll: true });
    ctx.emit('open', { instant });
    runMotion();
  }

  if (!gate || params.get('open') === '1') openInvite(true);
  keepSkipOnScreen(gate?.el, ctx);
  root.classList.add('sh-ready');
  return ctx;
}
