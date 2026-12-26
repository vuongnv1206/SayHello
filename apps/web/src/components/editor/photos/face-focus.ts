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

// Trial only. Return a coarse anchor for new photos, never store boxes or landmarks.
export async function trialFocus(bitmap: ImageBitmap): Promise<Focus> {
  const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (unavailable || busy || !new URLSearchParams(location.search).has("thuCanAnh", "1") ||
      !globalThis.Worker || !globalThis.OffscreenCanvas || !globalThis.WebAssembly ||
      device.connection?.saveData || (device.deviceMemory ?? 4) < 4 || navigator.hardwareConcurrency < 4 ||
      Math.min(bitmap.width, bitmap.height) < 96) return 50;

  busy = true;
  clearTimeout(idle);
  try {
    const cold = !worker;
    const detector = worker ??= new Worker("/studio-focus.js");
    const ratio = Math.min(1, 384 / Math.max(bitmap.width, bitmap.height));
    const preview = new OffscreenCanvas(Math.round(bitmap.width * ratio), Math.round(bitmap.height * ratio));
    const ctx = preview.getContext("2d");
    if (!ctx) throw new Error("canvas");
    ctx.drawImage(bitmap, 0, 0, preview.width, preview.height);
    const frame = preview.transferToImageBitmap();
    return await new Promise<Focus>((resolve, reject) => {
      const timeout = setTimeout(reject, cold ? 4000 : 400);
      detector.onerror = () => { clearTimeout(timeout); reject(); };
      detector.onmessage = ({ data }) => {
        clearTimeout(timeout);
        if (data.error) reject();
        else resolve(data.focus === 20 || data.focus === 80 ? data.focus : 50);
      };
      detector.postMessage(frame, [frame]);
    });
  } catch {
    unavailable = true;
    release();
    return 50;
  } finally {
    busy = false;
    if (worker) idle = setTimeout(release, 15000);
  }
}
