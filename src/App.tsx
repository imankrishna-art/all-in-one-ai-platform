import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Brain,
  Check,
  ChevronDown,
  Code2,
  Copy,
  KeyRound,
  Lightbulb,
  Menu,
  Mic,
  MicOff,
  MoreHorizontal,
  Palette,
  Plus,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  Square,
  ThumbsDown,
  ThumbsUp,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AboutView } from './components/AboutView';
import { HelpModal } from './components/HelpModal';
import { MarkdownRenderer } from './components/MarkdownRenderer';
import { MobileTabBar, type MobileTab } from './components/MobileTabBar';
import { ModelSheet } from './components/ModelSheet';
import { OnboardingFlow } from './components/OnboardingFlow';
import { ProviderLogo } from './components/ProviderLogo';
import { SearchModal } from './components/SearchModal';
import { SettingsModal } from './components/SettingsModal';
import { Sidebar } from './components/Sidebar';
import { APP_INFO, COPY } from './data/i18n';
import { FALLBACK_MODELS, PROVIDERS } from './data/providers';
import { createSeedChats } from './data/seedChats';
import { fetchFreeModels, sendChatCompletion } from './services/aiService';
import { storage } from './services/storage';
import type {
  AIModel,
  AppSettings,
  AppView,
  ChatMessage,
  ChatSession,
  ProviderId,
  UserProfile,
} from './types';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
  resultIndex: number;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function getInitials(name?: string): string {
  if (!name?.trim()) return 'AB';
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(() => storage.getUser());
  const [onboardingDone, setOnboardingDone] = useState<boolean>(() => storage.isOnboardingDone());
  const [settings, setSettings] = useState<AppSettings>(() => storage.getSettings());
  const [apiKeys, setApiKeys] = useState<Partial<Record<ProviderId, string>>>(() =>
    storage.getApiKeys(),
  );
  const [selectedModelIds, setSelectedModelIds] = useState<Partial<Record<ProviderId, string>>>(
    () => storage.getSelectedModels(),
  );

  const [chats, setChats] = useState<ChatSession[]>(() => {
    const stored = storage.getChats();
    if (stored === null) {
      const seeded = createSeedChats();
      storage.setChats(seeded);
      return seeded;
    }
    return stored;
  });

  const [activeChatId, setActiveChatId] = useState<string | null>(() => {
    const savedId = storage.getActiveChatId();
    return savedId;
  });

  const [activeView, setActiveView] = useState<AppView>('chat');
  const [sidebarMobileOpen, setSidebarMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [modelSheetOpen, setModelSheetOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const [modelsByProvider, setModelsByProvider] = useState<Partial<Record<ProviderId, AIModel[]>>>(
    {},
  );
  const [modelSourceByProvider, setModelSourceByProvider] = useState<
    Partial<Record<ProviderId, 'live' | 'fallback'>>
  >({});
  const [modelNoticeByProvider, setModelNoticeByProvider] = useState<
    Partial<Record<ProviderId, string | undefined>>
  >({});
  const [modelsLoading, setModelsLoading] = useState(false);

  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);

  const [isListening, setIsListening] = useState(false);
  const [voiceToast, setVoiceToast] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const prevChatIdRef = useRef<string | null>(null);
  const prevMsgCountRef = useRef<number>(0);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const t = COPY[settings.language];
  const provider = settings.provider;
  const currentApiKey = apiKeys[provider] ?? '';

  // Sync theme, font size, and language attributes to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', settings.theme === 'dark');
    root.dataset.fontSize = settings.fontSize;
    root.dataset.lang = settings.language;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', settings.theme === 'dark' ? '#0B0B0C' : '#F8F8F8');
    }
    storage.setSettings(settings);
  }, [settings]);

  useEffect(() => {
    storage.setChats(chats);
  }, [chats]);

  useEffect(() => {
    storage.setActiveChatId(activeChatId);
  }, [activeChatId]);

  // Global keyboard shortcuts (Ctrl+K / Escape)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setSettingsOpen(false);
        setModelSheetOpen(false);
        setHelpOpen(false);
        setSidebarMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Load free models for active provider
  const loadModels = useCallback(
    async (targetProvider: ProviderId, force = false) => {
      if (!force && modelsByProvider[targetProvider]?.length) return;
      setModelsLoading(true);
      const result = await fetchFreeModels(
        targetProvider,
        apiKeys[targetProvider],
        settings.language,
      );
      setModelsByProvider((prev) => ({ ...prev, [targetProvider]: result.models }));
      setModelSourceByProvider((prev) => ({ ...prev, [targetProvider]: result.source }));
      setModelNoticeByProvider((prev) => ({ ...prev, [targetProvider]: result.notice }));
      setModelsLoading(false);

      // Ensure selected model exists for this provider
      setSelectedModelIds((prev) => {
        if (prev[targetProvider]) return prev;
        const firstId = result.models[0]?.id ?? FALLBACK_MODELS[targetProvider][0].id;
        storage.setSelectedModel(targetProvider, firstId);
        return { ...prev, [targetProvider]: firstId };
      });
    },
    [apiKeys, modelsByProvider, settings.language],
  );

  useEffect(() => {
    if (onboardingDone && user) {
      void loadModels(provider);
    }
  }, [onboardingDone, user, provider, loadModels]);

  const activeModels = modelsByProvider[provider] ?? FALLBACK_MODELS[provider];
  const activeModelId = selectedModelIds[provider] ?? activeModels[0]?.id ?? '';
  const activeModel = useMemo(
    () => activeModels.find((m) => m.id === activeModelId) ?? activeModels[0],
    [activeModels, activeModelId],
  );

  const activeChat = useMemo(
    () => chats.find((c) => c.id === activeChatId) ?? null,
    [chats, activeChatId],
  );

  // Scroll to top when opening a saved chat; scroll to bottom only when new messages arrive
  useEffect(() => {
    const count = activeChat?.messages.length ?? 0;
    const chatChanged = prevChatIdRef.current !== activeChatId;
    if (chatChanged) {
      prevChatIdRef.current = activeChatId;
      prevMsgCountRef.current = count;
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
      }
      return;
    }
    if (count > prevMsgCountRef.current || isGenerating) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
    prevMsgCountRef.current = count;
  }, [activeChatId, activeChat?.messages.length, isGenerating]);

  // Auto-resize composer textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [input]);

  const updateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleSaveApiKey = (p: ProviderId, key: string) => {
    storage.setApiKey(p, key);
    setApiKeys(storage.getApiKeys());
  };

  const handleClearApiKey = (p: ProviderId) => {
    storage.clearApiKey(p);
    setApiKeys(storage.getApiKeys());
  };

  const handleSelectModel = (model: AIModel) => {
    storage.setSelectedModel(model.provider, model.id);
    setSelectedModelIds((prev) => ({ ...prev, [model.provider]: model.id }));
    if (model.provider !== provider) {
      updateSettings({ provider: model.provider });
    }
  };

  const handleNewChat = () => {
    abortRef.current?.abort();
    setIsGenerating(false);
    setActiveChatId(null);
    setActiveView('chat');
    setInput('');
    setTimeout(() => textareaRef.current?.focus(), 60);
  };

  const handleSelectChat = (id: string) => {
    setActiveChatId(id);
    setActiveView('chat');
  };

  const handleDeleteChat = (id: string) => {
    setChats((prev) => prev.filter((c) => c.id !== id));
    if (activeChatId === id) {
      setActiveChatId(null);
    }
  };

  const handleClearAllChats = () => {
    abortRef.current?.abort();
    setIsGenerating(false);
    setChats([]);
    setActiveChatId(null);
  };

  const handleLogout = () => {
    abortRef.current?.abort();
    storage.setOnboardingDone(false);
    setOnboardingDone(false);
    setSettingsOpen(false);
  };

  const handleOnboardingComplete = (payload: {
    user: UserProfile;
    provider: ProviderId;
    apiKey: string;
  }) => {
    storage.setUser(payload.user);
    setUser(payload.user);
    if (payload.apiKey) {
      storage.setApiKey(payload.provider, payload.apiKey);
      setApiKeys(storage.getApiKeys());
    }
    updateSettings({ provider: payload.provider });
    storage.setOnboardingDone(true);
    setOnboardingDone(true);
    // Open the first sample chat only if no active chat chosen yet? Better: land on clean Home greeting so hero + quick cards shine!
    setActiveChatId(null);
    setActiveView('chat');
  };

  const stopGeneration = () => {
    abortRef.current?.abort();
    setIsGenerating(false);
  };

  const triggerSend = async (overrideText?: string, regenerateFromChatId?: string) => {
    const promptText = (overrideText ?? input).trim();
    if (!promptText && !regenerateFromChatId) return;
    if (isGenerating) return;

    setActiveView('chat');
    const nowIso = new Date().toISOString();

    let targetChatId = regenerateFromChatId ?? activeChatId;
    let baseMessages: ChatMessage[] = [];

    if (!targetChatId) {
      const newId = makeId('chat');
      const shortTitle =
        promptText.length > 34 ? `${promptText.slice(0, 34).trim()}...` : promptText;
      const newChat: ChatSession = {
        id: newId,
        title: shortTitle,
        icon: /code|html|python|react|js|css|কোড/i.test(promptText)
          ? 'code'
          : /travel|trip|tour|ভ্রমণ/i.test(promptText)
            ? 'travel'
            : /learn|roadmap|study|শেখা/i.test(promptText)
              ? 'learn'
              : 'chat',
        createdAt: nowIso,
        updatedAt: nowIso,
        messages: [],
      };
      setChats((prev) => [newChat, ...prev]);
      setActiveChatId(newId);
      targetChatId = newId;
      baseMessages = [];
    } else {
      const found = chats.find((c) => c.id === targetChatId);
      baseMessages = found ? [...found.messages] : [];
    }

    if (!regenerateFromChatId) {
      const userMsg: ChatMessage = {
        id: makeId('msg-u'),
        role: 'user',
        content: promptText,
        timestamp: nowIso,
      };
      baseMessages = [...baseMessages, userMsg];
      setInput('');
      setChats((prev) =>
        prev.map((c) =>
          c.id === targetChatId
            ? { ...c, updatedAt: nowIso, messages: baseMessages }
            : c,
        ),
      );
    }

    // If API key is missing, show a clean inline setup card instead of faking an AI response
    if (!currentApiKey.trim()) {
      const missingMsg: ChatMessage = {
        id: makeId('msg-err'),
        role: 'error',
        content: `${t.missingKeyPromptTitle}\n\n${t.missingKeyPromptBody} (${PROVIDERS[provider].name})`,
        timestamp: new Date().toISOString(),
        provider,
      };
      setChats((prev) =>
        prev.map((c) =>
          c.id === targetChatId
            ? { ...c, updatedAt: missingMsg.timestamp, messages: [...baseMessages, missingMsg] }
            : c,
        ),
      );
      return;
    }

    const assistantMsgId = makeId('msg-a');
    const placeholderMsg: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
      modelName: activeModel?.name ?? activeModelId,
      provider,
    };

    setChats((prev) =>
      prev.map((c) =>
        c.id === targetChatId
          ? { ...c, messages: [...baseMessages, placeholderMsg] }
          : c,
      ),
    );

    setIsGenerating(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await sendChatCompletion({
        provider,
        apiKey: currentApiKey,
        modelId: activeModelId,
        history: baseMessages,
        deepThink: settings.deepThink,
        language: settings.language,
        signal: controller.signal,
        onToken: (accumulated) => {
          setChats((prev) =>
            prev.map((c) =>
              c.id === targetChatId
                ? {
                    ...c,
                    updatedAt: new Date().toISOString(),
                    messages: c.messages.map((m) =>
                      m.id === assistantMsgId ? { ...m, content: accumulated } : m,
                    ),
                  }
                : c,
            ),
          );
        },
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        // User stopped streaming; keep partial reply if any
        setChats((prev) =>
          prev.map((c) =>
            c.id === targetChatId
              ? {
                  ...c,
                  messages: c.messages.filter(
                    (m) => !(m.id === assistantMsgId && !m.content.trim()),
                  ),
                }
              : c,
          ),
        );
      } else {
        const message = err instanceof Error ? err.message : t.errors.unknown;
        setChats((prev) =>
          prev.map((c) =>
            c.id === targetChatId
              ? {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === assistantMsgId
                      ? { ...m, role: 'error', content: message }
                      : m,
                  ),
                }
              : c,
          ),
        );
      }
    } finally {
      setIsGenerating(false);
      abortRef.current = null;
    }
  };

  const handleRegenerate = (msgIndex: number) => {
    if (!activeChat || isGenerating) return;
    const prevUser = [...activeChat.messages.slice(0, msgIndex)]
      .reverse()
      .find((m) => m.role === 'user');
    if (!prevUser) return;
    const trimmedHistory = activeChat.messages.slice(0, msgIndex);
    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChat.id ? { ...c, messages: trimmedHistory } : c,
      ),
    );
    setTimeout(() => {
      void triggerSend(prevUser.content, activeChat.id);
    }, 10);
  };

  const handleCopyMessage = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedMsgId(id);
    setTimeout(() => setCopiedMsgId(null), 1600);
  };

  const handleFeedback = (msgId: string, value: 'up' | 'down') => {
    if (!activeChat) return;
    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChat.id
          ? {
              ...c,
              messages: c.messages.map((m) =>
                m.id === msgId ? { ...m, feedback: m.feedback === value ? null : value } : m,
              ),
            }
          : c,
      ),
    );
  };

  const handleReadAloud = (msgId: string, content: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speakingMsgId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      return;
    }
    window.speechSynthesis.cancel();
    // Strip markdown fences for cleaner spoken audio
    const plain = content
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/[#*_`>|]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const utter = new SpeechSynthesisUtterance(plain);
    utter.lang = settings.language === 'bn' ? 'bn-IN' : 'en-US';
    utter.onend = () => setSpeakingMsgId(null);
    utter.onerror = () => setSpeakingMsgId(null);
    setSpeakingMsgId(msgId);
    window.speechSynthesis.speak(utter);
  };

  const toggleVoiceInput = () => {
    const sw = window as SpeechWindow;
    const SR = sw.SpeechRecognition || sw.webkitSpeechRecognition;

    if (!SR) {
      setVoiceToast(t.voiceUnsupported);
      setTimeout(() => setVoiceToast(null), 3200);
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    try {
      const rec = new SR();
      rec.lang = settings.language === 'bn' ? 'bn-IN' : 'en-US';
      rec.continuous = false;
      rec.interimResults = true;

      const seedText = input.trim();

      rec.onresult = (event) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i += 1) {
          transcript += event.results[i][0].transcript;
        }
        setInput(seedText ? `${seedText} ${transcript}` : transcript);
      };

      rec.onerror = () => {
        setIsListening(false);
        setVoiceToast(t.voiceError);
        setTimeout(() => setVoiceToast(null), 3000);
      };

      rec.onend = () => {
        setIsListening(false);
        recognitionRef.current = null;
      };

      recognitionRef.current = rec;
      rec.start();
      setIsListening(true);
    } catch {
      setIsListening(false);
      setVoiceToast(t.voiceError);
      setTimeout(() => setVoiceToast(null), 3000);
    }
  };

  const handleMobileTab = (tab: MobileTab) => {
    if (tab === 'home') {
      handleNewChat();
    } else if (tab === 'chat') {
      setActiveView('chat');
      if (!activeChatId && chats.length > 0) {
        setActiveChatId(chats[0].id);
      }
      setTimeout(() => textareaRef.current?.focus(), 60);
    } else if (tab === 'models') {
      setModelSheetOpen(true);
      void loadModels(provider);
    } else if (tab === 'settings') {
      setSettingsOpen(true);
    }
  };

  const activeMobileTab: MobileTab = settingsOpen
    ? 'settings'
    : modelSheetOpen
      ? 'models'
      : activeView === 'chat' && !activeChatId
        ? 'home'
        : 'chat';

  // Render Onboarding Flow (Login -> Provider -> API Key)
  if (!onboardingDone || !user) {
    return (
      <OnboardingFlow
        initialUser={user}
        initialProvider={provider}
        initialKeys={apiKeys}
        language={settings.language}
        onChangeLanguage={(lang) => updateSettings({ language: lang })}
        onComplete={handleOnboardingComplete}
      />
    );
  }

  const quickCards = [
    {
      title: t.quickCards.createTitle,
      sub: t.quickCards.createSub,
      prompt: t.quickCards.createPrompt,
      icon: Lightbulb,
      badgeClass: 'from-blue-500 to-indigo-600 shadow-blue-500/25',
    },
    {
      title: t.quickCards.codeTitle,
      sub: t.quickCards.codeSub,
      prompt: t.quickCards.codePrompt,
      icon: Code2,
      badgeClass: 'from-pink-500 to-rose-500 shadow-pink-500/25',
    },
    {
      title: t.quickCards.designTitle,
      sub: t.quickCards.designSub,
      prompt: t.quickCards.designPrompt,
      icon: Palette,
      badgeClass: 'from-cyan-400 to-sky-500 shadow-sky-500/25',
    },
    {
      title: t.quickCards.analyzeTitle,
      sub: t.quickCards.analyzeSub,
      prompt: t.quickCards.analyzePrompt,
      icon: BarChart3,
      badgeClass: 'from-violet-500 to-purple-600 shadow-violet-500/25',
    },
  ];

  const userInitials = getInitials(user.name);
  const pillLabel = `${APP_INFO.modelPillBrand} • ${t.freeModels}`;

  return (
    <div className="h-[100dvh] overflow-hidden app-backdrop flex text-zinc-900 dark:text-zinc-100">
      {/* Left Sidebar (Fixed on Desktop, Slide Drawer on Mobile) */}
      <Sidebar
        openMobile={sidebarMobileOpen}
        onCloseMobile={() => setSidebarMobileOpen(false)}
        chats={chats}
        activeChatId={activeChatId}
        activeView={activeView}
        language={settings.language}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        onDeleteChat={handleDeleteChat}
        onOpenAbout={() => setActiveView('about')}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenHelp={() => setHelpOpen(true)}
        onOpenChatHistory={() => {
          setActiveView('chat');
          if (!activeChatId && chats[0]) setActiveChatId(chats[0].id);
        }}
      />

      {/* Right Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Top Bar */}
        <header className="shrink-0 z-30 h-[62px] glass-panel border-x-0 border-t-0 px-3 sm:px-5 flex items-center justify-between gap-2">
          {/* Left: Mobile Hamburger + Stacked Brand / Desktop Search Pill */}
          <div className="flex items-center gap-2.5 min-w-0 flex-auto lg:flex-1">
            <button
              type="button"
              onClick={() => setSidebarMobileOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white/85 dark:bg-zinc-900/80 border border-black/[0.07] dark:border-white/[0.1] shadow-sm hover:bg-white transition shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-[18px] h-[18px]" />
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden lg:inline-flex items-center gap-2.5 h-9 px-3.5 rounded-full bg-white/80 dark:bg-zinc-900/70 border border-black/[0.08] dark:border-white/[0.1] hover:bg-white dark:hover:bg-zinc-800 text-xs text-zinc-500 dark:text-zinc-400 transition w-56 justify-between"
            >
              <span className="inline-flex items-center gap-2 truncate">
                <Search className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{t.searchChats}</span>
              </span>
              <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-black/[0.05] dark:bg-white/[0.08] text-zinc-500 dark:text-zinc-400 shrink-0">
                Ctrl K
              </kbd>
            </button>

            {/* Mobile Logo + 2-Line Stacked Brand Title (matches reference!) */}
            <button
              type="button"
              onClick={handleNewChat}
              className="lg:hidden flex items-center gap-2 min-w-0 text-left"
            >
              <img
                src="./logo-mark.png"
                alt="All in One AI Platform"
                className="w-8 h-8 rounded-full object-cover ring-1 ring-black/[0.08] dark:ring-white/[0.12] shrink-0"
              />
              <div className="leading-[1.08] min-w-0">
                <div className="text-[15px] font-bold tracking-tight text-zinc-950 dark:text-white whitespace-nowrap">
                  All in One
                </div>
                <div className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                  AI Platform
                </div>
              </div>
            </button>
          </div>

          {/* Center Title (Desktop) */}
          <div className="hidden lg:flex items-center justify-center gap-2 shrink-0">
            <img
              src="./logo-mark.png"
              alt="All in One AI Platform logo"
              className="w-6 h-6 rounded-full object-cover ring-1 ring-black/[0.08] dark:ring-white/[0.12]"
            />
            <span className="text-[15px] font-bold tracking-tight">
              {APP_INFO.platformName}
            </span>
          </div>

          {/* Right: Black GET APP pill + Avatar */}
          <div className="flex items-center justify-end gap-2 shrink-0 lg:flex-1">
            <a
              href={APP_INFO.github}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary inline-flex items-center gap-1 h-8 sm:h-9 px-3 sm:px-3.5 rounded-full text-[11px] font-bold tracking-wider uppercase shrink-0 whitespace-nowrap"
            >
              <span>{t.getApp}</span>
              <ArrowUpRight className="w-3 h-3 hidden sm:inline" />
            </a>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              title={`${user.name} (${user.email})`}
              className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br from-blue-500 via-violet-500 to-pink-500 lg:bg-none lg:bg-zinc-900 text-white lg:dark:bg-zinc-100 lg:dark:text-zinc-900 text-[11px] sm:text-xs font-bold shadow-sm hover:scale-105 transition shrink-0"
              aria-label={t.settings}
            >
              {userInitials}
            </button>
          </div>
        </header>

        {/* Main Scrollable Content */}
        {activeView === 'about' ? (
          <main className="flex-1 min-h-0 overflow-y-auto custom-scroll pb-[108px] lg:pb-0">
            <AboutView language={settings.language} onBack={() => setActiveView('chat')} />
          </main>
        ) : (
          <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
            <div
              ref={scrollContainerRef}
              className="flex-1 min-h-0 overflow-y-auto custom-scroll"
            >
              <div className="max-w-[820px] mx-auto px-3.5 sm:px-6 pt-4 sm:pt-7 pb-5">
                {!activeChat || activeChat.messages.length === 0 ? (
                  /* Hero Home Empty State */
                  <div className="min-h-[46vh] lg:min-h-[54vh] flex flex-col items-center justify-center text-center animate-fade-up py-2 sm:py-0">
                    {/* Desktop Orb Emblem */}
                    <div className="hidden lg:block w-24 h-24 rounded-full overflow-hidden shadow-md ring-1 ring-black/[0.08] dark:ring-white/[0.14] bg-white mb-5">
                      <img
                        src="./logo-mark.png"
                        alt={APP_INFO.platformName}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Glass Eyebrow Pill */}
                    <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/80 dark:bg-zinc-900/70 border border-black/[0.06] dark:border-white/[0.1] shadow-sm text-[11.5px] font-medium text-indigo-700 dark:text-indigo-300 mb-3">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{t.heroEyebrow}</span>
                    </div>

                    {/* Mobile 2-line Headline with Gradient Highlight (matches Reference Image 1!) */}
                    <h1 className="lg:hidden text-[31px] leading-[1.12] font-semibold tracking-[-0.025em] text-zinc-950 dark:text-white px-1">
                      <span className="block">{settings.language === 'bn' ? 'নমস্কার, আমি আপনার' : 'Hello, I am your'}</span>
                      <span className="block text-brand-gradient font-bold mt-0.5">
                        {APP_INFO.shortName}
                      </span>
                    </h1>
                    {/* Desktop Editorial Headline */}
                    <h1 className="hidden lg:block text-[40px] font-bold tracking-[-0.025em] leading-[1.15] text-zinc-950 dark:text-white">
                      {t.heroTitle}
                    </h1>

                    <p className="text-[17px] sm:text-[21px] text-zinc-700 dark:text-zinc-300 mt-1.5 font-normal">
                      {t.heroSubtitle}
                    </p>

                    {/* 2x2 Quick Action Cards (Mobile) / 4-col (Desktop) */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 w-full mt-6 sm:mt-8">
                      {quickCards.map(({ title, sub, prompt, icon: Icon, badgeClass }) => (
                        <button
                          key={title}
                          type="button"
                          onClick={() => void triggerSend(prompt)}
                          className="glass-card glass-gloss rounded-[20px] p-3.5 sm:p-4 hover:-translate-y-0.5 transition-all duration-200 ease-spring group flex flex-col justify-between min-h-[126px] sm:min-h-[138px] text-left"
                        >
                          <div className="flex items-start justify-between">
                            <span
                              className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br ${badgeClass} lg:bg-none lg:bg-black lg:dark:bg-white text-white lg:dark:text-black shadow-md lg:shadow-sm`}
                            >
                              <Icon className="w-[18px] h-[18px]" />
                            </span>
                            <ArrowRight className="hidden lg:block w-4 h-4 text-zinc-400 transition-transform group-hover:translate-x-0.5" />
                          </div>
                          <div className="mt-2.5 flex items-end justify-between gap-1.5">
                            <div className="min-w-0">
                              <div className="text-[15.5px] sm:text-[14.5px] font-bold text-zinc-950 dark:text-white leading-tight">
                                {title}
                              </div>
                              <div className="text-[11.5px] sm:text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-snug">
                                {sub}
                              </div>
                            </div>
                            <span className="lg:hidden inline-flex items-center justify-center w-6 h-6 rounded-full bg-black/[0.045] dark:bg-white/[0.09] text-zinc-600 dark:text-zinc-300 shrink-0">
                              <ArrowRight className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>

                    {/* Quick Preview Chips — clean 2-pill row on mobile (matches Reference Image 1!) */}
                    {chats.length > 0 && (
                      <div className="mt-5 sm:mt-7 w-full flex items-center justify-center gap-2 overflow-x-auto custom-scroll pb-1">
                        {chats.slice(0, 2).map((sample, i) => (
                          <button
                            key={sample.id}
                            type="button"
                            onClick={() => handleSelectChat(sample.id)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[12px] font-semibold bg-white/85 dark:bg-zinc-900/75 hover:bg-white dark:hover:bg-zinc-800 border border-black/[0.07] dark:border-white/[0.1] shadow-sm transition whitespace-nowrap shrink-0"
                          >
                            {i === 0 ? (
                              <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                            ) : (
                              <Palette className="w-3.5 h-3.5 text-pink-500 shrink-0" />
                            )}
                            <span>{sample.title}</span>
                            <ArrowRight className="w-3 h-3 text-zinc-400" />
                          </button>
                        ))}
                        {chats[2] && (
                          <button
                            type="button"
                            onClick={() => handleSelectChat(chats[2].id)}
                            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[12px] font-semibold bg-white/85 dark:bg-zinc-900/75 hover:bg-white dark:hover:bg-zinc-800 border border-black/[0.07] dark:border-white/[0.1] shadow-sm transition whitespace-nowrap shrink-0"
                          >
                            <span>{chats[2].title}</span>
                            <ArrowRight className="w-3 h-3 text-zinc-400" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  /* Active Conversation Messages */
                  <div className="space-y-4 sm:space-y-5">
                    {activeChat.messages.map((msg, idx) => {
                      if (msg.role === 'user') {
                        return (
                          <div
                            key={msg.id}
                            className="flex items-end justify-end gap-2.5 animate-fade-up"
                          >
                            <div className="max-w-[88%] sm:max-w-[74%]">
                              <div className="rounded-[20px] rounded-br-md bg-[#111318] text-white dark:bg-zinc-100 dark:text-zinc-950 px-4 sm:px-5 pt-3 pb-2.5 shadow-sm text-[14.5px] sm:text-[0.96rem] leading-relaxed whitespace-pre-wrap break-words">
                                <div>{msg.content}</div>
                                <div className="flex items-center justify-end gap-2 mt-1.5 text-[10.5px] text-white/65 dark:text-zinc-500">
                                  <span>{formatTime(msg.timestamp)}</span>
                                  <button
                                    type="button"
                                    onClick={() => handleCopyMessage(msg.id, msg.content)}
                                    className="hover:text-white dark:hover:text-zinc-900 transition"
                                    title={t.copy}
                                    aria-label={t.copy}
                                  >
                                    {copiedMsgId === msg.id ? (
                                      <Check className="w-3 h-3 text-emerald-400" />
                                    ) : (
                                      <Copy className="w-3 h-3" />
                                    )}
                                  </button>
                                </div>
                              </div>
                            </div>

                            <div className="hidden sm:flex w-8 h-8 rounded-full bg-zinc-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-bold items-center justify-center shrink-0 mb-1">
                              {userInitials}
                            </div>
                          </div>
                        );
                      }

                      if (msg.role === 'error') {
                        return (
                          <div
                            key={msg.id}
                            className="flex items-start gap-3 animate-fade-up"
                          >
                            <img
                              src="./logo-mark.png"
                              alt="AI"
                              className="hidden sm:block w-8 h-8 rounded-full object-cover ring-1 ring-black/[0.08] dark:ring-white/[0.14] shrink-0 mt-1"
                            />
                            <div className="flex-1 min-w-0 rounded-2xl border border-amber-300/70 dark:border-amber-700/60 bg-amber-50/90 dark:bg-amber-950/40 p-4 text-sm text-amber-950 dark:text-amber-100 space-y-3">
                              <MarkdownRenderer
                                content={msg.content}
                                language={settings.language}
                              />
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setSettingsOpen(true)}
                                  className="btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold"
                                >
                                  <KeyRound className="w-3.5 h-3.5" />
                                  <span>{t.configureKeyBtn}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRegenerate(idx)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-black/[0.12] dark:border-white/[0.15] text-xs font-semibold hover:bg-black/[0.05] dark:hover:bg-white/[0.08]"
                                >
                                  <RefreshCw className="w-3.5 h-3.5" />
                                  <span>{t.retry}</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      }

                      // Assistant Message Card — Header, Markdown/Code/Chart/Table, Actions & Disclaimer INSIDE card (matches Reference Image 2!)
                      const isWaitingFirstToken = !msg.content && isGenerating;
                      return (
                        <div
                          key={msg.id}
                          className="flex items-start gap-3 animate-fade-up"
                        >
                          <img
                            src="./logo-mark.png"
                            alt={APP_INFO.shortName}
                            className="hidden lg:block w-8 h-8 rounded-full object-cover ring-1 ring-black/[0.08] dark:ring-white/[0.14] shrink-0 mt-1"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="glass-card glass-gloss rounded-[22px] p-4 sm:p-5 overflow-hidden">
                              {/* Card Header */}
                              <div className="flex items-center justify-between gap-2 mb-3">
                                <div className="flex items-center gap-2 min-w-0 flex-wrap">
                                  <img
                                    src="./logo-mark.png"
                                    alt={APP_INFO.shortName}
                                    className="lg:hidden w-7 h-7 rounded-full object-cover ring-1 ring-black/[0.08] dark:ring-white/[0.14] shrink-0"
                                  />
                                  <span className="text-[14.5px] font-bold text-zinc-950 dark:text-white whitespace-nowrap">
                                    {APP_INFO.shortName}
                                  </span>
                                  {msg.modelName && (
                                    <span className="px-2 py-0.5 rounded-md bg-indigo-500/[0.09] dark:bg-indigo-400/15 text-[10.5px] font-semibold text-indigo-700 dark:text-indigo-200 whitespace-nowrap">
                                      {msg.modelName}
                                    </span>
                                  )}
                                  {msg.isSample && (
                                    <span className="px-2 py-0.5 rounded-md border border-black/[0.1] dark:border-white/[0.14] text-[10px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                                      {t.sampleBadge}
                                    </span>
                                  )}
                                </div>
                                <MoreHorizontal className="w-4 h-4 text-zinc-400 shrink-0" />
                              </div>

                              {isWaitingFirstToken ? (
                                <div className="space-y-3 py-1" aria-label="Thinking">
                                  <div className="flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-zinc-400 typing-dot" />
                                    <span
                                      className="w-2 h-2 rounded-full bg-zinc-400 typing-dot"
                                      style={{ animationDelay: '0.16s' }}
                                    />
                                    <span
                                      className="w-2 h-2 rounded-full bg-zinc-400 typing-dot"
                                      style={{ animationDelay: '0.32s' }}
                                    />
                                  </div>
                                  <div className="h-3.5 w-3/4 rounded-md skeleton-shimmer" />
                                  <div className="h-3.5 w-full rounded-md skeleton-shimmer" />
                                  <div className="h-3.5 w-2/3 rounded-md skeleton-shimmer" />
                                </div>
                              ) : (
                                <MarkdownRenderer
                                  content={msg.content}
                                  language={settings.language}
                                />
                              )}

                              {/* Reply micro-actions INSIDE card bottom */}
                              {msg.content && (
                                <div className="mt-3 pt-2.5 border-t border-black/[0.06] dark:border-white/[0.08] space-y-1.5">
                                  <div className="flex items-center justify-between gap-2 text-zinc-500 dark:text-zinc-400">
                                    <div className="flex items-center gap-0.5 sm:gap-1">
                                      <button
                                        type="button"
                                        onClick={() => handleCopyMessage(msg.id, msg.content)}
                                        className="inline-flex items-center gap-1 p-1.5 rounded-lg hover:bg-black/[0.05] dark:hover:bg-white/[0.08] text-xs transition"
                                        title={t.copy}
                                        aria-label={t.copy}
                                      >
                                        {copiedMsgId === msg.id ? (
                                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                                        ) : (
                                          <Copy className="w-3.5 h-3.5" />
                                        )}
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => handleFeedback(msg.id, 'up')}
                                        className={`p-1.5 rounded-lg hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition ${
                                          msg.feedback === 'up'
                                            ? 'text-zinc-950 dark:text-white bg-black/[0.07] dark:bg-white/[0.12]'
                                            : ''
                                        }`}
                                        aria-label="Thumbs up"
                                      >
                                        <ThumbsUp className="w-3.5 h-3.5" />
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => handleFeedback(msg.id, 'down')}
                                        className={`p-1.5 rounded-lg hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition ${
                                          msg.feedback === 'down'
                                            ? 'text-zinc-950 dark:text-white bg-black/[0.07] dark:bg-white/[0.12]'
                                            : ''
                                        }`}
                                        aria-label="Thumbs down"
                                      >
                                        <ThumbsDown className="w-3.5 h-3.5" />
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => handleRegenerate(idx)}
                                        disabled={isGenerating}
                                        className="p-1.5 rounded-lg hover:bg-black/[0.05] dark:hover:bg-white/[0.08] transition disabled:opacity-40"
                                        title={t.regenerate}
                                        aria-label={t.regenerate}
                                      >
                                        <RefreshCw className="w-3.5 h-3.5" />
                                      </button>
                                    </div>

                                    <button
                                      type="button"
                                      onClick={() => handleReadAloud(msg.id, msg.content)}
                                      className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-black/[0.05] dark:hover:bg-white/[0.08] text-xs font-medium transition whitespace-nowrap"
                                    >
                                      {speakingMsgId === msg.id ? (
                                        <>
                                          <VolumeX className="w-3.5 h-3.5" />
                                          <span>{t.stopReading}</span>
                                        </>
                                      ) : (
                                        <>
                                          <Volume2 className="w-3.5 h-3.5" />
                                          <span>{t.readAloud}</span>
                                        </>
                                      )}
                                    </button>
                                  </div>
                                  <div className="text-[10.5px] text-zinc-400 dark:text-zinc-500">
                                    {APP_INFO.shortName} can make mistakes. Check important info.
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {/* Quick follow-up chips inside Mobile chat (matches Reference Image 2!) */}
                    {chats.length > 1 && (
                      <div className="lg:hidden flex items-center gap-2 overflow-x-auto table-scroll-wrap custom-scroll pt-1 pb-1">
                        {chats
                          .filter((c) => c.id !== activeChat.id)
                          .slice(0, 2)
                          .map((item, i) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handleSelectChat(item.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/85 dark:bg-zinc-900/75 border border-black/[0.07] dark:border-white/[0.1] shadow-sm text-[11.5px] font-medium whitespace-nowrap shrink-0"
                            >
                              {i === 0 ? (
                                <Lightbulb className="w-3.5 h-3.5 text-indigo-500" />
                              ) : (
                                <Code2 className="w-3.5 h-3.5 text-pink-500" />
                              )}
                              <span>{item.title}</span>
                              <ArrowRight className="w-3 h-3 text-zinc-400" />
                            </button>
                          ))}
                      </div>
                    )}

                    <div ref={scrollEndRef} />
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Composer + Model Pill + Developer Footer */}
            <div className="shrink-0 z-20 px-3 sm:px-6 pt-2 pb-[104px] lg:pb-3 bg-gradient-to-t from-[#f8f9fc] via-[#f8f9fc]/95 to-transparent dark:from-[#0b0b0c] dark:via-[#0b0b0c]/95">
              <div className="max-w-[820px] mx-auto">
                {/* Voice status toast */}
                {(isListening || voiceToast) && (
                  <div className="mb-2 flex justify-center">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-strong text-xs font-medium shadow-md">
                      {isListening && (
                        <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                      )}
                      <span>{isListening ? t.listening : voiceToast}</span>
                    </div>
                  </div>
                )}

                {/* Main Input Row: White Pill + Separate Circular Send Button (matches References 1 & 2!) */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void triggerSend();
                  }}
                  className="flex items-end gap-2"
                >
                  <div className="flex-1 min-w-0 glass-strong glass-gloss rounded-[26px] pl-3 sm:pl-4 pr-1.5 py-1.5 flex items-end gap-1.5 shadow-[0_8px_28px_rgba(15,23,42,0.06)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.45)] focus-within:ring-2 focus-within:ring-indigo-500/25 transition">
                    {activeChat && (
                      <button
                        type="button"
                        onClick={handleNewChat}
                        className="lg:hidden shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-black/[0.05] dark:hover:bg-white/[0.08] mb-0.5 transition"
                        aria-label={t.newChat}
                        title={t.newChat}
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    )}

                    <textarea
                      ref={textareaRef}
                      rows={1}
                      maxLength={4000}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          void triggerSend();
                        }
                      }}
                      placeholder={t.inputPlaceholder}
                      className="flex-1 min-w-0 bg-transparent py-2 pl-1 text-[15px] leading-snug resize-none max-h-[140px] focus:outline-none placeholder:text-zinc-400 dark:placeholder:text-zinc-500"
                    />

                    {/* Mic / Voice Button */}
                    <button
                      type="button"
                      onClick={toggleVoiceInput}
                      className={`relative shrink-0 w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition active:scale-95 mb-0.5 ${
                        isListening
                          ? 'bg-red-600 text-white'
                          : 'hover:bg-black/[0.06] dark:hover:bg-white/[0.1] text-zinc-700 dark:text-zinc-200'
                      }`}
                      title={isListening ? t.stopReading : 'Voice Input'}
                      aria-label={isListening ? t.stopReading : 'Voice Input'}
                    >
                      {isListening && (
                        <span className="absolute inset-0 rounded-full border-2 border-red-500 animate-pulse-ring" />
                      )}
                      {isListening ? (
                        <MicOff className="w-[18px] h-[18px]" />
                      ) : (
                        <Mic className="w-[18px] h-[18px]" />
                      )}
                    </button>
                  </div>

                  {/* Send / Stop Circular Button (Gradient on mobile matching Reference, Solid black on desktop!) */}
                  {isGenerating ? (
                    <button
                      type="button"
                      onClick={stopGeneration}
                      className="btn-send-gradient lg:bg-none lg:bg-zinc-900 lg:dark:bg-white lg:dark:text-black shrink-0 w-12 h-12 rounded-full flex items-center justify-center"
                      aria-label="Stop"
                    >
                      <Square className="w-4 h-4 fill-current" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={!input.trim()}
                      className="btn-send-gradient lg:bg-none lg:bg-zinc-900 lg:dark:bg-white lg:dark:text-black shrink-0 w-12 h-12 rounded-full flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                      aria-label="Send message"
                    >
                      <Send className="w-[19px] h-[19px]" />
                    </button>
                  )}
                </form>

                {/* Bottom Model Section Pills — matches Mobile Reference Images! */}
                <div className="mt-2 flex items-center justify-between gap-2 px-0.5">
                  <div className="flex items-center gap-2 min-w-0 overflow-x-auto table-scroll-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        setModelSheetOpen(true);
                        void loadModels(provider);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-card hover:bg-white dark:hover:bg-zinc-800 text-[12px] font-semibold transition active:scale-[0.98] whitespace-nowrap shrink-0"
                    >
                      <img
                        src="./logo-mark.png"
                        alt="Model"
                        className="lg:hidden w-4 h-4 rounded-full object-cover shrink-0"
                      />
                      <ProviderLogo provider={provider} className="hidden lg:block w-4 h-4 rounded shrink-0" />
                      <span className="lg:hidden">{APP_INFO.modelPillBrand}</span>
                      <span className="hidden lg:inline">{pillLabel}</span>
                      <ChevronDown className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setModelSheetOpen(true);
                        void loadModels(provider);
                      }}
                      className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-card text-[12px] font-semibold transition active:scale-[0.98] whitespace-nowrap shrink-0"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                      <span>{t.freeModels}</span>
                      <ChevronDown className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                    </button>

                    <button
                      type="button"
                      onClick={() => updateSettings({ deepThink: !settings.deepThink })}
                      className={`hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium border transition shrink-0 ${
                        settings.deepThink
                          ? 'bg-black text-white border-black dark:bg-white dark:text-black dark:border-white'
                          : 'bg-transparent border-black/[0.08] dark:border-white/[0.1] text-zinc-600 dark:text-zinc-400 hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
                      }`}
                    >
                      <Brain className="w-3.5 h-3.5" />
                      <span>{t.deepThink}</span>
                    </button>
                  </div>

                  <div className="hidden lg:flex items-center gap-3 text-[11px] text-zinc-500 dark:text-zinc-400 shrink-0">
                    <span>
                      {t.enterToSend} · {t.shiftEnter}
                    </span>
                    <span className="font-mono-code">{input.length} / 4000</span>
                  </div>
                </div>

                {/* Desktop Developer Footer (Mobile shows it cleanly inside Bottom Nav Dock!) */}
                <footer className="hidden lg:block mt-1.5 pt-0.5 text-center text-[11px] text-zinc-500 dark:text-zinc-400 leading-snug">
                  <strong className="text-zinc-800 dark:text-zinc-200">
                    {t.developedBy} {APP_INFO.developer}
                  </strong>{' '}
                  · {APP_INFO.organization} ·{' '}
                  <a
                    href={`mailto:${APP_INFO.email}`}
                    className="hover:underline"
                  >
                    {APP_INFO.email}
                  </a>
                </footer>
              </div>
            </div>
          </main>
        )}
      </div>

      {/* Mobile 4-Tab Bottom Bar (Home / Chat / Models / Settings) */}
      <MobileTabBar
        activeTab={activeMobileTab}
        language={settings.language}
        onSelect={handleMobileTab}
      />

      {/* Bottom Sheet: Free Models Selector */}
      <ModelSheet
        open={modelSheetOpen}
        provider={provider}
        selectedModelId={activeModelId}
        models={activeModels}
        source={modelSourceByProvider[provider] ?? 'fallback'}
        notice={modelNoticeByProvider[provider]}
        loading={modelsLoading}
        language={settings.language}
        onClose={() => setModelSheetOpen(false)}
        onSwitchProvider={(nextProvider) => {
          updateSettings({ provider: nextProvider });
          void loadModels(nextProvider);
        }}
        onSelectModel={handleSelectModel}
        onRefresh={() => void loadModels(provider, true)}
      />

      {/* Settings Panel */}
      <SettingsModal
        open={settingsOpen}
        settings={settings}
        apiKeys={apiKeys}
        language={settings.language}
        onClose={() => setSettingsOpen(false)}
        onUpdateSettings={updateSettings}
        onSaveApiKey={handleSaveApiKey}
        onClearApiKey={handleClearApiKey}
        onClearAllChats={handleClearAllChats}
        onOpenAbout={() => setActiveView('about')}
        onLogout={handleLogout}
      />

      {/* Help Modal */}
      <HelpModal
        open={helpOpen}
        language={settings.language}
        onClose={() => setHelpOpen(false)}
      />

      {/* Ctrl+K Search Modal */}
      <SearchModal
        open={searchOpen}
        chats={chats}
        language={settings.language}
        onClose={() => setSearchOpen(false)}
        onSelectChat={handleSelectChat}
      />
    </div>
  );
}
