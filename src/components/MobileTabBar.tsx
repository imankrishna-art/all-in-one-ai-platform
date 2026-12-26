import { Cpu, Home, MessageSquare, Settings } from 'lucide-react';
import { COPY } from '../data/i18n';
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
    { id: 'models', label: t.mobileModels, icon: Cpu },
    { id: 'settings', label: t.mobileSettings, icon: Settings },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 glass-strong border-x-0 border-b-0 safe-pb"
    >
      <div className="grid grid-cols-4 h-[62px] px-1.5">
        {tabs.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              className={`flex flex-col items-center justify-center gap-1 rounded-2xl my-1 transition active:scale-95 ${
                active
                  ? 'text-zinc-950 dark:text-white bg-black/[0.06] dark:bg-white/[0.1]'
                  : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'stroke-[2.3]' : 'stroke-[1.9]'}`} />
              <span className={`text-[11px] leading-none ${active ? 'font-bold' : 'font-medium'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
