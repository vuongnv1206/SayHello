/** Public kit URLs stay stable even when the original belongs to a theme. */
export const sharedArtwork = new Map([
  ...['sen-mau-nuoc', 'sen-bup', 'sen-no'].map(name => [
    '/_e/standard-kit/assets/' + name + '.webp',
    new URL('./themes/dam-sen/art/' + name + '.webp', import.meta.url),
  ]),
]);

export const sharedPhotos = new Map([
  ...['bride', 'gate', 'groom', 'hero', 'street', 'table', 'tea', 'thanks'].map(name => [
    '/_e/standard-kit/assets/' + name + '.webp',
    new URL('./themes/mam-qua/images/' + name + '.webp', import.meta.url),
  ]),
  ...[3, 5, 6].map(n => [
    '/_e/standard-kit/assets/sunrise-' + n + '.jpg',
    new URL('./themes/gio-lanh/images/sunrise/anh' + n + '.jpg', import.meta.url),
  ]),
]);
