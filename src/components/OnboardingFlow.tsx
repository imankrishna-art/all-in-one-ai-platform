import { useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Check, ExternalLink, Eye, EyeOff, Lock, Sparkles } from 'lucide-react';
import { APP_INFO, COPY } from '../data/i18n';
import { PROVIDER_ORDER, PROVIDERS } from '../data/providers';
import type { Language, ProviderId, UserProfile } from '../types';
import { ProviderLogo } from './ProviderLogo';

interface OnboardingFlowProps {
  initialUser: UserProfile | null;
  initialProvider: ProviderId;
  initialKeys: Partial<Record<ProviderId, string>>;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onComplete: (payload: {
    user: UserProfile;
    provider: ProviderId;
    apiKey: string;
  }) => void;
}

export function OnboardingFlow({
  initialUser,
  initialProvider,
  initialKeys,
  language,
  onChangeLanguage,
  onComplete,
}: OnboardingFlowProps) {
  const [step, setStep] = useState<'login' | 'provider' | 'apikey'>(
    initialUser ? 'provider' : 'login',
  );
  const [name, setName] = useState(initialUser?.name ?? '');
  const [email, setEmail] = useState(initialUser?.email ?? '');
  const [provider, setProvider] = useState<ProviderId>(initialProvider);
  const [apiKey, setApiKey] = useState(initialKeys[initialProvider] ?? '');
  const [showKey, setShowKey] = useState(false);
  const [error, setError] = useState('');
  const [welcoming, setWelcoming] = useState(false);

  const t = COPY[language];
  const activeMeta = PROVIDERS[provider];

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim()) {
      setError(t.errors.emptyNameEmail);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError(t.errors.invalidEmail);
      return;
    }
    setStep('provider');
  };

  const handlePickProvider = (id: ProviderId) => {
    setProvider(id);
    setApiKey(initialKeys[id] ?? '');
    setError('');
  };

  const finishWithWelcome = (finalKey: string) => {
    const user: UserProfile = {
      name: name.trim(),
      email: email.trim(),
      loggedInAt: new Date().toISOString(),
    };
    setWelcoming(true);
    setTimeout(() => {
      onComplete({ user, provider, apiKey: finalKey.trim() });
    }, 950);
  };

  const handleKeySubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!apiKey.trim()) {
      setError(t.errors.emptyKey);
      return;
    }
    finishWithWelcome(apiKey);
  };

  if (welcoming) {
    return (
      <div className="min-h-screen app-backdrop flex items-center justify-center p-6">
        <div className="glass-strong glass-gloss rounded-[28px] p-10 max-w-sm w-full text-center animate-modal-in">
          <img
            src="./logo-mark.png"
            alt={APP_INFO.platformName}
            className="w-20 h-20 mx-auto rounded-full object-cover shadow-md ring-1 ring-black/[0.08] dark:ring-white/[0.12] mb-5"
          />
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{APP_INFO.platformName}</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            {t.welcomeBack}, {name.trim().split(' ')[0]}
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1.5">
            {t.developedBy} {APP_INFO.developer} · {APP_INFO.organization}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen app-backdrop flex flex-col items-center justify-center p-4 sm:p-6">
      {/* Top Language Switch */}
      <div className="w-full max-w-2xl flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <img
            src="./logo-mark.png"
            alt="Logo"
            className="w-8 h-8 rounded-full object-cover ring-1 ring-black/[0.08] dark:ring-white/[0.14]"
          />
          <span className="text-sm font-semibold tracking-tight">{APP_INFO.platformName}</span>
        </div>

        <div className="inline-flex rounded-full glass-panel p-1 text-xs font-medium">
          <button
            type="button"
            onClick={() => onChangeLanguage('en')}
            className={`px-3 py-1 rounded-full transition ${
              language === 'en'
                ? 'bg-black text-white dark:bg-white dark:text-black shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => onChangeLanguage('bn')}
            className={`px-3 py-1 rounded-full transition ${
              language === 'bn'
                ? 'bg-black text-white dark:bg-white dark:text-black shadow-sm'
                : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            বাংলা
          </button>
        </div>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center gap-2 mb-5">
        {(['login', 'provider', 'apikey'] as const).map((s, idx) => {
          const currentIdx = ['login', 'provider', 'apikey'].indexOf(step);
          const done = idx < currentIdx;
          const active = idx === currentIdx;
          return (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`h-7 min-w-7 px-2 rounded-full text-xs font-semibold flex items-center justify-center transition ${
                  active
                    ? 'bg-black text-white dark:bg-white dark:text-black'
                    : done
                      ? 'bg-black/15 dark:bg-white/20 text-zinc-900 dark:text-white'
                      : 'bg-black/[0.05] dark:bg-white/[0.07] text-zinc-400'
                }`}
              >
                {done ? <Check className="w-3.5 h-3.5" /> : idx + 1}
              </div>
              {idx < 2 && <div className="w-8 h-px bg-black/10 dark:bg-white/10" />}
            </div>
          );
        })}
      </div>

      {/* Main Card */}
      <div className="w-full max-w-2xl glass-strong glass-gloss rounded-[26px] p-6 sm:p-8 animate-modal-in">
        {step === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-5">
            <div className="text-center">
              <div className="mx-auto w-36 h-36 sm:w-44 sm:h-44 rounded-3xl overflow-hidden shadow-md ring-1 ring-black/[0.07] dark:ring-white/[0.12] bg-white mb-4">
                <img
                  src="./logo-full.jpg"
                  alt="All in One AI Platform by ANKAN BERA — ANKAN CORPORATION"
                  className="w-full h-full object-cover"
                />
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{t.loginTitle}</h1>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1.5 max-w-md mx-auto">
                {t.loginSubtitle}
              </p>
            </div>

            <div className="grid gap-4 max-w-md mx-auto">
              <label className="block">
                <span className="block text-xs font-semibold uppercase tracking-[0.06em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                  {t.nameLabel}
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.namePlaceholder}
                  autoComplete="name"
                  className="w-full h-12 px-4 rounded-2xl bg-white dark:bg-zinc-900 border border-black/[0.1] dark:border-white/[0.12] text-[15px] focus:outline-none focus:ring-2 focus:ring-black/20 dark:focus:ring-white/25 transition"
                />
              </label>

              <label className="block">
                <span className="block text-xs font-semibold uppercase tracking-[0.06em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                  {t.emailLabel}
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.emailPlaceholder}
                  autoComplete="email"
                  className="w-full h-12 px-4 rounded-2xl bg-white dark:bg-zinc-900 border border-black/[0.1] dark:border-white/[0.12] text-[15px] focus:outline-none focus:ring-2 focus:ring-black/20 dark:focus:ring-white/25 transition"
                />
              </label>

              {error && (
                <div className="rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/60 px-3.5 py-2.5 text-sm text-red-700 dark:text-red-300">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="btn-primary h-12 rounded-2xl font-semibold text-[15px] inline-flex items-center justify-center gap-2 mt-1"
              >
                <span>{t.continueBtn}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-center text-xs text-zinc-500 dark:text-zinc-400 flex items-center justify-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                <span>{t.localOnlyNote}</span>
              </p>
            </div>
          </form>
        )}

        {step === 'provider' && (
          <div className="space-y-5">
            <div className="text-center">
              <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight">
                {t.chooseProviderTitle}
              </h1>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1.5 max-w-lg mx-auto">
                {t.chooseProviderSubtitle}
              </p>
            </div>

            <div className="grid sm:grid-cols-3 gap-3.5">
              {PROVIDER_ORDER.map((id) => {
                const meta = PROVIDERS[id];
                const selected = provider === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handlePickProvider(id)}
                    className={`text-left rounded-2xl p-4 border transition-all duration-200 ease-spring flex flex-col gap-3 ${
                      selected
                        ? 'bg-white dark:bg-zinc-900 border-black dark:border-white shadow-md -translate-y-0.5 ring-1 ring-black dark:ring-white'
                        : 'bg-white/60 dark:bg-zinc-900/50 border-black/[0.08] dark:border-white/[0.1] hover:bg-white dark:hover:bg-zinc-900'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <ProviderLogo provider={id} className="w-10 h-10 rounded-xl shadow-sm" />
                      {selected && (
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-black text-white dark:bg-white dark:text-black">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </div>
                    <div>
                      <div className="font-bold text-[15px]">{meta.name}</div>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-black/[0.05] dark:bg-white/[0.09] text-[10.5px] font-semibold text-zinc-600 dark:text-zinc-300">
                        {language === 'bn' ? meta.badgeBn : meta.badgeEn}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {language === 'bn' ? meta.taglineBn : meta.taglineEn}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep('login')}
                className="h-11 px-5 rounded-2xl border border-black/[0.1] dark:border-white/[0.12] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] text-sm font-medium inline-flex items-center justify-center gap-1.5 transition"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t.cancel}</span>
              </button>

              <button
                type="button"
                onClick={() => setStep('apikey')}
                className="btn-primary h-11 px-6 rounded-2xl font-semibold text-sm inline-flex items-center justify-center gap-2"
              >
                <span>{t.continueBtn}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 'apikey' && (
          <form onSubmit={handleKeySubmit} className="space-y-5 max-w-md mx-auto">
            <div className="text-center">
              <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-black/[0.04] dark:bg-white/[0.07] mb-3">
                <ProviderLogo provider={provider} className="w-7 h-7 rounded-lg" />
                <span className="font-semibold text-sm">{activeMeta.name}</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight">{t.setupKeyTitle}</h1>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1.5">
                {t.setupKeySubtitle}
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="onboarding-key"
                  className="text-xs font-semibold uppercase tracking-[0.06em] text-zinc-500 dark:text-zinc-400"
                >
                  {t.apiKeyLabel}
                </label>
                <a
                  href={activeMeta.keyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
                >
                  <span>{t.getKeyLink}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="relative">
                <input
                  id="onboarding-key"
                  type={showKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder={activeMeta.keyPlaceholder}
                  className="w-full h-12 pl-4 pr-11 rounded-2xl bg-white dark:bg-zinc-900 border border-black/[0.1] dark:border-white/[0.12] text-sm font-mono-code focus:outline-none focus:ring-2 focus:ring-black/20 dark:focus:ring-white/25 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-zinc-500 hover:bg-black/[0.06] dark:hover:bg-white/[0.08]"
                  aria-label={showKey ? 'Hide key' : 'Show key'}
                >
                  {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 flex items-start gap-1.5">
                <Lock className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{t.apiKeyHint}</span>
              </p>
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/60 px-3.5 py-2.5 text-sm text-red-700 dark:text-red-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn-primary w-full h-12 rounded-2xl font-semibold text-[15px] inline-flex items-center justify-center gap-2"
            >
              <span>{t.startChatting}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => setStep('provider')}
                className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-white inline-flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{t.providerLabel}</span>
              </button>

              <button
                type="button"
                onClick={() => finishWithWelcome('')}
                className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 underline underline-offset-4 hover:text-black dark:hover:text-white"
              >
                {t.skipForNow}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Persistent Developer Credit Footer */}
      <footer className="mt-5 text-center text-xs text-zinc-500 dark:text-zinc-400 px-3">
        {t.developedBy} <strong className="text-zinc-800 dark:text-zinc-200">{APP_INFO.developer}</strong> ·{' '}
        {APP_INFO.organization} · {APP_INFO.email}
      </footer>
    </div>
  );
}
