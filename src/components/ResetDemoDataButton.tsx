'use client';

import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';

type ResetDemoDataButtonProps = {
  onClick: () => void;
};

export function ResetDemoDataButton({ onClick }: ResetDemoDataButtonProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label="Reset demo data and clear local BudgetBoss progress"
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.98 }}
      className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 sm:w-auto"
    >
      <RotateCcw className="h-4 w-4" />
      Reset demo data
    </motion.button>
  );
}
