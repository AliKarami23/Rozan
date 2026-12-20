import React, { useState } from 'react';
import { Globe, Moon, Sparkles, Sun, User } from 'lucide-react';
import type { CalendarSystem, Language, ThemeMode } from '../types';
import type { Translations } from '../data/i18n';

interface OnboardingViewProps {
  language: Language;
  theme: ThemeMode;
  t: Translations;
  onChangeLanguage: (lang: Language, cal: CalendarSystem) => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onComplete: (payload: { name: string; email: string; withSamples: boolean }) => void;
}

export function OnboardingView({
  language,
  theme,
  t,
  onChangeLanguage,
  onChangeTheme,
  onComplete,
}: OnboardingViewProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [withSamples, setWithSamples] = useState(true);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError(t.onboarding.nameRequired);
      return;
    }
    onComplete({
      name: trimmed,
      email: email.trim(),
      withSamples,
    });
  };

  return (
    <div className="ambient-backdrop flex min-h-dvh w-full items-center justify-center px-4 pt-safe pb-safe sm:p-6">
      <div className="hero-card-gradient w-full max-w-md rounded-3xl p-6 sm:p-8 shadow-2xl animate-fade-up">
        {/* Quick language & theme switches */}
        <div className="mb-6 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() =>
              onChangeLanguage(
                language === 'fa' ? 'en' : 'fa',
                language === 'fa' ? 'gregorian' : 'jalali'
              )
            }
            className="app-surface inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <Globe className="h-3.5 w-3.5 text-violet-500" />
            <span>{language === 'fa' ? 'English' : 'فارسی'}</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={t.settings.theme}
            className="app-surface flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-violet-500" />}
          </button>
        </div>

        {/* Brand mark & greeting */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="violet-glow-tile mb-4 flex h-16 w-16 items-center justify-center rounded-3xl text-white">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="2" strokeOpacity="0.45" />
              <path d="M8 12.2L10.8 15L16.2 9.2" stroke="#6ee7b7" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
            {t.onboarding.welcomeTitle}
          </h1>
          <p className="mt-2 max-w-xs text-sm text-[var(--text-secondary)]">
            {t.onboarding.welcomeSubtitle}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-2xl bg-red-500/12 border border-red-500/30 px-4 py-2.5 text-xs font-semibold text-red-600 dark:text-red-300"
            >
              {error}
            </div>
          )}

          <div>
            <label htmlFor="onboarding-name" className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
              {t.onboarding.nameLabel}
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                id="onboarding-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError('');
                }}
                placeholder={t.onboarding.namePlaceholder}
                autoFocus
                className="w-full rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] py-3 ps-10 pe-4 text-sm font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-violet-500/60 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
              />
            </div>
          </div>

          <div>
            <label htmlFor="onboarding-email" className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
              {t.onboarding.emailLabel}
            </label>
            <input
              id="onboarding-email"
              type="email"
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.onboarding.emailPlaceholder}
              className="w-full rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-violet-500/60 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
            />
          </div>

          <div className="pt-1">
            <span className="mb-2 block text-xs font-semibold text-[var(--text-secondary)]">
              {t.onboarding.startModeLabel}
            </span>
            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => setWithSamples(true)}
                aria-pressed={withSamples}
                className={`flex items-start gap-3 rounded-2xl border p-3.5 text-start transition-all ${
                  withSamples
                    ? 'bg-violet-500/15 border-violet-500/50 text-[var(--text-primary)]'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-violet-500" />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[var(--text-primary)]">
                    {t.onboarding.startWithSamples}
                  </div>
                  <div className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    {t.onboarding.startWithSamplesDesc}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setWithSamples(false)}
                aria-pressed={!withSamples}
                className={`flex items-start gap-3 rounded-2xl border p-3.5 text-start transition-all ${
                  !withSamples
                    ? 'bg-violet-500/15 border-violet-500/50 text-[var(--text-primary)]'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                <User className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[var(--text-primary)]">
                    {t.onboarding.startBlank}
                  </div>
                  <div className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    {t.onboarding.startBlankDesc}
                  </div>
                </div>
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="violet-glow-btn mt-2 h-12 w-full rounded-2xl text-sm font-bold text-white transition-transform active:scale-[0.98]"
          >
            {t.onboarding.continueBtn}
          </button>
        </form>
      </div>
    </div>
  );
}
