'use client';

import { motion } from 'framer-motion';
import { BadgeDollarSign } from 'lucide-react';

import { ProgressBar } from '@/src/components/ProgressBar';
import { formatCurrency } from '@/src/lib/formatters';
import type { BossArenaState } from '@/src/lib/types';

type BossSelectorProps = {
  bosses: BossArenaState[];
  selectedBossId: string;
  onSelect: (bossId: string) => void;
};

export function BossSelector({
  bosses,
  selectedBossId,
  onSelect,
}: BossSelectorProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.46, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-[34px] border border-white/60 bg-white/58 p-6 shadow-[0_24px_90px_rgba(15,23,42,0.12)] backdrop-blur-2xl"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">Boss Selector</p>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
            Choose your next target
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Each card is a budget lane. Switch bosses to inspect every fight.
          </p>
        </div>
        <div className="rounded-[20px] border border-white/70 bg-white/80 p-3 shadow-sm">
          <BadgeDollarSign className="h-5 w-5 text-slate-900" />
        </div>
      </div>

      <div className="mt-6 grid gap-3">
        {bosses.map((boss, index) => {
          const selected = boss.id === selectedBossId;

          return (
            <motion.button
              key={boss.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.35,
                delay: index * 0.04,
                ease: [0.16, 1, 0.3, 1],
              }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.99 }}
              type="button"
              onClick={() => onSelect(boss.id)}
              aria-pressed={selected}
              aria-label={`Select ${boss.name} in ${boss.categoryName}`}
              className={`overflow-hidden rounded-[26px] border p-4 text-left shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${
                selected
                  ? 'border-slate-950 bg-[linear-gradient(135deg,#0f172a_0%,#1e293b_55%,#0f172a_100%)] text-white'
                  : 'border-white/70 bg-white/82 text-slate-950 hover:bg-white'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-medium tracking-tight">
                    {boss.emoji} {boss.name}
                  </p>
                  <p
                    className={`mt-1 text-sm ${
                      selected ? 'text-white/70' : 'text-slate-500'
                    }`}
                  >
                    {boss.categoryName}
                  </p>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${
                    selected
                      ? 'border-white/15 bg-white/10 text-white'
                      : boss.statusBadgeClassName
                  }`}
                >
                  {boss.statusLabel}
                </span>
              </div>

              <ProgressBar
                className="mt-4 h-2.5"
                value={boss.healthPercent}
                trackClassName={selected ? 'bg-white/10' : 'bg-slate-100'}
                indicatorClassName={boss.hpClassName}
              />

              <div
                className={`mt-3 flex items-center justify-between text-sm ${
                  selected ? 'text-white/70' : 'text-slate-500'
                }`}
              >
                <span>{formatCurrency(boss.spent)} spent</span>
                <span>{formatCurrency(boss.remainingBudget)} left</span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </motion.article>
  );
}
