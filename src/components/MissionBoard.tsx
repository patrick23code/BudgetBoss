'use client';

import { motion } from 'framer-motion';
import {
  BookCheck,
  Coins,
  Flame,
  Shield,
  Swords,
  Target,
  Wallet,
} from 'lucide-react';
import { useState } from 'react';

import { ProgressBar } from '@/src/components/ProgressBar';
import { formatPercent } from '@/src/lib/formatters';
import { getMissionCompletionPercent } from '@/src/lib/gameLogic';
import type { LucideIcon } from 'lucide-react';
import type { Mission } from '@/src/lib/types';

type MissionBoardProps = {
  missions: Mission[];
  highlightedMissionIds: string[];
};

function missionIcon(missionId: string): LucideIcon {
  switch (missionId) {
    case 'daily-log-expense':
      return BookCheck;
    case 'daily-food-budget':
    case 'weekly-under-budget':
      return Shield;
    case 'daily-no-impulse':
      return Target;
    case 'daily-save-five':
    case 'weekly-save-fifty':
      return Coins;
    case 'weekly-seven-streak':
      return Flame;
    case 'weekly-defeat-boss':
      return Swords;
    default:
      return Wallet;
  }
}

export function MissionBoard({
  missions,
  highlightedMissionIds,
}: MissionBoardProps) {
  const [activeMissionTab, setActiveMissionTab] = useState<'daily' | 'weekly'>(
    'daily',
  );
  const dailyMissions = missions.filter((mission) => mission.cadence === 'daily');
  const weeklyMissions = missions.filter((mission) => mission.cadence === 'weekly');
  const activeMissions =
    activeMissionTab === 'daily' ? dailyMissions : weeklyMissions;

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-[34px] border border-white/60 bg-[linear-gradient(145deg,rgba(255,255,255,0.88),rgba(247,250,255,0.82),rgba(255,255,255,0.74))] p-6 shadow-[0_24px_90px_rgba(15,23,42,0.12)] backdrop-blur-xl"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">Quest Board</p>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
            Daily and weekly missions tied to your money moves
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-full border border-slate-200 bg-slate-100/90 p-1">
            {(['daily', 'weekly'] as const).map((tab) => {
              const selected = activeMissionTab === tab;

              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveMissionTab(tab)}
                  aria-pressed={selected}
                  className={`rounded-full px-4 py-2 text-sm font-medium capitalize transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${
                    selected
                      ? 'bg-slate-950 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
          <div className="rounded-full bg-slate-950 px-3 py-1 text-sm font-medium text-white">
            {activeMissions.filter((mission) => !mission.completed).length} live
          </div>
        </div>
      </div>

      <div className="mt-6">
        <div className="mb-3 flex items-center gap-2">
          <div
            className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${
              activeMissionTab === 'daily'
                ? 'bg-sky-100 text-sky-700'
                : 'bg-violet-100 text-violet-700'
            }`}
          >
            {activeMissionTab}
          </div>
          <p className="text-sm text-slate-500">
            {activeMissionTab === 'daily'
              ? 'Fast wins for today'
              : 'Longer runs and bigger XP'}
          </p>
        </div>

        {activeMissions.length === 0 ? (
          <div className="rounded-[26px] border border-dashed border-slate-200 bg-white/72 p-5 text-sm text-slate-600">
            <p className="font-medium text-slate-900">
              No {activeMissionTab} quests are live right now.
            </p>
            <p className="mt-2 leading-6">
              Log a fresh expense or switch tabs to wake the board back up.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {activeMissions.map((mission, index) => {
              const Icon = missionIcon(mission.id);
              const completion = getMissionCompletionPercent(mission);

              return (
                <motion.article
                  key={mission.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.38,
                    delay: index * 0.05,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  whileHover={{ y: -3 }}
                  className={`relative overflow-hidden rounded-[26px] border p-4 shadow-sm transition ${
                    mission.completed
                      ? 'border-emerald-200/80 bg-[linear-gradient(135deg,rgba(236,253,245,0.95),rgba(255,255,255,0.88))]'
                      : 'border-white/70 bg-white/84'
                  } ${
                    highlightedMissionIds.includes(mission.id)
                      ? 'ring-2 ring-sky-200/80 ring-offset-2 ring-offset-transparent'
                      : ''
                  }`}
                >
                  {mission.completed ? (
                    <div className="absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,#34d399_0%,#22c55e_45%,#86efac_100%)]" />
                  ) : null}

                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      <div
                        className={`rounded-[20px] p-3 ${
                          mission.completed
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-sky-100 text-sky-700'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium text-slate-950">{mission.title}</p>
                          {mission.completed ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                              Cleared
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-1 text-sm leading-6 text-slate-500">
                          {mission.description}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/90 px-3 py-1 text-xs font-semibold text-slate-600">
                            +{mission.rewardXp} XP
                          </div>
                          <div className="rounded-full border border-slate-200/80 bg-slate-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                            {mission.cadence}
                          </div>
                        </div>
                      </div>
                    </div>

                    <span className="self-start rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                      {formatPercent(completion)}
                    </span>
                  </div>

                  <ProgressBar
                    className="mt-4"
                    value={completion}
                    trackClassName={mission.completed ? 'bg-emerald-100' : 'bg-slate-100'}
                    indicatorClassName={
                      mission.completed
                        ? 'bg-[linear-gradient(90deg,#34d399_0%,#22c55e_50%,#86efac_100%)]'
                        : 'bg-[linear-gradient(90deg,#38bdf8_0%,#6366f1_60%,#0f172a_100%)]'
                    }
                  />
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </motion.article>
  );
}
