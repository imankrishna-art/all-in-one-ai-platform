import { ExternalLink, Keyboard, Mail, Mic, ShieldCheck, X } from 'lucide-react';
import { APP_INFO, COPY } from '../data/i18n';
import { PROVIDER_GROUPS, PROVIDERS } from '../data/providers';
import type { Language } from '../types';
import { ProviderLogo } from './ProviderLogo';

interface HelpModalProps {
  open: boolean;
  language: Language;
  onClose: () => void;
}

export function HelpModal({ open, language, onClose }: HelpModalProps) {
  if (!open) return null;
  const t = COPY[language];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        className="fixed inset-0 bg-black/35 backdrop-blur-[2px] animate-backdrop"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full sm:max-w-md max-h-[84vh] overflow-y-auto bg-white dark:bg-[#141418] border border-zinc-200 dark:border-zinc-800 rounded-t-2xl sm:rounded-2xl shadow-2xl animate-sheet-up sm:animate-modal-in p-4 safe-pb">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[15px] font-semibold">{t.helpTitle}</h2>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 inline-flex items-center justify-center"
            aria-label={t.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3 text-[12.5px]">
          <div className="rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-3 space-y-1.5">
            <div className="font-semibold flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? 'ফ্রি / নো-কার্ড API Key পোর্টাল' : 'Free / No-Card API Key Portals'}</span>
            </div>
            <div className="space-y-1 pt-0.5">
              {PROVIDER_GROUPS[0].ids.map((id) => (
                <a
                  key={id}
                  href={PROVIDERS[id].keyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-zinc-200/60 dark:hover:bg-zinc-800"
                >
                  <span className="flex items-center gap-2">
                    <ProviderLogo provider={id} className="w-4 h-4 rounded" />
                    <span className="font-medium text-[12px]">{PROVIDERS[id].name}</span>
                  </span>
                  <ExternalLink className="w-3 h-3 text-zinc-400" />
                </a>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-3 space-y-1">
            <div className="font-semibold flex items-center gap-1.5">
              <Mic className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? 'ভয়েস ইনপুট' : 'Voice Input'}</span>
            </div>
            <p className="text-[11.5px] text-zinc-500 leading-snug">
              {language === 'bn'
                ? 'ভাষা বাংলা রাখলে বাংলা ভয়েস ইনপুট কাজ করবে এবং English রাখলে ইংরেজি।'
                : 'Adapts automatically to your selected language (Bengali or English).'}
            </p>
          </div>

          <div className="rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-3 space-y-1.5">
            <div className="font-semibold flex items-center gap-1.5">
              <Keyboard className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? 'শর্টকাট' : 'Shortcuts'}</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[11.5px] text-zinc-600 dark:text-zinc-400">
              <div className="flex items-center justify-between">
                <span>Search</span>
                <kbd className="px-1.5 py-0.5 rounded bg-zinc-200/70 dark:bg-zinc-800 text-[10px]">Ctrl+K</kbd>
              </div>
              <div className="flex items-center justify-between">
                <span>Send</span>
                <kbd className="px-1.5 py-0.5 rounded bg-zinc-200/70 dark:bg-zinc-800 text-[10px]">Enter</kbd>
              </div>
              <div className="flex items-center justify-between">
                <span>New line</span>
                <kbd className="px-1.5 py-0.5 rounded bg-zinc-200/70 dark:bg-zinc-800 text-[10px]">Shift+Enter</kbd>
              </div>
              <div className="flex items-center justify-between">
                <span>Close</span>
                <kbd className="px-1.5 py-0.5 rounded bg-zinc-200/70 dark:bg-zinc-800 text-[10px]">Esc</kbd>
              </div>
            </div>
          </div>

          <a
            href={`mailto:${APP_INFO.email}`}
            className="btn-primary flex items-center justify-center gap-1.5 w-full py-2 rounded-lg text-[12.5px] font-medium"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>{APP_INFO.email}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
