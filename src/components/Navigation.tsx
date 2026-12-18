import React from 'react';
import {
  BarChart3,
  CalendarDays,
  History,
  Home,
  PencilLine,
  Plus,
  Settings,
} from 'lucide-react';
import type { AppTab, Language } from '../types';
import type { Translations } from '../data/i18n';

interface NavigationProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onOpenCreate: () => void;
  onOpenManageTasks: () => void;
  t: Translations;
  language: Language;
}

export function Navigation({
  activeTab,
  onSelectTab,
  onOpenCreate,
  onOpenManageTasks,
  t,
}: NavigationProps) {
  const navItems: { id: AppTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'calendar', label: t.nav.calendar, icon: CalendarDays },
    { id: 'stats', label: t.nav.stats, icon: BarChart3 },
    { id: 'history', label: t.nav.history, icon: History },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        aria-label={t.appName}
        className="no-print hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between lg:border-e app-surface-glass lg:px-4 lg:py-6 lg:sticky lg:top-0 lg:h-dvh"
      >
        <div className="space-y-6">
          {/* Brand Wordmark */}
          <div className="flex items-center gap-3 px-2">
            <div className="violet-glow-tile flex h-10 w-10 items-center justify-center rounded-2xl text-white">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="2.2" strokeOpacity="0.45" />
                <path d="M8 12.2L10.8 15L16.2 9.2" stroke="#6ee7b7" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-lg font-bold tracking-tight text-[var(--text-primary)]">
                {t.appName}
              </h1>
              <p className="truncate text-xs text-[var(--text-muted)]">{t.tagline}</p>
            </div>
          </div>

          {/* Primary Create Button */}
          <button
            type="button"
            onClick={onOpenCreate}
            className="violet-glow-btn flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold text-white transition-transform duration-150 hover:brightness-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            <span className="whitespace-nowrap">{t.nav.newTask}</span>
          </button>

          {/* Main Navigation */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                    isActive
                      ? 'bg-violet-500/15 text-violet-700 dark:text-violet-300'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon
                    className={`h-[19px] w-[19px] shrink-0 ${
                      isActive ? 'text-violet-600 dark:text-violet-400' : ''
                    }`}
                  />
                  <span className="truncate whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Dedicated Edit & Manage Tasks button in sidebar */}
        <button
          type="button"
          onClick={onOpenManageTasks}
          className="app-surface-elevated flex w-full items-center gap-3 rounded-2xl p-3.5 text-start transition-transform duration-150 hover:scale-[1.01] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-300">
            <PencilLine className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-[var(--text-primary)]">
              {t.home.manageTasks}
            </div>
            <div className="truncate text-xs text-[var(--text-muted)]">
              {t.manageTasks.edit} · {t.manageTasks.delete}
            </div>
          </div>
        </button>
      </aside>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        aria-label={t.appName}
        className="no-print fixed bottom-0 start-0 end-0 z-40 border-t app-surface-glass pb-safe lg:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 items-center px-1 pt-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl px-1 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                  isActive
                    ? 'text-violet-600 dark:text-violet-400'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className={`h-[20px] w-[20px] ${isActive ? 'drop-shadow-[0_0_8px_rgba(139,92,246,0.55)]' : ''}`} />
                <span className="max-w-full truncate text-[10px] font-medium whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
