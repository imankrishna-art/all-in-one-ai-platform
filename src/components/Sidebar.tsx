import { useState } from 'react';
import {
  Code2,
  Compass,
  Download,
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
  onOpenInstall: () => void;
  onOpenChatHistory: () => void;
}

function ChatIcon({ icon }: { icon: ChatSession['icon'] }) {
  switch (icon) {
    case 'code':
      return <Code2 className="w-3.5 h-3.5 shrink-0" />;
    case 'travel':
      return <Compass className="w-3.5 h-3.5 shrink-0" />;
    case 'learn':
      return <GraduationCap className="w-3.5 h-3.5 shrink-0" />;
    default:
      return <MessageSquare className="w-3.5 h-3.5 shrink-0" />;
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
  onOpenInstall,
  onOpenChatHistory,
}: SidebarProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const t = COPY[language];

  const renderInner = () => (
    <div className="flex flex-col h-full p-2.5 text-zinc-900 dark:text-zinc-100">
      {/* Compact Brand Header */}
      <div className="flex items-center justify-between gap-2 px-1.5 pt-0.5 pb-2.5">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onCloseMobile();
          }}
          className="flex items-center gap-2 text-left min-w-0"
        >
          <img
            src="./logo-mark.png"
            alt={APP_INFO.platformName}
            className="w-7 h-7 rounded-full object-cover border border-zinc-200 dark:border-zinc-700 shrink-0"
          />
          <div className="min-w-0 leading-tight">
            <div className="text-[13px] font-semibold tracking-tight truncate">
              {APP_INFO.shortName}
            </div>
            <div className="text-[9.5px] uppercase tracking-[0.08em] text-zinc-500 dark:text-zinc-400 truncate">
              {APP_INFO.organization}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden inline-flex items-center justify-center w-7 h-7 rounded-lg hover:bg-zinc-200/70 dark:hover:bg-zinc-800"
          aria-label={t.close}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Compact Black New Chat Button */}
      <button
        type="button"
        onClick={() => {
          onNewChat();
          onCloseMobile();
        }}
        className="btn-primary w-full flex items-center justify-center gap-1.5 h-9 rounded-lg text-[12.5px] font-medium mb-2.5"
      >
        <Plus className="w-3.5 h-3.5 stroke-[2.4]" />
        <span>{t.newChat}</span>
      </button>

      {/* Primary Nav */}
      <nav className="space-y-0.5 mb-2" aria-label="Sidebar navigation">
        <button
          type="button"
          onClick={() => {
            onOpenChatHistory();
            onCloseMobile();
          }}
          className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[12.5px] font-medium transition ${
            activeView === 'chat'
              ? 'bg-zinc-200/75 dark:bg-zinc-800 text-zinc-950 dark:text-white'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/60'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{t.chatHistory}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenAbout();
            onCloseMobile();
          }}
          className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[12.5px] font-medium transition ${
            activeView === 'about'
              ? 'bg-zinc-200/75 dark:bg-zinc-800 text-zinc-950 dark:text-white'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/60'
          }`}
        >
          <Info className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{t.about}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenSettings();
            onCloseMobile();
          }}
          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[12.5px] font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/50 dark:hover:bg-zinc-800/60 transition"
        >
          <Settings className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{t.settings}</span>
        </button>
      </nav>

      {/* Recent Chats Label */}
      <div className="px-2.5 pt-1 pb-1 text-[10px] font-semibold tracking-[0.07em] uppercase text-zinc-400 dark:text-zinc-500">
        {t.recentChats}
      </div>

      {/* Chats List */}
      <div className="flex-1 min-h-0 overflow-y-auto custom-scroll space-y-0.5 pr-0.5">
        {chats.length === 0 ? (
          <div className="px-2.5 py-4 text-center text-[11.5px] text-zinc-400">{t.noChatsYet}</div>
        ) : (
          chats.map((chat) => {
            const isActive = activeView === 'chat' && chat.id === activeChatId;
            const confirming = confirmDeleteId === chat.id;
            return (
              <div
                key={chat.id}
                className={`group flex items-center gap-1.5 px-2 py-1.5 rounded-lg transition ${
                  isActive
                    ? 'bg-white dark:bg-zinc-800 border border-zinc-200/90 dark:border-zinc-700'
                    : 'hover:bg-zinc-200/50 dark:hover:bg-zinc-800/55 border border-transparent'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDeleteId(null);
                    onSelectChat(chat.id);
                    onCloseMobile();
                  }}
                  className="flex items-center gap-2 flex-1 min-w-0 text-left"
                >
                  <span className={isActive ? 'text-zinc-950 dark:text-white' : 'text-zinc-500'}>
                    <ChatIcon icon={chat.icon} />
                  </span>
                  <span
                    className={`text-[12.5px] truncate ${
                      isActive ? 'font-medium text-zinc-950 dark:text-white' : 'text-zinc-700 dark:text-zinc-300'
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
                      className="px-1.5 py-0.5 rounded bg-red-600 text-white text-[10px] font-medium"
                    >
                      {t.delete}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="p-0.5 text-zinc-500"
                      aria-label={t.cancel}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(chat.id)}
                    className="opacity-70 lg:opacity-0 lg:group-hover:opacity-100 p-0.5 rounded hover:text-red-600 text-zinc-400 shrink-0"
                    title={t.delete}
                    aria-label={`${t.delete} ${chat.title}`}
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Compact Developer Card */}
      <button
        type="button"
        onClick={() => {
          onOpenAbout();
          onCloseMobile();
        }}
        className="mt-2 w-full text-left rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-2.5 hover:border-zinc-300 dark:hover:border-zinc-700 transition"
      >
        <div className="flex items-center gap-2">
          <img
            src="./logo-mark.png"
            alt={APP_INFO.developer}
            className="w-7 h-7 rounded-full object-cover border border-zinc-200 dark:border-zinc-700 shrink-0"
          />
          <div className="min-w-0 leading-tight">
            <div className="text-[9.5px] uppercase tracking-[0.06em] text-zinc-500 dark:text-zinc-400 font-medium">
              {t.developedBy}
            </div>
            <div className="text-[12px] font-semibold text-zinc-950 dark:text-white truncate">
              {APP_INFO.developer}
            </div>
            <div className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
              {APP_INFO.organization}
            </div>
          </div>
        </div>
        <div className="mt-1.5 pt-1 border-t border-zinc-100 dark:border-zinc-800 text-[10px] text-zinc-500 truncate">
          {APP_INFO.email}
        </div>
      </button>

      {/* Bottom Row: Help / Settings / Get App (PWA) */}
      <div className="mt-2 flex items-center justify-between gap-1 pt-2 border-t border-zinc-200/80 dark:border-zinc-800">
        <button
          type="button"
          onClick={() => {
            onOpenHelp();
            onCloseMobile();
          }}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11.5px] text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800"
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
          className="p-1.5 rounded-lg text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800"
          title={t.settings}
          aria-label={t.settings}
        >
          <Settings className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={() => {
            onOpenInstall();
            onCloseMobile();
          }}
          className="btn-primary inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10.5px] font-semibold"
        >
          <Download className="w-3 h-3" />
          <span>{t.getApp}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:flex lg:flex-col w-[248px] shrink-0 h-[100dvh] sidebar-surface border-r z-20">
        {renderInner()}
      </aside>

      {openMobile && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/35 backdrop-blur-[2px] animate-backdrop"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-[80vw] max-w-[276px] h-full sidebar-surface border-r shadow-2xl z-10">
            {renderInner()}
          </aside>
        </div>
      )}
    </>
  );
}
