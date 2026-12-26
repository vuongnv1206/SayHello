import { maxAudioBytes, validMp3 } from "@sayhello/engine/music";

function access(id: string, value?: Blob | null) {
  return new Promise<Blob | undefined>((resolve,reject) => {
    const open = indexedDB.open("sayhello-music",1);
    open.onupgradeneeded = () => open.result.createObjectStore("audio");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction("audio",value === undefined ? "readonly" : "readwrite");
      const store = tx.objectStore("audio");
      const read = value === undefined ? store.get(id) : undefined;
      if (value === null) store.delete(id);
      else if (value) store.put(value,id);
      tx.oncomplete = () => resolve(read?.result);
      tx.onabort = () => reject(tx.error);
      db.close();
    };
  });
}

export const draftMusic = (id: string) => id ? access(id).catch(() => undefined) : Promise.resolve(undefined);
export const removeMusic = (id: string) => id && void access(id,null).catch(() => undefined);

export async function chooseMusic(file: File) {
  if (file.size > maxAudioBytes) throw new Error("Chọn tệp nhỏ hơn hoặc bằng 4 MB.");
  if (!validMp3(new Uint8Array(await file.arrayBuffer()))) throw new Error("Chọn tệp MP3 hợp lệ.");
  const id = crypto.randomUUID();
  await access(id,file.slice(0,file.size,"audio/mpeg")).catch(() => {
    throw new Error("Chưa lưu được nhạc. Kiểm tra dung lượng thiết bị.");
  });
  return "upload-" + id;
}
