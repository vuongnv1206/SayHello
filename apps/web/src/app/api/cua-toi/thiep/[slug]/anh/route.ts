import { randomUUID } from "node:crypto";
import { roles, type LayoutRecord, type PhotoLayout } from "@/lib/photo-layout";
import { THEMES } from "@/lib/themes";
import { readLayout } from "@/lib/photos";
import sharp from "sharp";
import { isInviteSlug } from "@sayhello/engine";
import { readJson, reply, sameOrigin, tooMany } from "@/lib/api";
import { requireUser } from "@/lib/couple";
import { callGuestFunction } from "@/lib/guest-store";
import { drainPhotoCleanup, listPhotos, photoUrl, removePhotoObjects, storageRequest, validPhotoSlot } from "@/lib/photos";

const MAX = 4 * 1024 * 1024;
type Context = RouteContext<"/api/cua-toi/thiep/[slug]/anh">;

function editPhoto<T>(request:Request, action:"set_photo"|"photo_layout", args:Record<string,unknown>) {
  const revision = request.headers.get("X-Studio-Revision");
  if (revision===null) return callGuestFunction<T>(action,args);
  return callGuestFunction<T>("studio_edit_photo",{
    p_owner:args.p_owner,p_slug:args.p_slug,p_revision:revision,
    p_action:action==="set_photo"?"slot":"layout",
    p_input:action==="set_photo"?{slot:args.p_slot,id:args.p_id,expected:args.p_expected}:
      {theme:args.p_theme,revision:args.p_revision,data:args.p_data},
  });
}

export async function GET(request: Request, { params }: Context) {
  const { slug } = await params;
  if (!isInviteSlug(slug)) return reply({ error: "Không có thiệp này" }, 404);
  const auth = await requireUser(request);
  if ("error" in auth) return auth.error;
  try {
    const photos = await listPhotos(slug, auth.user.id);
    const theme = new URL(request.url).searchParams.get("theme");
    const layout = theme && Object.hasOwn(THEMES,theme) ? await readLayout(slug,auth.user.id,theme) : null;
    return photos ? reply({ layout, photos: photos.map(({ slot, id }) => ({ slot, id, url: photoUrl(slug, id) })) }) : reply({ error: "Không có thiệp này" }, 404);
  } catch (error) { console.error(error); return reply({ error: "Chưa đọc được ảnh" }, 502); }
}

export async function POST(request: Request, { params }: Context) {
  if (!sameOrigin(request)) return reply({ error: "Yêu cầu không hợp lệ" }, 403);
  const { slug } = await params;
  const requested = new URL(request.url).searchParams.get("slot") || "";
  const retryId = request.headers.get("X-Studio-Upload");
  if (retryId !== null && (requested !== "library" || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(retryId))) {
    return reply({ error: "Mã tải ảnh không hợp lệ" }, 400);
  }
  const slot = requested === "library" ? "library-" + (retryId || randomUUID()) : requested;
  if (requested.startsWith("library-")) return reply({error:"Hãy tải ảnh mới vào thư viện"},400);
  if (!isInviteSlug(slug) || !validPhotoSlot(slot)) return reply({ error: "Vị trí ảnh không hợp lệ" }, 400);
  const auth = await requireUser(request);
  if ("error" in auth) return auth.error;
  if (tooMany(`photo:${auth.user.id}`, 30, 60000)) return reply({ error: "Bạn tải ảnh quá nhanh, vui lòng thử lại sau một phút" }, 429);
  if (!/^image\/(jpeg|png|webp)$/.test(request.headers.get("content-type") || "")) return reply({ error: "Chọn ảnh JPEG, PNG hoặc WebP" }, 415);
  if (Number(request.headers.get("content-length") || 0) > MAX) return reply({ error: "Ảnh tối đa 4 MB" }, 413);
  let key = "";
  let attached = false;
  try {
    const photos = await listPhotos(slug, auth.user.id);
    if (!photos) return reply({ error: "Không có thiệp này" }, 404);
    // An earlier upload may have committed before the browser lost its response.
    const existing = retryId && photos.find(photo => photo.slot === slot);
    if (existing) return reply({ photo: { slot, id: existing.id, url: photoUrl(slug, existing.id) } });
    const chunks: Uint8Array[] = [];
    let size = 0;
    const reader = request.body?.getReader();
    if (!reader) return reply({ error: "Thiếu ảnh" }, 400);
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > MAX) { await reader.cancel(); return reply({ error: "Ảnh tối đa 4 MB" }, 413); }
      chunks.push(value);
    }
    let image: Buffer;
    try {
      const input = sharp(Buffer.concat(chunks), { limitInputPixels: 40000000, animated: false });
      const metadata = await input.metadata();
      if (!metadata.format || !["jpeg", "png", "webp"].includes(metadata.format) || (metadata.pages || 1) > 1) throw new Error("format");
      image = await input.rotate().resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true }).webp({ quality: 85 }).toBuffer();
    } catch { return reply({ error: "Ảnh không hợp lệ hoặc quá 40 megapixel" }, 400); }
    if (image.length > MAX) return reply({ error: "Ảnh sau xử lý vẫn quá lớn, vui lòng giảm kích thước" }, 413);
    const id = randomUUID();
    key = `${auth.user.id}/${id}.webp`;
    await drainPhotoCleanup().catch(console.error);
    const reserved = await callGuestFunction<string>("reserve_photo_upload", { p_owner: auth.user.id, p_slug: slug, p_id: id });
    if (reserved !== "ok") return reply({ error: reserved === "limit_reached" ? "Còn nhiều ảnh chờ dọn. Vui lòng thử lại sau." : "Không có thiệp này" }, reserved === "limit_reached" ? 429 : 404);
    await storageRequest(`object/wedding-photos/${key}`, { method: "POST", headers: { "Content-Type": "image/webp" }, body: new Uint8Array(image) });
    const result = await editPhoto<{ status: string; old_key: string | null }>(request,"set_photo", {
      p_owner: auth.user.id, p_slug: slug, p_slot: slot, p_id: id, p_expected: photos.find((p) => p.slot === slot)?.id || null,
    });
    if (result.status !== "ok") {
      await removePhotoObjects([key]); key = "";
      return reply({ error: "Ảnh đã thay đổi hoặc thiệp đã bị xoá. Tải lại trước khi thử lại." }, 409);
    }
    attached = true;
    await drainPhotoCleanup().catch(console.error);
    return reply({ photo: { slot, id, url: photoUrl(slug, id) } }, 201);
  } catch (error) {
    // File chưa gắn vào thiệp có bản ghi cleanup chờ một giờ; RPC thành công xoá bản ghi đó.
    console.error(error, key && !attached ? "Ảnh có thể cần dọn sau khi xác minh DB" : "");
    return reply({ error: "Chưa lưu được ảnh, vui lòng thử lại" }, 502);
  }
}

export async function DELETE(request: Request, { params }: Context) {
  const parsed = await readJson(request, 200);
  if ("error" in parsed) return parsed.error;
  const body = parsed.body as { slot?: string; id?: string } | null;
  const { slug } = await params;
  if (!isInviteSlug(slug) || typeof body?.slot !== "string" || !validPhotoSlot(body.slot) || !/^[a-f0-9-]{36}$/.test(body.id || "")) return reply({ error: "Ảnh không hợp lệ" }, 400);
  const auth = await requireUser(request);
  if ("error" in auth) return auth.error;
  try {
    const result = await editPhoto<{ status: string; old_key: string | null }>(request,"set_photo", { p_owner: auth.user.id, p_slug: slug, p_slot: body.slot, p_id: null, p_expected: body.id });
    if (result.status !== "ok") return reply({ error: "Ảnh đã thay đổi hoặc không thuộc thiệp này" }, result.status === "not_found" ? 404 : 409);
    await drainPhotoCleanup().catch(console.error);
    return reply({ ok: true });
  } catch (error) { console.error(error); return reply({ error: "Chưa xoá được ảnh" }, 502); }
}

export async function PATCH(request: Request, {params}:Context) {
  const parsed = await readJson(request,64000);
  if ("error" in parsed) return parsed.error;
  const {slug} = await params;
  const auth = await requireUser(request);
  if ("error" in auth) return auth.error;
  const body = parsed.body as {theme:string;revision:number;data:PhotoLayout};
  const d = body?.data;
  if (!isInviteSlug(slug) || !Object.hasOwn(THEMES,body?.theme) || !Number.isSafeInteger(body?.revision)
    || !d || !Array.isArray(d.order) || !d.roles || !d.focus || typeof d.palette!=="string" || d.palette.length>100
    || (d.notes !== undefined && (body.theme !== "korean" || !d.notes || typeof d.notes !== "object" || Array.isArray(d.notes)
        || Object.values(d.notes).some(note => typeof note !== "string" || note.length > 160)))
    || new Set(d.order).size!==d.order.length || Object.keys(d.roles).some(k=>!Object.hasOwn(roles,k))
    || Object.values(d.focus).some(y=>!Number.isInteger(y)||y<0||y>100)) return reply({error:"Bố cục không hợp lệ"},400);
  const photos = await listPhotos(slug,auth.user.id);
  const allowed = new Set(photos?.filter(p=>!p.slot.endsWith("-cutout")).map(p=>p.id));
  if (!photos || [...d.order,...Object.values(d.roles),...Object.keys(d.focus),...Object.keys(d.notes || {})].some(id=>!allowed.has(id)))
    return reply({error:"Ảnh đã thay đổi. Vui lòng tải lại."},409);
  const result = await editPhoto<LayoutRecord|null>(request,"photo_layout",{
    p_owner:auth.user.id,p_slug:slug,p_theme:body.theme,p_revision:body.revision,
    p_data:{roles:d.roles,order:d.order,palette:d.palette,focus:d.focus,...(d.notes ? { notes: d.notes } : {})}
  });
  return result && !result.conflict ? reply(result) : reply({error:"Bố cục đã thay đổi ở cửa sổ khác. Tải lại để xem."},409);
}
