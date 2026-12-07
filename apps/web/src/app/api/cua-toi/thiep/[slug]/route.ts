// Một thiệp của người đang đăng nhập: GET đọc để sửa, PUT lưu thay đổi, DELETE { confirm: slug } xoá hẳn.
import { isInviteSlug } from "@sayhello/engine";
import { readJson, reply } from "@/lib/api";
import { callGuestFunction } from "@/lib/guest-store";
import { MAX_BODY, requireUser, saveInvitation } from "@/lib/couple";
import { drainPhotoCleanup } from "@/lib/photos";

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

export async function DELETE(request: Request, { params }: RouteContext<"/api/cua-toi/thiep/[slug]">) {
  const { slug } = await params;
  const parsed = await readJson(request, 200);
  if ("error" in parsed) return parsed.error;
  if (!isInviteSlug(slug)) return reply({ error: "Không có thiệp này" }, 404);
  // phải nhắc lại đúng địa chỉ thiệp, để một yêu cầu gửi nhầm không xoá được
  if ((parsed.body as { confirm?: unknown } | null)?.confirm !== slug) return reply({ error: "Nhập đúng địa chỉ thiệp để xác nhận xoá" }, 400);
  const auth = await requireUser(request);
  if ("error" in auth) return auth.error;
  try {
    const outcome = await callGuestFunction<string>("delete_invitation", { p_owner: auth.user.id, p_slug: slug });
    if (outcome === "ok") await drainPhotoCleanup().catch(console.error);
    return outcome === "ok" ? reply({ ok: true }) : reply({ error: "Không có thiệp này" }, 404);
  } catch (error) {
    console.error(error);
    return reply({ error: "Chưa xoá được, bạn thử lại" }, 502);
  }
}
