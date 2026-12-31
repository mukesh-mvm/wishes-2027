import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Sparkles } from 'lucide-react';

export default function Toast({ message, type = 'success' }) {
  return (
    <div className="pointer-events-none fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 px-4">
      <AnimatePresence>
        {message && (
          <motion.div
            key={message}
            initial={{ opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.95 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="glass-panel-strong flex items-center gap-2.5 rounded-full border-amber-300/30 px-5 py-2.5 text-sm font-medium text-white shadow-2xl"
          >
            {type === 'sparkle' ? (
              <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
            )}
            <span className="whitespace-nowrap">{message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
