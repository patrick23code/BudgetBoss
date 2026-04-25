'use client';

import { Coins, Shield, TrendingDown } from 'lucide-react';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

import { AppShell } from '@/src/components/AppShell';
import { OnboardingFlow } from '@/src/components/OnboardingFlow';
import type { StatCardItem } from '@/src/components/StatCard';
import { createLocalTimestamp, formatCurrency, roundCurrency } from '@/src/lib/formatters';
import {
  addExpenseAndRecalculate,
  createFreshStartState,
  deleteExpenseAndRecalculate,
  deriveBossArenaStates,
  deriveCategories,
  getEarnedBadges,
  getDefaultOnboardingSettings,
  getHeroProfile,
  getRecentExpenses,
  getResetLocalState,
  getSelectedBoss,
  resolveLocalState,
  selectBoss,
  updateExpenseAndRecalculate,
  updateSetupAndRecalculate,
  weeklyBudgetShield,
} from '@/src/lib/gameLogic';
import {
  getEmptyBudgetBossState,
  clearBudgetBossState,
  loadBudgetBossState,
  saveBudgetBossState,
  subscribeBudgetBossStorage,
} from '@/src/lib/storage';
import type {
  AddExpenseInput,
  Expense,
  LocalBudgetBossState,
  OnboardingSettings,
} from '@/src/lib/types';

export default function Home() {
  const addExpenseRef = useRef<HTMLElement | null>(null);
  const storedState = useSyncExternalStore(
    subscribeBudgetBossStorage,
    loadBudgetBossState,
    getEmptyBudgetBossState,
  );
  const [localState, setLocalState] = useState<LocalBudgetBossState | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [highlightedMissionIds, setHighlightedMissionIds] = useState<string[]>([]);
  const [highlightedBadgeIds, setHighlightedBadgeIds] = useState<string[]>([]);
  const [heroUnlockMessage, setHeroUnlockMessage] = useState<string | null>(null);
  const [heroCelebrating, setHeroCelebrating] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [setupCompletedOverride, setSetupCompletedOverride] = useState<boolean | null>(
    null,
  );
  const [isSetupEditorOpen, setIsSetupEditorOpen] = useState(false);

  const resolvedState = resolveLocalState(localState, storedState);
  const hasCompletedOnboarding =
    setupCompletedOverride ?? storedState.onboardingCompleted ?? false;
  const shouldShowOnboarding = !hasCompletedOnboarding || isSetupEditorOpen;
  const onboardingInitialSettings =
    shouldShowOnboarding && !hasCompletedOnboarding
      ? storedState.onboardingSettings ?? getDefaultOnboardingSettings()
      : resolvedState.settings;
  const categoryList = deriveCategories(resolvedState.expenses, resolvedState.settings);
  const categoryById = new Map(
    categoryList.map((category) => [category.id, category]),
  );
  const bossArenaStates = deriveBossArenaStates(categoryList);
  const selectedBoss = getSelectedBoss(
    bossArenaStates,
    resolvedState.selectedBossId,
  );

  useEffect(() => {
    if (!toastMessage) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);

    return () => window.clearTimeout(timeoutId);
  }, [toastMessage]);

  useEffect(() => {
    if (
      highlightedMissionIds.length === 0 &&
      highlightedBadgeIds.length === 0
    ) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setHighlightedMissionIds([]);
      setHighlightedBadgeIds([]);
    }, 2600);

    return () => window.clearTimeout(timeoutId);
  }, [highlightedBadgeIds, highlightedMissionIds]);

  useEffect(() => {
    if (!heroUnlockMessage && !heroCelebrating) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setHeroUnlockMessage(null);
      setHeroCelebrating(false);
    }, 2600);

    return () => window.clearTimeout(timeoutId);
  }, [heroCelebrating, heroUnlockMessage]);

  useEffect(() => {
    if (!localState) {
      return;
    }

    saveBudgetBossState({
      expenses: localState.expenses,
      userProgress: localState.progress,
      selectedBossId: localState.selectedBossId,
      missions: localState.missions,
      badges: localState.badges,
      onboardingCompleted: true,
      onboardingSettings: localState.settings,
    });
  }, [localState]);

  function clearTransientUiState() {
    setEditingExpense(null);
    setHighlightedMissionIds([]);
    setHighlightedBadgeIds([]);
    setHeroUnlockMessage(null);
    setHeroCelebrating(false);
  }

  function handleCompleteSetup(settings: OnboardingSettings) {
    const nextState = hasCompletedOnboarding
      ? updateSetupAndRecalculate({
          currentState: resolvedState,
          settings,
        })
      : createFreshStartState(settings);

    setLocalState(nextState);
    setSetupCompletedOverride(true);
    setIsSetupEditorOpen(false);
    clearTransientUiState();
    setToastMessage(
      hasCompletedOnboarding
        ? 'Budget setup updated. Boss lanes recalibrated.'
        : 'Money arena locked in. Your first run is ready.',
    );
  }

  function handleOpenSetupEditor() {
    setEditingExpense(null);
    setIsSetupEditorOpen(true);
  }

  function handleCloseSetupEditor() {
    setIsSetupEditorOpen(false);
  }

  function handleRestartOnboarding() {
    clearBudgetBossState();
    setLocalState(null);
    setSetupCompletedOverride(false);
    setIsSetupEditorOpen(false);
    clearTransientUiState();
    setToastMessage(null);
  }

  if (shouldShowOnboarding) {
    return (
      <OnboardingFlow
        initialSettings={onboardingInitialSettings}
        mode={hasCompletedOnboarding ? 'edit' : 'first-run'}
        onComplete={handleCompleteSetup}
        onCancel={hasCompletedOnboarding ? handleCloseSetupEditor : undefined}
      />
    );
  }

  if (!selectedBoss) {
    return null;
  }

  const heroProfile = getHeroProfile(resolvedState.progress.level);
  const budgetShield = weeklyBudgetShield(
    resolvedState.expenses,
    resolvedState.progress.weeklySpent,
  );
  const earnedBadges = getEarnedBadges(resolvedState.badges);
  const recentExpenses = getRecentExpenses(resolvedState.expenses);
  const remainingBudget = roundCurrency(
    resolvedState.progress.weeklyBudget - resolvedState.progress.weeklySpent,
  );
  const spentNote =
    remainingBudget >= 0
      ? `${formatCurrency(remainingBudget)} left in the weekly plan`
      : `${formatCurrency(Math.abs(remainingBudget))} over the weekly plan`;

  const statCards: StatCardItem[] = [
    {
      label: 'Weekly Budget Shield',
      value: `${budgetShield}%`,
      note: `${budgetShield}% of spending stayed in need territory`,
      icon: Shield,
      tone: 'emerald',
    },
    {
      label: 'Spent This Week',
      value: formatCurrency(resolvedState.progress.weeklySpent),
      note: spentNote,
      icon: TrendingDown,
      tone: 'slate',
    },
    {
      label: 'Saved This Week',
      value: formatCurrency(resolvedState.progress.weeklySaved),
      note: `${earnedBadges.length} badges glowing in the vault`,
      icon: Coins,
      tone: 'amber',
    },
  ];

  function scrollToAddExpense() {
    addExpenseRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }

  function handleAddExpense(input: AddExpenseInput) {
    const result = addExpenseAndRecalculate({
      currentState: resolvedState,
      input,
      timestamp: createLocalTimestamp(),
    });

    if (!result.ok) {
      return result;
    }

    setLocalState(result.nextState);
    setHighlightedMissionIds(result.highlightedMissionIds);
    setHighlightedBadgeIds(result.highlightedBadgeIds);
    setHeroCelebrating(result.heroCelebrating);
    setHeroUnlockMessage(result.heroUnlockMessage);
    setToastMessage(result.toastMessage);

    return { ok: true as const };
  }

  function handleResetDemoData() {
    setLocalState(getResetLocalState());
    setSetupCompletedOverride(true);
    setIsSetupEditorOpen(false);
    clearTransientUiState();
    setToastMessage('Demo data restored. BudgetBoss reset to the default run.');
  }

  function handleSelectBoss(bossId: string) {
    setLocalState(selectBoss(resolvedState, bossId));
  }

  function handleOpenEditExpense(expense: Expense) {
    setEditingExpense(expense);
  }

  function handleCloseEditExpense() {
    setEditingExpense(null);
  }

  function handleSaveExpenseEdits(input: AddExpenseInput) {
    if (!editingExpense) {
      return {
        ok: false as const,
        message: 'No expense is selected for editing.',
      };
    }

    const result = updateExpenseAndRecalculate({
      currentState: resolvedState,
      expenseId: editingExpense.id,
      input,
    });

    if (!result.ok) {
      return result;
    }

    setLocalState(result.nextState);
    setEditingExpense(null);
    setHighlightedMissionIds([]);
    setHighlightedBadgeIds([]);
    setHeroUnlockMessage(null);
    setHeroCelebrating(false);
    setToastMessage(result.toastMessage);

    return { ok: true as const };
  }

  function handleDeleteExpense(expense: Expense) {
    const confirmed = window.confirm(
      `Delete "${expense.note}"? This will update your boss progress and mission board.`,
    );

    if (!confirmed) {
      return;
    }

    const result = deleteExpenseAndRecalculate({
      currentState: resolvedState,
      expenseId: expense.id,
    });

    if (!result.ok) {
      setToastMessage(result.message);
      return;
    }

    setLocalState(result.nextState);
    if (editingExpense?.id === expense.id) {
      setEditingExpense(null);
    }
    setHighlightedMissionIds([]);
    setHighlightedBadgeIds([]);
    setHeroUnlockMessage(null);
    setHeroCelebrating(false);
    setToastMessage(result.toastMessage);
  }

  return (
    <AppShell
      toastMessage={toastMessage}
      addExpenseRef={addExpenseRef}
      onScrollToAddExpense={scrollToAddExpense}
      playerName={resolvedState.settings.playerName}
      selectedBoss={selectedBoss}
      heroProfile={heroProfile}
      earnedBadges={earnedBadges}
      highlightedBadgeIds={highlightedBadgeIds}
      heroCelebrating={heroCelebrating}
      heroUnlockMessage={heroUnlockMessage}
      level={resolvedState.progress.level}
      streak={resolvedState.progress.streak}
      xp={resolvedState.progress.xp}
      xpToNextLevel={resolvedState.progress.xpToNextLevel}
      statCards={statCards}
      categories={categoryList}
      onAddExpense={handleAddExpense}
      bosses={bossArenaStates}
      selectedBossId={selectedBoss.id}
      onSelectBoss={handleSelectBoss}
      missions={resolvedState.missions}
      highlightedMissionIds={highlightedMissionIds}
      recentExpenses={recentExpenses}
      categoryById={categoryById}
      editingExpense={editingExpense}
      onEditExpense={handleOpenEditExpense}
      onDeleteExpense={handleDeleteExpense}
      onCloseEditExpense={handleCloseEditExpense}
      onSaveExpenseEdits={handleSaveExpenseEdits}
      onEditSetup={handleOpenSetupEditor}
      onRestartOnboarding={handleRestartOnboarding}
      onResetDemoData={handleResetDemoData}
    />
  );
}
