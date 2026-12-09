import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [position, setPosition] = useState('bottom-right');
  const nextId = useRef(1);

  const show = useCallback((message, type = 'success', options = {}) => {
    const id = nextId.current++;
    if (options.position) setPosition(options.position);
    setToasts((prev) => [...prev, { id, message, type, title: options.title }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), options.duration || 3500);
  }, []);

  const value = useMemo(
    () => ({
      show,
      success: (m, o) => show(m, 'success', o),
      error: (m, o) => show(m, 'error', o),
      warning: (m, o) => show(m, 'warning', o),
    }),
    [show],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className={`bn-toasts ${position}`} role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`bn-toast ${t.type}`}>
            {t.title && <strong style={{ display: 'block', marginBottom: 2 }}>{t.title}</strong>}
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
