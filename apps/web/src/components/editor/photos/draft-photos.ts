import { framedBlob } from "./frame-blob";
import { arrangeDraftPhotos, type PhotoPlacement } from "../draft-history";

// Lưu ảnh nháp phía trình duyệt (IndexedDB) khi chưa tạo slug trên máy chủ.
export type DraftPhotoMeta = {
  id: string;
  slotKey?: string;
  ratio?: number;
  sample?: Uint8ClampedArray;
  digest?: string;
  name: string;
  role: "" | "hero" | "bride" | "groom" | "thanks";
  focus: 20 | 50 | 80;
  order: number;
  createdAt: number;
};

export type DraftPhotoRecord = DraftPhotoMeta & { blob: Blob; original?: File; preserved?: true; retiredUploads?: string[]; uploadFrame?: string; uploadId?: string };

export type DraftPhotoItem = DraftPhotoMeta & { url: string; size: number; preserved?: true };

const DB_NAME = "sayhello-draft-photos";
const STORE_NAME = "photos";
const DB_VERSION = 1;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function txDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export async function listDraftPhotos(requireAccess = false): Promise<DraftPhotoRecord[]> {
  try {
    const db = await openDb();
    const tx = db.transaction(STORE_NAME, "readonly");
    const store = tx.objectStore(STORE_NAME);
    const items = await new Promise<DraftPhotoRecord[]>((resolve, reject) => {
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as DraftPhotoRecord[]) || []);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return items.sort((a, b) => a.order - b.order || a.createdAt - b.createdAt);
  } catch {
    if (requireAccess) throw new Error("Chưa đọc được ảnh nháp. Kiểm tra quyền lưu trên trình duyệt.");
    return [];
  }
}

// Read one original only on demand. Older drafts may contain only the compressed file.
export async function downloadDraftOriginal(id: string) {
  const db = await openDb();
  try {
    const record = await new Promise<DraftPhotoRecord | undefined>((resolve, reject) => {
      const request = db.transaction(STORE_NAME).objectStore(STORE_NAME).get(id);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    if (!record?.preserved) throw new Error("Missing original");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(record.original ?? record.blob);
    link.download = record.original?.name ?? record.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  } finally {
    db.close();
  }
}

export async function putDraftPhoto(record: DraftPhotoRecord): Promise<void> {
  const db = await openDb();
  try {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(record);
    await txDone(tx);
  } finally {
    db.close();
  }
}

export async function deleteDraftPhoto(id: string): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(STORE_NAME, "readwrite");
  tx.objectStore(STORE_NAME).delete(id);
  await txDone(tx);
  db.close();
}

export async function clearDraftPhotos(): Promise<void> {
  try {
    const db = await openDb();
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).clear();
    await txDone(tx);
    db.close();
  } catch {
    /* bỏ qua nếu trình duyệt chặn IndexedDB */
  }
}

/** Đẩy toàn bộ ảnh nháp trong IndexedDB lên máy chủ sau khi tạo thiệp thành công. */
export async function flushDraftPhotosToServer(slug: string, theme: string, palette: string, records: (DraftPhotoRecord & PhotoPlacement)[], progress: (label: string) => void) {
  const url = `/api/cua-toi/thiep/${encodeURIComponent(slug)}/anh/`;
  const status = await fetch(url + "?theme=" + encodeURIComponent(theme), { cache: "no-store" });
  if (!status.ok) throw new Error("Chưa kiểm tra được ảnh đã lưu. Vui lòng thử lại.");
  const { photos, layout: saved } = await status.json() as {
    photos: { slot: string; id: string }[];
    layout?: { revision: number; data: { order: string[]; palette: string; roles: Record<string,string>; focus: Record<string,number>; notes?: Record<string,string> } };
  };
  const known = new Map(photos.map(photo => [photo.slot, photo.id]));
  const obsolete = new Set<string>();
  const owned = new Set<string>();
  for (const record of records) {
    for (const old of record.retiredUploads ?? []) obsolete.add("library-" + old);
    if (record.uploadId) {
      const slot = "library-" + record.uploadId;
      if (record.hidden) obsolete.add(slot);
      else owned.add(slot);
    }
  }
  for (const slot of obsolete) owned.add(slot);
  if (photos.some(photo => !owned.has(photo.slot))) {
    throw new Error("Thư viện trên máy chủ đã thay đổi. Mở Quản lý để kiểm tra trước khi lưu tiếp.");
  }
  // Only detach known uploads hidden or reframed since the previous attempt.
  for (const slot of obsolete) {
    const id = known.get(slot);
    if (!id) continue;
    const removed = await fetch(url, {
      method: "DELETE", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slot, id }),
    });
    if (!removed.ok) throw new Error("Chưa gỡ được ảnh cũ khỏi bản riêng tư. Hãy thử lại.");
  }
  const order: string[] = [];
  const roles: Record<string, string> = {};
  const notes: Record<string, string> = {};
  const focus: Record<string, number> = {};

  for (const rec of records) {
    if (rec.hidden) continue;
    progress(`Đang lưu ảnh ${order.length + 1}…`);
    if (!rec.uploadId) throw new Error("Chưa chuẩn bị được ảnh nháp.");
    let serverId = known.get("library-" + rec.uploadId);
    if (!serverId) {
      const res = await fetch(url + "?slot=library", {
        method: "POST",
        headers: { "Content-Type": rec.blob.type || "image/webp", "X-Studio-Upload": rec.uploadId },
        body: rec.blob,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "Chưa tải đủ ảnh. Ảnh nháp vẫn còn trên thiết bị.");
      serverId = data?.photo?.id;
    }
    if (!serverId) throw new Error("Chưa xác nhận được ảnh đã tải lên. Ảnh nháp vẫn còn trên thiết bị.");
    order.push(serverId);
    focus[serverId] = rec.focus;
    if (theme === "korean" && rec.note?.trim()) notes[serverId] = rec.note.trim().slice(0, 160);
    if (rec.role) roles[rec.role] = serverId;
  }

  if (order.length || photos.length) {
    progress("Đang lưu bố cục…");
    const previous = saved?.data;
    if (previous && previous.palette === palette && JSON.stringify(previous.order) === JSON.stringify(order) &&
        Object.keys(roles).length === Object.keys(previous.roles).length &&
        Object.entries(roles).every(([key, id]) => previous.roles[key] === id) &&
        order.every(id => previous.focus[id] === focus[id] && previous.notes?.[id] === notes[id])) return;
    const layout = await fetch(url, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ theme, revision: saved?.revision ?? 0, data: { roles, order, palette, focus, ...(theme === "korean" ? { notes } : {}) } }),
    });
    if (!layout.ok) throw new Error("Chưa lưu được bố cục. Ảnh nháp vẫn còn trên thiết bị.");
  }
}

export async function prepareDraftPhotos(placements?: PhotoPlacement[]) {
  const records = await listDraftPhotos(true);
  const arranged = arrangeDraftPhotos(records, placements);
  const sources = new Map(records.map(record => [record.id, record]));
  for (const item of arranged) {
    if (item.hidden) continue;
    const record = sources.get(item.id)!;
    const key = JSON.stringify(item.frame);
    if (!record.uploadId || record.uploadFrame !== key) {
      if (record.uploadId) {
        record.retiredUploads = [...(record.retiredUploads ?? []), record.uploadId];
        item.retiredUploads = record.retiredUploads;
      }
      record.uploadId = crypto.randomUUID();
      record.uploadFrame = key;
      await putDraftPhoto(record);
    }
    item.uploadId = record.uploadId;
    // Never replace the stored source, even on a failed publication.
    item.blob = await framedBlob(item);
  }
  return arranged;
}
