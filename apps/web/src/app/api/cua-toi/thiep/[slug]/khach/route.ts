// Hồi âm và lời chúc (kể cả lời đã ẩn) của một thiệp thuộc người đang đăng nhập.
import { isInviteSlug } from "@sayhello/engine";
import { reply } from "@/lib/api";
import { requireUser } from "@/lib/couple";
import { loadGuests } from "@/lib/guest-data";

export async function GET(request: Request, { params }: RouteContext<"/api/cua-toi/thiep/[slug]/khach">) {
  const { slug } = await params;
  if (!isInviteSlug(slug)) return reply({ error: "Không có thiệp này" }, 404);
  const auth = await requireUser(request);
  if ("error" in auth) return auth.error;
  const result = await loadGuests(auth.user.id, slug);
  return "error" in result ? result.error : reply(result.data);
}
