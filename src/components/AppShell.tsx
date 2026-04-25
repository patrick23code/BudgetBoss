'use client';

import type { RefObject } from 'react';

import { AddExpenseForm } from '@/src/components/AddExpenseForm';
import { BossArena } from '@/src/components/BossArena';
import { BossSelector } from '@/src/components/BossSelector';
import { EditExpenseModal } from '@/src/components/EditExpenseModal';
import { FloatingAddExpenseButton } from '@/src/components/FloatingAddExpenseButton';
import { HeroSection } from '@/src/components/HeroSection';
import { MissionBoard } from '@/src/components/MissionBoard';
import { RecentExpenses } from '@/src/components/RecentExpenses';
import { ResetDemoDataButton } from '@/src/components/ResetDemoDataButton';
import { StatsGrid } from '@/src/components/StatsGrid';
import { ToastBanner } from '@/src/components/ToastBanner';
import type { StatCardItem } from '@/src/components/StatCard';
import type {
  AddExpenseInput,
  Badge,
  BossArenaState,
  BudgetCategory,
  BudgetCategoryId,
  Expense,
  HeroProfile,
  Mission,
} from '@/src/lib/types';

type AppShellProps = {
  toastMessage: string | null;
  addExpenseRef: RefObject<HTMLElement | null>;
  onScrollToAddExpense: () => void;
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
  statCards: StatCardItem[];
  categories: BudgetCategory[];
  onAddExpense: (input: AddExpenseInput) => {
    ok: boolean;
    message?: string;
  };
  bosses: BossArenaState[];
  selectedBossId: string;
  onSelectBoss: (bossId: string) => void;
  missions: Mission[];
  highlightedMissionIds: string[];
  recentExpenses: Expense[];
  categoryById: Map<BudgetCategoryId, BudgetCategory>;
  editingExpense: Expense | null;
  onEditExpense: (expense: Expense) => void;
  onDeleteExpense: (expense: Expense) => void;
  onCloseEditExpense: () => void;
  onSaveExpenseEdits: (input: AddExpenseInput) => {
    ok: boolean;
    message?: string;
  };
  onEditSetup: () => void;
  onRestartOnboarding: () => void;
  onResetDemoData: () => void;
};

export function AppShell({
  toastMessage,
  addExpenseRef,
  onScrollToAddExpense,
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
  statCards,
  categories,
  onAddExpense,
  bosses,
  selectedBossId,
  onSelectBoss,
  missions,
  highlightedMissionIds,
  recentExpenses,
  categoryById,
  editingExpense,
  onEditExpense,
  onDeleteExpense,
  onCloseEditExpense,
  onSaveExpenseEdits,
  onEditSetup,
  onRestartOnboarding,
  onResetDemoData,
}: AppShellProps) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[linear-gradient(180deg,#f8fbff_0%,#f7f7fb_45%,#f2f6ff_100%)] px-4 pt-4 pb-36 text-slate-950 sm:px-6 sm:pb-40 lg:px-8">
      <ToastBanner message={toastMessage} />
      <FloatingAddExpenseButton onClick={onScrollToAddExpense} />

      <div className="absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.08)_1px,transparent_1px)] bg-[size:72px_72px] opacity-40 [mask-image:radial-gradient(circle_at_center,black,transparent_78%)]" />
      <div className="absolute inset-x-0 top-0 h-80 bg-[radial-gradient(circle_at_top,_rgba(96,165,250,0.22),_transparent_58%)]" />
      <div className="absolute -left-16 top-24 h-72 w-72 rounded-full bg-cyan-200/35 blur-3xl" />
      <div className="absolute right-0 top-10 h-96 w-96 rounded-full bg-fuchsia-200/28 blur-3xl" />
      <div className="absolute bottom-20 left-1/3 h-72 w-72 rounded-full bg-amber-100/30 blur-3xl" />

      <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-6 lg:gap-8">
        <HeroSection
          playerName={playerName}
          selectedBoss={selectedBoss}
          heroProfile={heroProfile}
          earnedBadges={earnedBadges}
          highlightedBadgeIds={highlightedBadgeIds}
          heroCelebrating={heroCelebrating}
          heroUnlockMessage={heroUnlockMessage}
          level={level}
          streak={streak}
          xp={xp}
          xpToNextLevel={xpToNextLevel}
          onQuickAdd={onScrollToAddExpense}
        />

        <StatsGrid cards={statCards} />

        <section className="grid gap-6 xl:grid-cols-[1fr_0.92fr]">
          <section ref={addExpenseRef}>
            <AddExpenseForm categories={categories} onAddExpense={onAddExpense} />
          </section>
          <BossSelector
            bosses={bosses}
            selectedBossId={selectedBossId}
            onSelect={onSelectBoss}
          />
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <BossArena boss={selectedBoss} />
          <MissionBoard
            missions={missions}
            highlightedMissionIds={highlightedMissionIds}
          />
        </section>

        <RecentExpenses
          expenses={recentExpenses}
          categoryById={categoryById}
          onEditExpense={onEditExpense}
          onDeleteExpense={onDeleteExpense}
        />

        <section className="rounded-[30px] border border-white/60 bg-white/60 p-5 shadow-[0_18px_60px_rgba(15,23,42,0.1)] backdrop-blur-2xl">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Demo controls</p>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                Expenses, progress, missions, badges, and your selected boss stay
                saved in this browser.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={onEditSetup}
                className="inline-flex h-12 w-full items-center justify-center rounded-full border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 sm:w-auto"
              >
                Change budget setup
              </button>
              <button
                type="button"
                onClick={onRestartOnboarding}
                className="inline-flex h-12 w-full items-center justify-center rounded-full border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 sm:w-auto"
              >
                Restart onboarding
              </button>
              <ResetDemoDataButton onClick={onResetDemoData} />
            </div>
          </div>
        </section>
      </div>

      <EditExpenseModal
        expense={editingExpense}
        categories={categories}
        onClose={onCloseEditExpense}
        onSave={onSaveExpenseEdits}
      />
    </main>
  );
}
