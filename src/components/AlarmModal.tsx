import React, { useEffect } from 'react';
import { AlarmClock, BellRing, Check, Clock, X } from 'lucide-react';
import type { AlarmSoundId, Language, Task } from '../types';
import type { Translations } from '../data/i18n';
import { formatTimeDisplay } from '../utils/calendar';
import { startAlarmLoop, stopAlarmLoop } from '../utils/sound';
import { TaskIcon3D } from './TaskIcons';

interface AlarmModalProps {
  task: Task | null;
  isTest?: boolean;
  sound: AlarmSoundId;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  language: Language;
  t: Translations;
  onComplete: (taskId: string) => void;
  onSnooze: (task: Task, minutes: number) => void;
  onDismiss: () => void;
}

export function AlarmModal({
  task,
  isTest = false,
  sound,
  soundEnabled,
  vibrationEnabled,
  language,
  t,
  onComplete,
  onSnooze,
  onDismiss,
}: AlarmModalProps) {
  useEffect(() => {
    if (!task) return;
    if (soundEnabled) {
      startAlarmLoop(sound, vibrationEnabled);
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopAlarmLoop();
        onDismiss();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('keydown', handleKey);
      stopAlarmLoop();
    };
  }, [task, sound, soundEnabled, vibrationEnabled, onDismiss]);

  if (!task) return null;

  const title = isTest
    ? t.alarm.testTaskTitle
    : language === 'fa'
      ? task.titleFa
      : task.titleEn;
  const desc = isTest
    ? t.alarm.testTaskDesc
    : language === 'fa'
      ? task.descriptionFa
      : task.descriptionEn;
  const timeText = formatTimeDisplay(task.time ?? '08:00', language);

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="alarm-dialog-title"
      className="pt-safe-modal pb-safe-modal fixed inset-0 z-[70] flex items-center justify-center bg-[#05060e]/85 px-4 backdrop-blur-lg"
    >
      <div className="hero-card-gradient relative w-full max-w-sm overflow-hidden rounded-[2rem] p-6 text-center shadow-[0_32px_90px_-16px_rgba(124,58,237,0.65)] animate-fade-up">
        {/* Top dismiss X */}
        <button
          type="button"
          onClick={() => {
            stopAlarmLoop();
            onDismiss();
          }}
          aria-label={t.alarm.dismiss}
          className="absolute end-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[var(--bg-surface)]/80 border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Animated ringing halo (explicitly centered) */}
        <div className="relative mx-auto mb-5 mt-2 flex h-28 w-28 items-center justify-center">
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
            <span className="h-24 w-24 rounded-full bg-violet-500/25 animate-ping" />
          </div>
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
            <span className="h-24 w-24 rounded-full bg-gradient-to-br from-violet-500/35 via-indigo-500/25 to-emerald-400/25" />
          </div>
          <div className="relative z-10 flex h-[76px] w-[76px] items-center justify-center rounded-3xl bg-[var(--bg-surface-elevated)] border border-violet-400/45 shadow-xl">
            {isTest ? (
              <BellRing className="h-9 w-9 text-violet-400" />
            ) : (
              <TaskIcon3D id={task.icon} size={44} />
            )}
          </div>
        </div>

        {/* Badge & Time */}
        <div className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/18 px-3 py-1 text-xs font-semibold text-violet-600 dark:text-violet-300">
          <AlarmClock className="h-3.5 w-3.5" />
          <span>{t.alarm.title}</span>
        </div>

        <h2
          id="alarm-dialog-title"
          className="mt-3 text-xl font-extrabold text-[var(--text-primary)]"
        >
          {title}
        </h2>

        <div className="mt-2 text-2xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums">
          {timeText}
        </div>

        {desc && (
          <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
            {desc}
          </p>
        )}

        <div className="mt-2 text-[11px] font-medium text-[var(--text-muted)]">
          {t.alarm.alarmSoundLabel}: {t.alarmSounds[sound]}
        </div>

        {/* Primary Action */}
        <button
          type="button"
          onClick={() => {
            stopAlarmLoop();
            if (!isTest) onComplete(task.id);
            onDismiss();
          }}
          className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-sm font-bold text-white shadow-lg shadow-emerald-500/30 transition-transform active:scale-[0.98]"
        >
          <Check className="h-5 w-5" strokeWidth={2.8} />
          <span>{t.alarm.markComplete}</span>
        </button>

        {/* Snooze actions */}
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              stopAlarmLoop();
              onSnooze(task, 5);
            }}
            className="flex h-11 items-center justify-center gap-1.5 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)] hover:border-violet-500/40"
          >
            <Clock className="h-3.5 w-3.5 text-violet-400" />
            <span>{t.alarm.snooze5}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              stopAlarmLoop();
              onSnooze(task, 10);
            }}
            className="flex h-11 items-center justify-center gap-1.5 rounded-2xl bg-[var(--bg-surface-elevated)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)] hover:border-violet-500/40"
          >
            <Clock className="h-3.5 w-3.5 text-violet-400" />
            <span>{t.alarm.snooze10}</span>
          </button>
        </div>

        {/* Dismiss */}
        <button
          type="button"
          onClick={() => {
            stopAlarmLoop();
            onDismiss();
          }}
          className="mt-3 w-full py-2 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          {t.alarm.dismiss}
        </button>
      </div>
    </div>
  );
}
