export interface Item {
  id: string;
  name: string;
  location: string | null;
  description: string | null;
  sku: string | null;
  barcode: string;
  tags: string[];
  category: string | null;
  note: string | null;
  quantity: number;
  price_cents: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  images?: Image[];
}

export interface Image {
  id: string;
  item_id: string;
  filename: string;
  original_filename: string;
  stored_path: string;
  width: number | null;
  height: number | null;
  position: number;
  created_at: string;
}

export interface ItemFormData {
  name: string;
  location: string;
  description: string;
  sku: string;
  tags: string;
  category: string;
  note: string;
  quantity: number;
  price_cents: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface AiSearchResult {
  items: Item[];
  explanation: string;
  fallbackUsed: boolean;
}

export interface ExportOptions {
  format: 'csv' | 'json';
  includeDeleted: boolean;
  dateFrom?: string;
  dateTo?: string;
}

export interface SessionData {
  authenticated: boolean;
  createdAt?: number;
}

export interface PaginationParams {
  search?: string;
  mode?: 'local' | 'ai';
  tag?: string;
  limit?: number;
  offset?: number;
}
