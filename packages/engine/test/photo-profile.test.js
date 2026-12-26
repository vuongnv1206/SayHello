import test from 'node:test';
import assert from 'node:assert/strict';
import { bindPhotoProfile, photoProfile } from '../src/photo-profile.js';

function sample(color) {
  const data = new Uint8ClampedArray(24 * 24 * 4);
  for (let i = 0; i < 576; i++) {
    const value = color(i);
    data.set([value, value, value, 255], i * 4);
  }
  return data;
}

test('Ảnh tối ưu tiên nền đêm, biên gắt giữ viền, phông đều nhuộm giấy', () => {
  assert.equal(photoProfile(sample(i => i % 2 ? 140 : 0)).mode, 'night');
  assert.equal(photoProfile(sample(i => i % 2 ? 250 : 45)).mode, 'edge');
  assert.deepEqual(photoProfile(sample(() => 198)), {mode:'soft', tint:'198 198 198'});
  assert.equal(photoProfile(new Uint8ClampedArray(24*24*4)), null);
});

test('Không đọc được canvas hoặc ảnh lỗi phải xóa màu cũ và giữ được bìa', () => {
  const img = new EventTarget();
  const container = {dataset: {photoMode:'night'}, style: {removeProperty() {}}};
  bindPhotoProfile(img, container);
  img.naturalWidth = 200;
  img.dispatchEvent(new Event('load'));
  assert.equal(container.dataset.photoMode, undefined);
  container.dataset.photoMode = 'soft';
  img.dispatchEvent(new Event('error'));
  assert.equal(container.dataset.photoMode, undefined);
});
