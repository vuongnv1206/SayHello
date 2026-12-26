import { parseInvitationInput } from "@sayhello/engine";
import { clientIp, readJson, reply, tooMany } from "@/lib/api";
import { shareImage } from "@/lib/share-image";
import { THEMES } from "@/lib/themes";

export async function POST(request: Request) {
  const parsed = await readJson(request,64000);
  if ("error" in parsed) return parsed.error;
  if (tooMany("share-image:"+clientIp(request),24,60000)) return reply({error:"Vui lòng thử lại sau một phút."},429);
  const body = parsed.body as {theme?:string; portrait?:boolean};
  if (typeof body?.theme !== "string" || !Object.hasOwn(THEMES,body.theme)) return reply({},400);
  const result = parseInvitationInput(body,{slug:"xem-thu"});
  if (!result.ok) return reply({error:result.error},400);
  try {
    return await shareImage({entry:THEMES[body.theme],palette:result.value.palette,content:result.value.content,
      slug:"xem-thu",privateDraft:true,portrait:body.portrait===true});
  } catch { return reply({error:"Chưa tạo được ảnh. Hãy thử lại."},502); }
}
