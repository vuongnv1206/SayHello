// Gửi và đọc dữ liệu khách (xác nhận, lời chúc). Ba nơi nhận, theo thứ tự ưu tiên:
//   apiUrl   : API của ứng dụng web (/api/thiep/<slug>/), lưu vào Supabase;
//   sheetUrl : Google Apps Script ghi vào bảng tính;
//   không khai: lưu trên máy khách để thử thiệp, không gửi đi đâu.
export function createBackend({ apiUrl = '', sheetUrl = '', slug = 'thiep', simulate = false } = {}) {
  if (simulate) {
    const wishes = [];
    return {
      online: false,
      async send(data) {
        const message = data.type === 'wish' ? data.message : data.type === 'rsvp' ? data.wish : '';
        if (message) wishes.unshift({ type: 'wish', name: data.name, message, at: Date.now() });
      },
      async wishes() { return wishes.slice(); },
    };
  }
  const LS = 'sayhello:' + slug;
  const localGet = () => { try { return JSON.parse(localStorage.getItem(LS)) || []; } catch { return []; } };
  const localAdd = d => { try { localStorage.setItem(LS, JSON.stringify([d, ...localGet()].slice(0, 200))); } catch {} };
  const api = apiUrl ? `${apiUrl.replace(/\/+$/, '')}/${encodeURIComponent(slug)}/` : '';
  const sheet = params => sheetUrl + (sheetUrl.includes('?') ? '&' : '?') + new URLSearchParams({ invite: slug, ...params });

  return {
    online: !!(api || sheetUrl),
    async send(data) {
      if (!api && !sheetUrl) {
        localAdd({ ...data, at: Date.now() });
        if (data.type === 'rsvp' && data.wish) localAdd({ type: 'wish', name: data.name, message: data.wish, at: Date.now() });
        return;
      }
      const r = api
        ? await fetch(api, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        // text/plain để Apps Script không phải xử lý preflight CORS
        : await fetch(sheetUrl, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ invite: slug, ...data }) });
      // API của ứng dụng web chỉ trả 403 khi thiệp đã ngừng nhận hồi âm
      if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), { closed: !!api && r.status === 403 });
    },
    async wishes() {
      if (!api && !sheetUrl) return localGet().filter(x => x.type === 'wish');
      try {
        const d = await (await fetch(api || sheet({ type: 'wishes' }))).json();
        return Array.isArray(d) ? d : d.wishes || [];
      } catch { return []; }
    },
  };
}
