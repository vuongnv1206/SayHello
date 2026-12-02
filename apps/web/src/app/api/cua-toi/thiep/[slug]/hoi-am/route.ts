// Tải bảng hồi âm của một thiệp dạng CSV.
import { isInviteSlug } from "@sayhello/engine";
import { reply } from "@/lib/api";
import { requireUser } from "@/lib/couple";
import { loadGuests } from "@/lib/guest-data";
import { rsvpCsv } from "@/lib/guests";

export async function GET(request: Request, { params }: RouteContext<"/api/cua-toi/thiep/[slug]/hoi-am">) {
  const { slug } = await params;
  if (!isInviteSlug(slug)) return reply({ error: "Không có thiệp này" }, 404);
  const auth = await requireUser(request);
  if ("error" in auth) return auth.error;
  const result = await loadGuests(auth.user.id, slug);
  if ("error" in result) return result.error;
  return new Response(rsvpCsv(result.data.rsvps), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="hoi-am-${slug}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
