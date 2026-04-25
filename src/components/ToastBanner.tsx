'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, Swords } from 'lucide-react';

type ToastBannerProps = {
  message: string | null;
};

export function ToastBanner({ message }: ToastBannerProps) {
  return (
    <AnimatePresence>
      {message ? (
        <motion.div
          initial={{ opacity: 0, y: -18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.96 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-x-4 top-4 z-50 mx-auto max-w-xl rounded-[28px] border border-white/70 bg-[linear-gradient(135deg,rgba(255,255,255,0.95),rgba(240,249,255,0.92),rgba(238,242,255,0.9))] p-4 shadow-[0_24px_80px_rgba(15,23,42,0.18)] backdrop-blur-2xl sm:right-6 sm:left-auto"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-[18px] border border-emerald-200/80 bg-emerald-50 text-emerald-700 shadow-sm">
              <Sparkles className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-slate-900">{message}</p>
            </div>
            <div className="hidden rounded-full bg-slate-950 px-3 py-1 text-xs font-medium text-white sm:inline-flex sm:items-center sm:gap-1.5">
              <Swords className="h-3.5 w-3.5" />
              Live update
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
