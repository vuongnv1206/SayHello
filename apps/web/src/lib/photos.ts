import "server-only";
import { arrange, type LayoutRecord, type PhotoLayout } from "./photo-layout";
import { callGuestFunction } from "@/lib/guest-store";

export type Photo = { slot: string; id: string; object_key: string };
export const photoUrl = (slug: string, id: string) => `/api/thiep/${slug}/anh/${id}/`;
export const validPhotoSlot = (slot: string) => /^(hero|groom|bride)$|^album-[1-8]$|^library-[a-f0-9-]{36}$/.test(slot);
export const listPhotos = (slug: string, owner: string | null) =>
  callGuestFunction<Photo[] | null>("get_photos", { p_owner: owner, p_slug: slug });

// Khi có ảnh riêng, mọi khung đều dùng ảnh riêng thay vì lẫn ảnh minh hoạ của mẫu.
export function withPhotos<T extends object>(demo: T, slug: string, photos: Photo[]) {
  if (!photos.length) return { ...demo, images: { personal: true, album: [] } };
  const urls = Object.fromEntries(photos.map((p) => [p.slot, photoUrl(slug, p.id)]));
  const frames = photos.filter(p => p.slot.startsWith("album-")).sort((a,b) => a.slot.localeCompare(b.slot));
  const album = frames.map(p => photoUrl(slug, p.id));
  const fallback = urls.hero || album[0] || photoUrl(slug, photos[0].id);
  return { ...demo, images: {
    hero: urls.hero || fallback, groom: urls.groom || fallback, bride: urls.bride || fallback,
    couple: urls.hero || fallback, preview: urls.hero || fallback, thanks: album.at(-1) || fallback,
    albumSlots: frames.map(p => p.slot),
    album: album.length ? album : photos.map((p) => photoUrl(slug, p.id)),
  } };
}

export async function storageRequest(path: string, init: RequestInit = {}) {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Chưa cấu hình Storage");
  const headers = new Headers(init.headers);
  headers.set("apikey", key);
  if (key.startsWith("eyJ")) headers.set("authorization", `Bearer ${key}`);
  const response = await fetch(`${url}/storage/v1/${path}`, { ...init, headers, cache: "no-store", signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`Storage: HTTP ${response.status}`);
  return response;
}
export async function removePhotoObjects(keys: string[]) {
  if (!keys.length) return;
  await storageRequest("object/wedding-photos", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: keys }) });
}
export async function drainPhotoCleanup() {
  const keys = await callGuestFunction<string[]>("pending_photo_cleanup", {});
  if (!keys.length) return;
  await removePhotoObjects(keys);
  // PostgREST nhận JSON array dưới dạng text[], local gateway chuyển riêng tham số này.
  await callGuestFunction("complete_photo_cleanup", { p_keys: keys });
}

export const readLayout = (slug:string, owner:string|null, theme:string) =>
  callGuestFunction<LayoutRecord|null>("photo_layout",{p_slug:slug,p_owner:owner,p_theme:theme});

export async function photoData<T extends object>(demo:T,slug:string,owner:string|null,theme:string) {
  const [photos,record] = await Promise.all([listPhotos(slug,owner),readLayout(slug,owner,theme)]);
  return layoutData(demo,slug,theme,photos,record);
}

export async function shareCover(slug:string, owner:string|null, theme:string) {
  const [photos,record] = await Promise.all([listPhotos(slug,owner),readLayout(slug,owner,theme)]);
  if (!photos?.length) return;
  const {images} = layoutData({},slug,theme,photos,record);
  const hero = "hero" in images ? images.hero : "";
  const photo = photos.find(p => photoUrl(slug,p.id) === hero);
  if (!photo) return;
  const response = await storageRequest(`object/authenticated/wedding-photos/${photo.object_key}`);
  return {bytes:Buffer.from(await response.arrayBuffer()),focus:record?.data?.focus?.[photo.id] ?? 50};
}

function layoutData<T extends object>(demo:T,slug:string,theme:string,photos:Photo[]|null,record:LayoutRecord|null) {
  if (!photos?.length) return {...demo,images:{personal:true,album:[]}};
  if (!record?.data && !photos.some(p=>p.slot.startsWith("library-"))) return withPhotos(demo,slug,photos);
  const layout:PhotoLayout = arrange(photos,record?.data);
  const byId = new Map(photos.map(p=>[p.id,p]));
  const url = (id?:string) => id && byId.has(id) ? photoUrl(slug,id) : "";
  const album = layout.order.map(url);
  const hero = url(layout.roles.hero) || album[0] || "";
  return {...demo, images:{
    hero,couple:hero,preview:hero,bride:url(layout.roles.bride),groom:url(layout.roles.groom),
    thanks:url(layout.roles.thanks)||album.at(-1)||hero,album,
    ...(theme === "korean" ? { photoNotes: layout.order.map(id => layout.notes?.[id] || "") } : {}),
    albumSlots:layout.order.map(id=>byId.get(id)?.slot), personal:true,
    focus:Object.fromEntries(Object.entries(layout.focus).filter(([id])=>byId.has(id)).map(([id,y])=>[url(id),y]))
  }};
}
