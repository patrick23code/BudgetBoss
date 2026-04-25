'use client';

import { motion } from 'framer-motion';
import { Wallet } from 'lucide-react';

type FloatingAddExpenseButtonProps = {
  onClick: () => void;
};

export function FloatingAddExpenseButton({
  onClick,
}: FloatingAddExpenseButtonProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label="Scroll to the Add Expense form"
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      className="fixed right-4 bottom-[max(1.5rem,env(safe-area-inset-bottom))] z-40 inline-flex h-12 max-w-[calc(100vw-2rem)] items-center gap-2 rounded-full border border-white/70 bg-[linear-gradient(135deg,rgba(15,23,42,0.94),rgba(37,99,235,0.94))] px-4 text-sm font-medium text-white shadow-[0_18px_40px_rgba(15,23,42,0.22)] backdrop-blur-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 sm:right-6 sm:bottom-[max(2rem,env(safe-area-inset-bottom))]"
    >
      <Wallet className="h-4 w-4" />
      Add Expense
    </motion.button>
  );
}
