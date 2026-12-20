import React, { useEffect, useMemo, useState } from 'react';
import {
  BellRing,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Trash2,
  X,
} from 'lucide-react';
import type {
  AppSettings,
  Priority,
  ScheduleType,
  Task,
  TaskCategory,
  TaskIconId,
} from '../types';
import type { Translations } from '../data/i18n';
import {
  buildMonthGrid,
  formatFullDate,
  getDisplayDateTuple,
  getMonthName,
  getOrderedWeekdays,
  localizeDigits,
  shiftMonth,
  WEEKDAYS_EN,
  WEEKDAYS_FA,
} from '../utils/calendar';
import { TASK_ICON_IDS, TaskIcon3D } from './TaskIcons';

interface TaskModalProps {
  open: boolean;
  editingTask: Task | null;
  todayISO: string;
  defaultDate: string;
  settings: AppSettings;
  t: Translations;
  onClose: () => void;
  onSave: (task: Task) => void;
  onDelete: (taskId: string) => void;
}

const CATEGORIES: { id: TaskCategory; defaultIcon: TaskIconId; color: string }[] = [
  { id: 'worship', defaultIcon: 'prayer', color: '#10b981' },
  { id: 'wellness', defaultIcon: 'lotus', color: '#a78bfa' },
  { id: 'work', defaultIcon: 'briefcase', color: '#60a5fa' },
  { id: 'health', defaultIcon: 'sneaker', color: '#34d399' },
  { id: 'habit', defaultIcon: 'water', color: '#38bdf8' },
  { id: 'growth', defaultIcon: 'book', color: '#2dd4bf' },
  { id: 'personal', defaultIcon: 'moon', color: '#c084fc' },
];

const ACCENT_COLORS = ['#10b981', '#8b5cf6', '#60a5fa', '#fbbf24', '#f472b6', '#c084fc'];

export function TaskModal({
  open,
  editingTask,
  todayISO,
  defaultDate,
  settings,
  t,
  onClose,
  onSave,
  onDelete,
}: TaskModalProps) {
  const { language, calendarSystem } = settings;
  const isRtl = language === 'fa';

  const safeInitialDate = defaultDate >= todayISO ? defaultDate : todayISO;
  const initialTuple = getDisplayDateTuple(safeInitialDate, calendarSystem);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<TaskCategory>('worship');
  const [icon, setIcon] = useState<TaskIconId>('prayer');
  const [color, setColor] = useState('#10b981');
  const [priority, setPriority] = useState<Priority>('high');
  const [scheduleType, setScheduleType] = useState<ScheduleType>('single');
  const [date, setDate] = useState(safeInitialDate);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerYear, setPickerYear] = useState(initialTuple.year);
  const [pickerMonth, setPickerMonth] = useState(initialTuple.month);
  const [weekdays, setWeekdays] = useState<number[]>([6, 0, 3]); // Sat, Sun, Wed
  const [allDay, setAllDay] = useState(false);
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [time, setTime] = useState('07:30');
  const [reminderRepeat, setReminderRepeat] = useState<'none' | '5m' | '15m' | '30m'>('none');
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError('');
    setConfirmDelete(false);
    setPickerOpen(false);
    if (editingTask) {
      const targetDate = editingTask.date && editingTask.date >= todayISO ? editingTask.date : todayISO;
      const tup = getDisplayDateTuple(targetDate, calendarSystem);
      setTitle(language === 'fa' ? editingTask.titleFa : editingTask.titleEn);
      setDescription(
        language === 'fa'
          ? editingTask.descriptionFa ?? ''
          : editingTask.descriptionEn ?? ''
      );
      setCategory(editingTask.category);
      setIcon(editingTask.icon);
      setColor(editingTask.color);
      setPriority(editingTask.priority);
      setScheduleType(editingTask.scheduleType);
      setDate(editingTask.date ?? todayISO);
      setPickerYear(tup.year);
      setPickerMonth(tup.month);
      setWeekdays(editingTask.weekdays ?? [6, 0, 3]);
      setAllDay(Boolean(editingTask.allDay));
      setReminderEnabled(editingTask.reminderEnabled);
      setTime(editingTask.time ?? '07:30');
      setReminderRepeat(editingTask.reminderRepeat ?? 'none');
    } else {
      const tup = getDisplayDateTuple(safeInitialDate, calendarSystem);
      setTitle('');
      setDescription('');
      setCategory('worship');
      setIcon('prayer');
      setColor('#10b981');
      setPriority('medium');
      setScheduleType('single');
      setDate(safeInitialDate);
      setPickerYear(tup.year);
      setPickerMonth(tup.month);
      setWeekdays([6, 0, 3]);
      setAllDay(false);
      setReminderEnabled(true);
      setTime('07:30');
      setReminderRepeat('none');
    }
  }, [open, editingTask, safeInitialDate, todayISO, language, calendarSystem]);

  const pickerGrid = useMemo(
    () => buildMonthGrid(pickerYear, pickerMonth, calendarSystem),
    [pickerYear, pickerMonth, calendarSystem]
  );

  const orderedWeekdays = useMemo(
    () => getOrderedWeekdays(calendarSystem, language),
    [calendarSystem, language]
  );

  if (!open) return null;

  const todayTuple = getDisplayDateTuple(todayISO, calendarSystem);
  const isAtCurrentOrPastMonth =
    pickerYear < todayTuple.year ||
    (pickerYear === todayTuple.year && pickerMonth <= todayTuple.month);

  const toggleWeekday = (jsDay: number) => {
    setWeekdays((prev) =>
      prev.includes(jsDay) ? prev.filter((d) => d !== jsDay) : [...prev, jsDay]
    );
  };

  const selectedWeekdayNames = orderedWeekdays
    .filter((wd) => weekdays.includes(wd.jsDay))
    .map((wd) => (language === 'fa' ? WEEKDAYS_FA[wd.jsDay] : WEEKDAYS_EN[wd.jsDay]))
    .join(language === 'fa' ? '، ' : ', ');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError(t.taskModal.titleRequired);
      return;
    }
    if (scheduleType === 'single' && !editingTask && date < todayISO) {
      setError(t.taskModal.pastDateBlocked);
      return;
    }
    if (scheduleType === 'weekdays' && weekdays.length === 0) {
      setError(t.taskModal.selectWeekdaysError);
      return;
    }

    const saved: Task = {
      id: editingTask?.id ?? `task-${Date.now()}`,
      titleFa: language === 'fa' ? trimmed : editingTask?.titleFa ?? trimmed,
      titleEn: language === 'en' ? trimmed : editingTask?.titleEn ?? trimmed,
      descriptionFa:
        language === 'fa' ? description.trim() : editingTask?.descriptionFa ?? description.trim(),
      descriptionEn:
        language === 'en' ? description.trim() : editingTask?.descriptionEn ?? description.trim(),
      category,
      icon,
      color,
      priority,
      scheduleType,
      date: scheduleType === 'single' ? date : undefined,
      weekdays: scheduleType === 'weekdays' ? weekdays : undefined,
      allDay,
      time: allDay ? undefined : time,
      reminderEnabled: allDay ? false : reminderEnabled,
      reminderRepeat,
      createdAt: editingTask?.createdAt ?? new Date().toISOString(),
      // New recurring tasks start strictly from today forward (future occurrences only!)
      startDate:
        scheduleType === 'single'
          ? undefined
          : editingTask?.startDate ?? todayISO,
    };

    onSave(saved);
    onClose();
  };

  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      className="pt-safe-modal fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#06070f]/75 px-0 sm:p-4 backdrop-blur-md"
    >
      <form
        onSubmit={handleSubmit}
        className="app-surface flex max-h-[calc(100dvh-env(safe-area-inset-top,0px)-0.75rem)] sm:max-h-[92dvh] w-full max-w-lg flex-col rounded-t-3xl sm:rounded-3xl shadow-2xl animate-fade-up overflow-hidden pb-safe-modal sm:pb-0"
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onClose}
              aria-label={t.taskModal.close}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
            <h2
              id="task-modal-title"
              className="truncate text-lg font-bold text-[var(--text-primary)]"
            >
              {editingTask ? t.taskModal.editTitle : t.taskModal.createTitle}
            </h2>
          </div>

          <button
            type="submit"
            className="rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-violet-500/40 whitespace-nowrap"
          >
            {t.taskModal.save}
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {error && (
            <div
              role="alert"
              className="rounded-2xl bg-red-500/12 border border-red-500/30 px-4 py-2.5 text-xs font-semibold text-red-600 dark:text-red-300"
            >
              {error}
            </div>
          )}

          {/* Title */}
          <div>
            <label htmlFor="task-title-input" className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
              {t.taskModal.titleLabel}
            </label>
            <input
              id="task-title-input"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder={t.taskModal.titlePlaceholder}
              className="w-full rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] px-4 py-3 text-sm font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-violet-500/60 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="task-desc-input" className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
              {t.taskModal.descLabel}
            </label>
            <textarea
              id="task-desc-input"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.taskModal.descPlaceholder}
              className="w-full resize-none rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-violet-500/60 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
            />
          </div>

          {/* Category selector including new Worship (عبادی) */}
          <div>
            <span className="mb-2 block text-xs font-semibold text-[var(--text-secondary)]">
              {t.taskModal.categoryLabel}
            </span>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setCategory(cat.id);
                      setIcon(cat.defaultIcon);
                      setColor(cat.color);
                    }}
                    className={`inline-flex min-h-[40px] items-center gap-2 rounded-2xl px-3.5 text-xs font-semibold transition-all ${
                      active
                        ? 'violet-glow-tile text-white'
                        : 'bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <TaskIcon3D id={cat.defaultIcon} size={18} />
                    <span>{t.categories[cat.id]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Schedule type segmented control */}
          <div>
            <span className="mb-2 block text-xs font-semibold text-[var(--text-secondary)]">
              {t.taskModal.scheduleTypeLabel}
            </span>
            <div className="grid grid-cols-3 gap-1 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] p-1">
              {(
                [
                  { id: 'single', label: t.taskModal.singleDay },
                  { id: 'weekdays', label: t.taskModal.selectedDays },
                  { id: 'daily', label: t.taskModal.everyDay },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setScheduleType(opt.id);
                    if (opt.id !== 'single') setPickerOpen(false);
                  }}
                  className={`min-h-[40px] rounded-xl px-2 text-xs font-semibold transition-all whitespace-nowrap ${
                    scheduleType === opt.id
                      ? 'violet-glow-tile text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Single Day: Interactive Calendar Picker (PAST DATES STRICTLY DISABLED) */}
          {scheduleType === 'single' && (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => setPickerOpen((o) => !o)}
                aria-expanded={pickerOpen}
                className="flex w-full items-center justify-between gap-3 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] px-4 py-3 text-start hover:border-violet-500/45 transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <CalendarIcon className="h-4 w-4 shrink-0 text-violet-500" />
                  <span className="truncate text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                    {formatFullDate(date, calendarSystem, language)}
                  </span>
                </div>
                <span className="shrink-0 rounded-xl bg-violet-500/15 px-2.5 py-1 text-[11px] font-semibold text-violet-600 dark:text-violet-300">
                  {pickerOpen ? t.taskModal.closeCalendar : t.taskModal.pickDateButton}
                </span>
              </button>

              {pickerOpen && (
                <div className="rounded-2xl bg-[var(--bg-surface-elevated)] border border-violet-500/25 p-3.5 shadow-lg animate-fade-up">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      disabled={isAtCurrentOrPastMonth}
                      onClick={() => {
                        const prev = shiftMonth(pickerYear, pickerMonth, -1);
                        setPickerYear(prev.year);
                        setPickerMonth(prev.month);
                      }}
                      aria-label="Previous month"
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <PrevIcon className="h-4 w-4" />
                    </button>
                    <span className="text-sm font-bold text-[var(--text-primary)] tabular-nums">
                      {getMonthName(pickerMonth, calendarSystem, language)}{' '}
                      {localizeDigits(pickerYear, language)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const next = shiftMonth(pickerYear, pickerMonth, 1);
                        setPickerYear(next.year);
                        setPickerMonth(next.month);
                      }}
                      aria-label="Next month"
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      <NextIcon className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mb-1.5 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-[var(--text-muted)]">
                    {orderedWeekdays.map((wd) => (
                      <div key={wd.jsDay} className="py-1">
                        {wd.short}
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-7 gap-1">
                    {pickerGrid.map((cell) => {
                      const isPast = cell.iso < todayISO;
                      const isSelected = cell.iso === date;
                      const isToday = cell.iso === todayISO;
                      return (
                        <button
                          key={cell.iso}
                          type="button"
                          disabled={isPast}
                          aria-disabled={isPast}
                          onClick={() => {
                            if (isPast) return;
                            setDate(cell.iso);
                            setPickerOpen(false);
                            if (error) setError('');
                          }}
                          className={`flex h-9 w-full items-center justify-center rounded-xl text-xs font-semibold tabular-nums transition-all ${
                            isSelected
                              ? 'violet-glow-tile text-white'
                              : isPast
                                ? 'cursor-not-allowed text-[var(--text-muted)]/30 line-through'
                                : isToday
                                  ? 'border border-violet-500/60 bg-violet-500/15 text-violet-600 dark:text-violet-200'
                                  : cell.inCurrentMonth
                                    ? 'text-[var(--text-primary)] hover:bg-violet-500/15'
                                    : 'text-[var(--text-muted)]/60 hover:bg-violet-500/10'
                          }`}
                        >
                          {localizeDigits(cell.day, language)}
                        </button>
                      );
                    })}
                  </div>

                  <p className="mt-2.5 text-center text-[11px] text-[var(--text-muted)]">
                    {t.taskModal.pastDateBlocked}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Multiple Selected Weekdays -> Future occurrences */}
          {scheduleType === 'weekdays' && (
            <div className="space-y-2">
              <div className="grid grid-cols-7 gap-1.5">
                {orderedWeekdays.map((wd) => {
                  const selected = weekdays.includes(wd.jsDay);
                  return (
                    <button
                      key={wd.jsDay}
                      type="button"
                      onClick={() => toggleWeekday(wd.jsDay)}
                      aria-pressed={selected}
                      title={wd.full}
                      className={`min-h-[44px] rounded-xl text-xs font-bold transition-all ${
                        selected
                          ? 'violet-glow-tile text-white'
                          : 'bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {wd.short}
                    </button>
                  );
                })}
              </div>
              {selectedWeekdayNames && (
                <p className="rounded-xl bg-violet-500/10 px-3 py-2 text-xs font-medium text-violet-700 dark:text-violet-300">
                  {t.taskModal.futureWeekdaysHint(selectedWeekdayNames)}
                </p>
              )}
            </div>
          )}

          {scheduleType === 'daily' && (
            <p className="rounded-xl bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              {t.taskModal.futureDailyHint}
            </p>
          )}

          {/* Alarm / Reminder & Time / All-Day card */}
          <div className="space-y-3 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] p-4">
            <label className="flex cursor-pointer items-center justify-between gap-3">
              <span className="text-sm font-medium text-[var(--text-primary)]">
                {t.taskModal.allDayLabel}
              </span>
              <input
                type="checkbox"
                checked={allDay}
                onChange={(e) => setAllDay(e.target.checked)}
                className="h-5 w-5 accent-violet-600 rounded"
              />
            </label>

            {!allDay && (
              <>
                <div className="h-px bg-[var(--border-subtle)]" />
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                    <BellRing className="h-4 w-4 text-violet-500" />
                    <span>{t.taskModal.reminderLabel}</span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={reminderEnabled}
                    aria-label={t.taskModal.reminderLabel}
                    onClick={() => setReminderEnabled((v) => !v)}
                    className={`relative h-7 w-12 rounded-full transition-colors ${
                      reminderEnabled ? 'bg-violet-600' : 'bg-[var(--bg-surface-muted)]'
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
                        reminderEnabled ? 'end-1' : 'start-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label htmlFor="task-time-input" className="mb-1 block text-[11px] font-medium text-[var(--text-muted)]">
                      {t.taskModal.timeLabel}
                    </label>
                    <input
                      id="task-time-input"
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3 py-2 text-sm font-semibold text-[var(--text-primary)] tabular-nums focus:border-violet-500/60 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="task-repeat-select" className="mb-1 block text-[11px] font-medium text-[var(--text-muted)]">
                      {t.taskModal.repeatReminder}
                    </label>
                    <select
                      id="task-repeat-select"
                      value={reminderRepeat}
                      onChange={(e) =>
                        setReminderRepeat(e.target.value as 'none' | '5m' | '15m' | '30m')
                      }
                      className="w-full rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-violet-500/60 focus:outline-none"
                    >
                      {(['none', '5m', '15m', '30m'] as const).map((k) => (
                        <option key={k} value={k}>
                          {t.taskModal.repeatOptions[k]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Priority */}
          <div>
            <span className="mb-2 block text-xs font-semibold text-[var(--text-secondary)]">
              {t.taskModal.priorityLabel}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'high', dot: 'bg-red-400', activeRing: 'border-red-400/60 bg-red-500/12 text-red-600 dark:text-red-300' },
                  { id: 'medium', dot: 'bg-amber-400', activeRing: 'border-amber-400/60 bg-amber-500/12 text-amber-600 dark:text-amber-300' },
                  { id: 'low', dot: 'bg-emerald-400', activeRing: 'border-emerald-400/60 bg-emerald-500/12 text-emerald-600 dark:text-emerald-300' },
                ] as const
              ).map((p) => {
                const active = priority === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPriority(p.id)}
                    className={`flex min-h-[42px] items-center justify-center gap-2 rounded-xl border text-xs font-semibold transition-all ${
                      active
                        ? p.activeRing
                        : 'bg-[var(--bg-surface-elevated)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full ${p.dot}`} aria-hidden="true" />
                    <span>{t.priorities[p.id]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Icon & Accent Picker */}
          <div>
            <span className="mb-2 block text-xs font-semibold text-[var(--text-secondary)]">
              {t.taskModal.iconAndColor}
            </span>
            <div className="flex flex-wrap gap-2 mb-3">
              {TASK_ICON_IDS.map((iconId) => (
                <button
                  key={iconId}
                  type="button"
                  onClick={() => setIcon(iconId)}
                  aria-label={iconId}
                  aria-pressed={icon === iconId}
                  className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-all ${
                    icon === iconId
                      ? 'bg-violet-500/20 border-violet-500/60 scale-105'
                      : 'bg-[var(--bg-surface-elevated)] border-[var(--border-subtle)]'
                  }`}
                >
                  <TaskIcon3D id={iconId} size={24} />
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              {ACCENT_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setColor(hex)}
                  aria-label={`Color ${hex}`}
                  aria-pressed={color === hex}
                  className={`h-7 w-7 rounded-full transition-transform ${
                    color === hex ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-[var(--bg-surface)]' : ''
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>

          {/* Delete option in Edit mode */}
          {editingTask && (
            <div className="pt-1">
              {confirmDelete ? (
                <div className="flex items-center justify-between gap-2 rounded-2xl bg-red-500/12 border border-red-500/30 p-3">
                  <span className="text-xs font-medium text-red-600 dark:text-red-300">
                    {t.taskModal.deleteConfirm}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)]"
                    >
                      {t.common.cancel}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDelete(editingTask.id);
                        onClose();
                      }}
                      className="rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      {t.common.delete}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-red-500 hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>{t.taskModal.deleteButton}</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Sticky Primary Footer CTA */}
        <div className="border-t border-[var(--border-subtle)] p-4">
          <button
            type="submit"
            className="violet-glow-btn h-12 w-full rounded-2xl text-sm font-bold text-white transition-transform active:scale-[0.98]"
          >
            {editingTask ? t.taskModal.updateButton : t.taskModal.createButton}
          </button>
        </div>
      </form>
    </div>
  );
}
