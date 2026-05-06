'use client';

import { useEffect, useState, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';

interface Order {
  id: string;
  order_number: string;
  customer_email: string;
  customer_name: string;
  total_cents: number;
  currency: string;
  payment_status: string;
  fulfillment_status: string;
  created_at: string;
}

function AdminOrdersContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [orders, setOrders] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [paymentFilter, setPaymentFilter] = useState(searchParams.get('payment_status') || '');
  const [fulfillmentFilter, setFulfillmentFilter] = useState(searchParams.get('fulfillment_status') || '');

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (paymentFilter) params.set('payment_status', paymentFilter);
      if (fulfillmentFilter) params.set('fulfillment_status', fulfillmentFilter);
      params.set('limit', '100');

      const res = await fetch(`/api/admin/orders?${params}`);
      const json = await res.json();
      if (json.success) {
        setOrders(json.data.orders);
        setTotal(json.data.total);
      }
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setLoading(false);
    }
  }, [search, paymentFilter, fulfillmentFilter]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const formatPrice = (cents: number, currency: string) =>
    `${currency === 'AUD' ? 'A$' : '$'}${(cents / 100).toFixed(2)}`;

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
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[value] || colors.pending}`}>
        {value}
      </span>
    );
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary">Orders</h1>
        <p className="text-sm text-text-secondary">{total} total orders</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <input
          type="text"
          placeholder="Search customer, email, order #..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3 py-2 bg-surface border border-border-default rounded-lg text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-primary w-72"
        />
        <select
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          className="px-3 py-2 bg-surface border border-border-default rounded-lg text-sm text-text-primary focus:outline-none focus:border-primary"
        >
          <option value="">All Payments</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <select
          value={fulfillmentFilter}
          onChange={(e) => setFulfillmentFilter(e.target.value)}
          className="px-3 py-2 bg-surface border border-border-default rounded-lg text-sm text-text-primary focus:outline-none focus:border-primary"
        >
          <option value="">All Fulfillment</option>
          <option value="unfulfilled">Unfulfilled</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Orders table */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-text-tertiary text-lg">No orders found</p>
        </div>
      ) : (
        <div className="bg-surface border border-border-default rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-default bg-bg-subtle">
                <th className="text-left px-4 py-3 font-medium text-text-secondary">Order #</th>
                <th className="text-left px-4 py-3 font-medium text-text-secondary">Customer</th>
                <th className="text-left px-4 py-3 font-medium text-text-secondary">Email</th>
                <th className="text-right px-4 py-3 font-medium text-text-secondary">Total</th>
                <th className="text-left px-4 py-3 font-medium text-text-secondary">Payment</th>
                <th className="text-left px-4 py-3 font-medium text-text-secondary">Fulfillment</th>
                <th className="text-left px-4 py-3 font-medium text-text-secondary">Date</th>
                <th className="text-right px-4 py-3 font-medium text-text-secondary"></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-border-default hover:bg-bg-subtle/50 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-text-primary font-medium">
                    {order.order_number}
                  </td>
                  <td className="px-4 py-3 text-text-primary">{order.customer_name}</td>
                  <td className="px-4 py-3 text-text-secondary text-xs">{order.customer_email}</td>
                  <td className="px-4 py-3 text-right text-text-primary font-mono">
                    {formatPrice(order.total_cents, order.currency)}
                  </td>
                  <td className="px-4 py-3">{statusBadge(order.payment_status, 'payment')}</td>
                  <td className="px-4 py-3">{statusBadge(order.fulfillment_status, 'fulfillment')}</td>
                  <td className="px-4 py-3 text-text-tertiary text-xs">
                    {new Date(order.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="px-2 py-1 text-xs text-primary hover:text-primary-hover font-medium"
                    >
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}


export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-12"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>}>
      <AdminOrdersContent />
    </Suspense>
  );
}
