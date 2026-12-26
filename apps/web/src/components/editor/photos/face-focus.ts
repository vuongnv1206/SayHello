type Focus = 20 | 50 | 80;
let worker: Worker | undefined;
let idle: ReturnType<typeof setTimeout>;
let unavailable = false;
let busy = false;

function release() {
  worker?.terminate();
  worker = undefined;
  clearTimeout(idle);
}

export type FaceRegion = { x: number; y: number; w: number; h: number };
type Detection = { focus: Focus; faces: FaceRegion[] };
const fallback: Detection = { focus: 50, faces: [] };

export async function trialFocus(bitmap: ImageBitmap): Promise<Focus> {
  return (await detectRegions(bitmap)).focus;
}

// Do not persist regions or send them to the server.
export async function detectRegions(bitmap: ImageBitmap | HTMLImageElement): Promise<Detection> {
  const width = "naturalWidth" in bitmap ? bitmap.naturalWidth : bitmap.width;
  const height = "naturalHeight" in bitmap ? bitmap.naturalHeight : bitmap.height;
  const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (unavailable || busy || !new URLSearchParams(location.search).has("thuCanAnh", "1") ||
      !globalThis.Worker || !globalThis.OffscreenCanvas || !globalThis.WebAssembly ||
      device.connection?.saveData || (device.deviceMemory ?? 4) < 4 || navigator.hardwareConcurrency < 4 ||
      Math.min(width, height) < 96) return fallback;

  busy = true;
  clearTimeout(idle);
  try {
    const cold = !worker;
    const detector = worker ??= new Worker("/studio-focus.js");
    const ratio = Math.min(1, 384 / Math.max(width, height));
    const preview = new OffscreenCanvas(Math.round(width * ratio), Math.round(height * ratio));
    const ctx = preview.getContext("2d");
    if (!ctx) throw new Error("canvas");
    ctx.drawImage(bitmap, 0, 0, preview.width, preview.height);
    const frame = preview.transferToImageBitmap();
    return await new Promise<Detection>((resolve, reject) => {
      const timeout = setTimeout(reject, cold ? 4000 : 400);
      detector.onerror = () => { clearTimeout(timeout); reject(); };
      detector.onmessage = ({ data }) => {
        clearTimeout(timeout);
        if (data.error) reject();
        else resolve({focus: data.focus === 20 || data.focus === 80 ? data.focus : 50, faces: data.faces || []});
      };
      detector.postMessage(frame, [frame]);
    });
  } catch {
    unavailable = true;
    release();
    return fallback;
  } finally {
    busy = false;
    if (worker) idle = setTimeout(release, 15000);
  }
}
