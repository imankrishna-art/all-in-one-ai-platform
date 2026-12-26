import { useMemo, useState } from 'react';
import { AlertCircle, Check, RefreshCw, Search, Sparkles, X } from 'lucide-react';
import { COPY } from '../data/i18n';
import { PROVIDER_ORDER, PROVIDERS } from '../data/providers';
import type { AIModel, Language, ProviderId } from '../types';
import { ProviderLogo } from './ProviderLogo';

interface ModelSheetProps {
  open: boolean;
  provider: ProviderId;
  selectedModelId: string;
  models: AIModel[];
  source: 'live' | 'fallback';
  notice?: string;
  loading: boolean;
  language: Language;
  onClose: () => void;
  onSwitchProvider: (provider: ProviderId) => void;
  onSelectModel: (model: AIModel) => void;
  onRefresh: () => void;
}

export function ModelSheet({
  open,
  provider,
  selectedModelId,
  models,
  source,
  notice,
  loading,
  language,
  onClose,
  onSwitchProvider,
  onSelectModel,
  onRefresh,
}: ModelSheetProps) {
  const [query, setQuery] = useState('');
  const t = COPY[language];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return models;
    return models.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q) ||
        (m.description ?? '').toLowerCase().includes(q),
    );
  }, [models, query]);

  if (!open) return null;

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
        aria-label={t.selectModelTitle}
        className="relative z-10 w-full sm:max-w-xl max-h-[85vh] flex flex-col glass-strong glass-gloss rounded-t-[26px] sm:rounded-[26px] shadow-2xl animate-sheet-up sm:animate-modal-in overflow-hidden"
      >
        {/* Drag handle on mobile */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <div className="w-10 h-1 rounded-full bg-black/15 dark:bg-white/20" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 pt-3 sm:pt-5 pb-3 border-b border-black/[0.07] dark:border-white/[0.08]">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold tracking-tight truncate">{t.selectModelTitle}</h2>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${
                  source === 'live'
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    source === 'live' ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                />
                {source === 'live' ? t.liveBadge : t.fallbackBadge}
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              {PROVIDERS[provider].name} · {filtered.length} {t.freeModels}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/[0.09] dark:hover:bg-white/[0.14] transition disabled:opacity-50"
              title={t.refresh}
              aria-label={t.refresh}
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/[0.09] dark:hover:bg-white/[0.14] transition"
              aria-label={t.close}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Provider Tabs */}
        <div className="px-5 pt-3 flex items-center gap-2 overflow-x-auto custom-scroll pb-1">
          {PROVIDER_ORDER.map((id) => {
            const active = id === provider;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSwitchProvider(id)}
                className={`shrink-0 inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                  active
                    ? 'bg-black text-white border-black dark:bg-white dark:text-black dark:border-white shadow-sm'
                    : 'bg-white/60 dark:bg-zinc-900/60 border-black/[0.08] dark:border-white/[0.1] text-zinc-700 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-800'
                }`}
              >
                <ProviderLogo provider={id} className="w-4 h-4 rounded" />
                <span>{PROVIDERS[id].shortName}</span>
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="px-5 pt-3 pb-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchModels}
              className="w-full h-10 pl-10 pr-4 rounded-xl bg-black/[0.04] dark:bg-white/[0.07] border border-black/[0.07] dark:border-white/[0.1] text-sm focus:outline-none focus:ring-2 focus:ring-black/15 dark:focus:ring-white/20 transition"
            />
          </div>
        </div>

        {/* Fallback notice */}
        {notice && !loading && (
          <div className="mx-5 mb-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 px-3 py-2 flex items-start gap-2 text-xs text-amber-800 dark:text-amber-200">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}

        {/* Models List */}
        <div className="flex-1 min-h-0 overflow-y-auto custom-scroll px-5 pb-5 space-y-2 safe-pb">
          {loading ? (
            <div className="space-y-2.5 pt-1" aria-label={t.loadingModels}>
              {[1, 2, 3, 4, 5].map((idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl border border-black/[0.06] dark:border-white/[0.07] bg-white/60 dark:bg-zinc-900/50 space-y-2"
                >
                  <div className="h-4 w-44 rounded-lg skeleton-shimmer" />
                  <div className="h-3 w-full rounded-md skeleton-shimmer" />
                  <div className="h-3 w-28 rounded-md skeleton-shimmer" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-zinc-500 dark:text-zinc-400">
              {t.noModelsFound}
            </div>
          ) : (
            filtered.map((model) => {
              const selected = model.id === selectedModelId;
              return (
                <button
                  key={model.id}
                  type="button"
                  onClick={() => {
                    onSelectModel(model);
                    onClose();
                  }}
                  className={`w-full text-left p-3.5 rounded-2xl border transition flex items-start justify-between gap-3 ${
                    selected
                      ? 'bg-white dark:bg-zinc-800 border-black dark:border-white shadow-sm ring-1 ring-black dark:ring-white'
                      : 'bg-white/70 dark:bg-zinc-900/55 border-black/[0.07] dark:border-white/[0.09] hover:bg-white dark:hover:bg-zinc-800/80'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm text-zinc-950 dark:text-white">
                        {model.name}
                      </span>
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-black/[0.05] dark:bg-white/[0.09] text-[10px] font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-300">
                        <Sparkles className="w-2.5 h-2.5" />
                        Free
                      </span>
                      {model.contextLength ? (
                        <span className="text-[10.5px] font-mono-code text-zinc-400">
                          {Math.round(model.contextLength / 1000)}K ctx
                        </span>
                      ) : null}
                    </div>
                    <div className="text-[11px] font-mono-code text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                      {model.id}
                    </div>
                    {model.description && (
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 line-clamp-2">
                        {model.description}
                      </p>
                    )}
                  </div>

                  {selected && (
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-black text-white dark:bg-white dark:text-black shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
