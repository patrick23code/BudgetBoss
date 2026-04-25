'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';
import { useState } from 'react';

import type {
  AddExpenseInput,
  BudgetCategory,
  BudgetCategoryId,
  Expense,
  ExpenseMood,
  ExpenseType,
} from '@/src/lib/types';
import { formatExpenseDate } from '@/src/lib/formatters';

type EditExpenseModalProps = {
  expense: Expense | null;
  categories: BudgetCategory[];
  onClose: () => void;
  onSave: (input: AddExpenseInput) => {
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

export function EditExpenseModal({
  expense,
  categories,
  onClose,
  onSave,
}: EditExpenseModalProps) {
  if (!expense) {
    return null;
  }

  return (
    <AnimatePresence>
      <EditExpenseDialog
        key={expense.id}
        expense={expense}
        categories={categories}
        onClose={onClose}
        onSave={onSave}
      />
    </AnimatePresence>
  );
}

function EditExpenseDialog({
  expense,
  categories,
  onClose,
  onSave,
}: EditExpenseModalProps & { expense: Expense }) {
  const [amount, setAmount] = useState(String(expense.amount));
  const [category, setCategory] = useState<BudgetCategoryId>(expense.category);
  const [type, setType] = useState<ExpenseType>(expense.type);
  const [mood, setMood] = useState<ExpenseMood>(expense.mood);
  const [note, setNote] = useState(expense.note);
  const [error, setError] = useState<string | null>(null);

  const amountValue = amount.trim();
  const isAmountMissing = amountValue.length === 0;
  const parsedAmount = Number(amountValue);
  const hasInvalidAmount =
    !isAmountMissing && (!Number.isFinite(parsedAmount) || parsedAmount <= 0);
  const isSubmitDisabled = isAmountMissing || hasInvalidAmount || categories.length === 0;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (categories.length === 0) {
      setError('No budget categories are available right now.');
      return;
    }

    if (isAmountMissing) {
      setError('Add an amount before saving your changes.');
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

    const result = onSave({
      amount: parsedAmount,
      category,
      type,
      mood,
      note: note.trim(),
    });

    if (!result.ok) {
      setError(result.message ?? 'Could not save this expense.');
      return;
    }

    onClose();
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-950/28 p-4 backdrop-blur-sm sm:items-center"
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.98 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-expense-title"
        className="w-full max-w-2xl overflow-hidden rounded-[32px] border border-white/70 bg-[linear-gradient(145deg,rgba(255,255,255,0.96),rgba(246,250,255,0.92),rgba(255,255,255,0.88))] p-5 shadow-[0_28px_90px_rgba(15,23,42,0.22)] sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/88 px-3 py-1 text-sm font-medium text-slate-700 shadow-sm">
              <Sparkles className="h-4 w-4 text-sky-500" />
              Edit Expense
            </div>
            <h2
              id="edit-expense-title"
              className="mt-4 text-2xl font-semibold tracking-tight text-slate-950"
            >
              Tune this money move
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Logged {formatExpenseDate(expense.date)}. Changes update your
              dashboard instantly.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close edit expense dialog"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/70 bg-white/90 text-slate-600 shadow-sm transition hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-600">
                  Amount
                </span>
                <input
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
                  aria-invalid={Boolean(error) || hasInvalidAmount}
                  className={fieldClassName}
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-600">
                  Category
                </span>
                <select
                  value={category}
                  onChange={(event) =>
                    setCategory(event.target.value as BudgetCategoryId)
                  }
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
                <div className="grid grid-cols-2 gap-2 rounded-[24px] border border-white/70 bg-white/78 p-1.5 shadow-sm">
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
                Note
              </span>
              <textarea
                value={note}
                onChange={(event) => setNote(event.target.value)}
                rows={3}
                placeholder="What happened with this expense?"
                className="w-full rounded-[24px] border border-white/70 bg-white/85 px-4 py-3 text-sm text-slate-900 shadow-sm outline-none transition focus:border-sky-300 focus:ring-4 focus:ring-sky-100"
              />
            </label>

            {error ? (
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                role="alert"
                className="rounded-[22px] border border-rose-200/80 bg-[linear-gradient(135deg,rgba(255,241,242,0.96),rgba(255,255,255,0.92))] px-4 py-3 text-sm text-rose-700 shadow-sm"
              >
                {error}
              </motion.p>
            ) : null}

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-12 items-center justify-center rounded-full border border-slate-200 bg-white px-5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitDisabled}
                className="inline-flex h-12 items-center justify-center rounded-full bg-[linear-gradient(135deg,#0f172a_0%,#1d4ed8_55%,#0f172a_100%)] px-5 text-sm font-medium text-white shadow-lg shadow-slate-900/20 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Save changes
              </button>
            </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
