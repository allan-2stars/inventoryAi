'use client';

import { useCallback, useEffect, Suspense, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { ThemeProvider } from '@/lib/ThemeContext';
import { ToastContainer } from '@/components/Toast';
import TopBanner from '@/components/layout/TopBanner';
import LeftPane from '@/components/layout/LeftPane';
import { useBarcodeScanner } from '@/hooks/useBarcodeScanner';
import { useScannerFeedback } from '@/hooks/useScannerFeedback';

const SESSION_CHECK_INTERVAL = 30000;

const publicPaths = ['/', '/setup', '/recovery', '/store', '/cart', '/checkout', '/checkout/success', '/checkout/cancel', '/orders/lookup'];
const isPublicRoute = (path: string) => {
  return publicPaths.includes(path) || path.startsWith('/product/') || path.startsWith('/store/order/');
};

export default function RootClient({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { feedback } = useScannerFeedback();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);

  const isPublicPath = isPublicRoute(pathname);

  const handleScan = useCallback(async (code: string) => {
    feedback();
    try {
      const res = await fetch(`/api/search/barcode?code=${code}`);
      const json = await res.json();
      if (json.success && json.data.found) {
        router.push(`/items?search=${code}`);
      } else {
        router.push(`/items?search=${code}&scanned=true`);
      }
    } catch {
      router.push(`/items?search=${code}&scanned=true`);
    }
  }, [router, feedback]);

  useBarcodeScanner({ onScan: handleScan });

  useEffect(() => {
    const checkSession = async () => {
      if (isPublicPath) return;
      try {
        const res = await fetch('/api/auth/session');
        const json = await res.json();
        if (!json.data?.authenticated) {
          router.push('/');
        }
      } catch {}
    };

    checkSession();
    const id = setInterval(checkSession, SESSION_CHECK_INTERVAL);
    return () => clearInterval(id);
  }, [pathname, router, isPublicPath]);

  if (isPublicPath) {
    return (
      <ThemeProvider>
        {children}
        <ToastContainer />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <div className="flex flex-col h-screen">
        <TopBanner />
        <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
          <Suspense fallback={<div className="w-full md:w-64 flex-shrink-0 border-r border-border-default bg-bg-subtle hidden md:block" />}>
            <LeftPane isOpen={sidebarOpen} onClose={closeSidebar} />
          </Suspense>
          <main className="flex-1 overflow-auto bg-bg-base relative">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="md:hidden fixed top-1 left-1 z-50 w-8 h-8 bg-surface border border-border-default rounded-md flex items-center justify-center text-text-secondary hover:text-text-primary shadow-sm"
              aria-label="Toggle sidebar"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={sidebarOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
              </svg>
            </button>
            {children}
          </main>
        </div>
      </div>
      <ToastContainer />
    </ThemeProvider>
  );
}
