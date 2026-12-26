import { isInviteSlug } from "@sayhello/engine";
import { callGuestFunction } from "@/lib/guest-store";
import { currentUser } from "@/lib/auth";
import { isSecure, reply } from "@/lib/api";
import { uploadId } from "@sayhello/engine/music";

export async function GET(request: Request, { params }: RouteContext<"/api/thiep/[slug]/nhac/[id]">) {
  const { slug, id } = await params;
  if (!isInviteSlug(slug) || !uploadId("upload-"+id)) return reply({},404);
  const read = (owner: string|null) => callGuestFunction<string|null>("read_music",{p_owner:owner,p_slug:slug,p_id:id});
  let data = await read(null);
  if (!data) {
    const user = await currentUser(isSecure(request));
    if (user) data = await read(user.id);
  }
  if (!data) return reply({},404);
  const audio = Buffer.from(data,"base64");
  const length = audio.length;
  const headers = new Headers({"Content-Type":"audio/mpeg","Cache-Control":"private, no-store",
    "X-Content-Type-Options":"nosniff","Accept-Ranges":"bytes"});
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") || "");
  const start = range ? (range[1] ? Number(range[1]) : Math.max(0,length-Number(range[2]))) : 0;
  const end = range?.[1] && range[2] ? Math.min(length-1,Number(range[2])) : length-1;
  if (start > end) return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+length}});
  if (range) headers.set("Content-Range","bytes "+start+"-"+end+"/"+length);
  headers.set("Content-Length",String(end-start+1));
  return new Response(audio.subarray(start,end+1),{headers,status:range ? 206 : 200});
}
