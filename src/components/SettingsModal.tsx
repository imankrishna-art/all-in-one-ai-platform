import { useEffect, useState } from 'react';
import {
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  LogOut,
  Moon,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { APP_INFO, COPY } from '../data/i18n';
import { PROVIDER_ORDER, PROVIDERS } from '../data/providers';
import type { AppSettings, FontSize, Language, ProviderId, ThemeMode } from '../types';
import { ProviderLogo } from './ProviderLogo';

interface SettingsModalProps {
  open: boolean;
  settings: AppSettings;
  apiKeys: Partial<Record<ProviderId, string>>;
  language: Language;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onSaveApiKey: (provider: ProviderId, key: string) => void;
  onClearApiKey: (provider: ProviderId) => void;
  onClearAllChats: () => void;
  onOpenAbout: () => void;
  onLogout: () => void;
}

export function SettingsModal({
  open,
  settings,
  apiKeys,
  language,
  onClose,
  onUpdateSettings,
  onSaveApiKey,
  onClearApiKey,
  onClearAllChats,
  onOpenAbout,
  onLogout,
}: SettingsModalProps) {
  const [draftKey, setDraftKey] = useState(apiKeys[settings.provider] ?? '');
  const [showKey, setShowKey] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [clearedNotice, setClearedNotice] = useState(false);

  const t = COPY[language];
  const providerMeta = PROVIDERS[settings.provider];
  const hasSavedKey = Boolean(apiKeys[settings.provider]?.trim());

  useEffect(() => {
    setDraftKey(apiKeys[settings.provider] ?? '');
    setSavedFeedback(false);
  }, [settings.provider, apiKeys, open]);

  if (!open) return null;

  const handleSaveKey = () => {
    onSaveApiKey(settings.provider, draftKey.trim());
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 1800);
  };

  const handleClearKey = () => {
    onClearApiKey(settings.provider);
    setDraftKey('');
  };

  const handleClearAll = () => {
    if (!confirmClearAll) {
      setConfirmClearAll(true);
      return;
    }
    onClearAllChats();
    setConfirmClearAll(false);
    setClearedNotice(true);
    setTimeout(() => setClearedNotice(false), 2200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        className="fixed inset-0 bg-black/35 backdrop-blur-sm animate-backdrop"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.settingsTitle}
        className="relative z-10 w-full sm:max-w-xl max-h-[88vh] flex flex-col glass-strong glass-gloss rounded-t-[26px] sm:rounded-[26px] shadow-2xl animate-sheet-up sm:animate-modal-in overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-black/[0.07] dark:border-white/[0.08]">
          <div>
            <h2 className="text-xl font-bold tracking-tight">{t.settingsTitle}</h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {APP_INFO.platformName} · v{APP_INFO.version}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/[0.09] dark:hover:bg-white/[0.14] transition"
            aria-label={t.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scroll p-5 space-y-5 safe-pb">
          {/* 1. Theme */}
          <section className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-zinc-500 dark:text-zinc-400">
              1. {t.themeLabel}
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              {(['light', 'dark'] as ThemeMode[]).map((mode) => {
                const active = settings.theme === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onUpdateSettings({ theme: mode })}
                    className={`h-11 rounded-2xl border flex items-center justify-center gap-2 text-sm font-semibold transition ${
                      active
                        ? 'bg-black text-white border-black dark:bg-white dark:text-black dark:border-white shadow-sm'
                        : 'bg-white/70 dark:bg-zinc-900/60 border-black/[0.08] dark:border-white/[0.1] hover:bg-white dark:hover:bg-zinc-800'
                    }`}
                  >
                    {mode === 'light' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                    <span>{mode === 'light' ? t.light : t.dark}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Font Size */}
          <section className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-zinc-500 dark:text-zinc-400">
              2. {t.fontSizeLabel}
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'sm', label: t.fontSm },
                  { id: 'md', label: t.fontMd },
                  { id: 'lg', label: t.fontLg },
                ] as Array<{ id: FontSize; label: string }>
              ).map((item) => {
                const active = settings.fontSize === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onUpdateSettings({ fontSize: item.id })}
                    className={`h-10 rounded-xl border text-sm font-semibold transition ${
                      active
                        ? 'bg-black text-white border-black dark:bg-white dark:text-black dark:border-white shadow-sm'
                        : 'bg-white/70 dark:bg-zinc-900/60 border-black/[0.08] dark:border-white/[0.1]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3. Language */}
          <section className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-zinc-500 dark:text-zinc-400">
              3. {t.languageLabel}
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  { id: 'bn', label: 'বাংলা (Bengali)' },
                  { id: 'en', label: 'English' },
                ] as Array<{ id: Language; label: string }>
              ).map((item) => {
                const active = settings.language === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onUpdateSettings({ language: item.id })}
                    className={`h-11 rounded-2xl border text-sm font-semibold transition ${
                      active
                        ? 'bg-black text-white border-black dark:bg-white dark:text-black dark:border-white shadow-sm'
                        : 'bg-white/70 dark:bg-zinc-900/60 border-black/[0.08] dark:border-white/[0.1]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4. Provider Change */}
          <section className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-zinc-500 dark:text-zinc-400">
              4. {t.providerLabel}
            </h3>
            <div className="grid sm:grid-cols-3 gap-2">
              {PROVIDER_ORDER.map((id) => {
                const active = settings.provider === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onUpdateSettings({ provider: id })}
                    className={`p-3 rounded-2xl border flex sm:flex-col items-center sm:items-start gap-2.5 text-left transition ${
                      active
                        ? 'bg-white dark:bg-zinc-800 border-black dark:border-white ring-1 ring-black dark:ring-white shadow-sm'
                        : 'bg-white/60 dark:bg-zinc-900/50 border-black/[0.08] dark:border-white/[0.1]'
                    }`}
                  >
                    <ProviderLogo provider={id} className="w-7 h-7 rounded-lg shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold truncate">{PROVIDERS[id].shortName}</div>
                      <div className="text-[10.5px] text-zinc-500 dark:text-zinc-400">
                        {apiKeys[id] ? '● Key' : '○ Key'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 5. API Key Change / Clear */}
          <section className="space-y-2.5 rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-white/55 dark:bg-zinc-900/50 p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-zinc-600 dark:text-zinc-300 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5" />
                <span>
                  5. {providerMeta.name} {t.apiKeyLabel}
                </span>
              </h3>
              <a
                href={providerMeta.keyUrl}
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
                type={showKey ? 'text' : 'password'}
                value={draftKey}
                onChange={(e) => setDraftKey(e.target.value)}
                placeholder={providerMeta.keyPlaceholder}
                className="w-full h-11 pl-3.5 pr-11 rounded-xl bg-white dark:bg-zinc-950 border border-black/[0.1] dark:border-white/[0.12] text-sm font-mono-code focus:outline-none focus:ring-2 focus:ring-black/20 dark:focus:ring-white/25"
              />
              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-zinc-500 hover:bg-black/[0.06] dark:hover:bg-white/[0.08]"
                aria-label={showKey ? 'Hide key' : 'Show key'}
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
              <span className={hasSavedKey ? 'text-emerald-700 dark:text-emerald-400 font-medium' : 'text-zinc-500 dark:text-zinc-400'}>
                {hasSavedKey ? t.apiKeySaved : t.apiKeyMissing}
              </span>
              <div className="flex items-center gap-2">
                {hasSavedKey && (
                  <button
                    type="button"
                    onClick={handleClearKey}
                    className="px-3 py-1.5 rounded-xl border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 font-medium transition"
                  >
                    {t.clearKey}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSaveKey}
                  className="btn-primary px-3.5 py-1.5 rounded-xl font-semibold inline-flex items-center gap-1.5"
                >
                  {savedFeedback ? <Check className="w-3.5 h-3.5" /> : null}
                  <span>{savedFeedback ? t.apiKeySaved : t.changeKey}</span>
                </button>
              </div>
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
              {t.apiKeyHint}
            </p>
          </section>

          {/* 6. Clear All Chat History */}
          <section className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-zinc-500 dark:text-zinc-400">
              6. {t.dangerZone}
            </h3>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleClearAll}
                className={`h-10 px-4 rounded-xl border text-sm font-semibold inline-flex items-center gap-2 transition ${
                  confirmClearAll
                    ? 'bg-red-600 border-red-600 text-white'
                    : 'border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40'
                }`}
              >
                <Trash2 className="w-4 h-4" />
                <span>{confirmClearAll ? t.clearAllConfirm : t.clearAllChats}</span>
              </button>
              {confirmClearAll && (
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="h-10 px-3 rounded-xl text-sm text-zinc-500 hover:bg-black/[0.05] dark:hover:bg-white/[0.08]"
                >
                  {t.cancel}
                </button>
              )}
              {clearedNotice && (
                <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  {t.allChatsCleared}
                </span>
              )}
            </div>
          </section>

          {/* 7. About & Account */}
          <section className="pt-2 border-t border-black/[0.07] dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAbout();
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/[0.09] dark:hover:bg-white/[0.14] text-sm font-semibold transition"
            >
              <Info className="w-4 h-4" />
              <span>
                7. {t.about} — {APP_INFO.developer}
              </span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition"
            >
              <LogOut className="w-4 h-4" />
              <span>{t.logout}</span>
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
