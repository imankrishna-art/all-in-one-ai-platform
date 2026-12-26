import { useState } from 'react';
import {
  ArrowUpRight,
  Code2,
  Compass,
  GraduationCap,
  HelpCircle,
  Info,
  MessageSquare,
  Plus,
  Settings,
  Trash2,
  X,
} from 'lucide-react';
import { APP_INFO, COPY } from '../data/i18n';
import type { AppView, ChatSession, Language } from '../types';

interface SidebarProps {
  openMobile: boolean;
  onCloseMobile: () => void;
  chats: ChatSession[];
  activeChatId: string | null;
  activeView: AppView;
  language: Language;
  onNewChat: () => void;
  onSelectChat: (id: string) => void;
  onDeleteChat: (id: string) => void;
  onOpenAbout: () => void;
  onOpenSettings: () => void;
  onOpenHelp: () => void;
  onOpenChatHistory: () => void;
}

function ChatIcon({ icon }: { icon: ChatSession['icon'] }) {
  switch (icon) {
    case 'code':
      return <Code2 className="w-4 h-4 shrink-0" />;
    case 'travel':
      return <Compass className="w-4 h-4 shrink-0" />;
    case 'learn':
      return <GraduationCap className="w-4 h-4 shrink-0" />;
    default:
      return <MessageSquare className="w-4 h-4 shrink-0" />;
  }
}

export function Sidebar({
  openMobile,
  onCloseMobile,
  chats,
  activeChatId,
  activeView,
  language,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  onOpenAbout,
  onOpenSettings,
  onOpenHelp,
  onOpenChatHistory,
}: SidebarProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const t = COPY[language];

  const renderInner = () => (
    <div className="flex flex-col h-full p-3.5 text-zinc-900 dark:text-zinc-100">
      {/* Brand Header — exact uploaded logo mark */}
      <div className="flex items-center justify-between gap-2 px-1.5 pt-0.5 pb-3.5">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onCloseMobile();
          }}
          className="flex items-center gap-2.5 text-left min-w-0 group"
        >
          <img
            src="./logo-mark.png"
            alt="All in One AI Platform logo"
            className="w-10 h-10 rounded-full object-cover shadow-sm ring-1 ring-black/[0.08] dark:ring-white/[0.14] shrink-0 transition-transform duration-300 ease-spring group-hover:scale-105"
          />
          <div className="min-w-0 leading-tight">
            <div className="text-[14.5px] font-bold tracking-tight truncate">
              {APP_INFO.platformName}
            </div>
            <div className="text-[10.5px] tracking-[0.09em] uppercase text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
              {APP_INFO.organization}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl hover:bg-black/[0.06] dark:hover:bg-white/[0.08] transition"
          aria-label={t.close}
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Black New Chat CTA Button */}
      <button
        type="button"
        onClick={() => {
          onNewChat();
          onCloseMobile();
        }}
        className="btn-primary w-full flex items-center justify-center gap-2 h-11 rounded-2xl text-sm font-semibold mb-3.5"
      >
        <Plus className="w-4 h-4 stroke-[2.5]" />
        <span>{t.newChat}</span>
      </button>

      {/* Top Navigation Links */}
      <nav className="space-y-0.5 mb-3" aria-label="Sidebar navigation">
        <button
          type="button"
          onClick={() => {
            onOpenChatHistory();
            onCloseMobile();
          }}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13.5px] font-medium transition ${
            activeView === 'chat'
              ? 'bg-black/[0.06] dark:bg-white/[0.09] text-zinc-950 dark:text-white'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-black/[0.045] dark:hover:bg-white/[0.06]'
          }`}
        >
          <MessageSquare className="w-4 h-4 shrink-0" />
          <span className="truncate">{t.chatHistory}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenAbout();
            onCloseMobile();
          }}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13.5px] font-medium transition ${
            activeView === 'about'
              ? 'bg-black/[0.06] dark:bg-white/[0.09] text-zinc-950 dark:text-white'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-black/[0.045] dark:hover:bg-white/[0.06]'
          }`}
        >
          <Info className="w-4 h-4 shrink-0" />
          <span className="truncate">{t.about}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenSettings();
            onCloseMobile();
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13.5px] font-medium text-zinc-600 dark:text-zinc-400 hover:bg-black/[0.045] dark:hover:bg-white/[0.06] transition"
        >
          <Settings className="w-4 h-4 shrink-0" />
          <span className="truncate">{t.settings}</span>
        </button>
      </nav>

      {/* Recent Chats Section */}
      <div className="px-3 pt-1 pb-1.5 text-[10.5px] font-semibold tracking-[0.1em] uppercase text-zinc-400 dark:text-zinc-500">
        {t.recentChats}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto custom-scroll space-y-1 pr-0.5">
        {chats.length === 0 ? (
          <div className="px-3 py-6 text-center text-xs text-zinc-400 dark:text-zinc-500">
            {t.noChatsYet}
          </div>
        ) : (
          chats.map((chat) => {
            const isActive = activeView === 'chat' && chat.id === activeChatId;
            const confirming = confirmDeleteId === chat.id;
            return (
              <div
                key={chat.id}
                className={`group flex items-center gap-2 px-2.5 py-2 rounded-xl transition ${
                  isActive
                    ? 'bg-white dark:bg-zinc-800/90 shadow-sm ring-1 ring-black/[0.07] dark:ring-white/[0.1]'
                    : 'hover:bg-black/[0.045] dark:hover:bg-white/[0.06]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDeleteId(null);
                    onSelectChat(chat.id);
                    onCloseMobile();
                  }}
                  className="flex items-center gap-2.5 flex-1 min-w-0 text-left"
                >
                  <span
                    className={
                      isActive
                        ? 'text-zinc-950 dark:text-white'
                        : 'text-zinc-500 dark:text-zinc-400'
                    }
                  >
                    <ChatIcon icon={chat.icon} />
                  </span>
                  <span
                    className={`text-[13px] truncate ${
                      isActive
                        ? 'font-semibold text-zinc-950 dark:text-white'
                        : 'text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    {chat.title}
                  </span>
                </button>

                {confirming ? (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteChat(chat.id);
                        setConfirmDeleteId(null);
                      }}
                      className="px-1.5 py-0.5 rounded-md bg-red-600 text-white text-[10.5px] font-medium hover:bg-red-700 transition"
                    >
                      {t.delete}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="p-0.5 rounded-md hover:bg-black/[0.08] dark:hover:bg-white/[0.12] text-zinc-500"
                      aria-label={t.cancel}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(chat.id)}
                    className="opacity-70 lg:opacity-0 lg:group-hover:opacity-100 p-1 rounded-lg hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400 text-zinc-400 transition shrink-0"
                    title={t.delete}
                    aria-label={`${t.delete} ${chat.title}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Prominent Developer Card */}
      <button
        type="button"
        onClick={() => {
          onOpenAbout();
          onCloseMobile();
        }}
        className="mt-3 w-full text-left rounded-2xl glass-card glass-gloss p-3 transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.985]"
      >
        <div className="flex items-center gap-2.5">
          <img
            src="./logo-mark.png"
            alt="ANKAN BERA emblem"
            className="w-9 h-9 rounded-full object-cover ring-1 ring-black/[0.08] dark:ring-white/[0.12] shrink-0"
          />
          <div className="min-w-0 leading-snug">
            <div className="text-[10px] uppercase tracking-[0.09em] text-zinc-500 dark:text-zinc-400 font-semibold">
              {t.developedBy}
            </div>
            <div className="text-[13.5px] font-bold tracking-tight text-zinc-950 dark:text-white truncate">
              {APP_INFO.developer}
            </div>
            <div className="text-[11px] text-zinc-600 dark:text-zinc-300 truncate">
              {APP_INFO.organization}
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-zinc-400 ml-auto shrink-0" />
        </div>
        <div className="mt-1.5 pt-1.5 border-t border-black/[0.06] dark:border-white/[0.08] text-[10.5px] text-zinc-500 dark:text-zinc-400 truncate">
          Email: {APP_INFO.email}
        </div>
      </button>

      {/* Bottom Utility Row: Settings / Help / Get App */}
      <div className="mt-2.5 flex items-center justify-between gap-1.5 pt-2 border-t border-black/[0.07] dark:border-white/[0.08]">
        <button
          type="button"
          onClick={() => {
            onOpenHelp();
            onCloseMobile();
          }}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:bg-black/[0.05] dark:hover:bg-white/[0.07] transition"
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>{t.help}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenSettings();
            onCloseMobile();
          }}
          className="inline-flex items-center justify-center p-1.5 rounded-xl text-zinc-600 dark:text-zinc-400 hover:bg-black/[0.05] dark:hover:bg-white/[0.07] transition"
          title={t.settings}
          aria-label={t.settings}
        >
          <Settings className="w-3.5 h-3.5" />
        </button>

        <a
          href={APP_INFO.github}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold tracking-wide"
        >
          <span>{t.getApp}</span>
          <ArrowUpRight className="w-3 h-3" />
        </a>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Always-Visible Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-[276px] shrink-0 h-[100dvh] sticky top-0 glass-panel border-y-0 border-l-0 z-20">
        {renderInner()}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {openMobile && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/35 backdrop-blur-sm animate-backdrop"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-[84vw] max-w-[300px] h-full glass-strong border-y-0 border-l-0 shadow-2xl z-10 transition-transform duration-300 ease-spring">
            {renderInner()}
          </aside>
        </div>
      )}
    </>
  );
}
