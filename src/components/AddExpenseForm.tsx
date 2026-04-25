'use client';

import { motion } from 'framer-motion';
import { PlusCircle, ReceiptText, Sparkles, WandSparkles } from 'lucide-react';
import { useState } from 'react';

import type {
  AddExpenseInput,
  BudgetCategory,
  BudgetCategoryId,
  ExpenseMood,
  ExpenseType,
} from '@/src/lib/types';

type AddExpenseFormProps = {
  categories: BudgetCategory[];
  onAddExpense: (input: AddExpenseInput) => {
    ok: boolean;
    message?: string;
  };
};

const moodOptions: Array<{
  value: ExpenseMood;
  label: string;
}> = [
  { value: 'normal', label: 'Normal' },
  { value: 'happy', label: 'Happy' },
  { value: 'stressed', label: 'Stressed' },
  { value: 'bored', label: 'Bored' },
];

const fieldClassName =
  'h-12 w-full rounded-[22px] border border-white/80 bg-white/88 px-4 text-sm text-slate-900 shadow-sm outline-none transition focus:border-sky-300 focus:ring-4 focus:ring-sky-100';

export function AddExpenseForm({
  categories,
  onAddExpense,
}: AddExpenseFormProps) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<BudgetCategoryId>(
    categories[0]?.id ?? 'coffee-snacks',
  );
  const [type, setType] = useState<ExpenseType>('need');
  const [mood, setMood] = useState<ExpenseMood>('normal');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const amountValue = amount.trim();
  const isAmountMissing = amountValue.length === 0;
  const parsedAmount = Number(amountValue);
  const hasInvalidAmount =
    !isAmountMissing && (!Number.isFinite(parsedAmount) || parsedAmount <= 0);
  const isSubmitDisabled = isAmountMissing || hasInvalidAmount || categories.length === 0;
  const amountHelpMessage = hasInvalidAmount
    ? 'Amount must be greater than $0.00.'
    : 'Use a positive amount like 24.50.';

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (categories.length === 0) {
      setError('No budget categories are loaded right now.');
      return;
    }

    if (isAmountMissing) {
      setError('Add an amount to log this money move.');
      return;
    }

    if (!Number.isFinite(parsedAmount)) {
      setError('Enter a valid dollar amount before saving.');
      return;
    }

    if (parsedAmount <= 0) {
      setError('Amount must be greater than $0.00.');
      return;
    }

    const result = onAddExpense({
      amount: parsedAmount,
      category,
      type,
      mood,
      note: note.trim(),
    });

    if (!result.ok) {
      setError(result.message ?? 'Enter a valid amount to log the expense.');
      return;
    }

    setAmount('');
    setNote('');
    setType('need');
    setMood('normal');
    setError(null);
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4 }}
      className="relative overflow-hidden rounded-[34px] border border-white/60 bg-[linear-gradient(145deg,rgba(255,255,255,0.82),rgba(246,250,255,0.7),rgba(255,255,255,0.6))] p-6 shadow-[0_24px_90px_rgba(15,23,42,0.12)] backdrop-blur-2xl"
    >
      <div className="absolute -right-10 top-0 h-36 w-36 rounded-full bg-sky-200/35 blur-3xl" />
      <div className="absolute bottom-0 left-0 h-28 w-28 rounded-full bg-fuchsia-200/25 blur-3xl" />

      <div className="relative flex items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/85 px-3 py-1 text-sm font-medium text-slate-700 shadow-sm">
            <Sparkles className="h-4 w-4 text-sky-500" />
            Add Expense
          </div>
          <h2 className="mt-4 text-2xl font-semibold tracking-tight text-slate-950">
            Log a new money move
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
            Fast local logging with instant boss damage and XP updates.
          </p>
        </div>

        <div className="rounded-[22px] border border-white/70 bg-white/82 p-3 text-slate-900 shadow-sm">
          <ReceiptText className="h-5 w-5" />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="relative mt-6 space-y-5">
        <div className="grid gap-3 rounded-[28px] border border-white/70 bg-white/58 p-4 shadow-inner shadow-slate-200/40 sm:grid-cols-3">
          <div className="rounded-[22px] border border-white/70 bg-white/75 p-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
              Speed
            </p>
            <p className="mt-2 text-sm font-medium text-slate-700">
              Fast local logging
            </p>
          </div>
          <div className="rounded-[22px] border border-white/70 bg-white/75 p-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
              Reward
            </p>
            <p className="mt-2 text-sm font-medium text-slate-700">+5 XP per entry</p>
          </div>
          <div className="rounded-[22px] border border-white/70 bg-white/75 p-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
              Impact
            </p>
            <p className="mt-2 text-sm font-medium text-slate-700">
              Boss HP updates instantly
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-600">
              Amount
            </span>
            <input
              id="expense-amount"
              type="number"
              inputMode="decimal"
              min="0.01"
              step="0.01"
              required
              value={amount}
              onChange={(event) => {
                setAmount(event.target.value);
                if (error) {
                  setError(null);
                }
              }}
              placeholder="24.50"
              aria-invalid={Boolean(error) || hasInvalidAmount}
              aria-describedby="expense-amount-help expense-form-error"
              className={fieldClassName}
            />
            <span
              id="expense-amount-help"
              className={`mt-2 block text-xs leading-5 ${
                hasInvalidAmount ? 'text-rose-600' : 'text-slate-500'
              }`}
            >
              {amountHelpMessage}
            </span>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-600">
              Category
            </span>
            <select
              id="expense-category"
              value={category}
              onChange={(event) => setCategory(event.target.value as BudgetCategoryId)}
              aria-label="Expense category"
              className={fieldClassName}
            >
              {categories.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-[0.8fr_1.2fr]">
          <div>
            <span className="mb-2 block text-sm font-medium text-slate-600">
              Type
            </span>
            <div className="grid grid-cols-2 gap-2 rounded-[24px] border border-white/70 bg-white/75 p-1.5 shadow-sm">
              {(['need', 'want'] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setType(option)}
                  aria-pressed={type === option}
                  className={`rounded-[18px] px-4 py-2.5 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${
                    type === option
                      ? 'bg-[linear-gradient(135deg,#0f172a_0%,#1e3a8a_100%)] text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100/80'
                  }`}
                >
                  {option === 'need' ? 'Need' : 'Want'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="mb-2 block text-sm font-medium text-slate-600">
              Mood
            </span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {moodOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setMood(option.value)}
                  aria-pressed={mood === option.value}
                  className={`rounded-2xl border px-3 py-2.5 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${
                    mood === option.value
                      ? 'border-sky-300 bg-[linear-gradient(135deg,rgba(224,242,254,0.95),rgba(219,234,254,0.95))] text-sky-800 shadow-sm'
                      : 'border-white/70 bg-white/80 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-600">
            Note (optional)
          </span>
          <textarea
            id="expense-note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="What triggered it?"
            rows={3}
            className="w-full rounded-[24px] border border-white/70 bg-white/85 px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-sky-300 focus:ring-4 focus:ring-sky-100"
          />
        </label>

        {error ? (
          <motion.p
            id="expense-form-error"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            role="alert"
            className="rounded-[22px] border border-rose-200/80 bg-[linear-gradient(135deg,rgba(255,241,242,0.96),rgba(255,255,255,0.92))] px-4 py-3 text-sm text-rose-700 shadow-sm"
          >
            {error}
          </motion.p>
        ) : null}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex max-w-full items-start gap-2 rounded-2xl border border-white/70 bg-white/88 px-3 py-2 text-sm leading-5 text-slate-700 shadow-sm sm:items-center sm:rounded-full">
            <WandSparkles className="h-4 w-4 text-sky-500" />
            <span>
              <span className="font-medium">+5 XP</span> per logged expense.
              Mission bonuses stack on top.
            </span>
          </div>
          <motion.button
            whileTap={{ scale: 0.98 }}
            whileHover={{ y: -1 }}
            type="submit"
            disabled={isSubmitDisabled}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[linear-gradient(135deg,#0f172a_0%,#1d4ed8_55%,#0f172a_100%)] px-5 text-sm font-medium text-white shadow-lg shadow-slate-900/20 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <PlusCircle className="h-4 w-4" />
            Save Expense
          </motion.button>
        </div>
      </form>
    </motion.article>
  );
}
