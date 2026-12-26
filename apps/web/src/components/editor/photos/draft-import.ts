import { listDraftPhotos, putDraftPhoto, type DraftPhotoRecord } from "./draft-photos";
import { prepareDraftImage } from "./image-tools";

type Failure = { file: File; message: string };
type State = { status: string; failed: Failure[] };
const idle: State = { status: "", failed: [] };
let state = idle;
let task: Promise<void> | undefined;
let generation = 0;
const listeners = new Set<() => void>();
const batches = new Set<(records: DraftPhotoRecord[]) => void>();

export const importState = () => state;
export function subscribeImport(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export function subscribePhotos(listener: (records: DraftPhotoRecord[]) => void) {
  batches.add(listener);
  return () => { batches.delete(listener); };
}
function publish(next: State) {
  state = next;
  listeners.forEach(listener => listener());
}

export function dismissFailures() {
  if (!task) publish(idle);
}

export async function cancelImport() {
  generation++;
  await task;
  publish(idle);
}

export async function finishImport(progress: (message: string) => void) {
  if (task) {
    progress("Đang chờ thêm ảnh vào bản nháp…");
    await task;
  }
  if (state.failed.length) throw new Error("Có ảnh chưa thêm được. Mở mục Ảnh để thử lại hoặc bỏ qua.");
}

export function importPhotos(files: File[], onChange: () => void) {
  if (task || !files.length) return;
  const token = generation;
  publish({ status: "Đang chuẩn bị ảnh…", failed: [] });
  task = run(files, token, onChange).finally(() => { task = undefined; });
}

// Keep gallery failures local so they never block publishing in Studio.
export async function importGalleryPhotos(files: File[], progress: (message: string) => void) {
  const failed: Failure[] = [];
  if (task) await task;
  task = run(files, generation, () => {}, next => {
    progress(next.status);
    if (!next.status) failed.push(...next.failed);
  }).finally(() => { task = undefined; });
  await task;
  return failed;
}

async function run(files: File[], token: number, onChange: () => void, update = publish) {
  const failed: Failure[] = [];
  let pending: DraftPhotoRecord[] = [];
  let saved = 0;
  let attempted = 0;
  function flush() {
    if (pending.length) batches.forEach(listener => listener(pending));
    pending = [];
  }
  try {
    const records = await listDraftPhotos(true);
    let order = (records.at(-1)?.order ?? -1) + 1;
    for (const [i, raw] of files.entries()) {
      if (token !== generation) return;
      update({ status: `Đang thêm ảnh ${i + 1}/${files.length}…`, failed: idle.failed });
      attempted = i;
      let prepared;
      try {
        prepared = await prepareDraftImage(raw);
      } catch (error) {
        failed.push({ file: raw, message: error instanceof Error ? error.message : "Không đọc được ảnh." });
        continue;
      }
      if (token !== generation) return;
      const { file, analysis } = prepared;
      const record: DraftPhotoRecord = {
        ...analysis, id: "draft-" + crypto.getRandomValues(new Uint32Array(4)).join("-"),
        preserved: true, original: raw === file ? undefined : raw, name: file.name, blob: file,
        createdAt: Date.now(), role: order === 0 ? "hero" : "", focus: analysis.focus ?? 50, order,
      };
      try {
        await putDraftPhoto(record);
      } catch {
        failed.push({ file: raw, message: "Chưa lưu được ảnh. Kiểm tra bộ nhớ." });
        continue;
      }
      if (token !== generation) return;
      attempted = i + 1;
      order++;
      saved++;
      pending.push(record);
      if (saved === 1 || pending.length >= 8) flush();
      if (saved === 1) onChange();
    }
    flush();
    if (saved > 1) onChange();
  } catch {
    flush();
    for (const file of files.slice(attempted)) {
      if (!failed.some(entry => entry.file === file)) failed.push({ file, message: "Chưa đọc được kho ảnh trên thiết bị." });
    }
  } finally {
    if (token === generation) update({ status: "", failed });
  }
}
