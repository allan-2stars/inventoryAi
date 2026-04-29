'use client';

import { useCallback, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { ThemeProvider } from '@/lib/ThemeContext';
import { ToastContainer } from '@/components/Toast';
import { useBarcodeScanner } from '@/hooks/useBarcodeScanner';
import { useScannerFeedback } from '@/hooks/useScannerFeedback';

const SESSION_CHECK_INTERVAL = 30000;

export default function RootClient({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { feedback } = useScannerFeedback();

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
      const publicPaths = ['/', '/setup', '/recovery'];
      if (publicPaths.includes(pathname)) return;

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
  }, [pathname, router]);

  return (
    <ThemeProvider>
      {children}
      <ToastContainer />
    </ThemeProvider>
  );
}
