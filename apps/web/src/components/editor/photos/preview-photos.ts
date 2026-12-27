const draftPath = /\/api\/thiep\/xem-thu\/anh\/draft-(\d+)\//g;

// Keep the original indices so a tap on a rendered photo resolves to its draft ID.
export function previewPhotoIndices(html: string, count: number) {
  const used = new Set<number>();
  if (!count) return used;
  for (const match of html.matchAll(draftPath)) {
    const index = Number(match[1]);
    if (index < count) used.add(index);
  }
  return used;
}

export function bindPreviewPhotos(html: string, urls: string[]) {
  return html.replace(draftPath, (_, index) => urls[Number(index)] || "");
}
