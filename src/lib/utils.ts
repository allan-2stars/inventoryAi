export function generateBarcode(): string {
  const now = new Date();
  const yyyymmdd = now.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(1000000 + Math.random() * 9000000).toString();
  return `${yyyymmdd}${random}`;
}

export function generateSku(name: string): string {
  const prefix = name
    .split(' ')
    .map(w => w.charAt(0).toUpperCase())
    .slice(0, 3)
    .join('');
  const random = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}${random}`;
}

export function parseTags(tagsString: string): string[] {
  return tagsString
    .split(',')
    .map(t => t.trim())
    .filter(Boolean);
}
