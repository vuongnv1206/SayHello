import type { Framing } from "../draft-history";
import type { ThemeChoice } from "../types";

type Tone = { x: number; y: number; light: number };

function tone(r: number, g: number, b: number, threshold: number): Tone | undefined {
  const high = Math.max(r,g,b), low = Math.min(r,g,b);
  if (high - low < threshold) return;
  // Project RGB onto the plane perpendicular to the neutral grey axis.
  const x = 2*r - g - b, y = Math.sqrt(3)*(g - b);
  const length = Math.hypot(x,y);
  return { x: x/length, y: y/length, light: (high + low)/510 };
}

export function photoTone(sample?: Uint8ClampedArray, frame?: Framing): Tone | undefined {
  if (sample?.length !== 256) return;
  const size = frame ? 800 / frame.zoom : 8;
  const left = (8-size)*(frame?.x ?? 50)/100;
  const top = (8-size)*(frame?.y ?? 50)/100;
  let x = 0, y = 0, light = 0, count = 0, area = 0;
  for (let i = 0; i < 64; i++) {
    const col = i%8 + .5, row = Math.floor(i/8) + .5;
    if (col < left || col >= left+size || row < top || row >= top+size) continue;
    area++;
    const k = i*4;
    if (sample[k+3] < 200) continue;
    const value = tone(sample[k], sample[k+1], sample[k+2], 20);
    if (!value) continue;
    x += value.x;
    y += value.y;
    light += value.light;
    count++;
  }
  const length = Math.hypot(x,y);
  if (count < Math.max(4, area*.25) || length < count*.78) return;
  return { x: x/length, y: y/length, light: light/count };
}

function match(photo: Tone, swatch: string[]) {
  let best = -1;
  for (const hex of swatch) {
    if (!/^#[a-f0-9]{6}$/i.test(hex)) continue;
    const n = parseInt(hex.slice(1),16);
    const color = tone(n >> 16, (n >> 8) & 255, n & 255, 16);
    if (!color) continue;
    const similarity = photo.x*color.x + photo.y*color.y;
    best = Math.max(best, similarity - Math.abs(photo.light-color.light)*.08);
  }
  return best;
}

export function suggestPalette(photo: Tone | undefined, current: ThemeChoice, alternatives: ThemeChoice[]) {
  if (!photo) return;
  let result: { theme: ThemeChoice; topic: ThemeChoice["topics"][number]; score: number } | undefined;
  for (const theme of [current, ...alternatives]) {
    if (theme.archived) continue;
    for (const topic of theme.topics) {
      const score = match(photo, topic.swatch);
      if (score >= .9 && (!result || score > result.score)) result = { theme, topic, score };
    }
    if (theme === current && result) break;
  }
  return result;
}
