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
  if (!state.status) publish(idle);
}

export async function cancelImport() {
  generation++;
  waiting = 0;
  current = "";
  await task;
  publish(idle);
}

export async function finishImport(progress: (message: string) => void) {
  while (task) {
    progress("Đang chờ thêm ảnh vào bản nháp…");
    await task;
  }
  if (state.failed.length) throw new Error("Có ảnh chưa thêm được. Mở mục Ảnh để thử lại hoặc bỏ qua.");
}

function enqueue(work: (token: number) => Promise<void>) {
  const token = generation;
  const next = (task ?? Promise.resolve()).then(() => {
    if (token === generation) return work(token);
  }).finally(() => {
    if (task === next) task = undefined;
  });
  task = next;
  return next;
}

let waiting = 0;
let current = "";
function report(status: string, failed: Failure[]) {
  current = status;
  publish({ status: waiting ? status + " · Chờ thêm " + waiting + " ảnh" : status, failed });
}

export function importPhotos(files: File[], onChange: () => void) {
  if (!files.length) return;
  waiting += files.length;
  if (!state.status) publish({ ...state, status: "Đang chuẩn bị ảnh…" });
  else report(current || "Đang chuẩn bị ảnh…", state.failed);
  void enqueue(async token => {
    waiting -= files.length;
    const previous = state.failed.filter(entry => !files.includes(entry.file));
    await run(files, token, onChange, next => {
      report(next.status || (waiting ? "Đang chuẩn bị ảnh…" : ""), next.status ? previous : previous.concat(next.failed));
    });
  });
}

// Keep gallery failures local so they never block publishing in Studio.
export async function importGalleryPhotos(files: File[], progress: (message: string) => void) {
  const failed: Failure[] = [];
  await enqueue(token => run(files, token, () => {}, next => {
    progress(next.status);
    if (!next.status) failed.push(...next.failed);
  }));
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
