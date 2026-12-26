import { useMemo, useState } from 'react';
import { AlertCircle, Check, RefreshCw, Search, X } from 'lucide-react';
import { COPY } from '../data/i18n';
import { PROVIDER_GROUPS, PROVIDER_ORDER, PROVIDERS } from '../data/providers';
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

  const meta = PROVIDERS[provider];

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
        aria-label={t.selectModelTitle}
        className="relative z-10 w-full sm:max-w-xl max-h-[82vh] flex flex-col bg-white dark:bg-[#141418] border border-zinc-200 dark:border-zinc-800 rounded-t-2xl sm:rounded-2xl shadow-2xl animate-sheet-up sm:animate-modal-in overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-[14.5px] font-semibold truncate">{t.selectModelTitle}</h2>
              <span
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium ${
                  source === 'live'
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                    : 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${source === 'live' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                {source === 'live' ? t.liveBadge : t.fallbackBadge}
              </span>
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {meta.name} · {filtered.length} models · {meta.requiresKey ? meta.modelCountLabel : t.noKeyReady}
            </p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="w-8 h-8 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 inline-flex items-center justify-center disabled:opacity-50"
              aria-label={t.refresh}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 inline-flex items-center justify-center"
              aria-label={t.close}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* All 13 Provider Pills (scrollable row) */}
        <div className="px-3 pt-2.5 pb-1.5 flex items-center gap-1.5 overflow-x-auto table-scroll-wrap custom-scroll border-b border-zinc-100 dark:border-zinc-800/70">
          {PROVIDER_ORDER.map((id) => {
            const p = PROVIDERS[id];
            const active = id === provider;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSwitchProvider(id)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11.5px] font-medium border transition whitespace-nowrap ${
                  active
                    ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100'
                    : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                }`}
              >
                <ProviderLogo provider={id} className="w-3.5 h-3.5 rounded" />
                <span>{p.shortName}</span>
              </button>
            );
          })}
        </div>

        {/* Quick Group Legend */}
        <div className="px-4 pt-2 flex items-center gap-2 text-[10px] text-zinc-400">
          <span>{PROVIDER_GROUPS[0].ids.length} Free/No-Card</span>
          <span>·</span>
          <span>{PROVIDER_GROUPS[1].ids.length} Gateways</span>
          <span>·</span>
          <span>Local + Optional</span>
        </div>

        {/* Search Input */}
        <div className="px-4 py-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchModels}
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-zinc-100/90 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-[12.5px] focus:outline-none focus:ring-1 focus:ring-zinc-400"
            />
          </div>
        </div>

        {notice && !loading && (
          <div className="mx-4 mb-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 px-2.5 py-1.5 flex items-start gap-1.5 text-[11px] text-amber-800 dark:text-amber-200">
            <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}

        {/* Models List */}
        <div className="flex-1 min-h-0 overflow-y-auto custom-scroll px-3 pb-3 space-y-1 safe-pb">
          {loading ? (
            <div className="space-y-1.5 px-1">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="p-2.5 rounded-lg border border-zinc-100 dark:border-zinc-800 space-y-1.5">
                  <div className="h-3 w-40 rounded skeleton-shimmer" />
                  <div className="h-2.5 w-full rounded skeleton-shimmer" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-10 text-center text-[12.5px] text-zinc-500">{t.noModelsFound}</div>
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
                  className={`w-full text-left px-3 py-2 rounded-xl border transition flex items-start justify-between gap-2 ${
                    selected
                      ? 'bg-zinc-50 dark:bg-zinc-800/80 border-zinc-900 dark:border-zinc-200'
                      : 'border-transparent hover:bg-zinc-50 dark:hover:bg-zinc-900'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-medium text-[12.5px] text-zinc-950 dark:text-white">
                        {model.name}
                      </span>
                      {model.isFree && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-[9.5px] font-semibold">
                          Free
                        </span>
                      )}
                      {model.contextLength ? (
                        <span className="text-[10px] font-mono-code text-zinc-400">
                          {Math.round(model.contextLength / 1000)}K
                        </span>
                      ) : null}
                    </div>
                    <div className="text-[10.5px] font-mono-code text-zinc-500 truncate">
                      {model.id}
                    </div>
                    {model.description && (
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-1 mt-0.5">
                        {model.description}
                      </div>
                    )}
                  </div>
                  {selected && <Check className="w-4 h-4 text-zinc-950 dark:text-white shrink-0 mt-0.5" />}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
