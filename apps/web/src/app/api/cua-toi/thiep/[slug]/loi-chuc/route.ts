// Lời chúc trên thiệp của mình. POST { id, hidden: true | false } ẩn hoặc hiện; DELETE { id } xoá vĩnh viễn.
import { isInviteSlug } from "@sayhello/engine";
import { readJson, reply } from "@/lib/api";
import { callGuestFunction } from "@/lib/guest-store";
import { requireUser } from "@/lib/couple";

export async function POST(request: Request, { params }: RouteContext<"/api/cua-toi/thiep/[slug]/loi-chuc">) {
  const { slug } = await params;
  const parsed = await readJson(request, 200);
  if ("error" in parsed) return parsed.error;
  if (!isInviteSlug(slug)) return reply({ error: "Không có thiệp này" }, 404);
  const body = parsed.body as { id?: unknown; hidden?: unknown } | null;
  if (!body || typeof body !== "object" || !Number.isSafeInteger(body.id) || (body.id as number) < 1 || typeof body.hidden !== "boolean") {
    return reply({ error: "Dữ liệu chưa hợp lệ" }, 400);
  }
  const auth = await requireUser(request);
  if ("error" in auth) return auth.error;
  try {
    const outcome = await callGuestFunction<string>("set_wish_hidden", { p_owner: auth.user.id, p_slug: slug, p_wish_id: body.id, p_hidden: body.hidden });
    return outcome === "ok" ? reply({ ok: true }) : reply({ error: "Không có lời chúc này" }, 404);
  } catch (error) {
    console.error(error);
    return reply({ error: "Chưa lưu được, bạn thử lại" }, 502);
  }
}

export async function DELETE(request: Request, { params }: RouteContext<"/api/cua-toi/thiep/[slug]/loi-chuc">) {
  const { slug } = await params;
  const parsed = await readJson(request, 200);
  if ("error" in parsed) return parsed.error;
  if (!isInviteSlug(slug)) return reply({ error: "Không có thiệp này" }, 404);
  const id = (parsed.body as { id?: unknown } | null)?.id;
  if (!Number.isSafeInteger(id) || (id as number) < 1) return reply({ error: "Dữ liệu chưa hợp lệ" }, 400);
  const auth = await requireUser(request);
  if ("error" in auth) return auth.error;
  try {
    const outcome = await callGuestFunction<string>("delete_wish", { p_owner: auth.user.id, p_slug: slug, p_wish_id: id });
    return outcome === "ok" ? reply({ ok: true }) : reply({ error: "Không có lời chúc này" }, 404);
  } catch (error) {
    console.error(error);
    return reply({ error: "Chưa xoá được, bạn thử lại" }, 502);
  }
}
