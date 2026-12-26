// Dedicated Studio worker. MediaPipe Face Detection 0.4.1646425229, Apache-2.0.
const root = new URL("/studio-face/", self.location.origin).href;
let detector;
let focus;
let faces;

function suggestedFocus(detections) {
  if (!detections.length || detections.length > 2) return 50;
  const centers = [];
  for (const { boundingBox: box } of detections) {
    const { xCenter: x, yCenter: y, height: h, width: w } = box;
    if (![x,y,h,w].every(Number.isFinite) || h < 0.09 || w < 0.09 ||
        y - h / 2 < 0 || y + h / 2 > 1 || x - w / 2 < 0 || x + w / 2 > 1) return 50;
    centers.push(y);
  }
  if (Math.max(...centers) < 0.37) return 20;
  if (Math.min(...centers) > 0.63) return 80;
  return 50;
}
self.onmessage = async ({ data }) => {
  try {
    if (!detector) {
      if (!new OffscreenCanvas(1, 1).getContext("webgl2")) throw Error("WebGL");
      self.Module = { locateFile: file => root + file };
      importScripts(root + "face_detection.js");
      detector = new self.FaceDetection({ locateFile: file => root + file });
      detector.setOptions({ model: "short", minDetectionConfidence: 0.75 });
      detector.onResults(result => {
        focus = suggestedFocus(result.detections);
        faces = result.detections.slice(0, 4).flatMap(({ boundingBox: box }) => {
          const { xCenter: x, yCenter: y, height: h, width: w } = box;
          if (![x,y,h,w].every(Number.isFinite) || h < .09 || w < .09 ||
              x-w/2 < 0 || x+w/2 > 1 || y-h/2 < 0 || y+h/2 > 1) return [];
          return [{x,y,w,h}];
        });
        result.image?.close?.();
      });
    }
    focus = 50;
    faces = [];
    await detector.send({ image: data });
    self.postMessage({ focus, faces });
    faces = [];
  } catch {
    self.postMessage({ error: true });
  } finally {
    data.close();
  }
};
