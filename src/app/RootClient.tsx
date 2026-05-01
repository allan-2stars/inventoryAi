'use client';

import { useCallback, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { ThemeProvider } from '@/lib/ThemeContext';
import { ToastContainer } from '@/components/Toast';
import TopBanner from '@/components/layout/TopBanner';
import LeftPane from '@/components/layout/LeftPane';
import { useBarcodeScanner } from '@/hooks/useBarcodeScanner';
import { useScannerFeedback } from '@/hooks/useScannerFeedback';

const SESSION_CHECK_INTERVAL = 30000;

const publicPaths = ['/', '/setup', '/recovery'];

export default function RootClient({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { feedback } = useScannerFeedback();

  const isPublicPath = publicPaths.includes(pathname);

  const handleScan = useCallback(async (code: string) => {
    feedback();
    try {
      const res = await fetch(`/api/search/barcode?code=${code}`);
      const json = await res.json();
      if (json.success && json.data.found) {
        router.push(`/items/${json.data.itemId}`);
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
        <div className="flex flex-1 overflow-hidden">
          <LeftPane />
          <main className="flex-1 overflow-auto bg-bg-base">
            {children}
          </main>
        </div>
      </div>
      <ToastContainer />
    </ThemeProvider>
  );
}
