import { ExternalLink, Keyboard, Mail, Mic, ShieldCheck, X } from 'lucide-react';
import { APP_INFO, COPY } from '../data/i18n';
import { PROVIDER_ORDER, PROVIDERS } from '../data/providers';
import type { Language } from '../types';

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
        className="fixed inset-0 bg-black/35 backdrop-blur-sm animate-backdrop"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full sm:max-w-lg max-h-[85vh] overflow-y-auto glass-strong glass-gloss rounded-t-[26px] sm:rounded-[26px] shadow-2xl animate-sheet-up sm:animate-modal-in p-5 sm:p-6 safe-pb">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold tracking-tight">{t.helpTitle}</h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-black/[0.05] dark:bg-white/[0.08]"
            aria-label={t.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 text-sm">
          <div className="rounded-2xl bg-white/70 dark:bg-zinc-900/60 border border-black/[0.07] dark:border-white/[0.1] p-4 space-y-2">
            <div className="font-bold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              <span>
                {language === 'bn' ? 'ফ্রি API Key কোথায় পাবেন?' : 'Where to get Free API Keys'}
              </span>
            </div>
            <div className="space-y-1.5 pt-1">
              {PROVIDER_ORDER.map((id) => (
                <a
                  key={id}
                  href={PROVIDERS[id].keyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition"
                >
                  <span className="font-medium">{PROVIDERS[id].name}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-zinc-400" />
                </a>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-white/70 dark:bg-zinc-900/60 border border-black/[0.07] dark:border-white/[0.1] p-4 space-y-2">
            <div className="font-bold flex items-center gap-2">
              <Mic className="w-4 h-4" />
              <span>{language === 'bn' ? 'ভয়েস ইনপুট টিপস' : 'Voice Input Tips'}</span>
            </div>
            <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              {language === 'bn'
                ? 'Settings থেকে ভাষা বাংলা রাখলে বাংলা ভয়েস ইনপুট কাজ করবে এবং English রাখলে ইংরেজি। Chrome বা Edge ব্রাউজারে সবচেয়ে ভালো কাজ করে।'
                : 'Voice recognition automatically adapts to your selected language (Bengali or English). Works best in Chrome, Edge, or Android WebView.'}
            </p>
          </div>

          <div className="rounded-2xl bg-white/70 dark:bg-zinc-900/60 border border-black/[0.07] dark:border-white/[0.1] p-4 space-y-2">
            <div className="font-bold flex items-center gap-2">
              <Keyboard className="w-4 h-4" />
              <span>{language === 'bn' ? 'কিবোর্ড শর্টকাট' : 'Keyboard Shortcuts'}</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs text-zinc-600 dark:text-zinc-400">
              <div className="flex items-center justify-between">
                <span>Search chats</span>
                <kbd className="px-1.5 py-0.5 rounded bg-black/[0.07] dark:bg-white/[0.1] text-[11px]">
                  Ctrl+K
                </kbd>
              </div>
              <div className="flex items-center justify-between">
                <span>Send</span>
                <kbd className="px-1.5 py-0.5 rounded bg-black/[0.07] dark:bg-white/[0.1] text-[11px]">
                  Enter
                </kbd>
              </div>
              <div className="flex items-center justify-between">
                <span>New line</span>
                <kbd className="px-1.5 py-0.5 rounded bg-black/[0.07] dark:bg-white/[0.1] text-[11px]">
                  Shift+Enter
                </kbd>
              </div>
              <div className="flex items-center justify-between">
                <span>Close panel</span>
                <kbd className="px-1.5 py-0.5 rounded bg-black/[0.07] dark:bg-white/[0.1] text-[11px]">
                  Esc
                </kbd>
              </div>
            </div>
          </div>

          <a
            href={`mailto:${APP_INFO.email}`}
            className="flex items-center justify-center gap-2 w-full py-2.5 rounded-2xl btn-primary text-sm font-semibold"
          >
            <Mail className="w-4 h-4" />
            <span>{APP_INFO.email}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
