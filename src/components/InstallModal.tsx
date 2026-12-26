import { ArrowUpRight, CheckCircle2, Download, Share, Smartphone, WifiOff, X, Zap } from 'lucide-react';
import { APP_INFO, COPY } from '../data/i18n';
import type { Language } from '../types';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface InstallModalProps {
  open: boolean;
  language: Language;
  installPrompt: BeforeInstallPromptEvent | null;
  isStandalone: boolean;
  onInstall: () => void;
  onClose: () => void;
}

export function InstallModal({
  open,
  language,
  installPrompt,
  isStandalone,
  onInstall,
  onClose,
}: InstallModalProps) {
  if (!open) return null;
  const t = COPY[language];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px] animate-backdrop"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.installTitle}
        className="relative z-10 w-full sm:max-w-sm bg-white dark:bg-[#141417] border border-zinc-200 dark:border-zinc-800 rounded-t-2xl sm:rounded-2xl shadow-2xl p-5 animate-sheet-up sm:animate-modal-in safe-pb"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="./icon-192.png"
              alt={APP_INFO.platformName}
              className="w-12 h-12 rounded-xl border border-zinc-200 dark:border-zinc-700 shadow-sm shrink-0"
            />
            <div>
              <h2 className="text-[15px] font-semibold leading-tight text-zinc-950 dark:text-white">
                {APP_INFO.platformName}
              </h2>
              <p className="text-[11.5px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                PWA App · v{APP_INFO.version} · {APP_INFO.organization}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            aria-label={t.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-[12.5px] text-zinc-600 dark:text-zinc-400 leading-relaxed mt-3">
          {t.installSubtitle}
        </p>

        <div className="grid grid-cols-3 gap-2 my-3.5 text-center">
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 py-2 px-1">
            <Zap className="w-3.5 h-3.5 mx-auto text-zinc-800 dark:text-zinc-200" />
            <div className="text-[10.5px] font-medium mt-1">Fast Shell</div>
          </div>
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 py-2 px-1">
            <WifiOff className="w-3.5 h-3.5 mx-auto text-zinc-800 dark:text-zinc-200" />
            <div className="text-[10.5px] font-medium mt-1">Offline UI</div>
          </div>
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 py-2 px-1">
            <Smartphone className="w-3.5 h-3.5 mx-auto text-zinc-800 dark:text-zinc-200" />
            <div className="text-[10.5px] font-medium mt-1">Full Screen</div>
          </div>
        </div>

        {isStandalone ? (
          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 px-3 py-2.5 text-[12.5px] text-emerald-700 dark:text-emerald-300 font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{t.installedAlready}</span>
          </div>
        ) : installPrompt ? (
          <button
            type="button"
            onClick={onInstall}
            className="btn-primary w-full h-9 rounded-xl text-[13px] font-semibold inline-flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>{t.installNow}</span>
          </button>
        ) : (
          <div className="rounded-xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-3 text-[11.5px] text-zinc-600 dark:text-zinc-300 space-y-1.5">
            <div className="font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
              <Share className="w-3.5 h-3.5" />
              <span>{language === 'bn' ? 'কীভাবে ইনস্টল করবেন:' : 'How to Install:'}</span>
            </div>
            <p className="leading-snug">
              {language === 'bn'
                ? 'Chrome / Edge মেনু (⋮) → "Install app" অথবা "Add to Home screen" ট্যাপ করুন।'
                : 'Chrome / Edge menu (⋮) → tap "Install app" or "Add to Home screen".'}
            </p>
            <p className="leading-snug text-zinc-500 dark:text-zinc-400">{t.iosInstallHint}</p>
          </div>
        )}

        <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-[11.5px]">
          <span className="text-zinc-500 dark:text-zinc-400">
            {APP_INFO.developer} · {APP_INFO.organization}
          </span>
          <a
            href={APP_INFO.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-zinc-900 dark:text-zinc-100 hover:underline"
          >
            <span>{t.openGithub}</span>
            <ArrowUpRight className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
