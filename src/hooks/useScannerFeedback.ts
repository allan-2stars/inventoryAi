'use client';

import { useCallback, useRef } from 'react';

export function useScannerFeedback() {
  const flashRef = useRef<HTMLDivElement | null>(null);

  const playBeep = useCallback(() => {
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 1200;
      osc.type = 'sine';
      gain.gain.value = 0.3;
      osc.start();
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      osc.stop(ctx.currentTime + 0.15);
    } catch {}
  }, []);

  const flash = useCallback(() => {
    if (!flashRef.current) {
      const el = document.createElement('div');
      el.className = 'fixed inset-0 z-[100] pointer-events-none bg-emerald-400/20 transition-opacity duration-150';
      el.style.opacity = '1';
      document.body.appendChild(el);
      flashRef.current = el;
      requestAnimationFrame(() => {
        el.style.opacity = '0';
      });
      setTimeout(() => {
        el.remove();
        flashRef.current = null;
      }, 200);
    }
  }, []);

  const feedback = useCallback(() => {
    playBeep();
    flash();
  }, [playBeep, flash]);

  return { feedback, playBeep, flash };
}
