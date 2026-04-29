'use client';

import { useEffect, useRef, useCallback } from 'react';

interface BarcodeScannerOptions {
  onScan: (code: string) => void;
  minLength?: number;
  timeout?: number;
}

export function useBarcodeScanner({ onScan, minLength = 8, timeout = 500 }: BarcodeScannerOptions) {
  const buffer = useRef('');
  const timer = useRef<NodeJS.Timeout | null>(null);

  const reset = useCallback(() => {
    buffer.current = '';
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT' || target.isContentEditable) {
        return;
      }

      if (e.key === 'Enter') {
        const code = buffer.current;
        if (code.length >= minLength && /^\d+$/.test(code)) {
          onScan(code);
        }
        reset();
        e.preventDefault();
        return;
      }

      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (/^\d$/.test(e.key)) {
          buffer.current += e.key;
          if (timer.current) clearTimeout(timer.current);
          timer.current = setTimeout(reset, timeout);
        }
      }
    };

    const handleVisibility = () => {
      if (document.hidden) reset();
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('visibilitychange', handleVisibility);
      reset();
    };
  }, [onScan, minLength, timeout, reset]);
}
