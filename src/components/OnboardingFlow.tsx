'use client';

import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Coins,
  Shield,
  Sparkles,
  Sword,
  UserRound,
  Wallet,
} from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';

import { ProgressBar } from '@/src/components/ProgressBar';
import { budgetCategories } from '@/src/lib/mockData';
import { formatCurrency, roundCurrency } from '@/src/lib/formatters';
import type {
  BudgetCategoryId,
  MoneyGoal,
  OnboardingSettings,
} from '@/src/lib/types';

type OnboardingFlowProps = {
  initialSettings: OnboardingSettings;
  mode: 'first-run' | 'edit';
  onComplete: (settings: OnboardingSettings) => void;
  onCancel?: () => void;
};

type FormState = {
  playerName: string;
  weeklyBudget: string;
  weeklySavingsGoal: string;
  mainGoal: MoneyGoal;
  categoryBudgets: Record<BudgetCategoryId, string>;
};

type FieldErrors = Partial<
  Record<
    'playerName' | 'weeklyBudget' | 'weeklySavingsGoal' | BudgetCategoryId,
    string
  >
>;

const stepLabels = [
  'Set your money arena.',
  'Choose your boss lanes.',
  'Start your first run.',
] as const;

const goalOptions: Array<{
  value: MoneyGoal;
  label: string;
  description: string;
}> = [
  {
    value: 'control-spending',
    label: 'Control spending',
    description: 'Keep your week calm, clear, and under control.',
  },
  {
    value: 'save-more',
    label: 'Save more',
    description: 'Turn spare cash into visible weekly progress.',
  },
  {
    value: 'pay-down-debt',
    label: 'Pay down debt',
    description: 'Focus the run on reducing balances with intent.',
  },
  {
    value: 'build-consistency',
    label: 'Build consistency',
    description: 'Make logging money feel easy to repeat every day.',
  },
] as const;

const fieldClassName =
  'h-12 w-full rounded-[22px] border border-white/80 bg-white/90 px-4 text-sm text-slate-900 shadow-sm outline-none transition focus:border-sky-300 focus:ring-4 focus:ring-sky-100';

function createFormState(settings: OnboardingSettings): FormState {
  return {
    playerName: settings.playerName,
    weeklyBudget: `${settings.weeklyBudget}`,
    weeklySavingsGoal: `${settings.weeklySavingsGoal}`,
    mainGoal: settings.mainGoal,
    categoryBudgets: {
      'coffee-snacks': `${settings.categoryBudgets['coffee-snacks']}`,
      'eating-out': `${settings.categoryBudgets['eating-out']}`,
      shopping: `${settings.categoryBudgets.shopping}`,
      subscriptions: `${settings.categoryBudgets.subscriptions}`,
      debt: `${settings.categoryBudgets.debt}`,
    },
  };
}

function parseCurrencyInput(value: string) {
  const parsed = Number(value.trim());

  return Number.isFinite(parsed) ? roundCurrency(parsed) : null;
}

function parsePositiveAmount(value: string) {
  const parsed = parseCurrencyInput(value);

  if (parsed == null || parsed <= 0) {
    return null;
  }

  return parsed;
}

function parseNonNegativeAmount(value: string) {
  const parsed = parseCurrencyInput(value);

  if (parsed == null || parsed < 0) {
    return null;
  }

  return parsed;
}

function buildSettingsFromForm(formState: FormState): OnboardingSettings | null {
  const weeklyBudget = parsePositiveAmount(formState.weeklyBudget);
  const weeklySavingsGoal = parseNonNegativeAmount(formState.weeklySavingsGoal);

  if (weeklyBudget == null || weeklySavingsGoal == null) {
    return null;
  }

  const categoryBudgets = {
    'coffee-snacks': parseNonNegativeAmount(
      formState.categoryBudgets['coffee-snacks'],
    ),
    'eating-out': parseNonNegativeAmount(formState.categoryBudgets['eating-out']),
    shopping: parseNonNegativeAmount(formState.categoryBudgets.shopping),
    subscriptions: parseNonNegativeAmount(formState.categoryBudgets.subscriptions),
    debt: parseNonNegativeAmount(formState.categoryBudgets.debt),
  };

  if (Object.values(categoryBudgets).some((value) => value == null)) {
    return null;
  }

  return {
    playerName: formState.playerName.trim(),
    weeklyBudget,
    weeklySavingsGoal,
    mainGoal: formState.mainGoal,
    categoryBudgets: categoryBudgets as Record<BudgetCategoryId, number>,
  };
}

function validateStep(step: number, formState: FormState): FieldErrors {
  const errors: FieldErrors = {};

  if (step === 0 || step === 2) {
    if (formState.playerName.trim().length === 0) {
      errors.playerName = 'Choose a player name for this run.';
    }

    if (parsePositiveAmount(formState.weeklyBudget) == null) {
      errors.weeklyBudget = 'Weekly budget must be greater than $0.00.';
    }

    if (parseNonNegativeAmount(formState.weeklySavingsGoal) == null) {
      errors.weeklySavingsGoal = 'Savings goal must be $0.00 or more.';
    }
  }

  if (step === 1 || step === 2) {
    budgetCategories.forEach((category) => {
      if (parseNonNegativeAmount(formState.categoryBudgets[category.id]) == null) {
        errors[category.id] = 'Use $0.00 or more for this boss lane.';
      }
    });
  }

  return errors;
}

function getFirstInvalidStep(errors: FieldErrors) {
  const hasArenaErrors =
    Boolean(errors.playerName) ||
    Boolean(errors.weeklyBudget) ||
    Boolean(errors.weeklySavingsGoal);

  if (hasArenaErrors) {
    return 0;
  }

  return 1;
}

export function OnboardingFlow({
  initialSettings,
  mode,
  onComplete,
  onCancel,
}: OnboardingFlowProps) {
  const settingsKey = [
    mode,
    initialSettings.playerName,
    initialSettings.weeklyBudget,
    initialSettings.weeklySavingsGoal,
    initialSettings.mainGoal,
    initialSettings.categoryBudgets['coffee-snacks'],
    initialSettings.categoryBudgets['eating-out'],
    initialSettings.categoryBudgets.shopping,
    initialSettings.categoryBudgets.subscriptions,
    initialSettings.categoryBudgets.debt,
  ].join('::');

  return (
    <OnboardingFlowBody
      key={settingsKey}
      initialSettings={initialSettings}
      mode={mode}
      onComplete={onComplete}
      onCancel={onCancel}
    />
  );
}

function OnboardingFlowBody({
  initialSettings,
  mode,
  onComplete,
  onCancel,
}: OnboardingFlowProps) {
  const [step, setStep] = useState(0);
  const [formState, setFormState] = useState<FormState>(() =>
    createFormState(initialSettings),
  );
  const [errors, setErrors] = useState<FieldErrors>({});

  const completionPercent = ((step + 1) / stepLabels.length) * 100;
  const previewSettings = buildSettingsFromForm(formState);
  const totalCategoryBudget = useMemo(
    () =>
      budgetCategories.reduce((total, category) => {
        const amount = parseNonNegativeAmount(formState.categoryBudgets[category.id]);
        return total + (amount ?? 0);
      }, 0),
    [formState.categoryBudgets],
  );
  const weeklyBudgetValue = parsePositiveAmount(formState.weeklyBudget);
  const weeklySavingsGoalValue = parseNonNegativeAmount(formState.weeklySavingsGoal);
  const allocationDifference =
    weeklyBudgetValue == null
      ? null
      : roundCurrency(weeklyBudgetValue - totalCategoryBudget);

  function updateFormState(nextState: Partial<FormState>) {
    setFormState((currentState) => ({
      ...currentState,
      ...nextState,
    }));
  }

  function updateCategoryBudget(categoryId: BudgetCategoryId, value: string) {
    setFormState((currentState) => ({
      ...currentState,
      categoryBudgets: {
        ...currentState.categoryBudgets,
        [categoryId]: value,
      },
    }));
    setErrors((currentErrors) => ({
      ...currentErrors,
      [categoryId]: undefined,
    }));
  }

  function handleNextStep() {
    const nextErrors = validateStep(step, formState);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setStep((currentStep) => Math.min(currentStep + 1, stepLabels.length - 1));
  }

  function handlePreviousStep() {
    setErrors({});
    setStep((currentStep) => Math.max(currentStep - 1, 0));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validateStep(2, formState);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStep(getFirstInvalidStep(nextErrors));
      return;
    }

    if (!previewSettings) {
      return;
    }

    onComplete(previewSettings);
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[linear-gradient(180deg,#f8fbff_0%,#f7f7fb_45%,#f2f6ff_100%)] px-4 py-5 text-slate-950 sm:px-6 lg:px-8">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.08)_1px,transparent_1px)] bg-[size:72px_72px] opacity-40 [mask-image:radial-gradient(circle_at_center,black,transparent_78%)]" />
      <div className="absolute inset-x-0 top-0 h-80 bg-[radial-gradient(circle_at_top,_rgba(96,165,250,0.22),_transparent_58%)]" />
      <div className="absolute -left-16 top-24 h-72 w-72 rounded-full bg-cyan-200/35 blur-3xl" />
      <div className="absolute right-0 top-10 h-96 w-96 rounded-full bg-fuchsia-200/28 blur-3xl" />

      <div className="relative mx-auto flex w-full max-w-5xl flex-col gap-6">
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="overflow-hidden rounded-[34px] border border-white/60 bg-[linear-gradient(145deg,rgba(255,255,255,0.84),rgba(246,250,255,0.74),rgba(255,255,255,0.62))] p-5 shadow-[0_28px_100px_rgba(15,23,42,0.12)] backdrop-blur-2xl sm:p-6"
        >
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/85 px-3 py-1 text-sm font-medium text-slate-700 shadow-sm">
                  <Sparkles className="h-4 w-4 text-sky-500" />
                  BudgetBoss setup
                </div>
                <div className="space-y-3">
                  <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-[2.7rem]">
                    {stepLabels[step]}
                  </h1>
                  <p className="max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
                    {mode === 'first-run'
                      ? 'Build a personalized run before the dashboard loads. BudgetBoss will turn your weekly plan into visible boss fights, quests, and progress.'
                      : 'Update your setup without losing your saved expenses. Boss health, shield strength, and mission progress will recalibrate around the new plan.'}
                  </p>
                </div>
              </div>

              {mode === 'edit' && onCancel ? (
                <button
                  type="button"
                  onClick={onCancel}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to dashboard
                </button>
              ) : null}
            </div>

            <div className="grid gap-3 rounded-[28px] border border-white/70 bg-white/65 p-4 shadow-inner shadow-slate-200/35 sm:grid-cols-[1fr_auto]">
              <div>
                <div className="flex items-center justify-between gap-3 text-sm text-slate-500">
                  <span>
                    Step {step + 1} of {stepLabels.length}
                  </span>
                  <span>{Math.round(completionPercent)}%</span>
                </div>
                <ProgressBar
                  value={completionPercent}
                  className="mt-3"
                  trackClassName="bg-slate-200/75"
                  indicatorClassName="bg-[linear-gradient(90deg,#0f172a_0%,#2563eb_55%,#38bdf8_100%)]"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                {stepLabels.map((label, index) => (
                  <div
                    key={label}
                    className={`rounded-[20px] px-3 py-2 text-center text-xs font-semibold uppercase tracking-[0.14em] ${
                      index === step
                        ? 'bg-slate-950 text-white'
                        : index < step
                          ? 'bg-sky-100 text-sky-800'
                          : 'bg-white text-slate-500'
                    }`}
                  >
                    {index + 1}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.section>

        <form onSubmit={handleSubmit} className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <motion.section
            key={step}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-[34px] border border-white/60 bg-white/72 p-5 shadow-[0_18px_60px_rgba(15,23,42,0.1)] backdrop-blur-2xl sm:p-6"
          >
            {step === 0 ? (
              <div className="space-y-5">
                <div className="grid gap-4 md:grid-cols-2">
                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-slate-600">
                      Player name
                    </span>
                    <input
                      id="setup-player-name"
                      type="text"
                      value={formState.playerName}
                      onChange={(event) => {
                        updateFormState({ playerName: event.target.value });
                        setErrors((currentErrors) => ({
                          ...currentErrors,
                          playerName: undefined,
                        }));
                      }}
                      placeholder="Avery Vale"
                      aria-invalid={Boolean(errors.playerName)}
                      className={fieldClassName}
                    />
                    {errors.playerName ? (
                      <span className="mt-2 block text-xs text-rose-600">
                        {errors.playerName}
                      </span>
                    ) : (
                      <span className="mt-2 block text-xs text-slate-500">
                        This name appears on your hero card.
                      </span>
                    )}
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-slate-600">
                      Weekly budget
                    </span>
                    <input
                      id="setup-weekly-budget"
                      type="number"
                      min="0.01"
                      step="0.01"
                      inputMode="decimal"
                      value={formState.weeklyBudget}
                      onChange={(event) => {
                        updateFormState({ weeklyBudget: event.target.value });
                        setErrors((currentErrors) => ({
                          ...currentErrors,
                          weeklyBudget: undefined,
                        }));
                      }}
                      placeholder="550"
                      aria-invalid={Boolean(errors.weeklyBudget)}
                      className={fieldClassName}
                    />
                    <span
                      className={`mt-2 block text-xs ${
                        errors.weeklyBudget ? 'text-rose-600' : 'text-slate-500'
                      }`}
                    >
                      {errors.weeklyBudget ?? 'This powers your weekly shield.'}
                    </span>
                  </label>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <label className="block">
                    <span className="mb-2 block text-sm font-medium text-slate-600">
                      Weekly savings goal
                    </span>
                    <input
                      id="setup-weekly-savings-goal"
                      type="number"
                      min="0"
                      step="0.01"
                      inputMode="decimal"
                      value={formState.weeklySavingsGoal}
                      onChange={(event) => {
                        updateFormState({ weeklySavingsGoal: event.target.value });
                        setErrors((currentErrors) => ({
                          ...currentErrors,
                          weeklySavingsGoal: undefined,
                        }));
                      }}
                      placeholder="120"
                      aria-invalid={Boolean(errors.weeklySavingsGoal)}
                      className={fieldClassName}
                    />
                    <span
                      className={`mt-2 block text-xs ${
                        errors.weeklySavingsGoal
                          ? 'text-rose-600'
                          : 'text-slate-500'
                      }`}
                    >
                      {errors.weeklySavingsGoal ??
                        'Set a calm, realistic goal for the week.'}
                    </span>
                  </label>

                  <div className="rounded-[26px] border border-white/70 bg-[linear-gradient(135deg,rgba(15,23,42,0.96),rgba(37,99,235,0.92))] p-5 text-white shadow-[0_18px_40px_rgba(15,23,42,0.16)]">
                    <p className="text-sm font-medium text-sky-100">Live setup</p>
                    <p className="mt-3 text-2xl font-semibold tracking-tight">
                      {weeklyBudgetValue == null
                        ? '$0'
                        : formatCurrency(weeklyBudgetValue)}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-100">
                      BudgetBoss uses this to set your weekly pace, boss durability,
                      and savings runway.
                    </p>
                  </div>
                </div>

                <div>
                  <span className="mb-3 block text-sm font-medium text-slate-600">
                    Main goal
                  </span>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {goalOptions.map((goal) => (
                      <button
                        key={goal.value}
                        type="button"
                        onClick={() => updateFormState({ mainGoal: goal.value })}
                        aria-pressed={formState.mainGoal === goal.value}
                        className={`rounded-[24px] border p-4 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${
                          formState.mainGoal === goal.value
                            ? 'border-sky-300 bg-[linear-gradient(135deg,rgba(224,242,254,0.96),rgba(219,234,254,0.96))] text-sky-900 shadow-sm'
                            : 'border-white/70 bg-white/85 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <p className="text-sm font-semibold">{goal.label}</p>
                        <p className="mt-2 text-sm leading-6 text-current/80">
                          {goal.description}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}

            {step === 1 ? (
              <div className="space-y-5">
                <div className="rounded-[26px] border border-white/70 bg-white/72 p-4">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-500">
                        Category allocation
                      </p>
                      <p className="mt-1 text-sm leading-6 text-slate-600">
                        Each category becomes a boss lane with its own HP.
                      </p>
                    </div>
                    <div className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white">
                      {formatCurrency(totalCategoryBudget)} assigned
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-slate-500">
                    {allocationDifference == null
                      ? 'Enter a weekly budget to compare your lane totals.'
                      : allocationDifference >= 0
                        ? `${formatCurrency(allocationDifference)} remains unassigned in the weekly plan.`
                        : `${formatCurrency(Math.abs(allocationDifference))} is allocated above the weekly plan.`}
                  </p>
                </div>

                <div className="grid gap-4">
                  {budgetCategories.map((category) => (
                    <div
                      key={category.id}
                      className="rounded-[26px] border border-white/70 bg-white/82 p-4 shadow-sm"
                    >
                      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div>
                          <p className="text-base font-semibold text-slate-950">
                            {category.name}
                          </p>
                          <p className="mt-1 text-sm leading-6 text-slate-600">
                            {category.description}
                          </p>
                        </div>
                        <label className="block min-w-full md:min-w-[180px]">
                          <span className="sr-only">{category.name} budget</span>
                          <input
                            type="number"
                            min="0"
                            step="0.01"
                            inputMode="decimal"
                            value={formState.categoryBudgets[category.id]}
                            onChange={(event) =>
                              updateCategoryBudget(category.id, event.target.value)
                            }
                            aria-invalid={Boolean(errors[category.id])}
                            className={fieldClassName}
                          />
                          <span
                            className={`mt-2 block text-xs ${
                              errors[category.id] ? 'text-rose-600' : 'text-slate-500'
                            }`}
                          >
                            {errors[category.id] ?? 'Zero is allowed if this lane stays off.'}
                          </span>
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {step === 2 ? (
              <div className="space-y-5">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-[28px] border border-white/70 bg-white/82 p-5 shadow-sm">
                    <div className="flex items-center gap-3 text-slate-950">
                      <div className="rounded-2xl bg-sky-100 p-2 text-sky-700">
                        <UserRound className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-500">Player</p>
                        <p className="text-lg font-semibold text-slate-950">
                          {previewSettings?.playerName || 'Choose a player name'}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-[22px] border border-white/70 bg-slate-50/80 p-4">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                          Weekly budget
                        </p>
                        <p className="mt-2 text-lg font-semibold text-slate-950">
                          {weeklyBudgetValue == null
                            ? '$0'
                            : formatCurrency(weeklyBudgetValue)}
                        </p>
                      </div>
                      <div className="rounded-[22px] border border-white/70 bg-slate-50/80 p-4">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                          Savings goal
                        </p>
                        <p className="mt-2 text-lg font-semibold text-slate-950">
                          {weeklySavingsGoalValue == null
                            ? '$0'
                            : formatCurrency(weeklySavingsGoalValue)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-[28px] border border-slate-900/8 bg-[linear-gradient(135deg,rgba(15,23,42,0.96),rgba(37,99,235,0.92))] p-5 text-white shadow-[0_18px_40px_rgba(15,23,42,0.16)]">
                    <p className="text-sm font-medium text-sky-100">Focus goal</p>
                    <p className="mt-3 text-2xl font-semibold tracking-tight">
                      {goalOptions.find((goal) => goal.value === formState.mainGoal)?.label}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-100">
                      {goalOptions.find((goal) => goal.value === formState.mainGoal)
                        ?.description}
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  <div className="rounded-[26px] border border-white/70 bg-white/82 p-5 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="rounded-2xl bg-emerald-100 p-2 text-emerald-700">
                        <Shield className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-500">
                          Shield pace
                        </p>
                        <p className="text-lg font-semibold text-slate-950">
                          {weeklyBudgetValue == null
                            ? '$0/day'
                            : `${formatCurrency(roundCurrency(weeklyBudgetValue / 7))}/day`}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-[26px] border border-white/70 bg-white/82 p-5 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="rounded-2xl bg-amber-100 p-2 text-amber-700">
                        <Coins className="h-5 w-5" />
                      </div>
                      <div>
                          <p className="text-sm font-medium text-slate-500">
                            Active lanes
                          </p>
                          <p className="text-lg font-semibold text-slate-950">
                          {
                            budgetCategories.filter(
                              (category) =>
                                (parseNonNegativeAmount(
                                  formState.categoryBudgets[category.id],
                                ) ?? 0) > 0,
                            ).length
                          }{' '}
                          bosses
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-[26px] border border-white/70 bg-white/82 p-5 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="rounded-2xl bg-sky-100 p-2 text-sky-700">
                        <Sword className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-500">
                          Lane budget
                        </p>
                        <p className="text-lg font-semibold text-slate-950">
                          {formatCurrency(totalCategoryBudget)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </motion.section>

          <section className="rounded-[34px] border border-white/60 bg-[linear-gradient(145deg,rgba(255,255,255,0.82),rgba(246,250,255,0.7),rgba(255,255,255,0.6))] p-5 shadow-[0_24px_90px_rgba(15,23,42,0.12)] backdrop-blur-2xl sm:p-6">
            <div className="flex h-full flex-col justify-between gap-6">
              <div className="space-y-5">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/85 px-3 py-1 text-sm font-medium text-slate-700 shadow-sm">
                  <Wallet className="h-4 w-4 text-sky-500" />
                  Run preview
                </div>

                <div className="rounded-[28px] border border-white/70 bg-white/80 p-5 shadow-sm">
                  <p className="text-sm font-medium text-slate-500">What changes</p>
                  <div className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
                    <p>Your player name updates the hero card and run identity.</p>
                    <p>Your weekly budget sets the shield, pace, and savings runway.</p>
                    <p>Your category budgets set each boss lane’s max HP.</p>
                  </div>
                </div>

                <div className="rounded-[28px] border border-slate-900/8 bg-[linear-gradient(135deg,rgba(15,23,42,0.96),rgba(37,99,235,0.92))] p-5 text-white shadow-[0_18px_40px_rgba(15,23,42,0.16)]">
                  <p className="text-sm font-medium text-sky-100">
                    {mode === 'first-run' ? 'Ready to launch' : 'Ready to update'}
                  </p>
                  <p className="mt-3 text-2xl font-semibold tracking-tight">
                    {previewSettings?.playerName || 'Your first run'}
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-100">
                    {mode === 'first-run'
                      ? 'BudgetBoss will open with your personal setup instead of the default demo state.'
                      : 'Saving will keep your expenses, then recalculate bosses, shield strength, and mission progress around the new setup.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                <button
                  type="button"
                  onClick={handlePreviousStep}
                  disabled={step === 0}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>

                {step < stepLabels.length - 1 ? (
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-slate-900/8 bg-[linear-gradient(135deg,rgba(15,23,42,0.96),rgba(37,99,235,0.92))] px-5 text-sm font-medium text-white shadow-[0_18px_40px_rgba(15,23,42,0.16)] transition hover:translate-y-[-1px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
                  >
                    Continue
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-slate-900/8 bg-[linear-gradient(135deg,#0f172a_0%,#1d4ed8_58%,#38bdf8_100%)] px-5 text-sm font-medium text-white shadow-[0_18px_40px_rgba(15,23,42,0.18)] transition hover:translate-y-[-1px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
                  >
                    {mode === 'first-run' ? 'Start your first run' : 'Save setup'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </section>
        </form>
      </div>
    </main>
  );
}
