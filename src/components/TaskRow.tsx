import React from 'react';
import { Check, Pencil } from 'lucide-react';
import type { Language, Task } from '../types';
import type { Translations } from '../data/i18n';
import { formatTimeDisplay } from '../utils/calendar';
import { TaskIcon3D } from './TaskIcons';

interface TaskRowProps {
  task: Task;
  completed: boolean;
  language: Language;
  t: Translations;
  onToggle: (taskId: string) => void;
  onEdit: (task: Task) => void;
}

export function TaskRow({
  task,
  completed,
  language,
  t,
  onToggle,
  onEdit,
}: TaskRowProps) {
  const title = language === 'fa' ? task.titleFa : task.titleEn;
  const timeText = task.allDay
    ? t.home.allDay
    : formatTimeDisplay(task.time, language);
  const categoryText = t.categories[task.category];

  return (
    <div
      className={`group flex items-center gap-3 rounded-2xl p-3 sm:px-4 sm:py-3.5 transition-all duration-200 ${
        completed
          ? 'bg-[var(--bg-surface)]/75 border border-[var(--border-subtle)] opacity-85'
          : 'app-surface hover:border-[var(--border-strong)]'
      }`}
    >
      {/* Completion toggle circle */}
      <button
        type="button"
        onClick={() => onToggle(task.id)}
        aria-label={`${completed ? t.home.markUndone : t.home.markDone}: ${title}`}
        aria-pressed={completed}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
      >
        <span
          className={`flex h-7 w-7 items-center justify-center rounded-full transition-all duration-200 ${
            completed
              ? 'animate-check-pop bg-emerald-400 text-[#07261b] shadow-[0_0_16px_rgba(52,211,153,0.45)]'
              : 'border-2 border-[var(--text-muted)]/60 bg-transparent group-hover:border-violet-400'
          }`}
        >
          {completed && <Check className="h-4 w-4" strokeWidth={3} />}
        </span>
      </button>

      {/* Main title & unboxed metadata */}
      <button
        type="button"
        onClick={() => onEdit(task)}
        className="min-w-0 flex-1 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 rounded-lg py-0.5"
      >
        <div
          className={`truncate text-[15px] font-semibold transition-colors ${
            completed
              ? 'line-through text-[var(--text-muted)]'
              : 'text-[var(--text-primary)]'
          }`}
        >
          {title}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs tabular-nums">
          {timeText && (
            <span className="text-[var(--text-secondary)]">{timeText}</span>
          )}
          {timeText && <span className="text-[var(--text-muted)]" aria-hidden="true">·</span>}
          <span
            className="font-medium"
            style={{
              color:
                task.priority === 'high'
                  ? '#f87171'
                  : task.category === 'worship' ||
                      task.category === 'health' ||
                      task.category === 'growth'
                    ? 'var(--accent-mint)'
                    : task.category === 'habit'
                      ? 'var(--accent-blue)'
                      : 'var(--accent-violet)',
            }}
          >
            {task.priority === 'high' ? t.priorities.high : categoryText}
          </span>
        </div>
      </button>

      {/* Always-accessible Edit button (no Focus icon!) */}
      <button
        type="button"
        onClick={() => onEdit(task)}
        aria-label={`${t.home.editTask}: ${title}`}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--text-muted)] transition-colors hover:bg-violet-500/15 hover:text-violet-600 dark:hover:text-violet-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
      >
        <Pencil className="h-4 w-4" />
      </button>

      {/* 3D Task Icon Tile */}
      <button
        type="button"
        onClick={() => onEdit(task)}
        aria-label={`${t.home.editTask}: ${title}`}
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] shadow-inner transition-transform duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
      >
        <TaskIcon3D id={task.icon} size={30} />
      </button>
    </div>
  );
}
