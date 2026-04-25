'use client';

import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';

export type StatCardTone = 'emerald' | 'slate' | 'amber';

export type StatCardItem = {
  label: string;
  value: string;
  note: string;
  icon: LucideIcon;
  tone: StatCardTone;
};

type StatCardProps = {
  index: number;
  card: StatCardItem;
};

const toneClassNames = {
  emerald:
    'from-emerald-300/35 via-white/72 to-emerald-100/40 text-emerald-700',
  slate: 'from-slate-300/30 via-white/75 to-slate-100/60 text-slate-700',
  amber: 'from-amber-300/35 via-white/75 to-orange-100/55 text-amber-700',
} as const;

export function StatCard({ index, card }: StatCardProps) {
  const Icon = card.icon;

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4 }}
      className={`rounded-[30px] border border-white/65 bg-gradient-to-br ${toneClassNames[card.tone]} p-5 shadow-[0_18px_60px_rgba(148,163,184,0.16)] backdrop-blur-xl`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{card.label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
            {card.value}
          </p>
          <p className="mt-2 text-sm leading-6 text-slate-600">{card.note}</p>
        </div>
        <div className="rounded-[20px] border border-white/75 bg-white/80 p-3 shadow-sm">
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </motion.article>
  );
}
