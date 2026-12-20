import React, { useEffect } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import type { AppSettings, Task } from '../types';
import type { Translations } from '../data/i18n';
import {
  formatDayHeading,
  formatTimeDisplay,
  WEEKDAYS_EN,
  WEEKDAYS_FA,
} from '../utils/calendar';
import { TaskIcon3D } from './TaskIcons';

interface ManageTasksModalProps {
  open: boolean;
  tasks: Task[];
  settings: AppSettings;
  t: Translations;
  onClose: () => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onCreateNew: () => void;
}

export function ManageTasksModal({
  open,
  tasks,
  settings,
  t,
  onClose,
  onEdit,
  onDelete,
  onCreateNew,
}: ManageTasksModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;
  const { language, calendarSystem } = settings;

  const formatSchedule = (task: Task): string => {
    if (task.scheduleType === 'daily') return t.manageTasks.everyDay;
    if (task.scheduleType === 'weekdays' && task.weekdays?.length) {
      const names = task.weekdays.map((d) =>
        language === 'fa' ? WEEKDAYS_FA[d] : WEEKDAYS_EN[d].slice(0, 3)
      );
      return `${t.manageTasks.selectedDaysPrefix} ${names.join(language === 'fa' ? '، ' : ', ')}`;
    }
    if (task.date) {
      return `${t.manageTasks.singleDayPrefix} ${formatDayHeading(task.date, calendarSystem, language)}`;
    }
    return t.manageTasks.everyDay;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="manage-tasks-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="pt-safe-modal fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#06070f]/75 px-0 sm:p-4 backdrop-blur-md"
    >
      <div className="app-surface flex max-h-[calc(100dvh-env(safe-area-inset-top,0px)-0.75rem)] sm:max-h-[88dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl shadow-2xl animate-fade-up">
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
          <div className="min-w-0">
            <h2 id="manage-tasks-title" className="text-lg font-bold text-[var(--text-primary)]">
              {t.manageTasks.title}
            </h2>
            <p className="mt-0.5 text-xs leading-snug text-[var(--text-secondary)]">
              {t.manageTasks.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.manageTasks.close}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto px-5 py-4">
          {tasks.length === 0 ? (
            <div className="py-12 text-center text-sm text-[var(--text-secondary)]">
              {t.manageTasks.empty}
            </div>
          ) : (
            tasks.map((task) => {
              const title = language === 'fa' ? task.titleFa : task.titleEn;
              const timeStr = task.allDay
                ? t.home.allDay
                : formatTimeDisplay(task.time, language);
              return (
                <div
                  key={task.id}
                  className="app-surface-elevated flex items-center gap-3 rounded-2xl p-3"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                    <TaskIcon3D id={task.icon} size={26} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold text-[var(--text-primary)]">
                      {title}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-[var(--text-secondary)] tabular-nums">
                      <span>{t.categories[task.category]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{timeStr}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate text-violet-600 dark:text-violet-300">
                        {formatSchedule(task)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onEdit(task);
                      }}
                      aria-label={`${t.manageTasks.edit}: ${title}`}
                      className="inline-flex h-9 items-center gap-1 rounded-xl bg-violet-500/15 px-3 text-xs font-semibold text-violet-700 dark:text-violet-200 hover:bg-violet-500/25"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">{t.manageTasks.edit}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(task.id)}
                      aria-label={`${t.manageTasks.delete}: ${title}`}
                      className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-500/10 text-red-500 hover:bg-red-500/20"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="border-t border-[var(--border-subtle)] px-4 pt-4 pb-safe-modal">
          <button
            type="button"
            onClick={() => {
              onClose();
              onCreateNew();
            }}
            className="violet-glow-btn flex h-11 w-full items-center justify-center gap-2 rounded-2xl text-sm font-bold text-white"
          >
            <Plus className="h-4 w-4" />
            <span>{t.nav.newTask}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
