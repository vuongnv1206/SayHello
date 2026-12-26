import { isInviteSlug } from "@sayhello/engine";
import { reply } from "@/lib/api";
import { requireUser } from "@/lib/couple";
import { callGuestFunction } from "@/lib/guest-store";
import { isArchivedTheme, THEMES } from "@/lib/themes";

type Release = {theme:string;palette:string;content:Record<string,unknown>};

export async function GET(request:Request,{params}: RouteContext<"/api/cua-toi/thiep/[slug]/lich-su">) {
  const {slug} = await params;
  const missing = () => reply({error:"Không có thiệp này"},404);
  if (!isInviteSlug(slug)) return missing();
  const auth = await requireUser(request);
  if ("error" in auth) return auth.error;
  try {
    const result = await callGuestFunction<{theme:string;items:Release[]}|null>("studio_history_for_owner",{
      p_owner:auth.user.id,p_slug:slug,
    });
    if (!result) return missing();
    return reply({items:result.items.map(item=>({
      ...item, title:THEMES[item.theme]?.theme.name || item.theme,
      available:Object.hasOwn(THEMES,item.theme) && (!isArchivedTheme(item.theme) || item.theme===result.theme),
    }))});
  } catch {
    return reply({error:"Chưa đọc được lịch sử phát hành."},502);
  }
}
