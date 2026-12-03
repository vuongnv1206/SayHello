// Một thiệp của người đang đăng nhập: GET đọc để sửa, PUT lưu thay đổi.
import { isInviteSlug } from "@sayhello/engine";
import { readJson, reply } from "@/lib/api";
import { callGuestFunction } from "@/lib/guest-store";
import { MAX_BODY, requireUser, saveInvitation } from "@/lib/couple";

export async function GET(request: Request, { params }: RouteContext<"/api/cua-toi/thiep/[slug]">) {
  const { slug } = await params;
  if (!isInviteSlug(slug)) return reply({ error: "Không có thiệp này" }, 404);
  const auth = await requireUser(request);
  if ("error" in auth) return auth.error;
  try {
    const item = await callGuestFunction<unknown>("get_my_invitation", { p_owner: auth.user.id, p_slug: slug });
    return item ? reply({ item }) : reply({ error: "Không có thiệp này" }, 404);
  } catch (error) {
    console.error(error);
    return reply({ error: "Chưa đọc được thiệp" }, 502);
  }
}

export async function PUT(request: Request, { params }: RouteContext<"/api/cua-toi/thiep/[slug]">) {
  const { slug } = await params;
  const parsed = await readJson(request, MAX_BODY);
  if ("error" in parsed) return parsed.error;
  const auth = await requireUser(request);
  if ("error" in auth) return auth.error;
  return saveInvitation(parsed.body, auth.user, slug);
}
