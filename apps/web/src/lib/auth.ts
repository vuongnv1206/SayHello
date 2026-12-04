// Đăng nhập không mật khẩu bằng liên kết email (Supabase Auth). Chỉ chạy trên máy chủ.
// Trình duyệt chỉ giữ hai cookie httpOnly; mọi truy cập database đi qua máy chủ bằng khoá bí mật,
// sau khi máy chủ hỏi /auth/v1/user để biết phiên là của ai.
import "server-only";
import { cookies } from "next/headers";

export const ACCESS_COOKIE = "sh_at";
export const REFRESH_COOKIE = "sh_rt";
export type SessionUser = { id: string; email: string; emailVerified: boolean };
type Tokens = { access_token: string; refresh_token: string; expires_in: number };

function config() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const secret = process.env.SUPABASE_SECRET_KEY;
  // Khoá công khai (nếu có) dùng cho Auth; không có thì dùng khoá bí mật, vì lời gọi đi từ máy chủ
  const key = process.env.SUPABASE_PUBLISHABLE_KEY || secret;
  return url && key && secret ? { url, key } : null;
}

export const authReady = () => config() !== null;

async function authFetch(path: string, init: RequestInit & { token?: string } = {}) {
  const env = config();
  if (!env) throw new Error("Chưa cấu hình SUPABASE_URL và SUPABASE_SECRET_KEY");
  const { token, ...rest } = init;
  const headers: Record<string, string> = { apikey: env.key, "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  else if (env.key.startsWith("eyJ")) headers.Authorization = `Bearer ${env.key}`;
  return fetch(`${env.url}/auth/v1${path}`, { ...rest, headers, cache: "no-store", signal: AbortSignal.timeout(8000) });
}

/** Nhờ Supabase gửi email chứa liên kết đăng nhập; người mới được tạo tài khoản luôn. */
export async function sendLoginLink(email: string, redirectTo: string): Promise<{ ok: true } | { ok: false; limited: boolean }> {
  const response = await authFetch(`/otp?redirect_to=${encodeURIComponent(redirectTo)}`, {
    method: "POST",
    body: JSON.stringify({ email, create_user: true }),
  });
  if (response.ok) return { ok: true };
  console.error(`Supabase otp: HTTP ${response.status} ${(await response.text()).slice(0, 200)}`);
  return { ok: false, limited: response.status === 429 };
}

export async function userOf(accessToken: string): Promise<SessionUser | null> {
  if (!accessToken || accessToken.length > 4096) return null;
  const response = await authFetch("/user", { token: accessToken });
  if (!response.ok) return null;
  const user = (await response.json()) as { id?: string; email?: string; email_confirmed_at?: string | null; confirmed_at?: string | null };
  return user.id && user.email ? { id: user.id, email: user.email, emailVerified: Boolean(user.email_confirmed_at || user.confirmed_at) } : null;
}

async function refreshTokens(refreshToken: string): Promise<(Tokens & { user: SessionUser }) | null> {
  const response = await authFetch("/token?grant_type=refresh_token", { method: "POST", body: JSON.stringify({ refresh_token: refreshToken }) });
  if (!response.ok) return null;
  const data = (await response.json()) as Tokens & { user?: { id?: string; email?: string; email_confirmed_at?: string | null; confirmed_at?: string | null } };
  if (!data.access_token || !data.user?.id || !data.user.email) return null;
  return { ...data, user: { id: data.user.id, email: data.user.email, emailVerified: Boolean(data.user.email_confirmed_at || data.user.confirmed_at) } };
}

export async function setSession(tokens: Tokens, secure: boolean) {
  const jar = await cookies();
  const base = { httpOnly: true, sameSite: "lax" as const, secure, path: "/" };
  jar.set(ACCESS_COOKIE, tokens.access_token, { ...base, maxAge: Math.max(60, Math.min(tokens.expires_in || 3600, 86400)) });
  jar.set(REFRESH_COOKIE, tokens.refresh_token, { ...base, maxAge: 60 * 60 * 24 * 30 });
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete(ACCESS_COOKIE);
  jar.delete(REFRESH_COOKIE);
}

/** Người đang đăng nhập, hoặc null. Phiên hết hạn thì tự làm mới bằng refresh token. Chỉ gọi trong route handler. */
export async function currentUser(secure: boolean): Promise<SessionUser | null> {
  if (!authReady()) return null;
  const jar = await cookies();
  const access = jar.get(ACCESS_COOKIE)?.value;
  if (access) {
    const user = await userOf(access);
    if (user) return user;
  }
  const refresh = jar.get(REFRESH_COOKIE)?.value;
  if (!refresh || refresh.length > 4096) return null;
  const renewed = await refreshTokens(refresh);
  if (!renewed) return null;
  await setSession(renewed, secure);
  return renewed.user;
}
