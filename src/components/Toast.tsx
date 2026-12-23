import { AnimatePresence, motion } from 'framer-motion';

export interface ToastMessage {
  id: number;
  text: string;
  type?: 'info' | 'success' | 'warning';
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: number) => void;
}

const ICON_BY_TYPE = {
  info: 'info',
  success: 'check_circle',
  warning: 'warning',
} as const;

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-[calc(100vw-2.5rem)]"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const type = toast.type ?? 'info';
          const accentVar =
            type === 'success'
              ? 'var(--color-success)'
              : type === 'warning'
                ? 'var(--color-warning)'
                : 'var(--color-info)';
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              onClick={() => onDismiss(toast.id)}
              className="flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg cursor-pointer border transition-transform hover:scale-[1.01]"
              style={{
                backgroundColor: 'var(--color-surface)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-primary)',
              }}
            >
              <span
                className="material-symbols-outlined text-[20px]"
                style={{ color: accentVar }}
              >
                {ICON_BY_TYPE[type]}
              </span>
              <span className="text-sm font-medium">{toast.text}</span>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
