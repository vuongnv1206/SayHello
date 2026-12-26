// Việc chung của các đường API cặp đôi: bắt buộc đăng nhập, kiểm tra mẫu và chủ đề, gọi hàm tạo/sửa thiệp.
import "server-only";
import { isInviteSlug, MAX_INVITATIONS, parseInvitationInput } from "@sayhello/engine";
import { currentUser, type SessionUser } from "@/lib/auth";
import { isSecure, reply } from "@/lib/api";
import { callGuestFunction, guestStoreReady } from "@/lib/guest-store";
import { drainPhotoCleanup } from "./photos";
import { THEMES, getThemeVariants, isArchivedTheme } from "@/lib/themes";

export async function requireUser(request: Request): Promise<{ user: SessionUser } | { error: Response }> {
  if (!guestStoreReady()) return { error: reply({ error: "Chưa bật nơi lưu thiệp" }, 503) };
  try {
    const user = await currentUser(isSecure(request));
    return user ? { user } : { error: reply({ error: "Bạn cần đăng nhập" }, 401) };
  } catch (error) {
    console.error(error);
    return { error: reply({ error: "Chưa kiểm tra được đăng nhập, bạn thử lại" }, 502) };
  }
}

// Thân yêu cầu tạo/sửa thiệp lớn hơn content (còn slug, mẫu, ô bỏ trống); content bị chặn riêng trong parseInvitationInput
export const MAX_BODY = 16000;

const FAILURES: Record<string, [number, string]> = {
  slug_taken: [409, "Địa chỉ này đã có người dùng, bạn chọn địa chỉ khác"],
  limit_reached: [403, `Mỗi tài khoản tạo tối đa ${MAX_INVITATIONS} thiệp`],
  invalid_slug: [400, "Địa chỉ thiệp chưa hợp lệ"],
  not_found: [404, "Không có thiệp này"],
  invalid: [400, "Dữ liệu chưa hợp lệ"],
};

/** Tạo (slug trong body) hoặc sửa (slug ở đường dẫn) một thiệp của người đã đăng nhập. */
export async function saveInvitation(body: unknown, user: SessionUser, existingSlug?: string) {
  if (existingSlug !== undefined && !isInviteSlug(existingSlug)) return reply({ error: FAILURES.not_found[1] }, 404);
  const input = parseInvitationInput(body, existingSlug ? { slug: existingSlug } : {});
  if (!input.ok) return reply({ error: input.error }, 400);
  const v = input.value;
  const entry = Object.hasOwn(THEMES, v.theme) ? THEMES[v.theme] : undefined;
  if (!entry) return reply({ error: "Bạn chưa chọn mẫu thiệp" }, 400);
  if (v.palette && !getThemeVariants(entry).some((variant) => variant.id === v.palette)) return reply({ error: "Chủ đề không thuộc mẫu này" }, 400);
  try {
    if (isArchivedTheme(v.theme)) {
      const saved = existingSlug
        ? await callGuestFunction<{ theme: string } | null>("get_my_invitation", { p_owner: user.id, p_slug: existingSlug })
        : null;
      if (saved?.theme !== v.theme) {
        return reply({ error: "Mẫu này đã ngừng nhận thiệp mới. Hãy chọn mẫu khác." }, 400);
      }
    }
    const revision = existingSlug ? (body as {studioRevision?:unknown}).studioRevision : undefined;
    if (revision !== undefined && (typeof revision !== "string" || !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(revision))) {
      return reply({error:"Phiên bản thiệp không hợp lệ."},400);
    }
    const outcome = await callGuestFunction<string>(revision ? "update_studio_invitation" : existingSlug ? "update_invitation" : "create_invitation", {
      ...(revision ? {p_revision:revision} : {}),
      p_owner: user.id, p_slug: v.slug, p_theme: v.theme, p_palette: v.palette, p_content: v.content, p_published: v.published,
      p_accepting: v.accepting,
    });
    if (outcome === "conflict") return reply({error:"Thiệp đã thay đổi ở nơi khác. Hãy giữ tab này và mở lại thiệp ở tab mới để đối chiếu trước khi cập nhật."},409);
    if (revision && outcome==="ok") await drainPhotoCleanup().catch(console.error);
    if (outcome === "ok") return reply({ ok: true, slug: v.slug }, existingSlug ? 200 : 201);
    const [status, error] = FAILURES[outcome] || [400, FAILURES.invalid[1]];
    return reply({ error }, status);
  } catch (error) {
    console.error(error);
    return reply({ error: "Chưa lưu được, bạn thử lại" }, 502);
  }
}
