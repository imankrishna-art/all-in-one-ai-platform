import { Home, LayoutGrid, MessageSquare, Settings } from 'lucide-react';
import { APP_INFO, COPY } from '../data/i18n';
import type { Language } from '../types';

export type MobileTab = 'home' | 'chat' | 'models' | 'settings';

interface MobileTabBarProps {
  activeTab: MobileTab;
  language: Language;
  onSelect: (tab: MobileTab) => void;
}

export function MobileTabBar({ activeTab, language, onSelect }: MobileTabBarProps) {
  const t = COPY[language];

  const tabs: Array<{ id: MobileTab; label: string; icon: typeof Home }> = [
    { id: 'home', label: t.mobileHome, icon: Home },
    { id: 'chat', label: t.mobileChat, icon: MessageSquare },
    { id: 'models', label: t.mobileModels, icon: LayoutGrid },
    { id: 'settings', label: t.mobileSettings, icon: Settings },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 glass-strong border-x-0 border-b-0 safe-pb shadow-[0_-6px_28px_rgba(15,23,42,0.06)] dark:shadow-[0_-8px_32px_rgba(0,0,0,0.45)]"
    >
      <div className="grid grid-cols-4 px-2 pt-1.5 pb-1 gap-1">
        {tabs.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              className={`flex flex-col items-center justify-center gap-0.5 h-[50px] rounded-2xl transition active:scale-95 ${
                active
                  ? 'bg-gradient-to-b from-indigo-500/[0.12] to-blue-500/[0.08] text-indigo-700 dark:from-indigo-400/20 dark:to-blue-400/15 dark:text-indigo-200'
                  : 'text-zinc-600 dark:text-zinc-400'
              }`}
            >
              <Icon className={`w-[20px] h-[20px] ${active ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} />
              <span className={`text-[11px] leading-tight whitespace-nowrap ${active ? 'font-bold' : 'font-medium'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Centered Developer Credit inside Bottom Dock — never clipped at 390px */}
      <div className="flex items-center justify-center gap-1.5 pb-1.5 pt-0.5 text-[11px] text-zinc-600 dark:text-zinc-400 border-t border-black/[0.05] dark:border-white/[0.06]">
        <img
          src="./logo-mark.png"
          alt="ANKAN BERA"
          className="w-4 h-4 rounded-full object-cover ring-1 ring-black/[0.06] shrink-0"
        />
        <span className="whitespace-nowrap">
          {t.developedBy}{' '}
          <strong className="tracking-[0.06em] font-bold text-zinc-900 dark:text-zinc-100">
            {APP_INFO.developer}
          </strong>
        </span>
      </div>
    </nav>
  );
}
