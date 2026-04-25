'use client';

import { motion } from 'framer-motion';

type AnimatedProgressProps = {
  value: number;
  className?: string;
  trackClassName?: string;
  indicatorClassName?: string;
};

function clamp(value: number) {
  return Math.min(100, Math.max(0, value));
}

export function AnimatedProgress({
  value,
  className,
  trackClassName,
  indicatorClassName,
}: AnimatedProgressProps) {
  const safeValue = clamp(value);

  return (
    <div
      className={[
        'h-3 overflow-hidden rounded-full',
        trackClassName ?? 'bg-slate-200',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      role="progressbar"
      aria-valuenow={safeValue}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <motion.div
        className={[
          'h-full rounded-full',
          indicatorClassName ?? 'bg-slate-950',
        ].join(' ')}
        initial={{ width: 0 }}
        animate={{ width: `${safeValue}%` }}
        transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
      />
    </div>
  );
}
