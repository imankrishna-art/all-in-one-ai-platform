import { useMemo, useState } from 'react';
import { Code2, Compass, GraduationCap, MessageSquare, Search, X } from 'lucide-react';
import { COPY } from '../data/i18n';
import type { ChatSession, Language } from '../types';

interface SearchModalProps {
  open: boolean;
  chats: ChatSession[];
  language: Language;
  onClose: () => void;
  onSelectChat: (id: string) => void;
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

export function SearchModal({ open, chats, language, onClose, onSelectChat }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const t = COPY[language];

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return chats;
    return chats.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.messages.some((m) => m.content.toLowerCase().includes(q)),
    );
  }, [chats, query]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4">
      <div
        className="fixed inset-0 bg-black/35 backdrop-blur-sm animate-backdrop"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.searchChats}
        className="relative z-10 w-full max-w-lg glass-strong glass-gloss rounded-[24px] shadow-2xl animate-modal-in overflow-hidden"
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-black/[0.07] dark:border-white/[0.08]">
          <Search className="w-4 h-4 text-zinc-400 shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchChats}
            className="flex-1 bg-transparent text-sm focus:outline-none placeholder:text-zinc-400"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-black/[0.06] dark:hover:bg-white/[0.08]"
            aria-label={t.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto custom-scroll p-2.5 space-y-1">
          {results.length === 0 ? (
            <div className="py-10 text-center text-sm text-zinc-500">{t.noChatsYet}</div>
          ) : (
            results.map((chat) => {
              const snippet = chat.messages.find((m) => m.role === 'user')?.content ?? '';
              return (
                <button
                  key={chat.id}
                  type="button"
                  onClick={() => {
                    onSelectChat(chat.id);
                    onClose();
                    setQuery('');
                  }}
                  className="w-full text-left flex items-start gap-3 px-3 py-2.5 rounded-xl hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition"
                >
                  <span className="mt-0.5 text-zinc-500 dark:text-zinc-400">
                    <ChatIcon icon={chat.icon} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold truncate">{chat.title}</div>
                    {snippet && (
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                        {snippet}
                      </div>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
