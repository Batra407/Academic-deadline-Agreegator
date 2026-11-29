import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useAcademicStore } from '../../store/useAcademicStore';

export function ToastViewport() {
  const toasts = useAcademicStore((s) => s.toasts);
  const dismissToast = useAcademicStore((s) => s.dismissToast);

  return (
    <div
      className="fixed bottom-20 md:bottom-5 right-5 z-[60] flex flex-col gap-2 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon =
            t.type === 'success' ? CheckCircle2 : t.type === 'error' ? AlertCircle : Info;
          const color =
            t.type === 'success' ? '#4ADE80' : t.type === 'error' ? '#F0616D' : '#F5C044';

          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className="pointer-events-auto p-3.5 rounded-[12px] bg-[#131318] border border-white/[0.1] shadow-2xl flex items-start gap-3"
            >
              <Icon className="w-4 h-4 flex-shrink-0 mt-0.5" strokeWidth={1.5} style={{ color }} />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-[#F5F5F5]">{t.title}</p>
                {t.description && (
                  <p className="text-[11px] text-[#92949C] mt-0.5 truncate">{t.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                aria-label="Dismiss notification"
                className="p-0.5 text-[#92949C] hover:text-[#F5F5F5]"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

