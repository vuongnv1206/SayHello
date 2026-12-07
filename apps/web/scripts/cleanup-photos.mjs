// Chạy với SUPABASE_URL và SUPABASE_SECRET_KEY (hoặc node --env-file=apps/web/.env.local).
const url = process.env.SUPABASE_URL?.replace(/\/$/, '');
const key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) throw new Error('Cần SUPABASE_URL và SUPABASE_SECRET_KEY');
const headers = { apikey: key, 'Content-Type': 'application/json', ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}) };
const call = async (path, body) => {
  const r = await fetch(`${url}${path}`, { method: 'POST', headers, body: JSON.stringify(body), signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}: ${path}`);
  return r.json();
};
let count = 0;
for (;;) {
  const keys = await call('/rest/v1/rpc/pending_photo_cleanup', {});
  if (!keys.length) break;
  const r = await fetch(`${url}/storage/v1/object/wedding-photos`, { method: 'DELETE', headers, body: JSON.stringify({ prefixes: keys }), signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(`Storage HTTP ${r.status}; giữ hàng đợi để thử lại`);
  await call('/rest/v1/rpc/complete_photo_cleanup', { p_keys: keys });
  count += keys.length;
}
console.log(`Đã dọn ${count} ảnh trong hàng đợi`);
