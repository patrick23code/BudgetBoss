export type ExpenseType = 'need' | 'want';

export type ExpenseMood = 'normal' | 'happy' | 'stressed' | 'bored';

export type BudgetCategoryId =
  | 'coffee-snacks'
  | 'eating-out'
  | 'shopping'
  | 'subscriptions'
  | 'debt';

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
