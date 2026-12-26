import { isInviteSlug } from "@sayhello/engine";
import { readJson, reply } from "@/lib/api";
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

export async function POST(request:Request,{params}: RouteContext<"/api/cua-toi/thiep/[slug]/lich-su">) {
  const {slug} = await params;
  if (!isInviteSlug(slug)) return reply({error:"Không có thiệp này"},404);
  const auth = await requireUser(request);
  if ("error" in auth) return auth.error;
  const input = await readJson(request,512);
  if ("error" in input) return input.error;
  const {revision,release} = (input.body || {}) as Record<string,unknown>;
  const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
  if (typeof revision!=="string" || !uuid.test(revision) || typeof release!=="string" || !uuid.test(release))
    return reply({error:"Phiên bản không hợp lệ."},400);
  try {
    const status = await callGuestFunction<string>("restore_studio_photos",{
      p_owner:auth.user.id,p_slug:slug,p_revision:revision,p_release:release,
    });
    if (status==="conflict") return reply({error:"Thiệp đã thay đổi hoặc có ảnh nháp. Hãy tải lại và kiểm tra trước khi khôi phục."},409);
    if (status!=="ok") return reply({error:"Không tìm thấy bản ảnh này."},404);
    return reply({ok:true});
  } catch {
    return reply({error:"Chưa khôi phục được ảnh. Hãy tải lại để kiểm tra."},502);
  }
}
