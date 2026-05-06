'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';

interface OrderItem {
  id: string;
  product_id: string | null;
  product_name_snapshot: string;
  sku_snapshot: string;
  price_cents_snapshot: number;
  quantity: number;
  image_url_snapshot: string;
}

interface Order {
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
  payment_provider: string;
  payment_status: string;
  fulfillment_status: string;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
}

export default function OrderDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/admin/orders/${id}`);
        const json = await res.json();
        if (json.success) {
          setOrder(json.data);
        } else {
          alert('Order not found');
          router.push('/admin/orders');
        }
      } catch (err) {
        console.error('Load order error:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, router]);

  const updateStatus = async (field: string, value: string) => {
    setUpdating(true);
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [field]: value }),
      });
      const json = await res.json();
      if (json.success) {
        setOrder(json.data);
      } else {
        alert(json.error || 'Failed to update');
      }
    } catch (err) {
      console.error('Update order error:', err);
    } finally {
      setUpdating(false);
    }
  };

  const formatPrice = (cents: number) => {
    const sym = order?.currency === 'AUD' ? 'A$' : '$';
    return `${sym}${(cents / 100).toFixed(2)}`;
  };

  const statusBadge = (value: string, type: 'payment' | 'fulfillment') => {
    const paymentColors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      paid: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      failed: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
      refunded: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
      cancelled: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
    };
    const fulfillmentColors: Record<string, string> = {
      unfulfilled: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      processing: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      shipped: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400',
      completed: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      cancelled: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
    };
    const colors = type === 'payment' ? paymentColors : fulfillmentColors;
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[value] || colors.pending}`}>
        {value}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!order) return null;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <Link href="/admin/orders" className="text-sm text-text-secondary hover:text-text-primary mb-2 inline-block">
          ← Back to Orders
        </Link>
        <h1 className="text-2xl font-bold text-text-primary">Order {order.order_number}</h1>
        <p className="text-sm text-text-secondary">
          Placed on {new Date(order.created_at).toLocaleString()}
          {order.created_at !== order.updated_at && ` · Updated ${new Date(order.updated_at).toLocaleString()}`}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order items */}
          <div className="bg-surface border border-border-default rounded-xl p-5">
            <h2 className="text-lg font-semibold text-text-primary mb-4">Items</h2>
            <div className="space-y-3">
              {(order.items || []).map((item) => (
                <div key={item.id} className="flex items-center gap-4 p-3 bg-bg-base rounded-lg">
                  {item.image_url_snapshot ? (
                    <img
                      src={item.image_url_snapshot}
                      alt={item.product_name_snapshot}
                      className="w-14 h-14 object-cover rounded border border-border-default"
                    />
                  ) : (
                    <div className="w-14 h-14 bg-bg-subtle rounded border border-border-default flex items-center justify-center text-text-tertiary text-xs">
                      No img
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text-primary truncate">{item.product_name_snapshot}</p>
                    {item.sku_snapshot && (
                      <p className="text-xs text-text-tertiary font-mono">{item.sku_snapshot}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-mono text-text-primary">{formatPrice(item.price_cents_snapshot)}</p>
                    <p className="text-xs text-text-tertiary">× {item.quantity}</p>
                  </div>
                </div>
              ))}
              {(!order.items || order.items.length === 0) && (
                <p className="text-sm text-text-tertiary py-4 text-center">No items in this order</p>
              )}
            </div>
          </div>

          {/* Customer info */}
          <div className="bg-surface border border-border-default rounded-xl p-5">
            <h2 className="text-lg font-semibold text-text-primary mb-4">Customer</h2>
            <dl className="space-y-3">
              <div className="flex justify-between">
                <dt className="text-sm text-text-secondary">Name</dt>
                <dd className="text-sm text-text-primary font-medium">{order.customer_name}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-sm text-text-secondary">Email</dt>
                <dd className="text-sm text-text-primary">{order.customer_email}</dd>
              </div>
              {order.customer_phone && (
                <div className="flex justify-between">
                  <dt className="text-sm text-text-secondary">Phone</dt>
                  <dd className="text-sm text-text-primary">{order.customer_phone}</dd>
                </div>
              )}
              {order.shipping_address && (
                <div className="flex justify-between">
                  <dt className="text-sm text-text-secondary">Shipping Address</dt>
                  <dd className="text-sm text-text-primary text-right max-w-[250px]">{order.shipping_address}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status controls */}
          <div className="bg-surface border border-border-default rounded-xl p-5">
            <h2 className="text-lg font-semibold text-text-primary mb-4">Status</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">Payment Status</label>
                <div className="flex items-center gap-2 mb-2">
                  {statusBadge(order.payment_status, 'payment')}
                </div>
                <select
                  value={order.payment_status}
                  onChange={(e) => updateStatus('payment_status', e.target.value)}
                  disabled={updating}
                  className="w-full px-3 py-2 bg-bg-base border border-border-default rounded-lg text-sm text-text-primary focus:outline-none focus:border-primary disabled:opacity-50"
                >
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                  <option value="failed">Failed</option>
                  <option value="refunded">Refunded</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-text-secondary mb-1.5">Fulfillment Status</label>
                <div className="flex items-center gap-2 mb-2">
                  {statusBadge(order.fulfillment_status, 'fulfillment')}
                </div>
                <select
                  value={order.fulfillment_status}
                  onChange={(e) => updateStatus('fulfillment_status', e.target.value)}
                  disabled={updating}
                  className="w-full px-3 py-2 bg-bg-base border border-border-default rounded-lg text-sm text-text-primary focus:outline-none focus:border-primary disabled:opacity-50"
                >
                  <option value="unfulfilled">Unfulfilled</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              {updating && (
                <p className="text-xs text-text-tertiary animate-pulse">Updating...</p>
              )}
            </div>
          </div>

          {/* Order summary */}
          <div className="bg-surface border border-border-default rounded-xl p-5">
            <h2 className="text-lg font-semibold text-text-primary mb-4">Summary</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-text-secondary">Subtotal</dt>
                <dd className="text-text-primary font-mono">{formatPrice(order.subtotal_cents)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-text-secondary">Shipping</dt>
                <dd className="text-text-primary font-mono">{formatPrice(order.shipping_fee_cents)}</dd>
              </div>
              {order.discount_cents > 0 && (
                <div className="flex justify-between">
                  <dt className="text-text-secondary">Discount</dt>
                  <dd className="text-danger font-mono">-{formatPrice(order.discount_cents)}</dd>
                </div>
              )}
              <div className="border-t border-border-default pt-2 flex justify-between">
                <dt className="text-text-primary font-medium">Total</dt>
                <dd className="text-text-primary font-mono font-bold">{formatPrice(order.total_cents)}</dd>
              </div>
            </dl>
          </div>

          {/* Payment info */}
          <div className="bg-surface border border-border-default rounded-xl p-5">
            <h2 className="text-sm font-semibold text-text-primary mb-3">Payment Details</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-text-secondary">Provider</dt>
                <dd className="text-text-primary capitalize">{order.payment_provider.replace('_', ' ')}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-text-secondary">Currency</dt>
                <dd className="text-text-primary">{order.currency}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
