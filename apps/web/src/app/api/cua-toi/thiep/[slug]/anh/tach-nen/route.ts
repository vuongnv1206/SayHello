import { randomUUID } from "node:crypto";
import { isInviteSlug } from "@sayhello/engine";
import { readJson, reply, sameOrigin, tooMany } from "@/lib/api";
import { BgRemoveConfigError, bgRemoveReady, removeBackground } from "@/lib/bg-remove";
import { requireUser } from "@/lib/couple";
import { callGuestFunction } from "@/lib/guest-store";
import { drainPhotoCleanup, listPhotos, photoUrl, removePhotoObjects, storageRequest } from "@/lib/photos";

const AI_CUTOUT_LIMIT = 5;
const SOURCE_SLOTS = new Set(["hero", "groom", "bride"]);
type Context = RouteContext<"/api/cua-toi/thiep/[slug]/anh/tach-nen">;

export async function POST(request: Request, { params }: Context) {
  if (!sameOrigin(request)) return reply({ error: "Yêu cầu không hợp lệ" }, 403);
  const { slug } = await params;
  if (!isInviteSlug(slug)) return reply({ error: "Không có thiệp này" }, 404);
  const auth = await requireUser(request);
  if ("error" in auth) return auth.error;
  if (tooMany(`ai-cutout:${auth.user.id}`, 10, 60000)) {
    return reply({ error: "Bạn thao tác tách nền quá nhanh, vui lòng thử lại sau một phút" }, 429);
  }
  if (!bgRemoveReady()) {
    return reply({ error: "Tính năng tách nền AI chưa được kích hoạt trên máy chủ" }, 503);
  }

  const parsed = await readJson(request, 200);
  if ("error" in parsed) return parsed.error;
  const sourceSlot = (parsed.body as { sourceSlot?: unknown } | null)?.sourceSlot;
  if (typeof sourceSlot !== "string" || !SOURCE_SLOTS.has(sourceSlot)) {
    return reply({ error: "Chỉ hỗ trợ tách nền cho ảnh đôi, chú rể hoặc cô dâu" }, 400);
  }

  let key = "";
  let attached = false;
  try {
    const photos = await listPhotos(slug, auth.user.id);
    if (!photos) return reply({ error: "Không có thiệp này" }, 404);
    const sourcePhoto = photos.find((p) => p.slot === sourceSlot);
    if (!sourcePhoto) return reply({ error: "Hãy tải ảnh gốc lên trước khi tách nền AI" }, 400);

    const quota = await callGuestFunction<string>("consume_ai_cutout", {
      p_owner: auth.user.id,
      p_slug: slug,
      p_limit: AI_CUTOUT_LIMIT,
    });
    if (quota === "not_found") return reply({ error: "Không có thiệp này" }, 404);
    if (quota === "limit_reached") {
      return reply({ error: `Thiệp đã dùng hết ${AI_CUTOUT_LIMIT} lượt tách nền AI tự động` }, 429);
    }

    const sourceRes = await storageRequest(`object/authenticated/wedding-photos/${sourcePhoto.object_key}`);
    const sourceBuffer = Buffer.from(await sourceRes.arrayBuffer());
    const cutoutBuffer = await removeBackground(sourceBuffer);

    const targetSlot = `${sourceSlot}-cutout`;
    const id = randomUUID();
    key = `${auth.user.id}/${id}.webp`;
    await drainPhotoCleanup().catch(console.error);
    const reserved = await callGuestFunction<string>("reserve_photo_upload", {
      p_owner: auth.user.id,
      p_slug: slug,
      p_id: id,
    });
    if (reserved !== "ok") {
      return reply(
        { error: reserved === "limit_reached" ? "Còn nhiều ảnh chờ dọn. Vui lòng thử lại sau." : "Không có thiệp này" },
        reserved === "limit_reached" ? 429 : 404
      );
    }

    await storageRequest(`object/wedding-photos/${key}`, {
      method: "POST",
      headers: { "Content-Type": "image/webp" },
      body: new Uint8Array(cutoutBuffer),
    });

    const result = await callGuestFunction<{ status: string; old_key: string | null }>("set_photo", {
      p_owner: auth.user.id,
      p_slug: slug,
      p_slot: targetSlot,
      p_id: id,
      p_expected: photos.find((p) => p.slot === targetSlot)?.id || null,
    });
    if (result.status !== "ok") {
      await removePhotoObjects([key]);
      key = "";
      return reply({ error: "Ảnh đã thay đổi hoặc thiệp đã bị xoá. Tải lại trước khi thử lại." }, 409);
    }
    attached = true;
    await drainPhotoCleanup().catch(console.error);
    return reply({ photo: { slot: targetSlot, id, url: photoUrl(slug, id) } }, 201);
  } catch (error) {
    if (error instanceof BgRemoveConfigError) return reply({ error: error.message }, 503);
    console.error(error, key && !attached ? "Ảnh cutout có thể cần dọn" : "");
    return reply({ error: "Chưa tách nền được ảnh, vui lòng thử lại" }, 502);
  }
}
