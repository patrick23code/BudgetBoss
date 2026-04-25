'use client';

import { motion } from 'framer-motion';
import { Crown, Flame, Sparkles, Star, Trophy } from 'lucide-react';

import { AnimatedProgress } from '@/components/ui/animated-progress';

type EvolutionStage = {
  level: number;
  title: string;
  emoji: string;
  unlocked: boolean;
  current: boolean;
  next: boolean;
};

type PlayerHeroCardProps = {
  name: string;
  level: number;
  title: string;
  avatar: string;
  streak: number;
  xp: number;
  xpToNextLevel: number;
  currentStage: string;
  nextUnlock: string;
  nextStageLevel: number | null;
  nextStageTitle: string | null;
  evolutionProgress: number;
  stages: EvolutionStage[];
  auraClassName: string;
  frameClassName: string;
  isCelebrating?: boolean;
  unlockMessage?: string | null;
};

export function PlayerHeroCard({
  name,
  level,
  title,
  avatar,
  streak,
  xp,
  xpToNextLevel,
  currentStage,
  nextUnlock,
  nextStageLevel,
  nextStageTitle,
  evolutionProgress,
  stages,
  auraClassName,
  frameClassName,
  isCelebrating = false,
  unlockMessage = null,
}: PlayerHeroCardProps) {
  const xpProgress = (xp / xpToNextLevel) * 100;

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4 }}
      className={`relative overflow-hidden rounded-[34px] border border-slate-700/70 bg-[linear-gradient(145deg,rgba(2,6,23,0.98),rgba(15,23,42,0.97),rgba(3,7,18,0.99))] p-5 text-white shadow-[0_28px_90px_rgba(15,23,42,0.34)] sm:p-6 ${
        isCelebrating ? 'ring-1 ring-sky-200/40 ring-offset-2 ring-offset-transparent' : ''
      }`}
    >
      <div className="absolute -right-10 top-0 h-36 w-36 rounded-full bg-sky-400/14 blur-3xl" />
      <div className="absolute left-0 top-24 h-28 w-28 rounded-full bg-fuchsia-400/10 blur-3xl" />
      <div className={`absolute -top-10 right-12 h-40 w-40 rounded-full bg-gradient-to-br ${auraClassName} opacity-75 blur-3xl`} />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.02),rgba(255,255,255,0)_24%,rgba(2,6,23,0.18)_100%)]" />

      <div className="relative flex flex-col gap-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/10 px-3 py-1 text-xs font-medium text-slate-100">
              <Sparkles className="h-3.5 w-3.5 text-sky-300" />
              Money Hero
            </div>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight">{name}</h2>
            <p className="mt-1 text-base text-slate-200">{title}</p>
            <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-slate-100">
              <Star className="h-3.5 w-3.5 text-amber-300" />
              {currentStage}
            </div>
          </div>

          <motion.div
            animate={
              isCelebrating
                ? { y: [0, -8, 0], rotate: [0, 3, -2, 0], scale: [1, 1.06, 1] }
                : { y: [0, -5, 0], rotate: [0, 2, 0], scale: 1 }
            }
            transition={{
              duration: isCelebrating ? 0.8 : 4.2,
              repeat: isCelebrating ? 0 : Number.POSITIVE_INFINITY,
              ease: 'easeInOut',
            }}
            className={`relative flex h-24 w-24 items-center justify-center rounded-[30px] border text-6xl shadow-inner shadow-black/20 ${frameClassName}`}
          >
            <div className="absolute inset-3 rounded-[24px] bg-white/6 blur-2xl" />
            <span className="relative">{avatar}</span>
          </motion.div>
        </div>

        {unlockMessage ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-[22px] border border-amber-200/25 bg-[linear-gradient(135deg,rgba(251,191,36,0.18),rgba(255,255,255,0.08))] px-4 py-3 text-sm font-medium text-amber-50"
          >
            {unlockMessage}
          </motion.div>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-[24px] border border-white/12 bg-white/8 p-4">
            <div className="flex items-center gap-2 text-slate-300">
              <Trophy className="h-4 w-4" />
              <span className="text-sm">Level</span>
            </div>
            <p className="mt-2 text-2xl font-semibold text-white">{level}</p>
          </div>
          <div className="rounded-[24px] border border-white/12 bg-white/8 p-4">
            <div className="flex items-center gap-2 text-slate-300">
              <Flame className="h-4 w-4" />
              <span className="text-sm">Streak</span>
            </div>
            <p className="mt-2 text-2xl font-semibold text-white">{streak} days</p>
          </div>
          <div className="rounded-[24px] border border-white/12 bg-white/8 p-4">
            <div className="flex items-center gap-2 text-slate-300">
              <Crown className="h-4 w-4" />
              <span className="text-sm">XP</span>
            </div>
            <p className="mt-2 text-2xl font-semibold text-white">{xp}</p>
          </div>
        </div>

        <div className="rounded-[28px] border border-white/12 bg-white/8 p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-slate-300">XP progress</p>
              <p className="mt-1 text-sm text-slate-100">
                {xp} / {xpToNextLevel} XP toward Level {level + 1}
              </p>
            </div>
            <div className="rounded-full bg-white/12 px-3 py-1 text-sm font-semibold text-white">
              {Math.round(xpProgress)}%
            </div>
          </div>
          <AnimatedProgress
            className="mt-4"
            value={xpProgress}
            trackClassName="bg-white/10"
            indicatorClassName="bg-[linear-gradient(90deg,#f8fafc_0%,#7dd3fc_55%,#818cf8_100%)]"
          />
        </div>

        <div className="rounded-[28px] border border-white/12 bg-white/8 p-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-medium text-slate-300">Evolution ladder</p>
              <p className="mt-1 text-sm leading-6 text-slate-100">{nextUnlock}</p>
            </div>
            <div className="rounded-full bg-white/12 px-3 py-1 text-sm font-semibold text-white">
              {nextStageLevel && nextStageTitle
                ? `Lv ${nextStageLevel} • ${nextStageTitle}`
                : 'Max tier'}
            </div>
          </div>
          <AnimatedProgress
            className="mt-4"
            value={evolutionProgress}
            trackClassName="bg-white/10"
            indicatorClassName="bg-[linear-gradient(90deg,#fde68a_0%,#f9a8d4_50%,#93c5fd_100%)]"
          />
          <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {stages.map((stage) => (
              <div
                key={stage.level}
                className={`rounded-[20px] border px-2 py-3 text-center ${
                  stage.current
                    ? 'border-white/20 bg-white/14 text-white shadow-sm'
                    : stage.unlocked
                      ? 'border-emerald-200/18 bg-emerald-400/10 text-emerald-100'
                      : stage.next
                        ? 'border-sky-200/18 bg-sky-400/10 text-sky-100'
                        : 'border-white/8 bg-white/6 text-white/55'
                }`}
              >
                <div className="text-xl">{stage.emoji}</div>
                <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.14em]">
                  Lv {stage.level}
                </p>
                <p className="mt-1 text-[11px] leading-4">{stage.title}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
