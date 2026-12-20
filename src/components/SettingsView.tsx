import React, { useRef, useState } from 'react';
import {
  Bell,
  BellRing,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Download,
  FileSpreadsheet,
  Globe,
  Info,
  LogOut,
  Moon,
  PencilLine,
  Play,
  Printer,
  RotateCcw,
  Shield,
  Smartphone,
  Sun,
  Upload,
  Vibrate,
  Volume2,
} from 'lucide-react';
import type {
  AlarmSoundId,
  AppSettings,
  CalendarSystem,
  Language,
  ThemeMode,
} from '../types';
import type { Translations } from '../data/i18n';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { ALARM_SOUND_IDS, playAlarmSoundOnce } from '../utils/sound';
import { ArashAvatar } from './TaskIcons';

interface SettingsViewProps {
  settings: AppSettings;
  t: Translations;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onExportCsv: () => void;
  onExportPdf: () => void;
  onDownloadBackup: () => void;
  onRestoreBackup: (file: File) => void;
  onResetDemo: () => void;
  onSwitchUser: () => void;
  onOpenManageTasks: () => void;
  onTestAlarm: () => void;
  onRequestNotificationPermission: () => Promise<NotificationPermission | 'unsupported'>;
  notificationPermission: NotificationPermission | 'unsupported';
}

export function SettingsView({
  settings,
  t,
  onUpdateSettings,
  onExportCsv,
  onExportPdf,
  onDownloadBackup,
  onRestoreBackup,
  onResetDemo,
  onSwitchUser,
  onOpenManageTasks,
  onTestAlarm,
  onRequestNotificationPermission,
  notificationPermission,
}: SettingsViewProps) {
  const { language, calendarSystem, theme } = settings;
  const isRtl = language === 'fa';
  const Chevron = isRtl ? ChevronLeft : ChevronRight;
  const fileRef = useRef<HTMLInputElement>(null);

  const [expandedPanel, setExpandedPanel] = useState<
    'notifications' | 'backup' | 'export' | 'privacy' | null
  >('notifications');

  const [editingProfile, setEditingProfile] = useState(false);
  const [nameDraft, setNameDraft] = useState(
    language === 'fa' ? settings.userNameFa : settings.userNameEn
  );
  const [emailDraft, setEmailDraft] = useState(settings.userEmail);

  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const displayName = language === 'fa' ? settings.userNameFa : settings.userNameEn;

  const toggleLanguage = () => {
    const nextLang: Language = language === 'fa' ? 'en' : 'fa';
    const nextCal: CalendarSystem = nextLang === 'fa' ? 'jalali' : 'gregorian';
    onUpdateSettings({ language: nextLang, calendarSystem: nextCal });
  };

  const toggleCalendar = () => {
    onUpdateSettings({
      calendarSystem: calendarSystem === 'jalali' ? 'gregorian' : 'jalali',
    });
  };

  const toggleTheme = () => {
    const nextTheme: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    onUpdateSettings({ theme: nextTheme });
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = nameDraft.trim();
    if (!cleanedName) return;
    const cleanedEmail = emailDraft.trim();
    onUpdateSettings({
      userNameFa: language === 'fa' ? cleanedName : settings.userNameFa,
      userNameEn: language === 'en' ? cleanedName : settings.userNameEn,
      userEmail: cleanedEmail,
    });
    setEditingProfile(false);
  };

  const handleSelectSound = (soundId: AlarmSoundId) => {
    onUpdateSettings({
      notifications: { ...settings.notifications, alarmSound: soundId },
    });
    playAlarmSoundOnce(soundId);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onRestoreBackup(file);
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <header className="flex items-center justify-between gap-4">
        <h2 className="text-2xl sm:text-[28px] font-bold tracking-tight text-[var(--text-primary)]">
          {t.settings.title}
        </h2>
      </header>

      {/* Profile Card (Editable Name & Email) */}
      <section className="hero-card-gradient rounded-3xl p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0 flex-1">
            <ArashAvatar size={64} />
            <div className="min-w-0 flex-1">
              {editingProfile ? (
                <form onSubmit={handleSaveProfile} className="space-y-2 max-w-sm">
                  <input
                    type="text"
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    placeholder={t.settings.profileNameLabel}
                    aria-label={t.settings.profileNameLabel}
                    className="w-full rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] px-3 py-1.5 text-sm font-semibold text-[var(--text-primary)] focus:outline-none"
                    autoFocus
                  />
                  <input
                    type="email"
                    dir="ltr"
                    value={emailDraft}
                    onChange={(e) => setEmailDraft(e.target.value)}
                    placeholder={t.onboarding.emailPlaceholder}
                    aria-label={t.settings.profileEmailLabel}
                    className="w-full rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[var(--text-primary)] focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="rounded-xl bg-violet-600 px-3.5 py-1.5 text-xs font-semibold text-white"
                    >
                      {t.settings.editNameSave}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingProfile(false)}
                      className="rounded-xl px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)]"
                    >
                      {t.common.cancel}
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setNameDraft(displayName);
                      setEmailDraft(settings.userEmail);
                      setEditingProfile(true);
                    }}
                    className="block max-w-full truncate text-start text-lg font-bold text-[var(--text-primary)] hover:underline"
                  >
                    {displayName}
                  </button>
                  {settings.userEmail && (
                    <p className="truncate text-sm text-[var(--text-secondary)]" dir="ltr">
                      {settings.userEmail}
                    </p>
                  )}
                  <span className="mt-1.5 inline-flex items-center rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-600 dark:text-amber-300">
                    {t.settings.premiumLabel}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2-Column Settings Grid on Desktop */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
        {/* General & Alarms Section */}
        <section className="space-y-2.5">
          <h3 className="px-2 text-xs font-semibold text-[var(--text-muted)]">
            {t.settings.generalSection}
          </h3>
          <div className="app-surface divide-y divide-[var(--border-subtle)] overflow-hidden rounded-3xl">
            {/* Language */}
            <button
              type="button"
              onClick={toggleLanguage}
              className="flex w-full items-center justify-between gap-3 px-4 py-4 text-start transition-colors hover:bg-[var(--bg-surface-elevated)]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Globe className="h-5 w-5 shrink-0 text-violet-500" />
                <span className="truncate text-sm font-medium text-[var(--text-primary)]">
                  {t.settings.language}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="rounded-xl bg-[var(--bg-surface-muted)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)]">
                  {language === 'fa' ? 'فارسی (RTL)' : 'English (LTR)'}
                </span>
                <Chevron className="h-4 w-4 text-[var(--text-muted)]" />
              </div>
            </button>

            {/* Calendar System */}
            <button
              type="button"
              onClick={toggleCalendar}
              className="flex w-full items-center justify-between gap-3 px-4 py-4 text-start transition-colors hover:bg-[var(--bg-surface-elevated)]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Calendar className="h-5 w-5 shrink-0 text-violet-500" />
                <span className="truncate text-sm font-medium text-[var(--text-primary)]">
                  {t.settings.calendarSystem}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="rounded-xl bg-[var(--bg-surface-muted)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)]">
                  {calendarSystem === 'jalali' ? t.settings.jalali : t.settings.gregorian}
                </span>
                <Chevron className="h-4 w-4 text-[var(--text-muted)]" />
              </div>
            </button>

            {/* Theme */}
            <button
              type="button"
              onClick={toggleTheme}
              className="flex w-full items-center justify-between gap-3 px-4 py-4 text-start transition-colors hover:bg-[var(--bg-surface-elevated)]"
            >
              <div className="flex items-center gap-3 min-w-0">
                {theme === 'dark' ? (
                  <Moon className="h-5 w-5 shrink-0 text-violet-400" />
                ) : (
                  <Sun className="h-5 w-5 shrink-0 text-amber-500" />
                )}
                <span className="truncate text-sm font-medium text-[var(--text-primary)]">
                  {t.settings.theme}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="rounded-xl bg-[var(--bg-surface-muted)] px-2.5 py-1 text-xs font-semibold text-[var(--text-secondary)]">
                  {theme === 'dark' ? t.settings.dark : t.settings.light}
                </span>
                <Chevron className="h-4 w-4 text-[var(--text-muted)]" />
              </div>
            </button>

            {/* Manage All Tasks */}
            <button
              type="button"
              onClick={onOpenManageTasks}
              className="flex w-full items-center justify-between gap-3 px-4 py-4 text-start transition-colors hover:bg-[var(--bg-surface-elevated)]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <PencilLine className="h-5 w-5 shrink-0 text-violet-500" />
                <span className="truncate text-sm font-medium text-[var(--text-primary)]">
                  {t.settings.manageAllTasks}
                </span>
              </div>
              <Chevron className="h-4 w-4 text-[var(--text-muted)]" />
            </button>

            {/* Notifications & Alarm Ringtones (Android + iOS) */}
            <div>
              <button
                type="button"
                aria-expanded={expandedPanel === 'notifications'}
                onClick={() =>
                  setExpandedPanel((p) => (p === 'notifications' ? null : 'notifications'))
                }
                className="flex w-full items-center justify-between gap-3 px-4 py-4 text-start transition-colors hover:bg-[var(--bg-surface-elevated)]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <BellRing className="h-5 w-5 shrink-0 text-emerald-500" />
                  <span className="truncate text-sm font-medium text-[var(--text-primary)]">
                    {t.settings.notifications}
                  </span>
                </div>
                <Chevron
                  className={`h-4 w-4 text-[var(--text-muted)] transition-transform ${
                    expandedPanel === 'notifications' ? 'rotate-90' : ''
                  }`}
                />
              </button>

              {expandedPanel === 'notifications' && (
                <div className="space-y-4 bg-[var(--bg-surface-elevated)]/75 px-4 py-4 border-t border-[var(--border-subtle)]">
                  {/* Device Notification Permission Status */}
                  <div className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Bell className="h-4 w-4 shrink-0 text-violet-500" />
                      <span className="text-xs font-semibold leading-snug text-[var(--text-primary)]">
                        {notificationPermission === 'granted'
                          ? t.alarm.permissionGranted
                          : notificationPermission === 'denied'
                            ? t.alarm.permissionBlocked
                            : t.alarm.permissionDefault}
                      </span>
                    </div>
                    {notificationPermission !== 'granted' && notificationPermission !== 'unsupported' && (
                      <button
                        type="button"
                        onClick={onRequestNotificationPermission}
                        className="shrink-0 rounded-xl bg-violet-600 px-3 py-1.5 text-[11px] font-semibold text-white whitespace-nowrap"
                      >
                        {t.alarm.enableBtn}
                      </button>
                    )}
                  </div>

                  {/* Toggles */}
                  <div className="space-y-3">
                    <ToggleRow
                      label={t.settings.notifEnabled}
                      checked={settings.notifications.enabled}
                      onChange={(enabled) =>
                        onUpdateSettings({
                          notifications: { ...settings.notifications, enabled },
                        })
                      }
                    />
                    <ToggleRow
                      label={t.settings.notifSound}
                      checked={settings.notifications.soundEnabled}
                      onChange={(soundEnabled) =>
                        onUpdateSettings({
                          notifications: { ...settings.notifications, soundEnabled },
                        })
                      }
                    />
                    <ToggleRow
                      label={t.alarm.vibrationLabel}
                      checked={settings.notifications.vibrationEnabled}
                      onChange={(vibrationEnabled) =>
                        onUpdateSettings({
                          notifications: { ...settings.notifications, vibrationEnabled },
                        })
                      }
                    />
                  </div>

                  {/* Alarm Ringtone Picker (5 real synthesized tones!) */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
                      <Volume2 className="h-3.5 w-3.5 text-violet-500" />
                      <span>{t.alarm.alarmSoundLabel}</span>
                    </div>
                    <div className="space-y-1.5">
                      {ALARM_SOUND_IDS.map((soundId) => {
                        const selected = settings.notifications.alarmSound === soundId;
                        return (
                          <div
                            key={soundId}
                            className={`flex items-center justify-between gap-2 rounded-2xl border px-3 py-2.5 transition-all ${
                              selected
                                ? 'bg-violet-500/15 border-violet-500/50'
                                : 'bg-[var(--bg-surface)] border-[var(--border-subtle)]'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => handleSelectSound(soundId)}
                              aria-pressed={selected}
                              className="flex flex-1 items-center gap-2.5 text-start min-w-0"
                            >
                              <span
                                className={`h-4 w-4 shrink-0 rounded-full border-2 flex items-center justify-center ${
                                  selected
                                    ? 'border-violet-500 bg-violet-500'
                                    : 'border-[var(--text-muted)]/50'
                                }`}
                              >
                                {selected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                              </span>
                              <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
                                {t.alarmSounds[soundId]}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => playAlarmSoundOnce(soundId)}
                              aria-label={`${t.alarm.previewSound}: ${t.alarmSounds[soundId]}`}
                              className="inline-flex h-8 items-center gap-1 rounded-xl bg-[var(--bg-surface-muted)] px-2.5 text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] shrink-0"
                            >
                              <Play className="h-3 w-3" />
                              <span>{t.alarm.previewSound}</span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Test sleek Alarm Box immediately */}
                  <button
                    type="button"
                    onClick={onTestAlarm}
                    className="violet-glow-btn flex h-11 w-full items-center justify-center gap-2 rounded-2xl text-xs font-bold text-white transition-transform active:scale-[0.98]"
                  >
                    <BellRing className="h-4 w-4" />
                    <span>{t.alarm.testAlarmBtn}</span>
                  </button>

                  {/* In-App PWA Install Button (Android/Chromium) or iOS Safari guide */}
                  {!isInstalled && isInstallable && (
                    <button
                      type="button"
                      onClick={() => void install()}
                      className="flex h-10 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 text-xs font-bold text-emerald-700 dark:text-emerald-300 transition-colors hover:bg-emerald-500/20"
                    >
                      <Smartphone className="h-4 w-4" />
                      <span>
                        {language === 'fa' ? 'نصب اپلیکیشن روزان روی گوشی' : 'Install Rozan App'}
                      </span>
                    </button>
                  )}

                  {!isInstalled && (!isInstallable || isIOS) && (
                    <p className="rounded-2xl bg-blue-500/10 px-3 py-2.5 text-[11px] leading-relaxed text-blue-700 dark:text-sky-200">
                      {t.alarm.iosInstallHint}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Data Management & About */}
        <div className="space-y-6">
          <section className="space-y-2.5">
            <h3 className="px-2 text-xs font-semibold text-[var(--text-muted)]">
              {t.settings.dataSection}
            </h3>
            <div className="app-surface divide-y divide-[var(--border-subtle)] overflow-hidden rounded-3xl">
              {/* Backup & Restore */}
              <div>
                <button
                  type="button"
                  aria-expanded={expandedPanel === 'backup'}
                  onClick={() => setExpandedPanel((p) => (p === 'backup' ? null : 'backup'))}
                  className="flex w-full items-center justify-between gap-3 px-4 py-4 text-start hover:bg-[var(--bg-surface-elevated)]"
                >
                  <div className="flex items-center gap-3">
                    <Cloud className="h-5 w-5 text-violet-500" />
                    <span className="text-sm font-medium text-[var(--text-primary)]">
                      {t.settings.backupRestore}
                    </span>
                  </div>
                  <Chevron className="h-4 w-4 text-[var(--text-muted)]" />
                </button>
                {expandedPanel === 'backup' && (
                  <div className="flex flex-wrap gap-2 bg-[var(--bg-surface-elevated)]/70 px-4 py-3.5 border-t border-[var(--border-subtle)]">
                    <button
                      type="button"
                      onClick={onDownloadBackup}
                      className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-violet-500"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>{t.settings.downloadBackup}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="inline-flex items-center gap-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)]"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>{t.settings.restoreBackup}</span>
                    </button>
                    <input
                      ref={fileRef}
                      type="file"
                      accept="application/json"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </div>
                )}
              </div>

              {/* Export CSV / PDF */}
              <div>
                <button
                  type="button"
                  aria-expanded={expandedPanel === 'export'}
                  onClick={() => setExpandedPanel((p) => (p === 'export' ? null : 'export'))}
                  className="flex w-full items-center justify-between gap-3 px-4 py-4 text-start hover:bg-[var(--bg-surface-elevated)]"
                >
                  <div className="flex items-center gap-3">
                    <Download className="h-5 w-5 text-violet-500" />
                    <span className="text-sm font-medium text-[var(--text-primary)]">
                      {t.settings.exportData}
                    </span>
                  </div>
                  <Chevron className="h-4 w-4 text-[var(--text-muted)]" />
                </button>
                {expandedPanel === 'export' && (
                  <div className="flex flex-wrap gap-2 bg-[var(--bg-surface-elevated)]/70 px-4 py-3.5 border-t border-[var(--border-subtle)]">
                    <button
                      type="button"
                      onClick={onExportCsv}
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
                    >
                      <FileSpreadsheet className="h-3.5 w-3.5" />
                      <span>{t.settings.exportCsv}</span>
                    </button>
                    <button
                      type="button"
                      onClick={onExportPdf}
                      className="inline-flex items-center gap-2 rounded-xl bg-blue-500/15 px-3.5 py-2 text-xs font-semibold text-blue-700 dark:text-sky-300"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>{t.settings.exportPdf}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Privacy */}
              <div>
                <button
                  type="button"
                  aria-expanded={expandedPanel === 'privacy'}
                  onClick={() => setExpandedPanel((p) => (p === 'privacy' ? null : 'privacy'))}
                  className="flex w-full items-center justify-between gap-3 px-4 py-4 text-start hover:bg-[var(--bg-surface-elevated)]"
                >
                  <div className="flex items-center gap-3">
                    <Shield className="h-5 w-5 text-violet-500" />
                    <span className="text-sm font-medium text-[var(--text-primary)]">
                      {t.settings.privacySecurity}
                    </span>
                  </div>
                  <Chevron className="h-4 w-4 text-[var(--text-muted)]" />
                </button>
                {expandedPanel === 'privacy' && (
                  <div className="bg-[var(--bg-surface-elevated)]/70 px-4 py-3.5 text-xs leading-relaxed text-[var(--text-secondary)] border-t border-[var(--border-subtle)]">
                    {t.settings.privacyNote}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* About Section */}
          <section className="space-y-2.5">
            <h3 className="px-2 text-xs font-semibold text-[var(--text-muted)]">
              {t.settings.aboutSection}
            </h3>
            <div className="app-surface divide-y divide-[var(--border-subtle)] overflow-hidden rounded-3xl">
              <div className="flex items-center justify-between gap-3 px-4 py-4">
                <div className="flex items-center gap-3">
                  <Vibrate className="h-5 w-5 text-violet-500" />
                  <span className="text-sm font-medium text-[var(--text-primary)]">
                    {t.settings.haptics}
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.hapticsEnabled}
                  aria-label={t.settings.haptics}
                  onClick={() => onUpdateSettings({ hapticsEnabled: !settings.hapticsEnabled })}
                  className={`relative h-7 w-12 rounded-full transition-colors ${
                    settings.hapticsEnabled ? 'bg-violet-600' : 'bg-[var(--bg-surface-muted)]'
                  }`}
                >
                  <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
                      settings.hapticsEnabled ? 'end-1' : 'start-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 px-4 py-4">
                <div className="flex items-center gap-3">
                  <Info className="h-5 w-5 text-violet-500" />
                  <span className="text-sm font-medium text-[var(--text-primary)]">
                    {t.settings.aboutApp}
                  </span>
                </div>
                <span className="text-xs font-semibold text-[var(--text-muted)] tabular-nums">
                  {t.settings.version}
                </span>
              </div>

              <button
                type="button"
                onClick={onSwitchUser}
                className="flex w-full items-center gap-3 px-4 py-4 text-start text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-elevated)]"
              >
                <LogOut className="h-4 w-4 text-violet-500" />
                <span>{t.settings.switchUser}</span>
              </button>

              <button
                type="button"
                onClick={onResetDemo}
                className="flex w-full items-center gap-3 px-4 py-4 text-start text-sm font-semibold text-red-500 hover:bg-red-500/8"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{t.settings.resetDemo}</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs font-medium text-[var(--text-primary)]">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 rounded-full transition-colors ${
          checked ? 'bg-violet-600' : 'bg-[var(--bg-surface-muted)]'
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
            checked ? 'end-0.5' : 'start-0.5'
          }`}
        />
      </button>
    </div>
  );
}
