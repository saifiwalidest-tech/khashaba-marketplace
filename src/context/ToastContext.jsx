import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

const ToastContext = createContext();

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'success', duration = 4500) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts(prev => [...prev, { id, message, type }]);
    if (duration > 0) {
      setTimeout(() => removeToast(id), duration);
    }
  }, [removeToast]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {/* Accessible Toast Stack */}
      <div
        aria-live="polite"
        role="status"
        className="fixed bottom-20 right-4 left-4 sm:left-auto sm:w-96 z-[60] flex flex-col gap-2 pointer-events-none"
      >
        {toasts.map((toast) => {
          const isError = toast.type === 'error';
          const isWarning = toast.type === 'warning';
          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-2xl shadow-2xl border backdrop-blur-md text-xs sm:text-sm font-semibold animate-in fade-in slide-in-from-bottom-3 duration-200 ${
                isError
                  ? 'bg-red-50/95 dark:bg-red-950/90 border-red-300 dark:border-red-800 text-red-900 dark:text-red-100'
                  : isWarning
                  ? 'bg-amber-50/95 dark:bg-amber-950/90 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-100'
                  : 'bg-white/95 dark:bg-[#173F35]/95 border-[#4C956C]/40 text-[#173F35] dark:text-[#F5F1E8]'
              }`}
            >
              {isError || isWarning ? (
                <AlertTriangle className={`w-5 h-5 shrink-0 mt-0.5 ${isError ? 'text-red-600' : 'text-amber-600'}`} />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-[#4C956C] shrink-0 mt-0.5" />
              )}
              <div className="flex-1 leading-relaxed">{toast.message}</div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                aria-label="إغلاق التنبيه"
                className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 min-w-[28px] min-h-[28px] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
