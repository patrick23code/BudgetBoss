export type ExpenseType = 'need' | 'want';

export type ExpenseMood = 'normal' | 'happy' | 'stressed' | 'bored';

export type BudgetCategoryId =
  | 'coffee-snacks'
  | 'eating-out'
  | 'shopping'
  | 'subscriptions'
  | 'debt';

export type MoneyGoal =
  | 'control-spending'
  | 'save-more'
  | 'pay-down-debt'
  | 'build-consistency';

export type Expense = {
  id: string;
  amount: number;
  category: BudgetCategoryId;
  type: ExpenseType;
  mood: ExpenseMood;
  note: string;
  date: string;
};

export type BudgetCategory = {
  id: BudgetCategoryId;
  name: string;
  budget: number;
  spent: number;
  description: string;
};

export type OnboardingSettings = {
  playerName: string;
  weeklyBudget: number;
  weeklySavingsGoal: number;
  mainGoal: MoneyGoal;
  categoryBudgets: Record<BudgetCategoryId, number>;
};

export type Boss = {
  id: string;
  name: string;
  category: BudgetCategoryId;
  maxHp: number;
  currentHp: number;
  description: string;
  emoji: string;
  weakness: string;
};

export type BossStatus =
  | 'healthy'
  | 'weakened'
  | 'critical'
  | 'defeated'
  | 'enraged';

export type MissionCadence = 'daily' | 'weekly';

export type Mission = {
  id: string;
  title: string;
  description: string;
  cadence: MissionCadence;
  rewardXp: number;
  progress: number;
  target: number;
  completed: boolean;
  xpClaimed: boolean;
  windowKey: string;
};

export type UserProgress = {
  level: number;
  xp: number;
  xpToNextLevel: number;
  streak: number;
  weeklyBudget: number;
  weeklySpent: number;
  weeklySaved: number;
};

export type Badge = {
  id: string;
  name: string;
  description: string;
  emoji: string;
  unlocked: boolean;
  earnedAt?: string;
};

export type AddExpenseInput = {
  amount: number;
  category: BudgetCategoryId;
  type: ExpenseType;
  mood: ExpenseMood;
  note: string;
};

export type EvolutionStage = {
  level: number;
  title: string;
  emoji: string;
  unlocked: boolean;
  current: boolean;
  next: boolean;
};

export type HeroStage = {
  level: number;
  title: string;
  emoji: string;
};

export type HeroProfile = {
  title: string;
  emoji: string;
  currentStage: string;
  titleLevel: number;
  nextStage: HeroStage | null;
  evolutionProgress: number;
  stages: EvolutionStage[];
  auraClassName: string;
  frameClassName: string;
  nextUnlock: string;
};

export type BossArenaState = Boss & {
  categoryName: string;
  spent: number;
  remainingBudget: number;
  maxHp: number;
  currentHp: number;
  healthPercent: number;
  spentRatio: number;
  status: BossStatus;
  statusLabel: string;
  statusText: string;
  statusBadgeClassName: string;
  frameClassName: string;
  glowClassName: string;
  hpClassName: string;
  panelClassName: string;
};

export type LocalBudgetBossState = {
  expenses: Expense[];
  missions: Mission[];
  badges: Badge[];
  progress: UserProgress;
  selectedBossId: string;
  settings: OnboardingSettings;
};

export type BudgetBossPersistedState = {
  expenses: Expense[] | null;
  userProgress: UserProgress | null;
  selectedBossId: string | null;
  missions: Mission[] | null;
  badges: Badge[] | null;
  onboardingCompleted: boolean | null;
  onboardingSettings: OnboardingSettings | null;
};

export type XpRewardResult = {
  leveledUp: boolean;
  progress: UserProgress;
};

export type MissionEvaluationResult = {
  missions: Mission[];
  completedMissionIds: string[];
  bonusXp: number;
};

export type BadgeEvaluationResult = {
  badges: Badge[];
  unlockedBadgeIds: string[];
};

export type AddExpenseSuccessResult = {
  ok: true;
  nextState: LocalBudgetBossState;
  toastMessage: string;
  highlightedMissionIds: string[];
  highlightedBadgeIds: string[];
  heroUnlockMessage: string | null;
  heroCelebrating: boolean;
};

export type AddExpenseFailureResult = {
  ok: false;
  message: string;
};

export type AddExpenseResult = AddExpenseSuccessResult | AddExpenseFailureResult;

export type ExpenseMutationSuccessResult = {
  ok: true;
  nextState: LocalBudgetBossState;
  toastMessage: string;
};

export type ExpenseMutationFailureResult = {
  ok: false;
  message: string;
};

export type ExpenseMutationResult =
  | ExpenseMutationSuccessResult
  | ExpenseMutationFailureResult;
