import { useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Check, ExternalLink, Eye, EyeOff, Lock } from 'lucide-react';
import { APP_INFO, COPY } from '../data/i18n';
import { PROVIDER_GROUPS, PROVIDERS } from '../data/providers';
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

  const finish = (finalKey: string) => {
    onComplete({
      user: {
        name: name.trim() || 'Guest',
        email: email.trim() || APP_INFO.email,
        loggedInAt: new Date().toISOString(),
      },
      provider,
      apiKey: finalKey.trim(),
    });
  };

  const handleKeySubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (activeMeta.requiresKey && !apiKey.trim()) {
      setError(t.errors.emptyKey);
      return;
    }
    finish(apiKey);
  };

  return (
    <div className="min-h-[100dvh] bg-zinc-50 dark:bg-[#0e0e11] flex flex-col items-center justify-center p-3 sm:p-5">
      {/* Compact Top Bar */}
      <div className="w-full max-w-xl flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <img
            src="./logo-mark.png"
            alt={APP_INFO.platformName}
            className="w-6 h-6 rounded-full object-cover border border-zinc-200 dark:border-zinc-700"
          />
          <span className="text-[13px] font-semibold">{APP_INFO.platformName}</span>
        </div>

        <div className="inline-flex rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-0.5 text-[11px] font-medium">
          <button
            type="button"
            onClick={() => onChangeLanguage('en')}
            className={`px-2.5 py-1 rounded-md transition ${
              language === 'en' ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900' : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => onChangeLanguage('bn')}
            className={`px-2.5 py-1 rounded-md transition ${
              language === 'bn' ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900' : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            বাংলা
          </button>
        </div>
      </div>

      {/* Main Compact Card */}
      <div className="w-full max-w-xl bg-white dark:bg-[#141418] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-sm animate-modal-in">
        {step === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div className="text-center">
              <div className="mx-auto w-24 h-24 rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-white mb-3">
                <img
                  src="./logo-full.jpg"
                  alt="All in One AI Platform by ANKAN BERA"
                  className="w-full h-full object-cover"
                />
              </div>
              <h1 className="text-[19px] font-semibold tracking-tight">{t.loginTitle}</h1>
              <p className="text-[12.5px] text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
                {t.loginSubtitle}
              </p>
            </div>

            <div className="grid gap-3 max-w-sm mx-auto">
              <label className="block">
                <span className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  {t.nameLabel}
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.namePlaceholder}
                  autoComplete="name"
                  className="w-full h-9 px-3 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-[13px] focus:outline-none focus:ring-1 focus:ring-zinc-400"
                />
              </label>

              <label className="block">
                <span className="block text-[11px] font-medium text-zinc-600 dark:text-zinc-400 mb-1">
                  {t.emailLabel}
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.emailPlaceholder}
                  autoComplete="email"
                  className="w-full h-9 px-3 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-[13px] focus:outline-none focus:ring-1 focus:ring-zinc-400"
                />
              </label>

              {error && (
                <div className="rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 px-3 py-2 text-[12px] text-red-700 dark:text-red-300">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="btn-primary h-9 rounded-lg font-medium text-[13px] inline-flex items-center justify-center gap-1.5 mt-1"
              >
                <span>{t.continueBtn}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <p className="text-center text-[11px] text-zinc-400 flex items-center justify-center gap-1">
                <Lock className="w-3 h-3" />
                <span>{t.localOnlyNote}</span>
              </p>
            </div>
          </form>
        )}

        {step === 'provider' && (
          <div className="space-y-3.5">
            <div>
              <h1 className="text-[17px] font-semibold tracking-tight">{t.chooseProviderTitle}</h1>
              <p className="text-[12px] text-zinc-500 mt-0.5">{t.chooseProviderSubtitle}</p>
            </div>

            <div className="max-h-[52vh] overflow-y-auto custom-scroll space-y-3 pr-0.5">
              {PROVIDER_GROUPS.map((group) => (
                <div key={group.id}>
                  <div className="text-[10px] font-semibold uppercase tracking-[0.06em] text-zinc-400 mb-1.5">
                    {language === 'bn' ? group.titleBn : group.titleEn}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {group.ids.map((id) => {
                      const p = PROVIDERS[id];
                      const selected = provider === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => {
                            setProvider(id);
                            setApiKey(initialKeys[id] ?? '');
                            setError('');
                          }}
                          className={`p-2.5 rounded-xl border text-left flex items-start gap-2 transition ${
                            selected
                              ? 'bg-zinc-50 dark:bg-zinc-800 border-zinc-900 dark:border-zinc-200'
                              : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900'
                          }`}
                        >
                          <ProviderLogo provider={id} className="w-6 h-6 rounded-md shrink-0 mt-0.5" />
                          <div className="min-w-0 flex-1 leading-tight">
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[12px] font-semibold truncate">{p.shortName}</span>
                              {selected && <Check className="w-3 h-3 shrink-0" />}
                            </div>
                            <span className="text-[10px] text-zinc-500 block mt-0.5 truncate">
                              {language === 'bn' ? p.badgeBn : p.badgeEn}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setStep('login')}
                className="h-9 px-3.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-[12.5px] font-medium inline-flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{t.cancel}</span>
              </button>

              {!activeMeta.requiresKey ? (
                <button
                  type="button"
                  onClick={() => finish('')}
                  className="btn-primary h-9 px-4 rounded-lg text-[12.5px] font-medium inline-flex items-center gap-1.5"
                >
                  <span>{t.startChatting}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setStep('apikey')}
                  className="btn-primary h-9 px-4 rounded-lg text-[12.5px] font-medium inline-flex items-center gap-1.5"
                >
                  <span>{t.continueBtn}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {step === 'apikey' && (
          <form onSubmit={handleKeySubmit} className="space-y-3.5 max-w-sm mx-auto">
            <div className="text-center">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 mb-2">
                <ProviderLogo provider={provider} className="w-4 h-4 rounded" />
                <span className="text-[12px] font-semibold">{activeMeta.name}</span>
              </div>
              <h1 className="text-[17px] font-semibold">{t.setupKeyTitle}</h1>
              <p className="text-[12px] text-zinc-500 mt-0.5">{t.setupKeySubtitle}</p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="onb-key" className="text-[11px] font-medium text-zinc-600 dark:text-zinc-400">
                  {t.apiKeyLabel}
                </label>
                <a
                  href={activeMeta.keyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <span>{t.getKeyLink}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="relative">
                <input
                  id="onb-key"
                  type={showKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder={activeMeta.keyPlaceholder}
                  className="w-full h-9 pl-3 pr-9 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-[12px] font-mono-code focus:outline-none focus:ring-1 focus:ring-zinc-400"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-zinc-500"
                >
                  {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 px-3 py-2 text-[12px] text-red-700 dark:text-red-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn-primary w-full h-9 rounded-lg text-[13px] font-medium inline-flex items-center justify-center gap-1.5"
            >
              <span>{t.startChatting}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <div className="flex items-center justify-between text-[11.5px]">
              <button
                type="button"
                onClick={() => setStep('provider')}
                className="text-zinc-500 hover:text-zinc-900 dark:hover:text-white inline-flex items-center gap-1"
              >
                <ArrowLeft className="w-3 h-3" />
                <span>{t.providerLabel}</span>
              </button>
              <button
                type="button"
                onClick={() => finish('')}
                className="font-medium underline underline-offset-2 text-zinc-700 dark:text-zinc-300"
              >
                {t.skipForNow}
              </button>
            </div>
          </form>
        )}
      </div>

      <footer className="mt-3 text-center text-[11px] text-zinc-500">
        {t.developedBy} <strong className="text-zinc-800 dark:text-zinc-200">{APP_INFO.developer}</strong> ·{' '}
        {APP_INFO.organization} · {APP_INFO.email}
      </footer>
    </div>
  );
}
