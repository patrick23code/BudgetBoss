import type { Badge, Expense, Mission, UserProgress } from '@/lib/types';

const EXPENSES_KEY = 'budgetboss:expenses';
const USER_PROGRESS_KEY = 'budgetboss:userProgress';
const SELECTED_BOSS_ID_KEY = 'budgetboss:selectedBossId';
const MISSIONS_KEY = 'budgetboss:missions';
const BADGES_KEY = 'budgetboss:badges';

type BudgetBossPersistedState = {
  expenses: Expense[] | null;
  userProgress: UserProgress | null;
  selectedBossId: string | null;
  missions: Mission[] | null;
  badges: Badge[] | null;
};

const EMPTY_BUDGET_BOSS_STATE: BudgetBossPersistedState = {
  expenses: null,
  userProgress: null,
  selectedBossId: null,
  missions: null,
  badges: null,
};

let cachedSnapshot: BudgetBossPersistedState = EMPTY_BUDGET_BOSS_STATE;
let cachedRawKey = '';

export function getEmptyBudgetBossState(): BudgetBossPersistedState {
  return EMPTY_BUDGET_BOSS_STATE;
}

function canUseStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function parseJson(value: string | null): unknown {
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value) as unknown;
  } catch {
    return null;
  }
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isExpense(value: unknown): value is Expense {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    isString(candidate.id) &&
    isNumber(candidate.amount) &&
    isString(candidate.category) &&
    isString(candidate.type) &&
    isString(candidate.mood) &&
    isString(candidate.note) &&
    isString(candidate.date)
  );
}

function isMission(value: unknown): value is Mission {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    isString(candidate.id) &&
    isString(candidate.title) &&
    isString(candidate.description) &&
    isString(candidate.cadence) &&
    isNumber(candidate.rewardXp) &&
    isNumber(candidate.progress) &&
    isNumber(candidate.target) &&
    typeof candidate.completed === 'boolean' &&
    typeof candidate.xpClaimed === 'boolean' &&
    isString(candidate.windowKey)
  );
}

function isUserProgress(value: unknown): value is UserProgress {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    isNumber(candidate.level) &&
    isNumber(candidate.xp) &&
    isNumber(candidate.xpToNextLevel) &&
    isNumber(candidate.streak) &&
    isNumber(candidate.weeklyBudget) &&
    isNumber(candidate.weeklySpent) &&
    isNumber(candidate.weeklySaved)
  );
}

function isBadge(value: unknown): value is Badge {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    isString(candidate.id) &&
    isString(candidate.name) &&
    isString(candidate.description) &&
    isString(candidate.emoji) &&
    typeof candidate.unlocked === 'boolean' &&
    (candidate.earnedAt === undefined || isString(candidate.earnedAt))
  );
}

export function loadBudgetBossState(): BudgetBossPersistedState {
  if (!canUseStorage()) {
    return getEmptyBudgetBossState();
  }

  const expensesValue = window.localStorage.getItem(EXPENSES_KEY);
  const userProgressValue = window.localStorage.getItem(USER_PROGRESS_KEY);
  const selectedBossIdValue = window.localStorage.getItem(SELECTED_BOSS_ID_KEY);
  const missionsValue = window.localStorage.getItem(MISSIONS_KEY);
  const badgesValue = window.localStorage.getItem(BADGES_KEY);
  const rawKey = [
    expensesValue ?? '',
    userProgressValue ?? '',
    selectedBossIdValue ?? '',
    missionsValue ?? '',
    badgesValue ?? '',
  ].join('||');

  if (cachedRawKey === rawKey) {
    return cachedSnapshot;
  }

  const rawExpenses = parseJson(expensesValue);
  const rawUserProgress = parseJson(userProgressValue);
  const rawSelectedBossId = parseJson(selectedBossIdValue);
  const rawMissions = parseJson(missionsValue);
  const rawBadges = parseJson(badgesValue);

  cachedSnapshot = {
    expenses:
      Array.isArray(rawExpenses) && rawExpenses.every(isExpense)
        ? rawExpenses
        : null,
    userProgress: isUserProgress(rawUserProgress) ? rawUserProgress : null,
    selectedBossId: isString(rawSelectedBossId) ? rawSelectedBossId : null,
    missions:
      Array.isArray(rawMissions) && rawMissions.every(isMission)
        ? rawMissions
        : null,
    badges:
      Array.isArray(rawBadges) && rawBadges.every(isBadge) ? rawBadges : null,
  };
  cachedRawKey = rawKey;

  return cachedSnapshot;
}

export function subscribeBudgetBossStorage(onStoreChange: () => void) {
  if (typeof window === 'undefined') {
    return () => {};
  }

  function handleStorage(event: StorageEvent) {
    if (!event.key || event.key.startsWith('budgetboss:')) {
      onStoreChange();
    }
  }

  window.addEventListener('storage', handleStorage);

  return () => window.removeEventListener('storage', handleStorage);
}

export function saveBudgetBossState({
  expenses,
  userProgress,
  selectedBossId,
  missions,
  badges,
}: {
  expenses: Expense[];
  userProgress: UserProgress;
  selectedBossId: string;
  missions: Mission[];
  badges: Badge[];
}) {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
  window.localStorage.setItem(USER_PROGRESS_KEY, JSON.stringify(userProgress));
  window.localStorage.setItem(SELECTED_BOSS_ID_KEY, JSON.stringify(selectedBossId));
  window.localStorage.setItem(MISSIONS_KEY, JSON.stringify(missions));
  window.localStorage.setItem(BADGES_KEY, JSON.stringify(badges));
  cachedRawKey = '';
}

export function clearBudgetBossState() {
  if (!canUseStorage()) {
    return;
  }

  window.localStorage.removeItem(EXPENSES_KEY);
  window.localStorage.removeItem(USER_PROGRESS_KEY);
  window.localStorage.removeItem(SELECTED_BOSS_ID_KEY);
  window.localStorage.removeItem(MISSIONS_KEY);
  window.localStorage.removeItem(BADGES_KEY);
  cachedRawKey = '';
  cachedSnapshot = EMPTY_BUDGET_BOSS_STATE;
}
