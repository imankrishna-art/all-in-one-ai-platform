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
import { PROVIDER_GROUPS, PROVIDERS } from '../data/providers';
import type {
  AppSettings,
  FontFamilyMode,
  FontSize,
  Language,
  ProviderId,
  ThemeMode,
} from '../types';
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
  const [draftOllama, setDraftOllama] = useState(settings.ollamaUrl);
  const [showKey, setShowKey] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [clearedNotice, setClearedNotice] = useState(false);

  const t = COPY[language];
  const providerMeta = PROVIDERS[settings.provider];
  const hasSavedKey = Boolean(apiKeys[settings.provider]?.trim());

  useEffect(() => {
    setDraftKey(apiKeys[settings.provider] ?? '');
    setDraftOllama(settings.ollamaUrl);
    setSavedFeedback(false);
  }, [settings.provider, settings.ollamaUrl, apiKeys, open]);

  if (!open) return null;

  const handleSaveKey = () => {
    if (settings.provider === 'ollama') {
      onUpdateSettings({ ollamaUrl: draftOllama.trim() || 'http://localhost:11434/v1' });
    } else {
      onSaveApiKey(settings.provider, draftKey.trim());
    }
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 1600);
  };

  const handleClearAll = () => {
    if (!confirmClearAll) {
      setConfirmClearAll(true);
      return;
    }
    onClearAllChats();
    setConfirmClearAll(false);
    setClearedNotice(true);
    setTimeout(() => setClearedNotice(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        className="fixed inset-0 bg-black/35 backdrop-blur-[2px] animate-backdrop"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.settingsTitle}
        className="relative z-10 w-full sm:max-w-xl max-h-[86vh] flex flex-col bg-white dark:bg-[#141418] border border-zinc-200 dark:border-zinc-800 rounded-t-2xl sm:rounded-2xl shadow-2xl animate-sheet-up sm:animate-modal-in overflow-hidden"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
          <div>
            <h2 className="text-[15px] font-semibold">{t.settingsTitle}</h2>
            <p className="text-[11px] text-zinc-500">
              {APP_INFO.platformName} · v{APP_INFO.version}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 inline-flex items-center justify-center"
            aria-label={t.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto custom-scroll p-4 space-y-4 safe-pb">
          {/* Theme + Language compact row */}
          <div className="grid sm:grid-cols-2 gap-3">
            <section className="space-y-1.5">
              <h3 className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-zinc-500">
                1. {t.themeLabel}
              </h3>
              <div className="grid grid-cols-2 gap-1.5">
                {(['light', 'dark'] as ThemeMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onUpdateSettings({ theme: mode })}
                    className={`h-9 rounded-lg border text-[12px] font-medium flex items-center justify-center gap-1.5 transition ${
                      settings.theme === mode
                        ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100'
                        : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900'
                    }`}
                  >
                    {mode === 'light' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                    <span>{mode === 'light' ? t.light : t.dark}</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-zinc-500">
                2. {t.languageLabel}
              </h3>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { id: 'bn', label: 'বাংলা' },
                    { id: 'en', label: 'English' },
                  ] as Array<{ id: Language; label: string }>
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onUpdateSettings({ language: item.id })}
                    className={`h-9 rounded-lg border text-[12px] font-medium transition ${
                      settings.language === item.id
                        ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100'
                        : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </section>
          </div>

          {/* Font Size + Font Style */}
          <div className="grid sm:grid-cols-2 gap-3">
            <section className="space-y-1.5">
              <h3 className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-zinc-500">
                3. {t.fontSizeLabel}
              </h3>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'sm', label: t.fontSm },
                    { id: 'md', label: t.fontMd },
                    { id: 'lg', label: t.fontLg },
                  ] as Array<{ id: FontSize; label: string }>
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onUpdateSettings({ fontSize: item.id })}
                    className={`h-8 rounded-lg border text-[11.5px] font-medium transition ${
                      settings.fontSize === item.id
                        ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100'
                        : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </section>

            <section className="space-y-1.5">
              <h3 className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-zinc-500">
                4. {t.fontFamilyLabel}
              </h3>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { id: 'sans', label: t.fontSans },
                    { id: 'serif', label: t.fontSerif },
                  ] as Array<{ id: FontFamilyMode; label: string }>
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onUpdateSettings({ fontFamily: item.id })}
                    className={`h-8 rounded-lg border text-[11.5px] font-medium transition ${
                      settings.fontFamily === item.id
                        ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100'
                        : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </section>
          </div>

          {/* All 13 Providers Grouped */}
          <section className="space-y-2.5">
            <h3 className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-zinc-500">
              5. {t.providerLabel} (13)
            </h3>
            <div className="space-y-2.5">
              {PROVIDER_GROUPS.map((group) => (
                <div key={group.id}>
                  <div className="text-[10px] font-medium text-zinc-400 mb-1">
                    {language === 'bn' ? group.titleBn : group.titleEn}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {group.ids.map((id) => {
                      const p = PROVIDERS[id];
                      const active = settings.provider === id;
                      const keyReady = !p.requiresKey || Boolean(apiKeys[id]);
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => onUpdateSettings({ provider: id })}
                          className={`p-2 rounded-xl border flex items-center gap-2 text-left transition ${
                            active
                              ? 'bg-zinc-50 dark:bg-zinc-800 border-zinc-900 dark:border-zinc-200'
                              : 'border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900'
                          }`}
                        >
                          <ProviderLogo provider={id} className="w-6 h-6 rounded-md shrink-0" />
                          <div className="min-w-0 flex-1 leading-tight">
                            <div className="text-[11.5px] font-semibold truncate">{p.shortName}</div>
                            <div className="text-[9.5px] text-zinc-500 truncate">
                              {!p.requiresKey ? 'No Key' : keyReady ? '● Key' : p.modelCountLabel}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* API Key / Ollama URL */}
          <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/60 p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.05em] text-zinc-600 dark:text-zinc-300 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5" />
                <span>
                  6. {providerMeta.name} {settings.provider === 'ollama' ? '' : t.apiKeyLabel}
                </span>
              </h3>
              <a
                href={providerMeta.keyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline"
              >
                <span>{t.getKeyLink}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            {settings.provider === 'ollama' ? (
              <input
                type="url"
                value={draftOllama}
                onChange={(e) => setDraftOllama(e.target.value)}
                placeholder="http://localhost:11434/v1"
                className="w-full h-9 px-3 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 text-[12px] font-mono-code focus:outline-none focus:ring-1 focus:ring-zinc-400"
              />
            ) : (
              <div className="relative">
                <input
                  type={showKey ? 'text' : 'password'}
                  value={draftKey}
                  onChange={(e) => setDraftKey(e.target.value)}
                  placeholder={providerMeta.keyPlaceholder}
                  className="w-full h-9 pl-3 pr-9 rounded-lg bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-700 text-[12px] font-mono-code focus:outline-none focus:ring-1 focus:ring-zinc-400"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-zinc-500"
                  aria-label={showKey ? 'Hide key' : 'Show key'}
                >
                  {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className={!providerMeta.requiresKey || hasSavedKey ? 'text-emerald-600 dark:text-emerald-400 font-medium' : 'text-zinc-500'}>
                {!providerMeta.requiresKey
                  ? t.noKeyReady
                  : hasSavedKey
                    ? t.apiKeySaved
                    : t.apiKeyMissing}
              </span>
              <div className="flex items-center gap-1.5">
                {providerMeta.requiresKey && hasSavedKey && (
                  <button
                    type="button"
                    onClick={() => {
                      onClearApiKey(settings.provider);
                      setDraftKey('');
                    }}
                    className="px-2.5 py-1 rounded-lg border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 font-medium"
                  >
                    {t.clearKey}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSaveKey}
                  className="btn-primary px-3 py-1 rounded-lg font-medium inline-flex items-center gap-1"
                >
                  {savedFeedback && <Check className="w-3 h-3" />}
                  <span>{savedFeedback ? t.save : t.changeKey}</span>
                </button>
              </div>
            </div>
            <p className="text-[10.5px] text-zinc-500 leading-snug">{t.apiKeyHint}</p>
          </section>

          {/* Clear All + About + Logout */}
          <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClearAll}
                className={`h-8 px-3 rounded-lg border text-[11.5px] font-medium inline-flex items-center gap-1.5 ${
                  confirmClearAll
                    ? 'bg-red-600 border-red-600 text-white'
                    : 'border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400'
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{confirmClearAll ? t.clearAllConfirm : t.clearAllChats}</span>
              </button>
              {clearedNotice && <span className="text-[11px] text-emerald-600">{t.allChatsCleared}</span>}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAbout();
                }}
                className="h-8 px-3 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-[11.5px] font-medium inline-flex items-center gap-1"
              >
                <Info className="w-3.5 h-3.5" />
                <span>{t.about}</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="h-8 px-2.5 rounded-lg text-[11.5px] text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 inline-flex items-center gap-1"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.logout}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
