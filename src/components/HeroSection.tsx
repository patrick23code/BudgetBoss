'use client';

import { motion } from 'framer-motion';
import { Sparkles, Wallet } from 'lucide-react';

import { BadgeList } from '@/src/components/BadgeList';
import { PlayerAvatarCard } from '@/src/components/PlayerAvatarCard';
import type { Badge, BossArenaState, HeroProfile } from '@/src/lib/types';

type HeroSectionProps = {
  playerName: string;
  selectedBoss: BossArenaState;
  heroProfile: HeroProfile;
  earnedBadges: Badge[];
  highlightedBadgeIds: string[];
  heroCelebrating: boolean;
  heroUnlockMessage: string | null;
  level: number;
  streak: number;
  xp: number;
  xpToNextLevel: number;
  onQuickAdd: () => void;
};

export function HeroSection({
  playerName,
  selectedBoss,
  heroProfile,
  earnedBadges,
  highlightedBadgeIds,
  heroCelebrating,
  heroUnlockMessage,
  level,
  streak,
  xp,
  xpToNextLevel,
  onQuickAdd,
}: HeroSectionProps) {
  return (
    <section className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
      <motion.article
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
        className="overflow-hidden rounded-[34px] border border-white/60 bg-[linear-gradient(145deg,rgba(255,255,255,0.76),rgba(244,249,255,0.68),rgba(255,255,255,0.55))] p-5 shadow-[0_28px_100px_rgba(15,23,42,0.12)] backdrop-blur-2xl sm:p-6"
      >
        <div className="flex flex-col gap-6">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/85 px-3 py-1 text-sm font-medium text-slate-700 shadow-sm">
              <Sparkles className="h-4 w-4 text-sky-500" />
              BudgetBoss
            </div>
            <div className="space-y-3">
              <h1 className="max-w-2xl text-3xl font-semibold tracking-tight text-slate-950 sm:text-[2.75rem]">
                Premium budgeting, framed like a lightweight RPG campaign.
              </h1>
              <p className="max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
                A polished budgeting dashboard with boss fights, daily quests,
                streaks, and instant expense logging.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <div className="rounded-[28px] border border-white/70 bg-white/76 p-5 shadow-sm">
              <p className="text-sm font-medium text-slate-500">Focus boss</p>
              <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">
                {selectedBoss.emoji} {selectedBoss.name}
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {selectedBoss.statusText}
              </p>
            </div>
            <div className="rounded-[28px] border border-white/70 bg-white/76 p-5 shadow-sm">
              <p className="text-sm font-medium text-slate-500">Evolution track</p>
              <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">
                {heroProfile.nextStage?.title ?? heroProfile.title}
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {heroProfile.nextUnlock}
              </p>
            </div>
            <motion.button
              type="button"
              onClick={onQuickAdd}
              aria-label="Jump to the Add Expense form"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex min-h-[104px] items-center justify-center gap-2 rounded-[28px] border border-slate-900/8 bg-[linear-gradient(135deg,rgba(15,23,42,0.96),rgba(37,99,235,0.92))] px-5 text-sm font-medium text-white shadow-[0_18px_40px_rgba(15,23,42,0.16)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
            >
              <Wallet className="h-4 w-4" />
              Quick Add
            </motion.button>
          </div>

          <BadgeList
            badges={earnedBadges}
            highlightedBadgeIds={highlightedBadgeIds}
          />
        </div>
      </motion.article>

      <PlayerAvatarCard
        name={playerName}
        level={level}
        streak={streak}
        xp={xp}
        xpToNextLevel={xpToNextLevel}
        heroProfile={heroProfile}
        isCelebrating={heroCelebrating}
        unlockMessage={heroUnlockMessage}
      />
    </section>
  );
}
