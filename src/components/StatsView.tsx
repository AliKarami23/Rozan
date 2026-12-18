import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import type {
  AppSettings,
  CompletionMap,
  StatsRange,
  Task,
  TaskCategory,
} from '../types';
import type { Translations } from '../data/i18n';
import { localizeDigits } from '../utils/calendar';
import {
  buildCategoryBreakdown,
  buildStatsSeries,
  calculateStreaks,
} from '../utils/analytics';
import { StreakFlameIcon } from './TaskIcons';

interface StatsViewProps {
  tasks: Task[];
  completions: CompletionMap;
  settings: AppSettings;
  todayISO: string;
  t: Translations;
  onExportCsv: () => void;
}

const CATEGORY_BAR_STYLES: Record<TaskCategory, { bar: string; text: string }> = {
  worship: {
    bar: 'from-emerald-500 to-amber-300',
    text: 'text-emerald-600 dark:text-emerald-300',
  },
  wellness: {
    bar: 'from-violet-600 to-purple-400',
    text: 'text-violet-600 dark:text-violet-300',
  },
  health: {
    bar: 'from-emerald-500 to-teal-300',
    text: 'text-emerald-600 dark:text-emerald-300',
  },
  work: {
    bar: 'from-blue-600 to-sky-400',
    text: 'text-blue-600 dark:text-sky-300',
  },
  habit: {
    bar: 'from-indigo-500 to-violet-300',
    text: 'text-indigo-600 dark:text-indigo-300',
  },
  growth: {
    bar: 'from-teal-500 to-emerald-300',
    text: 'text-teal-600 dark:text-teal-300',
  },
  personal: {
    bar: 'from-purple-500 to-pink-400',
    text: 'text-purple-600 dark:text-purple-300',
  },
};

export function StatsView({
  tasks,
  completions,
  settings,
  todayISO,
  t,
  onExportCsv,
}: StatsViewProps) {
  const { language, calendarSystem } = settings;
  const [range, setRange] = useState<StatsRange>('weekly');

  const series = useMemo(
    () => buildStatsSeries(tasks, completions, todayISO, range, language, calendarSystem),
    [tasks, completions, todayISO, range, language, calendarSystem]
  );

  const streak = useMemo(
    () => calculateStreaks(tasks, completions, todayISO),
    [tasks, completions, todayISO]
  );

  const breakdown = useMemo(
    () =>
      buildCategoryBreakdown(
        tasks,
        completions,
        todayISO,
        range === 'weekly' ? 7 : range === 'monthly' ? 30 : 90
      ),
    [tasks, completions, todayISO, range]
  );

  // Semicircle gauge math
  const score = Math.max(0, Math.min(100, series.averageScore));
  const arcLen = Math.PI * 64; // r=64 semicircle
  const arcOffset = arcLen - (score / 100) * arcLen;
  // Needle angle: -90deg (left, 0%) to +90deg (right, 100%)
  const needleDeg = -90 + (score / 100) * 180;

  const statusLabel =
    score >= 80 ? t.stats.excellent : score >= 55 ? t.stats.good : t.stats.steady;

  const chartTitle =
    range === 'weekly'
      ? t.stats.chartTitleWeekly
      : range === 'monthly'
        ? t.stats.chartTitleMonthly
        : t.stats.chartTitleAnnual;

  const ranges: { id: StatsRange; label: string }[] = [
    { id: 'weekly', label: t.stats.weekly },
    { id: 'monthly', label: t.stats.monthly },
    { id: 'annual', label: t.stats.annual },
  ];

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <header className="flex items-center justify-between gap-4">
        <h2 className="truncate text-2xl sm:text-[28px] font-bold tracking-tight text-[var(--text-primary)]">
          {t.stats.title}
        </h2>
        <button
          type="button"
          onClick={onExportCsv}
          aria-label={t.stats.exportReport}
          className="app-surface inline-flex h-11 items-center gap-2 rounded-2xl px-3.5 text-xs font-semibold text-[var(--text-primary)] hover:border-violet-500/40 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
        >
          <Download className="h-4 w-4 text-violet-500" />
          <span className="hidden sm:inline">{t.stats.exportReport}</span>
        </button>
      </header>

      {/* Segmented Range Selector */}
      <div
        role="tablist"
        aria-label={t.stats.title}
        className="app-surface grid max-w-md grid-cols-3 gap-1 rounded-2xl p-1"
      >
        {ranges.map((item) => {
          const isActive = range === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setRange(item.id)}
              className={`min-h-[42px] rounded-xl text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                isActive
                  ? 'violet-glow-tile text-white'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Bento 2-Column Analytics Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Card 1: Productivity Score Gauge */}
        <section className="hero-card-gradient rounded-3xl p-5 sm:p-6 lg:col-span-6">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-2.5 min-w-0">
              <h3 className="text-sm font-semibold text-[var(--text-secondary)]">
                {t.stats.productivityScore}
              </h3>
              <div className="text-4xl sm:text-5xl font-extrabold text-violet-600 dark:text-violet-300 tabular-nums leading-none">
                {localizeDigits(score, language)}%
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-semibold text-emerald-700 dark:text-emerald-300">
                  {statusLabel}
                </span>
                <span className="text-[var(--text-secondary)] tabular-nums">
                  {t.stats.vsPrevious(series.deltaPercent, language)}
                </span>
              </div>
            </div>

            {/* Semicircle Gauge SVG */}
            <div className="relative h-[100px] w-[160px] shrink-0">
              <svg viewBox="0 0 160 100" className="h-full w-full" aria-hidden="true">
                <defs>
                  <linearGradient id="gaugeGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#7c3aed" />
                    <stop offset="55%" stopColor="#a78bfa" />
                    <stop offset="100%" stopColor="#34d399" />
                  </linearGradient>
                </defs>
                {/* Background arc */}
                <path
                  d="M 16 84 A 64 64 0 0 1 144 84"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.14"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                {/* Value arc */}
                <path
                  d="M 16 84 A 64 64 0 0 1 144 84"
                  fill="none"
                  stroke="url(#gaugeGrad)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={arcLen}
                  strokeDashoffset={arcOffset}
                  className="transition-all duration-500 ease-out"
                  style={{ filter: 'drop-shadow(0 0 10px rgba(139,92,246,0.4))' }}
                />
                {/* Needle */}
                <g transform={`translate(80, 84) rotate(${needleDeg})`}>
                  <path d="M -4 0 L 0 -46 L 4 0 Z" fill="#34d399" />
                  <circle cx="0" cy="0" r="6" fill="#34d399" />
                </g>
              </svg>
            </div>
          </div>
        </section>

        {/* Card 2: Streak Flame Rail */}
        <section className="app-surface rounded-3xl p-5 sm:p-6 lg:col-span-6 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-secondary)]">
                {t.stats.streakTitle}
              </h3>
              <div className="mt-1.5 flex items-center gap-2 text-lg font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                <span>
                  {t.stats.consecutiveDays(
                    localizeDigits(streak.current, language) as unknown as number
                  )}
                </span>
                <StreakFlameIcon active={streak.current > 0} size={20} />
              </div>
            </div>
            <span className="text-xs font-medium text-[var(--text-muted)] tabular-nums">
              {t.stats.bestStreak(localizeDigits(streak.best, language) as unknown as number)}
            </span>
          </div>

          <div className="relative flex items-center justify-between pt-2">
            <div
              className="absolute start-4 end-4 top-1/2 -translate-y-1/2 h-1 rounded-full bg-[var(--bg-surface-muted)]"
              aria-hidden="true"
            />
            {streak.lastSevenStatus.map((active, idx) => (
              <div
                key={idx}
                className={`relative z-10 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border transition-all ${
                  active
                    ? 'bg-gradient-to-br from-amber-500/20 to-violet-500/20 border-amber-400/40 shadow-[0_0_16px_rgba(251,146,60,0.28)]'
                    : 'bg-[var(--bg-surface-elevated)] border-[var(--border-subtle)]'
                }`}
              >
                <StreakFlameIcon active={active} size={18} />
              </div>
            ))}
          </div>
        </section>

        {/* Card 3: Bar Chart */}
        <section className="app-surface rounded-3xl p-5 sm:p-6 lg:col-span-7">
          <div className="mb-6 flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-[var(--text-primary)]">{chartTitle}</h3>
            <span className="text-xs text-[var(--text-muted)] tabular-nums">
              {localizeDigits(series.totalCompleted, language)}/{localizeDigits(series.totalScheduled, language)} {t.stats.completedLabel}
            </span>
          </div>

          <div className="grid h-52 items-end gap-2 sm:gap-4" style={{ gridTemplateColumns: `repeat(${series.points.length}, minmax(0, 1fr))` }}>
            {series.points.map((pt, idx) => {
              const barHeight = Math.max(8, pt.value);
              return (
                <div key={`${pt.label}-${idx}`} className="flex h-full flex-col items-center justify-end gap-2">
                  <span className="text-[11px] font-semibold text-[var(--text-secondary)] tabular-nums">
                    {localizeDigits(pt.value, language)}%
                  </span>
                  <div className="relative flex w-full max-w-[44px] flex-1 items-end">
                    <div
                      className="w-full rounded-xl bg-gradient-to-t from-violet-700 via-violet-500 to-purple-300 transition-all duration-500 ease-out"
                      style={{
                        height: `${barHeight}%`,
                        boxShadow: pt.value >= 80 ? '0 0 20px rgba(139, 92, 246, 0.45)' : '0 4px 12px rgba(124, 58, 237, 0.25)',
                      }}
                      title={`${pt.label}: ${pt.value}% (${pt.completed}/${pt.total})`}
                    />
                  </div>
                  <span className="truncate max-w-full text-xs font-medium text-[var(--text-muted)]">
                    {pt.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Card 4: Category Breakdown */}
        <section className="app-surface rounded-3xl p-5 sm:p-6 lg:col-span-5">
          <h3 className="mb-5 text-base font-bold text-[var(--text-primary)]">
            {t.stats.categoryBreakdown}
          </h3>
          <div className="space-y-4">
            {breakdown.map((item) => {
              const st = CATEGORY_BAR_STYLES[item.category];
              return (
                <div key={item.category} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-semibold text-[var(--text-primary)]">
                      {t.categories[item.category]}
                    </span>
                    <span className={`font-bold tabular-nums ${st.text}`}>
                      {localizeDigits(item.percent, language)}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${st.bar} transition-all duration-500 ease-out`}
                      style={{ width: `${Math.max(4, item.percent)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
