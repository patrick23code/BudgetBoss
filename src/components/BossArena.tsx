'use client';

import { motion } from 'framer-motion';
import { BadgeDollarSign, ShieldAlert, Sparkles, Swords } from 'lucide-react';

import { ProgressBar } from '@/src/components/ProgressBar';
import { formatCurrency, formatPercent } from '@/src/lib/formatters';
import type { BossArenaState } from '@/src/lib/types';

type BossArenaProps = {
  boss: BossArenaState;
};

export function BossArena({ boss }: BossArenaProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className={`relative overflow-hidden rounded-[36px] border border-slate-700/70 p-6 text-white shadow-[0_28px_100px_rgba(15,23,42,0.34)] ${boss.panelClassName}`}
    >
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,6,23,0.22),rgba(2,6,23,0.08)_30%,rgba(2,6,23,0.44)_100%)]" />
      <div className="absolute -left-10 top-0 h-40 w-40 rounded-full bg-white/5 blur-3xl" />
      <div className="absolute right-0 top-10 h-48 w-48 rounded-full bg-white/5 blur-3xl" />

      <div className="relative flex flex-col gap-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-slate-900/36 px-3 py-1 text-sm text-slate-100">
              <Swords className="h-4 w-4 text-rose-300" />
              Boss Arena
            </div>

            <div className="flex items-center gap-4">
              <motion.div
                animate={{ y: [0, -8, 0], rotate: [0, 2, 0] }}
                transition={{
                  duration: 4.5,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: 'easeInOut',
                }}
                className={`relative flex h-24 w-24 items-center justify-center rounded-[30px] border text-5xl shadow-inner shadow-black/20 ${boss.frameClassName}`}
              >
                <div
                  className={`absolute inset-3 rounded-[24px] blur-2xl ${boss.glowClassName}`}
                />
                <span className="relative">{boss.emoji}</span>
              </motion.div>

              <div className="min-w-0">
                <h2 className="text-3xl font-semibold tracking-tight text-white">
                  {boss.name}
                </h2>
                <p className="mt-2 text-base font-medium text-slate-100">
                  Category: <span className="text-white">{boss.categoryName}</span>
                </p>
              </div>
            </div>

            <p className="max-w-xl text-sm leading-7 text-slate-100">
              {boss.description}
            </p>
          </div>

          <div className="min-w-[230px] rounded-[28px] border border-white/12 bg-slate-950/32 p-5 backdrop-blur-xl">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-slate-100">Status</p>
              <span
                className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${boss.statusBadgeClassName}`}
              >
                {boss.statusLabel}
              </span>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-100">{boss.statusText}</p>
            <div className="mt-5 border-t border-white/12 pt-4">
              <div className="flex items-center gap-2 text-slate-100">
                <ShieldAlert className="h-4 w-4" />
                <span className="text-sm font-medium">Weakness</span>
              </div>
              <p className="mt-2 text-sm font-semibold leading-6 text-white">
                {boss.weakness}
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-[24px] border border-white/12 bg-slate-950/28 p-4">
            <p className="text-sm font-medium text-slate-200">Budget limit</p>
            <p className="mt-2 text-2xl font-semibold text-white">
              {formatCurrency(boss.maxHp)}
            </p>
          </div>
          <div className="rounded-[24px] border border-white/12 bg-slate-950/28 p-4">
            <p className="text-sm font-medium text-slate-200">Amount spent</p>
            <p className="mt-2 text-2xl font-semibold text-white">
              {formatCurrency(boss.spent)}
            </p>
          </div>
          <div className="rounded-[24px] border border-white/12 bg-slate-950/28 p-4">
            <p className="text-sm font-medium text-slate-200">Remaining budget</p>
            <p className="mt-2 text-2xl font-semibold text-white">
              {formatCurrency(boss.remainingBudget)}
            </p>
          </div>
        </div>

        <div className="rounded-[28px] border border-white/12 bg-slate-950/30 p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-slate-100">HP bar</p>
              <p className="text-lg font-semibold text-white">
                {formatCurrency(boss.currentHp)} HP remaining of{' '}
                {formatCurrency(boss.maxHp)}
              </p>
            </div>
            <div className="rounded-full bg-white/12 px-3 py-1 text-sm font-semibold text-white">
              {formatPercent(boss.healthPercent)}
            </div>
          </div>
          <ProgressBar
            className="mt-4 h-4"
            value={boss.healthPercent}
            trackClassName="bg-white/10"
            indicatorClassName={boss.hpClassName}
          />
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-100">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/10 px-3 py-1">
              <BadgeDollarSign className="h-3.5 w-3.5" />
              Budget drives max HP
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/10 px-3 py-1">
              <Sparkles className="h-3.5 w-3.5" />
              Spending deals direct damage
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
