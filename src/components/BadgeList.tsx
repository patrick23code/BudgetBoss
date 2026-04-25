'use client';

import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

import type { Badge } from '@/src/lib/types';

type BadgeListProps = {
  badges: Badge[];
  highlightedBadgeIds: string[];
};

export function BadgeList({ badges, highlightedBadgeIds }: BadgeListProps) {
  if (badges.length === 0) {
    return (
      <div className="rounded-[24px] border border-dashed border-white/70 bg-white/72 px-4 py-4 text-sm text-slate-600 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="rounded-2xl bg-sky-100 p-2 text-sky-700">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <p className="font-medium text-slate-900">Badge vault is waiting</p>
            <p className="mt-1 leading-6">
              Log a few clean wins to light up your first unlock.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {badges.map((badge) => (
        <motion.div
          key={badge.id}
          animate={
            highlightedBadgeIds.includes(badge.id)
              ? { scale: [1, 1.06, 1], y: [0, -2, 0] }
              : { scale: 1, y: 0 }
          }
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm shadow-sm ${
            highlightedBadgeIds.includes(badge.id)
              ? 'border-amber-200/80 bg-[linear-gradient(135deg,rgba(255,251,235,0.96),rgba(255,255,255,0.92))] text-amber-800'
              : 'border-white/70 bg-white/88 text-slate-700'
          }`}
        >
          <span>{badge.emoji}</span>
          <span className="font-medium">{badge.name}</span>
        </motion.div>
      ))}
    </div>
  );
}
