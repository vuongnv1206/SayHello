import { isInviteSlug } from "@sayhello/engine";
import { currentUser } from "@/lib/auth";
import { isSecure, reply } from "@/lib/api";
import { listPhotos, storageRequest } from "@/lib/photos";

export async function GET(request: Request, { params }: RouteContext<"/api/thiep/[slug]/anh/[id]">) {
  const { slug, id } = await params;
  if (!isInviteSlug(slug) || !/^[a-f0-9-]{36}$/.test(id)) return reply({ error: "Không có ảnh này" }, 404);
  try {
    let photos = await listPhotos(slug, null);
    if (!photos?.some(p=>p.id===id)) {
      const user = await currentUser(isSecure(request));
      photos = user ? await listPhotos(slug, user.id) : null;
    }
    const photo = photos?.find((p) => p.id === id);
    if (!photo) return reply({ error: "Không có ảnh này" }, 404);
    const image = await storageRequest(`object/authenticated/wedding-photos/${photo.object_key}`);
    return new Response(image.body, { headers: { "Content-Type": "image/webp", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });
  } catch (error) { console.error(error); return reply({ error: "Chưa đọc được ảnh" }, 502); }
}
