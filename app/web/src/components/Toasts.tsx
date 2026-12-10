import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Close } from './Icons';

export type ToastKind = 'success' | 'error' | 'info';

interface Toast {
  id: number;
  kind: ToastKind;
  message: string;
  duration: number;
}

export interface ToastApi {
  /** Shows a toast. It disappears after `duration` ms (default 4000). */
  show: (message: string, options?: { kind?: ToastKind; duration?: number }) => void;
  success: (message: string) => void;
  error: (message: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error('useToast must be used inside ToastProvider');
  return api;
}

const DEFAULT_DURATION = 4000;

function ToastItem({ toast, onDone }: { toast: Toast; onDone: (id: number) => void }) {
  useEffect(() => {
    const timer = window.setTimeout(() => onDone(toast.id), toast.duration);
    return () => window.clearTimeout(timer);
  }, [toast.id, toast.duration, onDone]);

  return (
    <div className={`toast toast-${toast.kind}`} data-kind={toast.kind}>
      <span className="toast-message">{toast.message}</span>
      <button type="button" className="icon-button" aria-label="Dismiss notification" onClick={() => onDone(toast.id)}>
        <Close />
      </button>
    </div>
  );
}

/**
 * Provides the toast API and renders the single toast region of the app:
 * a polite live region with role="status".
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);

  const remove = useCallback((id: number) => {
    setToasts((list) => list.filter((toast) => toast.id !== id));
  }, []);

  const api = useMemo<ToastApi>(() => {
    const show: ToastApi['show'] = (message, options) => {
      const toast: Toast = {
        id: nextId.current++,
        kind: options?.kind ?? 'info',
        message,
        duration: options?.duration ?? DEFAULT_DURATION,
      };
      setToasts((list) => [...list, toast]);
    };
    return {
      show,
      success: (message) => show(message, { kind: 'success' }),
      error: (message) => show(message, { kind: 'error' }),
    };
  }, []);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="toast-region" role="status" aria-live="polite" aria-label="Notifications">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDone={remove} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
