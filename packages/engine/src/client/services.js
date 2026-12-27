// Hành vi dùng chung gắn vào markup có data-sh (không sinh HTML, nên mẫu tự vẽ giao diện tuỳ ý):
//   form[data-sh=rsvp], form[data-sh=wish], [data-sh=wishes], [data-sh=countdown], ngăn kéo Thông tin nhanh
import { plain } from '../html.js';

const pad = n => String(n).padStart(2, '0');

export function bindServices(root, ctx) {
  const { say, backend } = ctx;

  // Mã khách ẩn danh trên máy: hai người trùng tên không bị gộp, một người gửi lại thì cập nhật
  const guestId = () => {
    const k = 'sayhello:' + ctx.data.slug + ':gid';
    try { let v = localStorage.getItem(k); if (!v) { v = Math.random().toString(36).slice(2, 10); localStorage.setItem(k, v); } return v; }
    catch { return Math.random().toString(36).slice(2, 10); }
  };

  // Thiệp đã khoá hồi âm: chỉ còn lời báo. rsvpForm/wishForm dựng sẵn từ máy chủ; form mẫu tự vẽ thì thêm ở đây
  function closeForm(form) {
    form.classList.add('is-closed');
    if (form.querySelector('.sh-closed')) return;
    const p = document.createElement('p'); p.className = 'sh-closed'; p.setAttribute('role', 'status'); p.textContent = say('closed');
    form.append(p);
  }

  function bindForm(form, build, done) {
    if (ctx.data.accepting === false) closeForm(form);
    const msg = form.querySelector('.sh-msg'), btn = form.querySelector('[type=submit]');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (btn?.disabled || form.classList.contains('is-closed') || !form.reportValidity()) return;
      const payload = build(new FormData(form));
      btn && (btn.disabled = true);
      if (msg) msg.textContent = say('sending');
      try {
        await backend.send(payload);
        const feedback = done(payload);
        if (msg) msg.textContent = feedback;
        // Reuse the confirmed name without overwriting a guest's correction.
        root.querySelectorAll('form[data-sh] input[data-guest-value]').forEach(input => {
          if (!input.value.trim()) input.value = payload.name;
        });
        form.classList.add('is-sent');
        ctx.emit(payload.type === 'rsvp' ? 'rsvp' : 'wish', payload);
      } catch (error) {
        // chủ thiệp vừa khoá mà khách còn mở trang cũ (hoặc bản cache)
        if (error?.closed) root.querySelectorAll('form[data-sh=rsvp], form[data-sh=wish]').forEach(closeForm);
        else if (msg) msg.textContent = say('sendFail');
      }
      btn && (btn.disabled = false);
    });
  }

  root.querySelectorAll('form[data-sh=rsvp]').forEach(form => {
    const attend = () => form.elements.attend?.value === 'Có';
    const events = [...form.querySelectorAll('input[name=ev]')];
    const sync = () => {
      form.querySelectorAll('[data-when-attend]').forEach(el => { el.hidden = !attend(); });
      const choices = events.filter(input => !input.closest('label[hidden]'));
      events.forEach(input => input.setCustomValidity(''));
      if (attend() && choices.length && !choices.some(input => input.checked)) {
        choices[0].setCustomValidity('Vui lòng chọn ít nhất một buổi lễ.');
      }
    };
    form.addEventListener('change', sync); sync();
    bindForm(form, fd => {
      const evs = attend() ? fd.getAll('ev').map(i => ctx.data.events[+i]).filter(Boolean) : [];
      const out = { type: 'rsvp', name: String(fd.get('name') || '').trim(), attend: fd.get('attend'), guests: attend() ? fd.get('guests') || '1' : '0', side: attend() ? fd.get('side') || '' : '', gid: guestId(), events: evs.join('; '), note: String(fd.get('note') || '').trim() };
      return out;
    }, x => say(x.attend === 'Có' ? 'thanksYes' : 'thanksNo', { name: x.name }));
  });

  root.querySelectorAll('form[data-sh=wish]').forEach(form => {
    const consent = form.querySelector('.sh-consent');
    const message = form.elements.message;
    if (consent && message) {
      const sync = () => {
        consent.hidden = !message.value.trim();
        if (consent.hidden) form.elements.consent.checked = false;
      };
      message.addEventListener('input', sync);
      sync();
    }
    bindForm(
      form,
      fd => ({
        type: 'wish',
        consent: ctx.data.guestbook === true && fd.get('consent') === 'yes',
        name: String(fd.get('name') || '').trim(),
        message: String(fd.get('message') || '').trim(),
      }),
      x => {
        form.elements.message.value = '';
        form.reset();
        if (consent) consent.hidden = true;
        if (ctx.data.apiUrl || ctx.data.simulate) {
          return x.consent ? 'Đã gửi lời chúc. Lời chúc sẽ hiện sau khi được duyệt.' : 'Đã gửi lời chúc riêng đến cặp đôi.';
        }
        ctx.wishes.unshift({ name: x.name, message: x.message });
        ctx.emit('wishes', ctx.wishes);
        return say('thanksWish');
      }
    );
  });

  // Danh sách lời chúc: mỗi lời chúc là .sh-wish > b + p (mẫu trang trí bằng CSS, hoặc nghe ctx.on('wishes'))
  const lists = [...root.querySelectorAll('[data-sh=wishes]')];
  if ((ctx.data.apiUrl || ctx.data.simulate) && !ctx.data.guestbook) {
    lists.forEach(el => { el.hidden = true; });
  }
  const renderWishes = list => lists.forEach(el => {
    el.textContent = '';
    if (!list.length) { const p = document.createElement('p'); p.className = 'sh-empty'; p.textContent = el.dataset.empty || ''; el.append(p); return; }
    for (const w of list.slice(0, 60)) {
      const item = document.createElement('div'); item.className = 'sh-wish';
      const b = document.createElement('b'); b.textContent = w.name;
      const p = document.createElement('p'); p.textContent = w.message;
      item.append(b, p);
      el.append(item);
    }
  });
  ctx.on('wishes', renderWishes);

  // Nút chép số tài khoản: <button data-sh="copy" data-copy="0123">
  root.querySelectorAll('[data-sh=copy]').forEach(button => {
    const label = button.textContent;
    let timer;
    button.addEventListener('click', async () => {
      let ok = true;
      try { await navigator.clipboard.writeText(button.dataset.copy || ''); } catch { ok = false; }
      // Trình duyệt trong Zalo có khi chặn chép: hiện nguyên số, bôi đen sẵn để khách chạm giữ
      button.textContent = ok ? say('copied') : button.dataset.copy || label;
      if (!ok) { button.title = say('copyManual'); button.style.userSelect = 'all'; getSelection()?.selectAllChildren(button); }
      clearTimeout(timer);
      timer = setTimeout(() => { button.textContent = label; }, ok ? 2000 : 12000);
    });
  });
  // Trình duyệt trong Zalo thường chặn tải tệp lịch: chỉ cách mở bằng trình duyệt ngoài
  if (/Zalo/i.test(globalThis.navigator?.userAgent || '')) {
    root.querySelectorAll('a[data-sh=ics]').forEach(a => a.addEventListener('click', () => {
      if (a.parentElement.nextElementSibling?.matches('.sh-hint')) return;
      const p = document.createElement('p'); p.className = 'sh-hint sh-dim'; p.textContent = say('icsZalo');
      a.parentElement.after(p);
    }));
  }
  // Mã QR mừng cưới ghi tên khách mời trong nội dung chuyển khoản: <img data-sh="qr">
  if (ctx.guest) {
    const note = encodeURIComponent(`Mung cuoi ${plain(ctx.guest)}`.slice(0, 50));
    root.querySelectorAll('img[data-sh=qr]').forEach(img => { img.src = img.src.replace(/addInfo=[^&]*/, `addInfo=${note}`); });
  }

  // Keep bank details and copying usable even when an external QR image fails.
  root.querySelectorAll('img[data-sh=qr]').forEach(img => {
    const panel = img.closest('[data-qr-panel]');
    const note = panel?.querySelector('[role=status]') || document.createElement('p');
    const save = document.createElement('a');
    save.className = 'sh-qr-save';
    save.textContent = 'Tải mã QR';
    save.href = img.src;
    save.target = '_blank';
    save.rel = 'noopener noreferrer';
    const anchor = img.closest('.o-qr') || img;
    anchor.after(save);
    if (!note.parentNode) {
      note.setAttribute('role','status');
      note.textContent = 'Chưa tải được mã QR.';
      save.after(note);
    }
    const update = () => {
      const failed = img.complete && !img.naturalWidth;
      img.hidden = failed;
      save.hidden = !img.complete || !img.naturalWidth;
      note.hidden = !failed;
    };
    // Preserve the exact displayed payload, including the personalized transfer note.
    save.addEventListener('click', async event => {
      if (save.dataset.manual) return;
      event.preventDefault();
      if (save.hasAttribute('aria-busy')) return;
      save.setAttribute('aria-busy','true');
      const src = img.currentSrc || img.src;
      try {
        const response = await fetch(src,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(10000)});
        const blob = await response.blob();
        const ext = {'image/png':'png','image/jpeg':'jpg','image/webp':'webp'}[blob.type];
        if (!response.ok || !ext) throw Error();
        const link = document.createElement('a');
        link.download = 'mung-cuoi.' + ext;
        link.href = URL.createObjectURL(blob);
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(link.href),30000);
      } catch {
        save.dataset.manual = '1';
        save.textContent = 'Mở ảnh QR để lưu';
      } finally {
        save.removeAttribute('aria-busy');
      }
    });
    img.addEventListener('error', update);
    img.addEventListener('load', update);
    update();
  });

  // Đếm ngược
  const cds = [...root.querySelectorAll('[data-sh=countdown]')];
  if (cds.length) {
    const update = cds.map(el => {
      // Keep the theme's own units and labels when Studio previews a past date.
      const units = [...el.childNodes];
      function tick() {
        const ms = Date.parse(el.dataset.target) - Date.now();
        if (Number.isNaN(ms) || ms <= 0) {
          if (!el.classList.contains('is-done')) {
            el.textContent = el.dataset.done || '';
            el.classList.add('is-done');
          }
          return;
        }
        if (el.classList.contains('is-done')) {
          el.replaceChildren(...units);
          el.classList.remove('is-done');
        }
        const v = [Math.floor(ms / 864e5), Math.floor(ms / 36e5) % 24, Math.floor(ms / 6e4) % 60, Math.floor(ms / 1e3) % 60];
        el.querySelectorAll('[data-u]').forEach(b => { const s = pad(v[+b.dataset.u]); if (b.textContent !== s) b.textContent = s; });
      }
      el.addEventListener('sh:countdown-change', tick);
      tick();
      return tick;
    });
    setInterval(() => update.forEach(tick => tick()), 1000);
  }

  // Ngăn kéo Thông tin nhanh (dialog gốc của trình duyệt: có sẵn bẫy focus, phím Esc)
  const dlg = root.querySelector('#sh-quick');
  root.querySelectorAll('[data-sh=quick-open]').forEach(b => b.addEventListener('click', () => dlg?.showModal?.()));
  dlg?.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-sh=quick-close]')) dlg.close(); });

  // Nút nổi ẩn khi khách cuộn xuống đọc (không che chữ), hiện lại khi cuộn lên hoặc dừng ở cuối trang
  const qb = root.querySelector('.sh-quick-btn');
  if (qb) {
    let last = scrollY, ticking = false;
    addEventListener('scroll', () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        const y = scrollY, atEnd = y + innerHeight >= document.documentElement.scrollHeight - 40;
        if (Math.abs(y - last) > 6) qb.classList.toggle('is-away', y > last && y > 120 && !atEnd);
        last = y; ticking = false;
      });
    }, { passive: true });
  }
}
