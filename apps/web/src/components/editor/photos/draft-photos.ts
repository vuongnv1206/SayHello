import { arrangeDraftPhotos, type PhotoPlacement } from "../draft-history";

// Lưu ảnh nháp phía trình duyệt (IndexedDB) khi chưa tạo slug trên máy chủ.
export type DraftPhotoMeta = {
  id: string;
  slotKey?: string;
  name: string;
  role: "" | "hero" | "bride" | "groom" | "thanks";
  focus: 20 | 50 | 80;
  order: number;
  createdAt: number;
};

export type DraftPhotoRecord = DraftPhotoMeta & { blob: Blob };

export type DraftPhotoItem = DraftPhotoMeta & { url: string; size: number };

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

export async function putDraftPhoto(record: DraftPhotoRecord): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(STORE_NAME, "readwrite");
  tx.objectStore(STORE_NAME).put(record);
  await txDone(tx);
  db.close();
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
export async function flushDraftPhotosToServer(slug: string, theme: string, palette: string, placements?: PhotoPlacement[]): Promise<void> {
  const records = arrangeDraftPhotos(await listDraftPhotos(true), placements).filter(record => !record.hidden);
  if (!records.length) return;
  const order: string[] = [];
  const roles: Record<string, string> = {};
  const focus: Record<string, number> = {};

  for (const rec of records) {
    const res = await fetch(`/api/cua-toi/thiep/${encodeURIComponent(slug)}/anh/?slot=library`, {
      method: "POST",
      headers: { "Content-Type": rec.blob.type || "image/webp" },
      body: rec.blob,
    });
    if (!res.ok) throw new Error("Thiệp đã được tạo nhưng chưa tải đủ ảnh. Ảnh nháp vẫn còn trên thiết bị.");
    const data = await res.json().catch(() => null);
    const serverId = data?.photo?.id as string | undefined;
    if (!serverId) throw new Error("Chưa xác nhận được ảnh đã tải lên. Ảnh nháp vẫn còn trên thiết bị.");
    order.push(serverId);
    focus[serverId] = rec.focus;
    if (rec.role) roles[rec.role] = serverId;
  }

  if (order.length) {
    const layout = await fetch(`/api/cua-toi/thiep/${encodeURIComponent(slug)}/anh/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ theme, revision: 0, data: { roles, order, palette, focus } }),
    });
    if (!layout.ok) throw new Error("Chưa lưu được bố cục. Ảnh nháp vẫn còn trên thiết bị.");
  }
  for (const record of records) await deleteDraftPhoto(record.id);
}
