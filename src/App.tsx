import React, { useEffect, useMemo, useRef, useState } from 'react';
import type {
  AppDataState,
  AppSettings,
  AppTab,
  BackupPayload,
  FilterScope,
  Task,
} from './types';
import { TRANSLATIONS } from './data/i18n';
import {
  createEmptyStateForUser,
  createSeedState,
  getDefaultTodayISO,
} from './data/seed';
import {
  generateCSVReport,
  getDailyProgress,
  getTasksForDate,
  validateBackupPayload,
} from './utils/analytics';
import {
  playSoftChime,
  showSystemNotification,
  triggerHaptic,
  unlockAudioEngine,
} from './utils/sound';
import { Navigation } from './components/Navigation';
import { HomeView } from './components/HomeView';
import { CalendarView } from './components/CalendarView';
import { StatsView } from './components/StatsView';
import { HistoryView } from './components/HistoryView';
import { SettingsView } from './components/SettingsView';
import { TaskModal } from './components/TaskModal';
import { ManageTasksModal } from './components/ManageTasksModal';
import { AlarmModal } from './components/AlarmModal';
import { OnboardingView } from './components/OnboardingView';
import { ReportPrintView } from './components/ReportPrintView';

const STORAGE_KEY = 'rozan_app_state_v2';

function loadInitialState(): AppDataState {
  const autostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppDataState>;
      if (parsed && Array.isArray(parsed.tasks) && parsed.completions && parsed.settings) {
        return {
          ...parsed,
          settings: {
            ...createSeedState(true).settings,
            ...parsed.settings,
            notifications: {
              ...createSeedState(true).settings.notifications,
              ...(parsed.settings.notifications ?? {}),
            },
          },
        } as AppDataState;
      }
    }
  } catch {
    // Fallback to initial state
  }
  return createSeedState(autostart);
}

function triggerDownload(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function App() {
  const [state, setState] = useState<AppDataState>(() => loadInitialState());
  const todayISO = useMemo(() => getDefaultTodayISO(), []);
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [selectedDate, setSelectedDate] = useState<string>(todayISO);
  const [filterScope, setFilterScope] = useState<FilterScope>('all');

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskDefaultDate, setTaskDefaultDate] = useState<string>(todayISO);
  const [manageOpen, setManageOpen] = useState(false);

  // Alarm dialog state (Android & iOS sleek alarm modal)
  const [alarmTask, setAlarmTask] = useState<Task | null>(null);
  const [alarmIsTest, setAlarmIsTest] = useState(false);
  const firedAlarmKeysRef = useRef<Set<string>>(new Set());
  const snoozedTimersRef = useRef<number[]>([]);

  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | 'unsupported'
  >(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  });

  const [celebrating, setCelebrating] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const { settings, tasks, completions } = state;
  const t = TRANSLATIONS[settings.language];

  // Persist to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [state]);

  // Sync HTML lang, dir, Tailwind v4 `.dark` class, and mobile status-bar theme-color
  useEffect(() => {
    const root = document.documentElement;
    root.lang = settings.language;
    root.dir = settings.language === 'fa' ? 'rtl' : 'ltr';
    root.classList.toggle('dark', settings.theme === 'dark');

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', settings.theme === 'dark' ? '#090a14' : '#f4f5fb');
    }
  }, [settings.language, settings.theme]);

  // Unlock Web Audio on first user interaction for iOS Safari & Android Chrome
  useEffect(() => {
    const unlock = () => {
      unlockAudioEngine();
    };
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      snoozedTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  // Real-time task alarm scheduler (checks every 10 seconds while app is open)
  useEffect(() => {
    if (!settings.hasOnboarded || !settings.notifications.enabled) return;

    const checkAlarms = () => {
      const now = new Date();
      const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
        now.getDate()
      ).padStart(2, '0')}`;
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;

      const todays = getTasksForDate(tasks, iso);
      const done = new Set(completions[iso] ?? []);

      for (const task of todays) {
        if (!task.reminderEnabled || task.allDay || !task.time) continue;
        if (done.has(task.id)) continue;
        if (task.time === hhmm) {
          const key = `${iso}_${task.id}_${hhmm}`;
          if (firedAlarmKeysRef.current.has(key)) continue;
          firedAlarmKeysRef.current.add(key);

          setAlarmIsTest(false);
          setAlarmTask(task);

          const title = settings.language === 'fa' ? task.titleFa : task.titleEn;
          showSystemNotification(
            `${TRANSLATIONS[settings.language].appName} — ${title}`,
            task.time,
            `alarm-${task.id}`
          ).catch(() => {});
          break;
        }
      }
    };

    const interval = window.setInterval(checkAlarms, 10000);
    return () => window.clearInterval(interval);
  }, [tasks, completions, settings.hasOnboarded, settings.notifications.enabled, settings.language]);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2800);
  };

  const handleCompleteOnboarding = ({
    name,
    email,
    withSamples,
  }: {
    name: string;
    email: string;
    withSamples: boolean;
  }) => {
    const updatedSettings: AppSettings = {
      ...settings,
      hasOnboarded: true,
      userNameFa: name,
      userNameEn: name,
      userEmail: email,
    };
    if (withSamples) {
      const seed = createSeedState(true);
      setState({
        ...seed,
        settings: updatedSettings,
      });
    } else {
      setState(createEmptyStateForUser(updatedSettings));
    }
    setActiveTab('home');
    setSelectedDate(todayISO);
  };

  const handleToggleTask = (taskId: string, iso: string) => {
    triggerHaptic(settings.hapticsEnabled);
    setState((prev) => {
      const existing = new Set(prev.completions[iso] ?? []);
      const wasCompleted = existing.has(taskId);
      if (wasCompleted) {
        existing.delete(taskId);
      } else {
        existing.add(taskId);
      }
      const nextCompletions = {
        ...prev.completions,
        [iso]: Array.from(existing),
      };

      const progressAfter = getDailyProgress(prev.tasks, nextCompletions, iso);
      if (!wasCompleted) {
        if (progressAfter.total > 0 && progressAfter.completed === progressAfter.total) {
          setCelebrating(true);
          window.setTimeout(() => setCelebrating(false), 1800);
          showToast(TRANSLATIONS[prev.settings.language].home.allDoneToast);
          if (prev.settings.notifications.soundEnabled) playSoftChime('celebrate');
        } else if (prev.settings.notifications.soundEnabled) {
          playSoftChime('check');
        }
      }

      return { ...prev, completions: nextCompletions };
    });
  };

  const handleSaveTask = (task: Task) => {
    setState((prev) => {
      const exists = prev.tasks.some((item) => item.id === task.id);
      const nextTasks = exists
        ? prev.tasks.map((item) => (item.id === task.id ? task : item))
        : [task, ...prev.tasks];
      return { ...prev, tasks: nextTasks };
    });
    if (task.scheduleType === 'single' && task.date) {
      setSelectedDate(task.date);
    }
    triggerHaptic(settings.hapticsEnabled);
  };

  const handleDeleteTask = (taskId: string) => {
    setState((prev) => {
      const nextTasks = prev.tasks.filter((item) => item.id !== taskId);
      const nextCompletions: AppDataState['completions'] = {};
      for (const [day, ids] of Object.entries(prev.completions)) {
        nextCompletions[day] = ids.filter((id) => id !== taskId);
      }
      return { ...prev, tasks: nextTasks, completions: nextCompletions };
    });
  };

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
      },
    }));
  };

  const handleRequestNotificationPermission = async (): Promise<
    NotificationPermission | 'unsupported'
  > => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    try {
      const perm = await Notification.requestPermission();
      setNotificationPermission(perm);
      return perm;
    } catch {
      return Notification.permission;
    }
  };

  const handleTestAlarm = () => {
    unlockAudioEngine();
    const now = new Date();
    const demoTask: Task = {
      id: 'preview-alarm',
      titleFa: t.alarm.testTaskTitle,
      titleEn: t.alarm.testTaskTitle,
      descriptionFa: t.alarm.testTaskDesc,
      descriptionEn: t.alarm.testTaskDesc,
      category: 'worship',
      icon: 'prayer',
      color: '#10b981',
      priority: 'high',
      scheduleType: 'daily',
      time: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
      reminderEnabled: true,
      createdAt: now.toISOString(),
    };
    setAlarmIsTest(true);
    setAlarmTask(demoTask);
    showSystemNotification(
      `${t.appName} — ${t.alarm.testTaskTitle}`,
      t.alarm.testTaskDesc,
      'rozan-test-alarm'
    ).catch(() => {});
  };

  const handleSnoozeAlarm = (task: Task, minutes: number) => {
    setAlarmTask(null);
    showToast(t.alarm.snoozedToast(minutes));
    const timer = window.setTimeout(() => {
      setAlarmIsTest(task.id === 'preview-alarm');
      setAlarmTask(task);
    }, minutes * 60 * 1000);
    snoozedTimersRef.current.push(timer);
  };

  const handleExportCsv = () => {
    const csv = generateCSVReport(tasks, completions, todayISO, settings.language, 30);
    triggerDownload(`rozan-report-${todayISO}.csv`, csv, 'text/csv;charset=utf-8;');
    showToast(t.settings.csvExported);
  };

  const handleExportPdf = () => {
    window.print();
  };

  const handleDownloadBackup = () => {
    const payload: BackupPayload = {
      version: 2,
      exportedAt: new Date().toISOString(),
      app: 'Rozan',
      data: state,
    };
    triggerDownload(
      `rozan-backup-${todayISO}.json`,
      JSON.stringify(payload, null, 2),
      'application/json'
    );
    showToast(t.settings.backupDownloaded);
  };

  const handleRestoreBackup = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const valid = validateBackupPayload(parsed);
        if (!valid) {
          showToast(t.settings.backupInvalid);
          return;
        }
        setState((prev) => ({
          tasks: valid.data.tasks,
          completions: valid.data.completions,
          settings: {
            ...prev.settings,
            ...valid.data.settings,
            hasOnboarded: true,
          },
        }));
        showToast(t.settings.backupRestored);
      } catch {
        showToast(t.settings.backupInvalid);
      }
    };
    reader.readAsText(file);
  };

  const handleResetDemo = () => {
    const fresh = createSeedState(true);
    setState((prev) => ({
      ...fresh,
      settings: {
        ...fresh.settings,
        hasOnboarded: true,
        userNameFa: prev.settings.userNameFa,
        userNameEn: prev.settings.userNameEn,
        userEmail: prev.settings.userEmail,
        language: prev.settings.language,
        calendarSystem: prev.settings.calendarSystem,
        theme: prev.settings.theme,
      },
    }));
    setSelectedDate(todayISO);
    showToast(t.settings.resetSuccess);
  };

  const handleSwitchUser = () => {
    handleUpdateSettings({ hasOnboarded: false });
  };

  const openCreateModal = (dateOverride?: string) => {
    const base = dateOverride && dateOverride >= todayISO ? dateOverride : todayISO;
    setEditingTask(null);
    setTaskDefaultDate(base);
    setTaskModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setTaskDefaultDate(task.date && task.date >= todayISO ? task.date : todayISO);
    setTaskModalOpen(true);
  };

  // First-run personalized Onboarding screen
  if (!settings.hasOnboarded) {
    return (
      <OnboardingView
        language={settings.language}
        theme={settings.theme}
        t={t}
        onChangeLanguage={(language, calendarSystem) =>
          handleUpdateSettings({ language, calendarSystem })
        }
        onChangeTheme={(theme) => handleUpdateSettings({ theme })}
        onComplete={handleCompleteOnboarding}
      />
    );
  }

  return (
    <div className="ambient-backdrop min-h-dvh w-full">
      {/* Subtle fixed status-bar fade for iOS notch / Dynamic Island */}
      <div className="safe-top-scrim no-print" aria-hidden="true" />

      <div className="no-print flex min-h-dvh flex-col lg:flex-row">
        <Navigation
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onOpenCreate={() => openCreateModal()}
          onOpenManageTasks={() => setManageOpen(true)}
          t={t}
          language={settings.language}
        />

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-safe pb-main-safe sm:px-6 lg:px-10 lg:py-8">
          {activeTab === 'home' && (
            <HomeView
              tasks={tasks}
              completions={completions}
              settings={settings}
              todayISO={todayISO}
              selectedDate={selectedDate}
              filterScope={filterScope}
              t={t}
              celebrating={celebrating}
              onSelectDate={setSelectedDate}
              onSelectFilter={setFilterScope}
              onToggleTask={handleToggleTask}
              onEditTask={openEditModal}
              onCreateTask={() => openCreateModal(selectedDate)}
              onOpenManageTasks={() => setManageOpen(true)}
            />
          )}

          {activeTab === 'calendar' && (
            <CalendarView
              tasks={tasks}
              completions={completions}
              settings={settings}
              todayISO={todayISO}
              selectedDate={selectedDate}
              t={t}
              onSelectDate={setSelectedDate}
              onToggleTask={handleToggleTask}
              onEditTask={openEditModal}
              onCreateTaskForDate={(iso) => openCreateModal(iso)}
            />
          )}

          {activeTab === 'stats' && (
            <StatsView
              tasks={tasks}
              completions={completions}
              settings={settings}
              todayISO={todayISO}
              t={t}
              onExportCsv={handleExportCsv}
            />
          )}

          {activeTab === 'history' && (
            <HistoryView
              tasks={tasks}
              completions={completions}
              settings={settings}
              todayISO={todayISO}
              t={t}
              onToggleTask={handleToggleTask}
              onEditTask={openEditModal}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              settings={settings}
              t={t}
              onUpdateSettings={handleUpdateSettings}
              onExportCsv={handleExportCsv}
              onExportPdf={handleExportPdf}
              onDownloadBackup={handleDownloadBackup}
              onRestoreBackup={handleRestoreBackup}
              onResetDemo={handleResetDemo}
              onSwitchUser={handleSwitchUser}
              onOpenManageTasks={() => setManageOpen(true)}
              onTestAlarm={handleTestAlarm}
              onRequestNotificationPermission={handleRequestNotificationPermission}
              notificationPermission={notificationPermission}
            />
          )}
        </main>
      </div>

      {/* Create / Edit Task Modal */}
      <TaskModal
        open={taskModalOpen}
        editingTask={editingTask}
        todayISO={todayISO}
        defaultDate={taskDefaultDate}
        settings={settings}
        t={t}
        onClose={() => setTaskModalOpen(false)}
        onSave={handleSaveTask}
        onDelete={handleDeleteTask}
      />

      {/* Dedicated Manage & Edit All Tasks Modal */}
      <ManageTasksModal
        open={manageOpen}
        tasks={tasks}
        settings={settings}
        t={t}
        onClose={() => setManageOpen(false)}
        onEdit={openEditModal}
        onDelete={handleDeleteTask}
        onCreateNew={() => openCreateModal(todayISO)}
      />

      {/* Sleek Android & iOS Alarm Modal */}
      <AlarmModal
        task={alarmTask}
        isTest={alarmIsTest}
        sound={settings.notifications.alarmSound}
        soundEnabled={settings.notifications.soundEnabled}
        vibrationEnabled={settings.notifications.vibrationEnabled}
        language={settings.language}
        t={t}
        onComplete={(taskId) => handleToggleTask(taskId, todayISO)}
        onSnooze={handleSnoozeAlarm}
        onDismiss={() => setAlarmTask(null)}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print top-safe-toast fixed left-1/2 z-[60] -translate-x-1/2 animate-fade-up rounded-2xl bg-[var(--bg-surface-elevated)] border border-violet-500/35 px-5 py-3 text-sm font-semibold text-[var(--text-primary)] shadow-2xl whitespace-nowrap"
        >
          {toast}
        </div>
      )}

      {/* Printable PDF Report */}
      <ReportPrintView
        tasks={tasks}
        completions={completions}
        settings={settings}
        todayISO={todayISO}
        t={t}
      />
    </div>
  );
}
