import { currentUser } from "@/lib/auth";
import { shareCover } from "@/lib/photos";
import { isInviteSlug, parseInvitationInput } from "@sayhello/engine";
import { isSecure, clientIp, readJson, reply, tooMany } from "@/lib/api";
import { shareImage } from "@/lib/share-image";
import { THEMES } from "@/lib/themes";

export async function POST(request: Request) {
  const parsed = await readJson(request,64000);
  if ("error" in parsed) return parsed.error;
  if (tooMany("share-image:"+clientIp(request),24,60000)) return reply({error:"Vui lòng thử lại sau một phút."},429);
  const body = parsed.body as {theme?:string; portrait?:boolean; photoSlug?:string; reserve?:boolean};
  if (typeof body?.theme !== "string" || !Object.hasOwn(THEMES,body.theme)) return reply({},400);
  const result = parseInvitationInput(body,{slug:"xem-thu"});
  if (!result.ok) return reply({error:result.error},400);
  try {
    let cover;
    if (body.photoSlug) {
      const user = await currentUser(isSecure(request));
      if (!user || typeof body.photoSlug!=="string" || !isInviteSlug(body.photoSlug)) return reply({},403);
      cover = await shareCover(body.photoSlug,user.id,body.theme);
    }
    return await shareImage({cover,reserve:body.reserve===true,entry:THEMES[body.theme],palette:result.value.palette,content:result.value.content,
      slug:"xem-thu",privateDraft:true,portrait:body.portrait===true});
  } catch { return reply({error:"Chưa tạo được ảnh. Hãy thử lại."},502); }
}
