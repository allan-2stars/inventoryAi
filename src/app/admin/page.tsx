'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface DashboardStats {
  totalProducts: number;
  activeProducts: number;
  lowStockProducts: number;
  totalOrders: number;
  pendingOrders: number;
  totalRevenue: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [prodRes, orderRes] = await Promise.all([
          fetch('/api/admin/products?limit=1'),
          fetch('/api/admin/orders?limit=1'),
          fetch('/api/admin/products'),
        ]);

        const prodData = await prodRes.json();
        const orderData = await orderRes.json();
        const allProdData = await prodRes.json();

        // Get counts from the API responses
        const totalProducts = prodData?.data?.total || 0;
        const totalOrders = orderData?.data?.total || 0;

        // Fetch full product list for stats
        const fullRes = await fetch('/api/admin/products?limit=500');
        const fullData = await fullRes.json();
        const products = fullData?.data?.products || [];

        const activeProducts = products.filter((p: any) => p.status === 'active').length;
        const lowStockProducts = products.filter((p: any) => p.stock_quantity > 0 && p.stock_quantity <= 5).length;

        setStats({
          totalProducts,
          activeProducts,
          lowStockProducts,
          totalOrders,
          pendingOrders: orderData?.data?.total || 0,
          totalRevenue: 0,
        });
      } catch (err) {
        console.error('Failed to load dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const cards = [
    { label: 'Total Products', value: stats?.totalProducts ?? 0, icon: '📦', href: '/admin/products' },
    { label: 'Active Products', value: stats?.activeProducts ?? 0, icon: '✅', href: '/admin/products?status=active' },
    { label: 'Low Stock (≤5)', value: stats?.lowStockProducts ?? 0, icon: '⚠️', href: '/admin/products', color: (stats?.lowStockProducts ?? 0) > 0 ? 'text-warning' : 'text-text-primary' },
    { label: 'Total Orders', value: stats?.totalOrders ?? 0, icon: '🛒', href: '/admin/orders' },
  ];

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-text-primary">Admin Dashboard</h1>
        <Link
          href="/admin/products/new"
          className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-hover transition-colors"
        >
          + New Product
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="bg-surface border border-border-default rounded-xl p-5 hover:border-primary/40 transition-all"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">{card.icon}</span>
            </div>
            <p className="text-sm text-text-secondary">{card.label}</p>
            <p className={`text-2xl font-bold ${card.color || 'text-text-primary'}`}>{card.value}</p>
          </Link>
        ))}
      </div>

      <div className="bg-surface border border-border-default rounded-xl p-6">
        <h2 className="text-lg font-semibold text-text-primary mb-3">Quick Links</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link
            href="/admin/products"
            className="flex items-center gap-3 p-3 rounded-lg border border-border-default hover:border-primary/40 transition-colors"
          >
            <span className="text-xl">📦</span>
            <div>
              <p className="text-sm font-medium text-text-primary">Manage Products</p>
              <p className="text-xs text-text-tertiary">Add, edit, archive products</p>
            </div>
          </Link>
          <Link
            href="/admin/orders"
            className="flex items-center gap-3 p-3 rounded-lg border border-border-default hover:border-primary/40 transition-colors"
          >
            <span className="text-xl">🛒</span>
            <div>
              <p className="text-sm font-medium text-text-primary">Manage Orders</p>
              <p className="text-xs text-text-tertiary">View and fulfill orders</p>
            </div>
          </Link>
          <Link
            href="/admin/products/new"
            className="flex items-center gap-3 p-3 rounded-lg border border-border-default hover:border-primary/40 transition-colors"
          >
            <span className="text-xl">✨</span>
            <div>
              <p className="text-sm font-medium text-text-primary">New Product</p>
              <p className="text-xs text-text-tertiary">Create a new product listing</p>
            </div>
          </Link>
          <Link
            href="/admin/settings"
            className="flex items-center gap-3 p-3 rounded-lg border border-border-default hover:border-primary/40 transition-colors"
          >
            <span className="text-xl">⚙️</span>
            <div>
              <p className="text-sm font-medium text-text-primary">Store Settings</p>
              <p className="text-xs text-text-tertiary">Configure store name, currency, shipping</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
