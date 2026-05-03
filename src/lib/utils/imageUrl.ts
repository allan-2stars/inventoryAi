export function getImageUrl(itemId: string, filename: string): string {
  return `/api/images/${itemId}/${filename}`;
}

export function getPlaceholderImageUrl(): string {
  return '/placeholder-image.svg';
}

export function getFirstImageUrl(item: { id: string; images?: { filename: string }[] }): string | null {
  const img = item.images?.[0];
  if (!img) return null;
  return getImageUrl(item.id, img.filename);
}
