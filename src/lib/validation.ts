export function getPostgresError(error: unknown): string | null {
  if (error && typeof error === 'object' && 'code' in error) {
    const pgError = error as { code: string; constraint?: string; detail?: string };
    if (pgError.code === '23505') {
      if (pgError.constraint?.includes('sku')) return 'An item with this SKU already exists';
      if (pgError.constraint?.includes('barcode')) return 'An item with this barcode already exists';
      if (pgError.detail) return pgError.detail;
      return 'A duplicate value already exists';
    }
  }
  return null;
}

export function validateSku(sku: string): string | null {
  const cleaned = sku.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (cleaned.length > 8) return 'SKU must be 8 characters or less';
  return null;
}

export function validateFieldLength(value: string, max: number, label: string): string | null {
  if (value.length > max) return `${label} must be ${max} characters or less`;
  return null;
}
