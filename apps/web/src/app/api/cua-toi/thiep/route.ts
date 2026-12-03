// Thiệp của người đang đăng nhập: GET liệt kê, POST tạo mới.
import { readJson, reply } from "@/lib/api";
import { callGuestFunction } from "@/lib/guest-store";
import { MAX_BODY, requireUser, saveInvitation } from "@/lib/couple";

export async function GET(request: Request) {
  const auth = await requireUser(request);
  if ("error" in auth) return auth.error;
  try {
    const items = await callGuestFunction<unknown[]>("list_my_invitations", { p_owner: auth.user.id });
    return reply({ email: auth.user.email, items });
  } catch (error) {
    console.error(error);
    return reply({ error: "Chưa đọc được danh sách thiệp" }, 502);
  }
}

export async function POST(request: Request) {
  const parsed = await readJson(request, MAX_BODY);
  if ("error" in parsed) return parsed.error;
  const auth = await requireUser(request);
  if ("error" in auth) return auth.error;
  return saveInvitation(parsed.body, auth.user);
}
