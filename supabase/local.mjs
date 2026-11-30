// Postgres chạy ngay trong Node (PGlite) thay cho dự án Supabase khi phát triển và kiểm thử, không cần Docker.
//   npm run db:local            : mở cổng 54321, dữ liệu lưu ở supabase/.local-data/
//   createLocalDb()             : database tạm trong bộ nhớ cho test
// Chỉ giả lập đúng phần ứng dụng dùng: ba hàm gọi qua /rest/v1/rpc/. Dự án thật dùng Supabase.
import { createServer } from 'node:http';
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

export async function createLocalDb(dataDir) {
  const fresh = !dataDir || !existsSync(join(dataDir, 'PG_VERSION'));
  const db = new PGlite(dataDir);
  await db.waitReady;
  if (fresh) await db.exec(PLATFORM);
  const applied = new Set((await db.query('select name from public._local_migrations')).rows.map(r => r.name));
  const dir = join(HERE, 'migrations');
  for (const name of readdirSync(dir).filter(f => f.endsWith('.sql')).sort()) {
    if (applied.has(name)) continue;
    await db.transaction(async tx => {
      await tx.exec(readFileSync(join(dir, name), 'utf8'));
      await tx.query('insert into public._local_migrations (name) values ($1)', [name]);
    });
  }
  return db;
}

const FUNCTIONS = {
  submit_wish: { args: ['p_slug', 'p_name', 'p_message'] },
  submit_rsvp: { args: ['p_slug', 'p_guest_key', 'p_name', 'p_attending', 'p_guests', 'p_side', 'p_events', 'p_note', 'p_wish'] },
  list_wishes: { args: ['p_slug'], rows: true },
};

export async function callAsServer(db, name, input) {
  const { args, rows } = FUNCTIONS[name];
  const used = args.filter(a => input[a] !== undefined);
  const call = `public.${name}(${used.map((a, i) => `${a} => $${i + 1}`).join(', ')})`;
  return db.transaction(async tx => {
    await tx.exec('set local role service_role');
    const result = await tx.query(rows ? `select * from ${call}` : `select ${call} as value`, used.map(a => input[a]));
    return rows ? result.rows : result.rows[0].value;
  });
}

export function startGateway(db, port = 54321) {
  const server = createServer(async (req, res) => {
    const reply = (status, body) => { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)); };
    const name = /^\/rest\/v1\/rpc\/(\w+)$/.exec(req.url || '')?.[1];
    if (req.method !== 'POST' || !name || !Object.hasOwn(FUNCTIONS, name)) return reply(404, { message: 'not found' });
    if (req.headers.apikey !== LOCAL_KEY) return reply(401, { message: 'invalid key' });
    try {
      let text = '';
      for await (const chunk of req.setEncoding('utf8')) text += chunk;
      reply(200, await callAsServer(db, name, JSON.parse(text)));
    } catch (error) {
      reply(400, { message: error.message });
    }
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const db = await createLocalDb(join(HERE, '.local-data'));
  await db.exec(readFileSync(join(HERE, 'seed.sql'), 'utf8'));
  await startGateway(db);
  console.log(`Database cục bộ ở http://127.0.0.1:54321 (khoá ${LOCAL_KEY}). Thiệp thử: thiep-thu. Ctrl+C để tắt.`);
  process.on('SIGINT', async () => { await db.close(); process.exit(0); });
}
