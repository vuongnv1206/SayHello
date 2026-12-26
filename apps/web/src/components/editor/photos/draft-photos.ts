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

export async function listDraftPhotos(): Promise<DraftPhotoRecord[]> {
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

export async function upsertDraftPhotoBySlot(
  slotKey: string,
  record: Omit<DraftPhotoRecord, "id" | "slotKey"> & { id?: string }
): Promise<DraftPhotoRecord[]> {
  const db = await openDb();
  const tx = db.transaction(STORE_NAME, "readwrite");
  const store = tx.objectStore(STORE_NAME);
  const existingList = await new Promise<DraftPhotoRecord[]>((resolve, reject) => {
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result as DraftPhotoRecord[]) || []);
    req.onerror = () => reject(req.error);
  });

  const sorted = [...existingList].sort((a, b) => a.order - b.order || a.createdAt - b.createdAt);
  const existing = sorted.find((r) => r.slotKey === slotKey);
  const targetId =
    existing?.id || record.id || `draft-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const nextRole = record.role || existing?.role || "";

  const updatedList: DraftPhotoRecord[] = [];
  for (const item of sorted) {
    if (item.id === targetId) continue;
    if (nextRole && item.role === nextRole) {
      const cleared: DraftPhotoRecord = { ...item, role: "" };
      store.put(cleared);
      updatedList.push(cleared);
    } else {
      updatedList.push(item);
    }
  }

  const nextOrder = existing
    ? existing.order
    : sorted.length > 0
      ? Math.max(...sorted.map((x) => x.order)) + 1
      : record.order;

  const nextRecord: DraftPhotoRecord = {
    ...record,
    id: targetId,
    slotKey,
    role: nextRole,
    order: nextOrder,
  };
  store.put(nextRecord);
  updatedList.push(nextRecord);

  await txDone(tx);
  db.close();
  return updatedList.sort((a, b) => a.order - b.order || a.createdAt - b.createdAt);
}

export async function patchDraftPhoto(id: string, patch: Partial<DraftPhotoMeta>): Promise<void> {
  const db = await openDb();
  const tx = db.transaction(STORE_NAME, "readwrite");
  const store = tx.objectStore(STORE_NAME);
  const existing = await new Promise<DraftPhotoRecord | undefined>((resolve, reject) => {
    const req = store.get(id);
    req.onsuccess = () => resolve(req.result as DraftPhotoRecord | undefined);
    req.onerror = () => reject(req.error);
  });
  if (existing) store.put({ ...existing, ...patch });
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
export async function flushDraftPhotosToServer(slug: string, theme: string, palette: string): Promise<void> {
  const records = await listDraftPhotos();
  if (!records.length) return;
  const idMap = new Map<string, string>();
  const order: string[] = [];
  const roles: Record<string, string> = {};
  const focus: Record<string, number> = {};

  for (const rec of records) {
    const res = await fetch(`/api/cua-toi/thiep/${encodeURIComponent(slug)}/anh/?slot=library`, {
      method: "POST",
      headers: { "Content-Type": rec.blob.type || "image/webp" },
      body: rec.blob,
    });
    if (!res.ok) continue;
    const data = await res.json().catch(() => null);
    const serverId = data?.photo?.id as string | undefined;
    if (!serverId) continue;
    idMap.set(rec.id, serverId);
    order.push(serverId);
    focus[serverId] = rec.focus;
    if (rec.role) roles[rec.role] = serverId;
  }

  if (order.length) {
    await fetch(`/api/cua-toi/thiep/${encodeURIComponent(slug)}/anh/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ theme, revision: 0, data: { roles, order, palette, focus } }),
    }).catch(() => {});
  }
  await clearDraftPhotos();
}
