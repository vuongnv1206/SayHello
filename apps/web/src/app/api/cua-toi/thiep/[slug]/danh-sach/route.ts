import { isInviteSlug } from "@sayhello/engine";
import { readJson, reply } from "@/lib/api";
import { requireUser } from "@/lib/couple";
import { callGuestFunction } from "@/lib/guest-store";

export async function GET(request: Request, { params }: RouteContext<"/api/cua-toi/thiep/[slug]/danh-sach">) {
  const { slug } = await params;
  if (!isInviteSlug(slug)) return reply({ error: "Không có thiệp này" }, 404);
  const auth = await requireUser(request);
  if ("error" in auth) return auth.error;
  try {
    const data = await callGuestFunction("get_contacts", { p_owner: auth.user.id, p_slug: slug });
    return data ? reply(data) : reply({ error: "Không có thiệp này" }, 404);
  } catch (error) { console.error(error); return reply({ error: "Chưa đọc được danh sách" }, 502); }
}

export async function PUT(request: Request, { params }: RouteContext<"/api/cua-toi/thiep/[slug]/danh-sach">) {
  const { slug } = await params;
  // JSON.stringify có thể nhân đôi dấu xuống dòng, dấu nháy và gạch chéo ngược.
  // Giới hạn nội dung sau parse vẫn là 100000 byte UTF-8 ở dưới.
  const parsed = await readJson(request, 220000);
  if ("error" in parsed) return parsed.error;
  if (!isInviteSlug(slug)) return reply({ error: "Không có thiệp này" }, 404);
  const body = parsed.body as { text?: unknown; revision?: unknown } | null;
  if (!body || typeof body.text !== "string" || Buffer.byteLength(body.text) > 100000 || /[\u0000\p{Surrogate}]/u.test(body.text) || !Number.isInteger(body.revision) || Number(body.revision) < 0 || Number(body.revision) > 2147483646)
    return reply({ error: "Danh sách tối đa 100 KB, cần phiên bản hợp lệ" }, 400);
  const auth = await requireUser(request);
  if ("error" in auth) return auth.error;
  try {
    const status = await callGuestFunction<string>("save_contacts", { p_owner: auth.user.id, p_slug: slug, p_text: body.text, p_revision: body.revision });
    if (status === "ok") return reply({ revision: Number(body.revision) + 1 });
    return reply({ error: status === "conflict" ? "Danh sách đã thay đổi trên thiết bị khác. Tải lại danh sách trước khi lưu." : "Không có thiệp này" }, status === "conflict" ? 409 : 404);
  } catch (error) { console.error(error); return reply({ error: "Chưa lưu được danh sách" }, 502); }
}
