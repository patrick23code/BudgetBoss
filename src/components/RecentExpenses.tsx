'use client';

import { motion } from 'framer-motion';
import { Pencil, Trash2, Wallet } from 'lucide-react';
import type { KeyboardEvent, MouseEvent } from 'react';

import { formatCurrency, formatExpenseDate } from '@/src/lib/formatters';
import type { BudgetCategory, BudgetCategoryId, Expense } from '@/src/lib/types';

type RecentExpensesProps = {
  expenses: Expense[];
  categoryById: Map<BudgetCategoryId, BudgetCategory>;
  onEditExpense: (expense: Expense) => void;
  onDeleteExpense: (expense: Expense) => void;
};

function getExpenseTone(expense: Expense) {
  if (expense.type === 'need') {
    return {
      typeClassName: 'bg-emerald-100 text-emerald-700',
      moodClassName: 'bg-slate-100 text-slate-600',
    };
  }

  return {
    typeClassName: 'bg-amber-100 text-amber-700',
    moodClassName:
      expense.mood === 'stressed' || expense.mood === 'bored'
        ? 'bg-rose-100 text-rose-700'
        : 'bg-sky-100 text-sky-700',
  };
}

export function RecentExpenses({
  expenses,
  categoryById,
  onEditExpense,
  onDeleteExpense,
}: RecentExpensesProps) {
  function handleRowKeyDown(
    event: KeyboardEvent<HTMLDivElement>,
    expense: Expense,
  ) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onEditExpense(expense);
    }
  }

  function handleEditButtonClick(
    event: MouseEvent<HTMLButtonElement>,
    expense: Expense,
  ) {
    event.stopPropagation();
    onEditExpense(expense);
  }

  function handleDeleteButtonClick(
    event: MouseEvent<HTMLButtonElement>,
    expense: Expense,
  ) {
    event.stopPropagation();
    onDeleteExpense(expense);
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-[34px] border border-white/60 bg-[linear-gradient(145deg,rgba(255,255,255,0.78),rgba(247,250,255,0.68),rgba(255,255,255,0.58))] p-6 shadow-[0_24px_90px_rgba(15,23,42,0.12)] backdrop-blur-2xl"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">Recent expenses</p>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
            Fresh entries from your money run
          </h2>
        </div>
        <p className="text-sm text-slate-500">
          New expenses jump to the top immediately
        </p>
      </div>

      <div className="mt-6 grid gap-3">
        {expenses.length === 0 ? (
          <div className="rounded-[26px] border border-dashed border-white/70 bg-white/78 p-5 text-sm text-slate-600 shadow-sm">
            <p className="font-medium text-slate-900">No expenses logged yet</p>
            <p className="mt-2 leading-6">
              Your ledger is clear. Add the first expense to start the run.
            </p>
          </div>
        ) : null}

        {expenses.map((expense, index) => {
          const category = categoryById.get(expense.category);
          const tone = getExpenseTone(expense);

          return (
            <motion.div
              key={expense.id}
              layout
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                duration: 0.32,
                delay: index * 0.03,
                ease: [0.16, 1, 0.3, 1],
              }}
              whileHover={{ y: -2 }}
              role="button"
              tabIndex={0}
              aria-label={`Edit expense ${expense.note}`}
              onClick={() => onEditExpense(expense)}
              onKeyDown={(event) => handleRowKeyDown(event, expense)}
              className="flex cursor-pointer flex-col gap-4 rounded-[26px] border border-white/70 bg-white/84 p-4 shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-[20px] bg-[linear-gradient(135deg,#0f172a_0%,#2563eb_100%)] text-white shadow-lg shadow-slate-900/10">
                  <Wallet className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-slate-950 break-words">{expense.note}</p>
                  <p className="text-sm text-slate-500">
                    {category?.name ?? expense.category} •{' '}
                    {formatExpenseDate(expense.date)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tone.typeClassName}`}
                >
                  {expense.type === 'need' ? 'Need' : 'Want'}
                </span>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${tone.moodClassName}`}
                >
                  {expense.mood}
                </span>
                <div className="rounded-full border border-white/70 bg-white/85 px-3 py-1.5 text-sm font-semibold text-slate-950 shadow-sm">
                  {formatCurrency(expense.amount)}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(event) => handleEditButtonClick(event, expense)}
                    aria-label="Edit expense"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/70 bg-white/90 text-slate-600 shadow-sm transition hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={(event) => handleDeleteButtonClick(event, expense)}
                    aria-label="Delete expense"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/70 bg-white/90 text-rose-600 shadow-sm transition hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.section>
  );
}
