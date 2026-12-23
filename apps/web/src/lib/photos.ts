import "server-only";
import { callGuestFunction } from "@/lib/guest-store";

export type Photo = { slot: string; id: string; object_key: string };
export const photoUrl = (slug: string, id: string) => `/api/thiep/${slug}/anh/${id}/`;
export const validPhotoSlot = (slot: string) => /^(hero|groom|bride)(-cutout)?$|^album-[1-8]$/.test(slot);
export const listPhotos = (slug: string, owner: string | null) =>
  callGuestFunction<Photo[] | null>("get_photos", { p_owner: owner, p_slug: slug });

// Khi có ảnh riêng, mọi khung đều dùng ảnh riêng thay vì lẫn ảnh minh hoạ của mẫu.
export function withPhotos<T extends object>(demo: T, slug: string, photos: Photo[]) {
  if (!photos.length) return demo;
  const plain = photos.filter((p) => !p.slot.endsWith("-cutout"));
  const originals = plain.length ? plain : photos;
  const urls = Object.fromEntries(photos.map((p) => [p.slot, photoUrl(slug, p.id)]));
  const frames = originals.filter(p => p.slot.startsWith("album-")).sort((a,b) => a.slot.localeCompare(b.slot));
  const album = frames.map(p => photoUrl(slug, p.id));
  const fallback = urls.hero || album[0] || photoUrl(slug, originals[0].id);
  return { ...demo, images: {
    hero: urls.hero || fallback, groom: urls.groom || fallback, bride: urls.bride || fallback,
    couple: urls.hero || fallback, preview: urls.hero || fallback, thanks: album.at(-1) || fallback,
    cutout: urls["hero-cutout"] || "",
    albumSlots: frames.map(p => p.slot),
    album: album.length ? album : originals.map((p) => photoUrl(slug, p.id)),
    cutouts: Object.fromEntries(["hero", "groom", "bride"].filter((s) => urls[`${s}-cutout`]).map((s) => [s, urls[`${s}-cutout`]])),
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
