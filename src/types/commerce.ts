export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  short_description: string;
  description: string;
  price_cents: number;
  currency: string;
  stock_quantity: number;
  category: string;
  tags: string[];
  status: 'draft' | 'active' | 'archived';
  is_featured: boolean;
  product_type: 'physical' | 'digital';
  created_at: string;
  updated_at: string;
  images?: ProductImage[];
}

export interface ProductImage {
  id: string;
  product_id: string;
  filename: string;
  original_filename: string;
  alt_text: string;
  sort_order: number;
  created_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  customer_email: string;
  customer_name: string;
  customer_phone: string;
  shipping_address: string;
  subtotal_cents: number;
  shipping_fee_cents: number;
  discount_cents: number;
  total_cents: number;
  currency: string;
  payment_provider: 'stripe' | 'paypal' | 'wechat_pay' | 'alipay';
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded' | 'cancelled';
  fulfillment_status: 'unfulfilled' | 'processing' | 'shipped' | 'completed' | 'cancelled';
  stripe_checkout_session_id: string | null;
  stripe_payment_intent_id: string | null;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name_snapshot: string;
  sku_snapshot: string;
  price_cents_snapshot: number;
  quantity: number;
  image_url_snapshot: string;
  created_at: string;
}

export interface StockNotification {
  id: string;
  product_id: string;
  email: string;
  status: 'pending' | 'notified' | 'cancelled';
  created_at: string;
  notified_at: string | null;
}

export interface StoreSettings {
  id: number;
  store_name: string;
  currency: string;
  fixed_shipping_fee_cents: number;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  product_id: string;
  name: string;
  slug: string;
  price_cents: number;
  quantity: number;
  image_url: string;
  stock_quantity: number;
  product_type: 'physical' | 'digital';
}
