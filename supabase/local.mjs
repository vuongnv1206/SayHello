// Postgres chạy ngay trong Node (PGlite) thay cho dự án Supabase khi phát triển và kiểm thử, không cần Docker.
//   npm run db:local            : mở cổng 54321, dữ liệu lưu ở supabase/.local-data/
//   createLocalDb()             : database tạm trong bộ nhớ cho test
// Chỉ giả lập đúng phần ứng dụng dùng: các hàm gọi qua /rest/v1/rpc/ và đăng nhập bằng liên kết email
// (/auth/v1/otp, /auth/v1/user, /auth/v1/token). Liên kết "gửi email" được ghi ra console và gateway.outbox. Dự án thật dùng Supabase.
import { createServer } from 'node:http';
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { PGlite } from '@electric-sql/pglite';

const HERE = dirname(fileURLToPath(import.meta.url));
export const LOCAL_KEY = 'sb_secret_local';

// Những thứ dự án Supabase có sẵn. Quyền mặc định cố ý rộng như dự án đời cũ,
// để test chứng minh được migration tự thu quyền chứ không trông vào mặc định.
const PLATFORM = `
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;
  create schema auth;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable
    as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema public, auth to anon, authenticated, service_role;
  grant execute on function auth.uid() to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
  create table public._local_migrations (name text primary key);
  revoke all on table public._local_migrations from anon, authenticated;
`;

// upTo (cho test nâng cấp): chỉ áp các migration có tên đứng trước chuỗi này
export async function createLocalDb(dataDir, { upTo = '' } = {}) {
  const fresh = !dataDir || !existsSync(join(dataDir, 'PG_VERSION'));
  const db = new PGlite(dataDir);
  await db.waitReady;
  if (fresh) await db.exec(PLATFORM);
  await db.exec(`create table if not exists public._local_objects (key text primary key, data bytea not null);
    revoke all on public._local_objects from public, anon, authenticated;`);
  const applied = new Set((await db.query('select name from public._local_migrations')).rows.map(r => r.name));
  const dir = join(HERE, 'migrations');
  for (const name of readdirSync(dir).filter(f => f.endsWith('.sql')).sort()) {
    if (applied.has(name) || (upTo && name >= upTo)) continue;
    await db.transaction(async tx => {
      await tx.exec(readFileSync(join(dir, name), 'utf8'));
      await tx.query('insert into public._local_migrations (name) values ($1)', [name]);
    });
  }
  return db;
}

const FUNCTIONS = {
  reserve_photo_upload: { args: ['p_owner', 'p_slug', 'p_id'] },
  consume_ai_cutout: { args: ['p_owner', 'p_slug', 'p_limit'] },
  pending_photo_cleanup: { args: [] },
  complete_photo_cleanup: { args: ['p_keys'] },
  get_contacts: { args: ['p_owner', 'p_slug'] },
  save_contacts: { args: ['p_owner', 'p_slug', 'p_text', 'p_revision'] },
  studio_edit_photo: { args: ['p_owner','p_slug','p_revision','p_action','p_input'] },
  photo_layout: { args: ['p_owner','p_slug','p_theme','p_data','p_revision'] },
  studio_preview: { args: ['p_action','p_id','p_editor','p_version','p_slot','p_data'] },
  stage_music: { args: ['p_owner','p_slug','p_id','p_audio'] },
  read_music: { args: ['p_owner','p_slug','p_id'] },
  get_photos: { args: ['p_owner', 'p_slug'] },
  set_photo: { args: ['p_owner', 'p_slug', 'p_slot', 'p_id', 'p_expected'] },
  send_wish: { args: ['p_slug','p_name','p_message','p_consent'] },
  submit_wish: { args: ['p_slug', 'p_name', 'p_message', 'p_keepsake'] },
  submit_rsvp: { args: ['p_slug', 'p_guest_key', 'p_name', 'p_attending', 'p_guests', 'p_side', 'p_events', 'p_note', 'p_wish'] },
  list_wishes: { args: ['p_slug'], rows: true },
  create_invitation: { args: ['p_owner', 'p_slug', 'p_theme', 'p_palette', 'p_content', 'p_published', 'p_accepting'] },
  update_studio_invitation: { args: ['p_owner','p_slug','p_theme','p_palette','p_content','p_published','p_accepting','p_revision'] },
  update_invitation: { args: ['p_owner', 'p_slug', 'p_theme', 'p_palette', 'p_content', 'p_published', 'p_accepting'] },
  delete_invitation: { args: ['p_owner', 'p_slug'] },
  list_my_invitations: { args: ['p_owner'] },
  restore_studio_photos: { args: ['p_owner','p_slug','p_revision','p_release'] },
  studio_history_for_owner: { args: ['p_owner','p_slug'] },
  get_my_invitation: { args: ['p_owner', 'p_slug'] },
  get_public_invitation: { args: ['p_slug'] },
  list_guests: { args: ['p_owner', 'p_slug'] },
  set_wish_hidden: { args: ['p_owner', 'p_slug', 'p_wish_id', 'p_hidden'] },
  delete_wish: { args: ['p_owner', 'p_slug', 'p_wish_id'] },
  increment_invitation_view: { args: ['p_slug'] },
  create_order: { args: ['p_owner', 'p_slug', 'p_amount', 'p_promo'] },
  activate_order: { args: ['p_code', 'p_paid_amount'] },
  list_pending_orders: { args: [] },
};

export async function callAsServer(db, name, input) {
  const { args, rows } = FUNCTIONS[name];
  const used = args.filter(a => input[a] !== undefined);
  const call = `public.${name}(${used.map((a, i) => `${a} => $${i + 1}`).join(', ')})`;
  return db.transaction(async tx => {
    await tx.exec('set local role service_role');
    const result = await tx.query(rows ? `select * from ${call}` : `select ${call} as value`, used.map(a => { const v = input[a]; return a !== 'p_keys' && v !== null && typeof v === 'object' ? JSON.stringify(v) : v; }));
    return rows ? result.rows : result.rows[0].value;
  });
}

// Người dùng giả: id suy ra từ email nên dữ liệu trong .local-data vẫn khớp sau khi khởi động lại
const userIdOf = email => {
  const h = createHash('sha1').update(email).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
};

export function startGateway(db, port = 54321, { log = false } = {}) {
  const sessions = new Map(); // access_token -> { email, id, exp }
  const refreshes = new Map(); // refresh_token -> email
  const outbox = [];
  const issue = email => {
    const access = `local_at_${randomBytes(16).toString('hex')}`;
    const refresh = `local_rt_${randomBytes(16).toString('hex')}`;
    sessions.set(access, { email, id: userIdOf(email), exp: Date.now() + 3600e3 });
    refreshes.set(refresh, email);
    return { access, refresh };
  };
  const server = createServer(async (req, res) => {
    const reply = (status, body) => { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)); };
    const url = new URL(req.url || '/', 'http://local');
    const readJson = async () => { let text = ''; for await (const chunk of req.setEncoding('utf8')) text += chunk; return text ? JSON.parse(text) : {}; };
    try {
      if (url.pathname.startsWith('/storage/v1/object/')) {
        if (req.headers.apikey !== LOCAL_KEY) return reply(401, { message: 'invalid key' });
        const prefix = '/storage/v1/object/';
        const path = url.pathname.slice(prefix.length).replace(/^authenticated\//, '');
        if (req.method === 'DELETE' && path === 'wedding-photos') {
          const { prefixes } = await readJson();
          for (const key of prefixes || []) await db.query('delete from public._local_objects where key = $1', [`wedding-photos/${key}`]);
          return reply(200, []);
        }
        if (!/^wedding-photos\/[a-f0-9-]{36}\/[a-f0-9-]{36}\.webp$/.test(path)) return reply(400, { message: 'invalid path' });
        if (req.method === 'POST') {
          const chunks = []; let size = 0;
          for await (const chunk of req) { size += chunk.length; if (size > 4194304) return reply(413, {}); chunks.push(chunk); }
          await db.query('insert into public._local_objects values ($1, $2)', [path, Buffer.concat(chunks)]);
          return reply(200, { Key: path });
        }
        if (req.method === 'GET') {
          const image = (await db.query('select data from public._local_objects where key = $1', [path])).rows[0];
          if (!image) return reply(404, { message: 'not found' });
          res.writeHead(200, { 'Content-Type': 'image/webp' }); res.end(Buffer.from(image.data)); return;
        }
        return reply(405, {});
      }
      if (url.pathname.startsWith('/auth/v1/')) {
        if (req.headers.apikey !== LOCAL_KEY) return reply(401, { msg: 'invalid key' });
        if (req.method === 'POST' && url.pathname === '/auth/v1/otp') {
          const email = String((await readJson()).email || '').trim().toLowerCase();
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply(422, { msg: 'invalid email' });
          await db.query('insert into auth.users (id) values ($1) on conflict do nothing', [userIdOf(email)]);
          const { access, refresh } = issue(email);
          const redirect = url.searchParams.get('redirect_to') || 'http://127.0.0.1:3000/';
          const link = `${redirect}#access_token=${access}&refresh_token=${refresh}&expires_in=3600&token_type=bearer&type=magiclink`;
          outbox.push({ email, link });
          if (log) console.log(`[email giả] ${email}: ${link}`);
          return reply(200, {});
        }
        if (req.method === 'GET' && url.pathname === '/auth/v1/user') {
          const session = sessions.get(String(req.headers.authorization || '').replace(/^Bearer /, ''));
          return session && session.exp > Date.now() ? reply(200, { id: session.id, email: session.email, email_confirmed_at: new Date().toISOString() }) : reply(401, { msg: 'invalid JWT' });
        }
        if (req.method === 'POST' && url.pathname === '/auth/v1/token' && url.searchParams.get('grant_type') === 'refresh_token') {
          const email = refreshes.get((await readJson()).refresh_token);
          if (!email) return reply(400, { msg: 'invalid refresh token' });
          const { access, refresh } = issue(email);
          return reply(200, { access_token: access, refresh_token: refresh, expires_in: 3600, token_type: 'bearer', user: { id: userIdOf(email), email, email_confirmed_at: new Date().toISOString() } });
        }
        return reply(404, { msg: 'not found' });
      }
      const name = /^\/rest\/v1\/rpc\/(\w+)$/.exec(url.pathname)?.[1];
      if (req.method !== 'POST' || !name || !Object.hasOwn(FUNCTIONS, name)) return reply(404, { message: 'not found' });
      if (req.headers.apikey !== LOCAL_KEY) return reply(401, { message: 'invalid key' });
      reply(200, await callAsServer(db, name, await readJson()));
    } catch (error) {
      reply(400, { message: error.message });
    }
  });
  server.outbox = outbox;
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const db = await createLocalDb(join(HERE, '.local-data'));
  await db.exec(readFileSync(join(HERE, 'seed.sql'), 'utf8'));
  await startGateway(db, 54321, { log: true });
  console.log(`Database cục bộ ở http://127.0.0.1:54321 (khoá ${LOCAL_KEY}). Thiệp thử: thiep-thu. Ctrl+C để tắt.`);
  process.on('SIGINT', async () => { await db.close(); process.exit(0); });
}
