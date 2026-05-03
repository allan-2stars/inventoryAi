'use client';

import { useEffect, useState, useCallback } from 'react';

interface ToastData {
  id: string;
  message: string;
  type: 'success' | 'error' | 'undo';
  action?: { label: string; onClick: () => void };
  duration?: number;
}

let toastListeners: ((toast: ToastData) => void)[] = [];

export function showToast(toast: Omit<ToastData, 'id'>) {
  const id = Math.random().toString(36).slice(2);
  toastListeners.forEach(fn => fn({ ...toast, id }));
}

export function ToastContainer() {
  const [toasts, setToasts] = useState<ToastData[]>([]);

  const addToast = useCallback((toast: ToastData) => {
    setToasts(prev => [...prev, toast]);
    const duration = toast.duration ?? (toast.type === 'undo' ? 8000 : 3000);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== toast.id));
    }, duration);
  }, []);

  useEffect(() => {
    toastListeners.push(addToast);
    return () => {
      toastListeners = toastListeners.filter(fn => fn !== addToast);
    };
  }, [addToast]);

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      {toasts.map(toast => (
        <div
          key={toast.id}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg text-sm font-medium animate-in slide-in-from-bottom-2 ${
            toast.type === 'error'
              ? 'bg-danger text-white'
              : toast.type === 'undo'
              ? 'bg-bg-subtle text-white'
              : 'bg-secondary text-white'
          }`}
        >
          <span>{toast.message}</span>
          {toast.action && (
            <button
              onClick={toast.action.onClick}
              className="ml-2 px-3 py-1 rounded-md bg-white/20 hover:bg-white/30 font-semibold text-warning transition-colors cursor-pointer"
            >
              {toast.action.label}
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
