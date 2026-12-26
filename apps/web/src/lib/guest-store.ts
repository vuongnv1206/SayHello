// Gọi các hàm Postgres trong supabase/migrations/ bằng khoá bí mật. Chỉ chạy trên máy chủ.
import "server-only";

function config() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SECRET_KEY;
  return url && key ? { url, key } : null;
}

export const guestStoreReady = () => config() !== null;

type StoreFunction =
  | "get_contacts" | "save_contacts" | "studio_edit_photo" | "photo_layout" | "read_music" | "studio_preview" | "stage_music" | "get_photos" | "set_photo"
  | "pending_photo_cleanup" | "complete_photo_cleanup"
  | "reserve_photo_upload"
  | "submit_rsvp" | "send_wish" | "list_wishes"
  | "create_invitation" | "update_invitation" | "restore_studio_photos" | "studio_history_for_owner" | "update_studio_invitation" | "list_my_invitations" | "get_my_invitation" | "get_public_invitation"
  | "list_guests" | "set_wish_hidden" | "delete_invitation" | "delete_wish"
  | "increment_invitation_view" | "create_order" | "activate_order" | "list_pending_orders";

export async function callGuestFunction<T>(name: StoreFunction, args: Record<string, unknown>): Promise<T> {
  const env = config();
  if (!env) throw new Error("Chưa cấu hình SUPABASE_URL và SUPABASE_SECRET_KEY");
  const headers: Record<string, string> = { apikey: env.key, "Content-Type": "application/json" };
  // Khoá service_role kiểu cũ là JWT và phải gửi thêm ở Authorization; khoá sb_secret_ thì không phải JWT
  if (env.key.startsWith("eyJ")) headers.Authorization = `Bearer ${env.key}`;
  const response = await fetch(`${env.url}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers,
    body: JSON.stringify(args),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Supabase ${name}: HTTP ${response.status} ${(await response.text()).slice(0, 300)}`);
  return (await response.json()) as T;
}
