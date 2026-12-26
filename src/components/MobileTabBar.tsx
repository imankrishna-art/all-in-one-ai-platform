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

  // Placed in normal flex flow (shrink-0) so it can NEVER overlap the composer on any mobile screen!
  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden shrink-0 z-30 bg-white dark:bg-[#141418] border-t border-zinc-200 dark:border-zinc-800 safe-pb"
    >
      <div className="grid grid-cols-4 px-1.5 pt-1 pb-0.5">
        {tabs.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              className={`flex flex-col items-center justify-center gap-0.5 h-[44px] rounded-xl transition active:scale-95 ${
                active
                  ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-950 dark:text-white'
                  : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              <Icon className={`w-[18px] h-[18px] ${active ? 'stroke-[2.2]' : 'stroke-[1.75]'}`} />
              <span className={`text-[10px] leading-none whitespace-nowrap ${active ? 'font-semibold' : 'font-medium'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-center gap-1 pb-1 text-[9.5px] text-zinc-500 dark:text-zinc-400">
        <img
          src="./logo-mark.png"
          alt={APP_INFO.developer}
          className="w-3.5 h-3.5 rounded-full object-cover shrink-0"
        />
        <span className="whitespace-nowrap">
          {t.developedBy} <strong className="text-zinc-800 dark:text-zinc-200">{APP_INFO.developer}</strong>
        </span>
      </div>
    </nav>
  );
}
