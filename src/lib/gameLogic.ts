import {
  badges as initialBadgeBlueprints,
  bosses,
  budgetCategories,
  defaultOnboardingSettings,
  expenses as initialExpenses,
  missions as initialMissionBlueprints,
  userProgress as initialUserProgress,
} from '@/src/lib/mockData';
import {
  formatCurrency,
  getDateKey,
  getLatestDateString,
  getWeekKey,
  roundCurrency,
} from '@/src/lib/formatters';
import type {
  AddExpenseInput,
  AddExpenseResult,
  Badge,
  BadgeEvaluationResult,
  BossArenaState,
  BossStatus,
  BudgetBossPersistedState,
  BudgetCategory,
  ExpenseMutationResult,
  EvolutionStage,
  Expense,
  HeroProfile,
  LocalBudgetBossState,
  Mission,
  MissionEvaluationResult,
  OnboardingSettings,
  UserProgress,
  XpRewardResult,
} from '@/src/lib/types';

const titleThresholds = [
  { level: 1, title: 'Coin Rookie', emoji: '🪙' },
  { level: 3, title: 'Budget Knight', emoji: '🛡️' },
  { level: 5, title: 'Savings Guardian', emoji: '🏦' },
  { level: 10, title: 'Debt Slayer', emoji: '⚔️' },
  { level: 20, title: 'Money Hero', emoji: '👑' },
  { level: 30, title: 'Wealth Champion', emoji: '🌟' },
] as const;

function cloneExpenses(expenseList: Expense[]) {
  return expenseList.map((expense) => ({ ...expense }));
}

function cloneSettings(settings: OnboardingSettings): OnboardingSettings {
  return {
    ...settings,
    categoryBudgets: { ...settings.categoryBudgets },
  };
}

export function getDefaultOnboardingSettings(): OnboardingSettings {
  return cloneSettings(defaultOnboardingSettings);
}

export function applyXpReward(progress: UserProgress, reward: number): XpRewardResult {
  let xp = progress.xp + reward;
  let level = progress.level;
  let xpToNextLevel = progress.xpToNextLevel;
  let leveledUp = false;

  while (xp >= xpToNextLevel) {
    xp -= xpToNextLevel;
    level += 1;
    xpToNextLevel = Math.round(xpToNextLevel * 1.15);
    leveledUp = true;
  }

  return {
    leveledUp,
    progress: {
      ...progress,
      level,
      xp,
      xpToNextLevel,
    },
  };
}

export function getMissionCompletionPercent(mission: Mission) {
  return Math.round((mission.progress / mission.target) * 100);
}

export function weeklyBudgetShield(expenses: Expense[], weeklySpent: number) {
  if (weeklySpent <= 0) {
    return 0;
  }

  const needSpend = expenses
    .filter((expense) => expense.type === 'need')
    .reduce((total, expense) => total + expense.amount, 0);

  return Math.round((needSpend / weeklySpent) * 100);
}

export function deriveCategories(
  expenseList: Expense[],
  settings: OnboardingSettings,
) {
  return budgetCategories.map((category) => {
    const spent = roundCurrency(
      expenseList
        .filter((expense) => expense.category === category.id)
        .reduce((total, expense) => total + expense.amount, 0),
    );

    return {
      ...category,
      budget: settings.categoryBudgets[category.id],
      spent,
    };
  });
}

export function getBossStatus(spent: number, budget: number): BossStatus {
  const remainingBudget = roundCurrency(budget - spent);

  if (budget <= 0) {
    return spent > 0 ? 'enraged' : 'defeated';
  }

  if (spent === 0) {
    return 'healthy';
  }

  if (remainingBudget === 0) {
    return 'defeated';
  }

  if (spent > budget) {
    return 'enraged';
  }

  if (spent < budget * 0.7) {
    return 'weakened';
  }

  return 'critical';
}

function getStatusPresentation(
  status: BossStatus,
  remainingBudget: number,
  overBudget: number,
) {
  switch (status) {
    case 'healthy':
      return {
        label: 'Healthy',
        text: 'No hits landed yet. This budget shield is fully intact.',
        badgeClassName:
          'border-emerald-400/30 bg-emerald-400/16 text-emerald-200',
        frameClassName: 'border-emerald-300/20 bg-emerald-400/8',
        glowClassName: 'bg-emerald-300/25',
        hpClassName:
          'bg-[linear-gradient(90deg,#34d399_0%,#2dd4bf_55%,#7dd3fc_100%)]',
        panelClassName:
          'bg-[radial-gradient(circle_at_top,_rgba(52,211,153,0.22),_rgba(15,23,42,0.1)_45%,_rgba(15,23,42,0.92)_100%)]',
      };
    case 'weakened':
      return {
        label: 'Weakened',
        text: `${formatCurrency(remainingBudget)} remains before this boss turns critical.`,
        badgeClassName: 'border-sky-400/30 bg-sky-400/14 text-sky-200',
        frameClassName: 'border-sky-300/20 bg-sky-400/8',
        glowClassName: 'bg-sky-300/25',
        hpClassName:
          'bg-[linear-gradient(90deg,#38bdf8_0%,#60a5fa_55%,#818cf8_100%)]',
        panelClassName:
          'bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.24),_rgba(15,23,42,0.12)_45%,_rgba(15,23,42,0.94)_100%)]',
      };
    case 'critical':
      return {
        label: 'Critical',
        text: `${formatCurrency(remainingBudget)} left. One more hit could break the budget.`,
        badgeClassName:
          'border-amber-400/30 bg-amber-400/16 text-amber-100',
        frameClassName: 'border-amber-300/20 bg-amber-400/10',
        glowClassName: 'bg-amber-300/30',
        hpClassName:
          'bg-[linear-gradient(90deg,#fbbf24_0%,#fb7185_55%,#f97316_100%)]',
        panelClassName:
          'bg-[radial-gradient(circle_at_top,_rgba(251,191,36,0.24),_rgba(15,23,42,0.16)_46%,_rgba(15,23,42,0.95)_100%)]',
      };
    case 'defeated':
      return {
        label: 'Defeated',
        text: 'Budget line hit exactly. Boss defeated with no overspend.',
        badgeClassName:
          'border-violet-400/30 bg-violet-400/16 text-violet-100',
        frameClassName: 'border-violet-300/20 bg-violet-400/10',
        glowClassName: 'bg-violet-300/30',
        hpClassName:
          'bg-[linear-gradient(90deg,#a78bfa_0%,#c084fc_55%,#f0abfc_100%)]',
        panelClassName:
          'bg-[radial-gradient(circle_at_top,_rgba(192,132,252,0.24),_rgba(15,23,42,0.16)_46%,_rgba(15,23,42,0.95)_100%)]',
      };
    case 'enraged':
      return {
        label: 'Enraged',
        text: `${formatCurrency(overBudget)} over budget. This boss is now enraged.`,
        badgeClassName: 'border-rose-400/30 bg-rose-400/16 text-rose-100',
        frameClassName: 'border-rose-300/20 bg-rose-400/10',
        glowClassName: 'bg-rose-300/35',
        hpClassName:
          'bg-[linear-gradient(90deg,#fb7185_0%,#ef4444_50%,#7f1d1d_100%)]',
        panelClassName:
          'bg-[radial-gradient(circle_at_top,_rgba(251,113,133,0.26),_rgba(15,23,42,0.2)_48%,_rgba(15,23,42,0.98)_100%)]',
      };
  }
}

export function deriveBossArenaStates(categoryList: BudgetCategory[]): BossArenaState[] {
  const categoryById = new Map(
    categoryList.map((category) => [category.id, category]),
  );

  return bosses.map((boss) => {
    const category = categoryById.get(boss.category);
    const budget = category?.budget ?? boss.maxHp;
    const spent = roundCurrency(category?.spent ?? 0);
    const remainingBudget = roundCurrency(Math.max(budget - spent, 0));
    const overBudget = roundCurrency(Math.max(spent - budget, 0));
    const status = getBossStatus(spent, budget);
    const presentation = getStatusPresentation(status, remainingBudget, overBudget);

    return {
      ...boss,
      categoryName: category?.name ?? boss.category,
      spent,
      remainingBudget,
      maxHp: budget,
      currentHp: remainingBudget,
      healthPercent: budget > 0 ? (remainingBudget / budget) * 100 : 0,
      spentRatio: budget > 0 ? spent / budget : 0,
      status,
      statusLabel: presentation.label,
      statusText: presentation.text,
      statusBadgeClassName: presentation.badgeClassName,
      frameClassName: presentation.frameClassName,
      glowClassName: presentation.glowClassName,
      hpClassName: presentation.hpClassName,
      panelClassName: presentation.panelClassName,
    };
  });
}

export function getPriorityBoss(bossList: BossArenaState[]) {
  return [...bossList].sort((left, right) => right.spentRatio - left.spentRatio)[0];
}

export function getSelectedBoss(
  bossList: BossArenaState[],
  selectedBossId: string,
) {
  const priorityBoss = getPriorityBoss(bossList) ?? bossList[0];

  if (!priorityBoss) {
    return null;
  }

  return bossList.find((boss) => boss.id === selectedBossId) ?? priorityBoss;
}

export function getHeroProfile(level: number): HeroProfile {
  const current =
    [...titleThresholds].reverse().find((entry) => level >= entry.level) ??
    titleThresholds[0];
  const next = titleThresholds.find((entry) => level < entry.level) ?? null;
  const stageIndex = titleThresholds.findIndex((entry) => entry.level === current.level);
  const previousLevel = titleThresholds[Math.max(stageIndex - 1, 0)]?.level ?? 1;
  const currentProgressRange = next ? next.level - previousLevel : 1;
  const progressToNextStage = next
    ? Math.max(
        0,
        Math.min(
          100,
          Math.round(((level - previousLevel) / currentProgressRange) * 100),
        ),
      )
    : 100;
  const auraClassName = [
    'from-amber-300/26 via-amber-200/18 to-transparent',
    'from-sky-300/28 via-cyan-200/18 to-transparent',
    'from-emerald-300/28 via-teal-200/18 to-transparent',
    'from-rose-300/30 via-orange-200/18 to-transparent',
    'from-violet-300/28 via-fuchsia-200/20 to-transparent',
    'from-yellow-200/30 via-sky-200/22 to-transparent',
  ][stageIndex] ?? 'from-sky-300/28 via-cyan-200/18 to-transparent';
  const frameClassName = [
    'border-amber-200/30 bg-amber-400/10',
    'border-sky-200/30 bg-sky-400/10',
    'border-emerald-200/30 bg-emerald-400/10',
    'border-rose-200/30 bg-rose-400/10',
    'border-violet-200/30 bg-violet-400/10',
    'border-yellow-200/30 bg-yellow-300/10',
  ][stageIndex] ?? 'border-sky-200/30 bg-sky-400/10';
  const stages: EvolutionStage[] = titleThresholds.map((entry) => ({
    ...entry,
    unlocked: level >= entry.level,
    current: entry.level === current.level,
    next: next?.level === entry.level,
  }));

  return {
    title: current.title,
    emoji: current.emoji,
    currentStage: `Stage ${stageIndex + 1}`,
    titleLevel: current.level,
    nextStage: next
      ? {
          level: next.level,
          title: next.title,
          emoji: next.emoji,
        }
      : null,
    evolutionProgress: progressToNextStage,
    stages,
    auraClassName,
    frameClassName,
    nextUnlock: next
      ? `Next unlock: ${next.title} at Level ${next.level}.`
      : 'All hero titles unlocked.',
  };
}

function getLatestExpenseWindow(expenses: Expense[]) {
  const latestDate = getLatestDateString(expenses.map((expense) => expense.date));
  const dayKey = latestDate ? getDateKey(latestDate) : 'demo-day';
  const weekKey = latestDate ? getWeekKey(latestDate) : 'demo-week';

  return {
    latestDate,
    dayKey,
    weekKey,
  };
}

function getTodayExpenses(expenses: Expense[]) {
  const { dayKey } = getLatestExpenseWindow(expenses);

  return expenses.filter((expense) => getDateKey(expense.date) === dayKey);
}

function createMissionDrafts(
  expenses: Expense[],
  progress: UserProgress,
  bossArenaStates: BossArenaState[],
  settings: OnboardingSettings,
) {
  const { dayKey, weekKey } = getLatestExpenseWindow(expenses);
  const currentDayExpenses = getTodayExpenses(expenses);
  const todayFoodSpend = roundCurrency(
    currentDayExpenses
      .filter(
        (expense) =>
          expense.category === 'coffee-snacks' || expense.category === 'eating-out',
      )
      .reduce((total, expense) => total + expense.amount, 0),
  );
  const todayWantCount = currentDayExpenses.filter(
    (expense) => expense.type === 'want',
  ).length;
  const dailyBudget = progress.weeklyBudget / 7;
  const todaySpent = roundCurrency(
    currentDayExpenses.reduce((total, expense) => total + expense.amount, 0),
  );
  const todaySaved = Math.max(roundCurrency(dailyBudget - todaySpent), 0);
  const foodBudget = roundCurrency(
    (settings.categoryBudgets['coffee-snacks'] +
      settings.categoryBudgets['eating-out']) /
      7,
  );
  const defeatedBosses = bossArenaStates.filter((boss) => boss.status === 'defeated');

  return [
    {
      id: 'daily-log-expense',
      title: 'Log one expense',
      description: 'Capture at least one expense in the current day window.',
      cadence: 'daily',
      rewardXp: 20,
      progress: Math.min(currentDayExpenses.length, 1),
      target: 1,
      completed: currentDayExpenses.length >= 1,
      windowKey: dayKey,
    },
    {
      id: 'daily-food-budget',
      title: 'Stay under today’s food budget',
      description: `Keep food spending under ${formatCurrency(foodBudget)} today.`,
      cadence: 'daily',
      rewardXp: 25,
      progress: Math.max(roundCurrency(foodBudget - todayFoodSpend), 0),
      target: foodBudget,
      completed: todayFoodSpend < foodBudget,
      windowKey: dayKey,
    },
    {
      id: 'daily-no-impulse',
      title: 'No impulse purchase',
      description: 'Avoid want-based purchases in the current day window.',
      cadence: 'daily',
      rewardXp: 25,
      progress: todayWantCount === 0 ? 1 : 0,
      target: 1,
      completed: todayWantCount === 0,
      windowKey: dayKey,
    },
    {
      id: 'daily-save-five',
      title: 'Save at least $5',
      description: 'Finish the day at least $5 under your daily pace budget.',
      cadence: 'daily',
      rewardXp: 20,
      progress: Math.min(todaySaved, 5),
      target: 5,
      completed: todaySaved >= 5,
      windowKey: dayKey,
    },
    {
      id: 'weekly-under-budget',
      title: 'Stay under weekly budget',
      description: 'Keep total weekly spending below your shield threshold.',
      cadence: 'weekly',
      rewardXp: 40,
      progress: progress.weeklySpent <= progress.weeklyBudget ? 1 : 0,
      target: 1,
      completed: progress.weeklySpent <= progress.weeklyBudget,
      windowKey: weekKey,
    },
    {
      id: 'weekly-save-fifty',
      title: 'Save $50',
      description: 'Build at least $50 of weekly savings.',
      cadence: 'weekly',
      rewardXp: 45,
      progress: Math.min(progress.weeklySaved, 50),
      target: 50,
      completed: progress.weeklySaved >= 50,
      windowKey: weekKey,
    },
    {
      id: 'weekly-seven-streak',
      title: 'Keep a 7-day tracking streak',
      description: 'Protect a full week of tracking momentum.',
      cadence: 'weekly',
      rewardXp: 55,
      progress: Math.min(progress.streak, 7),
      target: 7,
      completed: progress.streak >= 7,
      windowKey: weekKey,
    },
    {
      id: 'weekly-defeat-boss',
      title: 'Defeat one boss',
      description: 'Land exactly on a category budget without going over.',
      cadence: 'weekly',
      rewardXp: 60,
      progress: Math.min(defeatedBosses.length, 1),
      target: 1,
      completed: defeatedBosses.length >= 1,
      windowKey: weekKey,
    },
  ] satisfies Omit<Mission, 'xpClaimed'>[];
}

export function evaluateMissions({
  expenses,
  progress,
  bossArenaStates,
  previousMissions,
  settings,
  claimCompletedOnInit = false,
}: {
  expenses: Expense[];
  progress: UserProgress;
  bossArenaStates: BossArenaState[];
  previousMissions: Mission[];
  settings: OnboardingSettings;
  claimCompletedOnInit?: boolean;
}): MissionEvaluationResult {
  const previousMissionMap = new Map(
    previousMissions.map((mission) => [mission.id, mission]),
  );
  const missionDrafts = createMissionDrafts(
    expenses,
    progress,
    bossArenaStates,
    settings,
  );

  let bonusXp = 0;
  const completedMissionIds: string[] = [];

  const missions = missionDrafts.map((mission) => {
    const previousMission = previousMissionMap.get(mission.id);
    const sameWindow = previousMission?.windowKey === mission.windowKey;
    let xpClaimed = sameWindow ? previousMission?.xpClaimed ?? false : false;

    if (!sameWindow && claimCompletedOnInit && mission.completed) {
      xpClaimed = true;
    }

    if (mission.completed && !xpClaimed) {
      xpClaimed = true;
      bonusXp += mission.rewardXp;
      completedMissionIds.push(mission.id);
    }

    return {
      ...mission,
      xpClaimed,
    };
  });

  return {
    missions,
    completedMissionIds,
    bonusXp,
  };
}

function deriveProgressFromExpenses(
  currentProgress: UserProgress,
  expenses: Expense[],
  settings: OnboardingSettings,
): UserProgress {
  const weeklySpent = roundCurrency(
    expenses.reduce((total, expense) => total + expense.amount, 0),
  );
  const weeklySaved = Math.max(
    roundCurrency(settings.weeklyBudget - weeklySpent),
    0,
  );

  return {
    ...currentProgress,
    weeklyBudget: settings.weeklyBudget,
    weeklySpent,
    weeklySaved,
  };
}

function recalculateMissionsWithoutRewards({
  expenses,
  progress,
  bossArenaStates,
  previousMissions,
  settings,
}: {
  expenses: Expense[];
  progress: UserProgress;
  bossArenaStates: BossArenaState[];
  previousMissions: Mission[];
  settings: OnboardingSettings;
}) {
  const previousMissionMap = new Map(
    previousMissions.map((mission) => [mission.id, mission]),
  );

  return createMissionDrafts(expenses, progress, bossArenaStates, settings).map(
    (mission) => {
      const previousMission = previousMissionMap.get(mission.id);
      const sameWindow = previousMission?.windowKey === mission.windowKey;
      const shouldKeepCompleted =
        sameWindow && Boolean(previousMission?.completed && previousMission.xpClaimed);

      return {
        ...mission,
        completed: mission.completed || shouldKeepCompleted,
        xpClaimed: sameWindow ? previousMission?.xpClaimed ?? false : false,
      };
    },
  );
}

function recalculateStateFromExpenses(
  currentState: LocalBudgetBossState,
  nextExpenses: Expense[],
  nextSettings: OnboardingSettings = currentState.settings,
): LocalBudgetBossState {
  const nextProgress = deriveProgressFromExpenses(
    currentState.progress,
    nextExpenses,
    nextSettings,
  );
  const nextBossArenaStates = deriveBossArenaStates(
    deriveCategories(nextExpenses, nextSettings),
  );
  const nextMissions = recalculateMissionsWithoutRewards({
    expenses: nextExpenses,
    progress: nextProgress,
    bossArenaStates: nextBossArenaStates,
    previousMissions: currentState.missions,
    settings: nextSettings,
  });
  const badgeEvaluation = evaluateBadges({
    expenses: nextExpenses,
    progress: nextProgress,
    bossArenaStates: nextBossArenaStates,
    previousBadges: currentState.badges,
  });

  return {
    expenses: nextExpenses,
    progress: nextProgress,
    missions: nextMissions,
    badges: badgeEvaluation.badges,
    selectedBossId: currentState.selectedBossId,
    settings: cloneSettings(nextSettings),
  };
}

export function evaluateBadges({
  expenses,
  progress,
  bossArenaStates,
  previousBadges,
  claimUnlockedOnInit = false,
}: {
  expenses: Expense[];
  progress: UserProgress;
  bossArenaStates: BossArenaState[];
  previousBadges: Badge[];
  claimUnlockedOnInit?: boolean;
}): BadgeEvaluationResult {
  const todayExpenses = getTodayExpenses(expenses);
  const todayWantCount = todayExpenses.filter((expense) => expense.type === 'want').length;
  const budgetShield = weeklyBudgetShield(expenses, progress.weeklySpent);
  const previousBadgeMap = new Map(previousBadges.map((badge) => [badge.id, badge]));
  const unlockedBadgeIds: string[] = [];

  const badgeRules = [
    {
      id: 'first-expense-logged',
      unlocks: expenses.length > 0,
    },
    {
      id: 'three-day-streak',
      unlocks: progress.streak >= 3,
    },
    {
      id: 'debt-slayer-badge',
      unlocks: bossArenaStates.some(
        (boss) => boss.id === 'debt-monster' && boss.status === 'defeated',
      ),
    },
    {
      id: 'budget-shield-80',
      unlocks: budgetShield >= 80,
    },
    {
      id: 'no-spend-day',
      unlocks: todayWantCount === 0 && todayExpenses.length > 0,
    },
  ] as const;

  const badges = previousBadges.map((badge) => {
    const rule = badgeRules.find((item) => item.id === badge.id);
    const alreadyUnlocked = previousBadgeMap.get(badge.id)?.unlocked ?? badge.unlocked;
    const shouldUnlock = alreadyUnlocked || Boolean(rule?.unlocks);

    if (!alreadyUnlocked && shouldUnlock && !claimUnlockedOnInit) {
      unlockedBadgeIds.push(badge.id);
    }

    return {
      ...badge,
      unlocked: shouldUnlock,
      earnedAt:
        shouldUnlock && !alreadyUnlocked
          ? getLatestExpenseWindow(expenses).latestDate || badge.earnedAt
          : badge.earnedAt,
    };
  });

  if (claimUnlockedOnInit) {
    return {
      badges: badges.map((badge) => ({
        ...badge,
        earnedAt: badge.unlocked ? badge.earnedAt : undefined,
      })),
      unlockedBadgeIds: [],
    };
  }

  return {
    badges,
    unlockedBadgeIds,
  };
}

export function getRecentExpenses(expenseList: Expense[], limit = 4) {
  return [...expenseList]
    .sort(
      (left, right) =>
        new Date(right.date).getTime() - new Date(left.date).getTime(),
    )
    .slice(0, limit);
}

export function getEarnedBadges(badgeList: Badge[], limit = 5) {
  return badgeList.filter((badge) => badge.unlocked).slice(0, limit);
}

function getInitialMissions(
  expenses: Expense[],
  progress: UserProgress,
  settings: OnboardingSettings,
) {
  const bossArenaStates = deriveBossArenaStates(deriveCategories(expenses, settings));

  return evaluateMissions({
    expenses,
    progress,
    bossArenaStates,
    previousMissions: initialMissionBlueprints,
    settings,
    claimCompletedOnInit: true,
  }).missions;
}

function getInitialBadges(
  expenses: Expense[],
  progress: UserProgress,
  settings: OnboardingSettings,
) {
  const bossArenaStates = deriveBossArenaStates(deriveCategories(expenses, settings));

  return evaluateBadges({
    expenses,
    progress,
    bossArenaStates,
    previousBadges: initialBadgeBlueprints,
    claimUnlockedOnInit: true,
  }).badges;
}

export function getInitialLocalState(): LocalBudgetBossState {
  const expenses = cloneExpenses(initialExpenses);
  const progress = { ...initialUserProgress };
  const settings = getDefaultOnboardingSettings();

  return {
    expenses,
    missions: getInitialMissions(expenses, progress, settings),
    badges: getInitialBadges(expenses, progress, settings),
    progress,
    selectedBossId: '',
    settings,
  };
}

export function getResetLocalState() {
  return getInitialLocalState();
}

function getFreshUserProgress(settings: OnboardingSettings): UserProgress {
  return {
    level: 1,
    xp: 0,
    xpToNextLevel: 100,
    streak: 0,
    weeklyBudget: settings.weeklyBudget,
    weeklySpent: 0,
    weeklySaved: settings.weeklyBudget,
  };
}

export function createFreshStartState(
  settings: OnboardingSettings,
): LocalBudgetBossState {
  const nextSettings = cloneSettings(settings);
  const expenses: Expense[] = [];
  const progress = getFreshUserProgress(nextSettings);

  return {
    expenses,
    missions: getInitialMissions(expenses, progress, nextSettings),
    badges: getInitialBadges(expenses, progress, nextSettings),
    progress,
    selectedBossId: '',
    settings: nextSettings,
  };
}

export function resolveLocalState(
  localState: LocalBudgetBossState | null,
  storedState: BudgetBossPersistedState,
): LocalBudgetBossState {
  if (localState) {
    return localState;
  }

  const initialState = getInitialLocalState();

  return {
    expenses: storedState.expenses ?? initialState.expenses,
    missions: storedState.missions ?? initialState.missions,
    badges: storedState.badges ?? initialState.badges,
    progress: storedState.userProgress ?? initialState.progress,
    selectedBossId: storedState.selectedBossId ?? initialState.selectedBossId,
    settings:
      storedState.onboardingSettings != null
        ? cloneSettings(storedState.onboardingSettings)
        : initialState.settings,
  };
}

export function selectBoss(state: LocalBudgetBossState, bossId: string): LocalBudgetBossState {
  return {
    ...state,
    selectedBossId: bossId,
  };
}

export function updateSetupAndRecalculate({
  currentState,
  settings,
}: {
  currentState: LocalBudgetBossState;
  settings: OnboardingSettings;
}): LocalBudgetBossState {
  return recalculateStateFromExpenses(
    currentState,
    currentState.expenses,
    cloneSettings(settings),
  );
}

export function addExpenseAndRecalculate({
  currentState,
  input,
  timestamp,
}: {
  currentState: LocalBudgetBossState;
  input: AddExpenseInput;
  timestamp: string;
}): AddExpenseResult {
  if (Number.isNaN(input.amount)) {
    return {
      ok: false,
      message: 'Enter a valid dollar amount before saving.',
    };
  }

  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    return {
      ok: false,
      message: 'Amount must be greater than $0.00.',
    };
  }

  const categoryById = new Map(
    deriveCategories(currentState.expenses, currentState.settings).map((category) => [
      category.id,
      category,
    ]),
  );
  const amount = roundCurrency(input.amount);
  const categoryName = categoryById.get(input.category)?.name ?? 'budget';
  const note =
    input.note.trim() || `Manual ${input.type} expense in ${categoryName}.`;
  const newExpense: Expense = {
    id: `exp-${timestamp.replace(/\D/g, '')}-${currentState.expenses.length + 1}`,
    amount,
    category: input.category,
    type: input.type,
    mood: input.mood,
    note,
    date: timestamp,
  };

  const nextExpenses = [newExpense, ...currentState.expenses];
  const nextWeeklySpent = roundCurrency(currentState.progress.weeklySpent + amount);
  const nextWeeklySaved = Math.max(
    roundCurrency(currentState.progress.weeklyBudget - nextWeeklySpent),
    0,
  );
  const baseXpOutcome = applyXpReward(
    {
      ...currentState.progress,
      weeklySpent: nextWeeklySpent,
      weeklySaved: nextWeeklySaved,
    },
    5,
  );
  const nextBossArenaStates = deriveBossArenaStates(
    deriveCategories(nextExpenses, currentState.settings),
  );
  const missionEvaluation = evaluateMissions({
    expenses: nextExpenses,
    progress: baseXpOutcome.progress,
    bossArenaStates: nextBossArenaStates,
    previousMissions: currentState.missions,
    settings: currentState.settings,
  });
  const missionXpOutcome =
    missionEvaluation.bonusXp > 0
      ? applyXpReward(baseXpOutcome.progress, missionEvaluation.bonusXp)
      : {
          leveledUp: false,
          progress: baseXpOutcome.progress,
        };
  const badgeEvaluation = evaluateBadges({
    expenses: nextExpenses,
    progress: missionXpOutcome.progress,
    bossArenaStates: nextBossArenaStates,
    previousBadges: currentState.badges,
  });
  const currentHeroProfile = getHeroProfile(currentState.progress.level);
  const nextHeroProfile = getHeroProfile(missionXpOutcome.progress.level);
  const unlockedNewTitle = nextHeroProfile.title !== currentHeroProfile.title;
  const matchingBoss = nextBossArenaStates.find(
    (boss) => boss.category === input.category,
  );
  const feedbackParts = [
    matchingBoss ? `${matchingBoss.name} took ${formatCurrency(amount)} damage.` : null,
    '+5 XP earned. Expense logged.',
    missionEvaluation.bonusXp > 0
      ? `${missionEvaluation.completedMissionIds.length} mission${missionEvaluation.completedMissionIds.length === 1 ? '' : 's'} cleared for +${missionEvaluation.bonusXp} XP.`
      : null,
    badgeEvaluation.unlockedBadgeIds.length > 0
      ? `${badgeEvaluation.unlockedBadgeIds.length} badge${badgeEvaluation.unlockedBadgeIds.length === 1 ? '' : 's'} unlocked.`
      : null,
    unlockedNewTitle ? `New title unlocked: ${nextHeroProfile.title}.` : null,
    baseXpOutcome.leveledUp || missionXpOutcome.leveledUp ? 'Level up!' : null,
  ].filter(Boolean);

  return {
    ok: true,
    nextState: {
      expenses: nextExpenses,
      progress: missionXpOutcome.progress,
      missions: missionEvaluation.missions,
      badges: badgeEvaluation.badges,
      selectedBossId: currentState.selectedBossId,
      settings: cloneSettings(currentState.settings),
    },
    highlightedMissionIds: missionEvaluation.completedMissionIds,
    highlightedBadgeIds: badgeEvaluation.unlockedBadgeIds,
    heroCelebrating:
      baseXpOutcome.leveledUp || missionXpOutcome.leveledUp || unlockedNewTitle,
    heroUnlockMessage: unlockedNewTitle
      ? `New title unlocked: ${nextHeroProfile.title}`
      : null,
    toastMessage: feedbackParts.join(' '),
  };
}

export function updateExpenseAndRecalculate({
  currentState,
  expenseId,
  input,
}: {
  currentState: LocalBudgetBossState;
  expenseId: string;
  input: AddExpenseInput;
}): ExpenseMutationResult {
  if (Number.isNaN(input.amount)) {
    return {
      ok: false,
      message: 'Enter a valid dollar amount before saving.',
    };
  }

  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    return {
      ok: false,
      message: 'Amount must be greater than $0.00.',
    };
  }

  const categoryById = new Map(
    deriveCategories(currentState.expenses, currentState.settings).map((category) => [
      category.id,
      category,
    ]),
  );
  const categoryName = categoryById.get(input.category)?.name ?? 'budget';
  const nextExpenses = currentState.expenses.map((expense) => {
    if (expense.id !== expenseId) {
      return expense;
    }

    return {
      ...expense,
      amount: roundCurrency(input.amount),
      category: input.category,
      type: input.type,
      mood: input.mood,
      note: input.note.trim() || `Manual ${input.type} expense in ${categoryName}.`,
    };
  });

  return {
    ok: true,
    nextState: recalculateStateFromExpenses(currentState, nextExpenses),
    toastMessage: 'Expense updated. BudgetBoss recalculated your run.',
  };
}

export function deleteExpenseAndRecalculate({
  currentState,
  expenseId,
}: {
  currentState: LocalBudgetBossState;
  expenseId: string;
}): ExpenseMutationResult {
  const nextExpenses = currentState.expenses.filter((expense) => expense.id !== expenseId);

  if (nextExpenses.length === currentState.expenses.length) {
    return {
      ok: false,
      message: 'That expense could not be found.',
    };
  }

  return {
    ok: true,
    nextState: recalculateStateFromExpenses(currentState, nextExpenses),
    toastMessage: 'Expense deleted. BudgetBoss recalculated your run.',
  };
}
