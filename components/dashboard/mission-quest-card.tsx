'use client';

import { motion } from 'framer-motion';
import { CheckCircle2, Sparkles } from 'lucide-react';

import { AnimatedProgress } from '@/components/ui/animated-progress';
import type { LucideIcon } from 'lucide-react';
import type { MissionCadence } from '@/lib/types';

type MissionQuestCardProps = {
  title: string;
  description: string;
  cadence: MissionCadence;
  rewardXp: number;
  completion: number;
  completed: boolean;
  icon: LucideIcon;
  index: number;
  highlighted?: boolean;
};

export function MissionQuestCard({
  title,
  description,
  cadence,
  rewardXp,
  completion,
  completed,
  icon: Icon,
  index,
  highlighted = false,
}: MissionQuestCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -3 }}
      className={`relative overflow-hidden rounded-[26px] border p-4 shadow-sm transition ${
        completed
          ? 'border-emerald-200/80 bg-[linear-gradient(135deg,rgba(236,253,245,0.95),rgba(255,255,255,0.88))]'
          : 'border-white/70 bg-white/84'
      } ${highlighted ? 'ring-2 ring-sky-200/80 ring-offset-2 ring-offset-transparent' : ''}`}
    >
      {completed ? (
        <div className="absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,#34d399_0%,#22c55e_45%,#86efac_100%)]" />
      ) : null}

      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div
            className={`rounded-[20px] p-3 ${
              completed
                ? 'bg-emerald-100 text-emerald-700'
                : 'bg-sky-100 text-sky-700'
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-medium text-slate-950">{title}</p>
              {completed ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Cleared
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-sm leading-6 text-slate-500">{description}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/90 px-3 py-1 text-xs font-semibold text-slate-600">
                <Sparkles className="h-3.5 w-3.5 text-sky-500" />
                +{rewardXp} XP
              </div>
              <div className="rounded-full border border-slate-200/80 bg-slate-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                {cadence}
              </div>
            </div>
          </div>
        </div>

        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
          {completion}%
        </span>
      </div>

      <AnimatedProgress
        className="mt-4"
        value={completion}
        trackClassName={completed ? 'bg-emerald-100' : 'bg-slate-100'}
        indicatorClassName={
          completed
            ? 'bg-[linear-gradient(90deg,#34d399_0%,#22c55e_50%,#86efac_100%)]'
            : 'bg-[linear-gradient(90deg,#38bdf8_0%,#6366f1_60%,#0f172a_100%)]'
        }
      />
    </motion.article>
  );
}
