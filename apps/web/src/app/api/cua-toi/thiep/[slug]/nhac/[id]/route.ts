import { isInviteSlug } from "@sayhello/engine";
import { callGuestFunction } from "@/lib/guest-store";
import { requireUser } from "@/lib/couple";
import { reply, sameOrigin, tooMany } from "@/lib/api";
import { uploadId, validMp3, maxAudioBytes } from "@sayhello/engine/music";

export async function POST(request: Request, { params }: RouteContext<"/api/cua-toi/thiep/[slug]/nhac/[id]">) {
  const { slug, id } = await params;
  if (!sameOrigin(request)) return reply({ error: "Yêu cầu không hợp lệ" }, 403);
  if (!isInviteSlug(slug) || !uploadId("upload-"+id)) return reply({},400);
  const auth = await requireUser(request);
  if ("error" in auth) return auth.error;
  if (tooMany("audio:"+auth.user.id,10,60000)) return reply({error:"Vui lòng thử lại sau một phút."},429);
  if (!request.body || request.headers.get("content-type") !== "audio/mpeg") return reply({},415);
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  for (;;) {
    const {done,value} = await reader.read();
    if (done) break;
    size += value.length;
    if (size > maxAudioBytes) {
      await reader.cancel();
      return reply({},413);
    }
    chunks.push(value);
  }
  const bytes = Buffer.concat(chunks);
  if (!validMp3(bytes)) return reply({error:"Hãy chọn tệp MP3 khác."},415);
  const ok = await callGuestFunction<boolean>("stage_music",{
    p_owner:auth.user.id, p_slug:slug, p_id:id, p_audio:bytes.toString("base64"),
  });
  return reply({ok},ok ? 200 : 409);
}
