import { isSecure, reply } from "@/lib/api";
import { currentUser } from "@/lib/auth";
import { guestStoreReady } from "@/lib/guest-store";
import { isAdminEmail } from "@/lib/payment";

export async function requireAdmin(request: Request) {
  if (!guestStoreReady()) return { error: reply({ error: "Nơi lưu dữ liệu chưa được bật." }, 503) };
  const user = await currentUser(isSecure(request));
  if (!user) return { error: reply({ error: "Bạn cần đăng nhập trước." }, 401) };
  if (!user.emailVerified || !isAdminEmail(user.email)) return { error: reply({ error: "Không có quyền quản trị." }, 403) };
  return { user };
}
