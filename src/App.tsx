import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Brain,
  Check,
  ChevronDown,
  Code2,
  Copy,
  Download,
  KeyRound,
  Lightbulb,
  Menu,
  Mic,
  MicOff,
  Palette,
  RefreshCw,
  Search,
  Send,
  Square,
  ThumbsDown,
  ThumbsUp,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AboutView } from './components/AboutView';
import { HelpModal } from './components/HelpModal';
import { InstallModal, type BeforeInstallPromptEvent } from './components/InstallModal';
import { MarkdownRenderer } from './components/MarkdownRenderer';
import { MobileTabBar, type MobileTab } from './components/MobileTabBar';
import { ModelSheet } from './components/ModelSheet';
import { OnboardingFlow } from './components/OnboardingFlow';
import { ProviderLogo } from './components/ProviderLogo';
import { SearchModal } from './components/SearchModal';
import { SettingsModal } from './components/SettingsModal';
import { Sidebar } from './components/Sidebar';
import { APP_INFO, COPY } from './data/i18n';
import { FALLBACK_MODELS, PROVIDER_ORDER, PROVIDERS } from './data/providers';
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
  return name
    .trim()
    .split(/\s+/)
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
  const [apiKeys, setApiKeys] = useState<Partial<Record<ProviderId, string>>>(() => storage.getApiKeys());
  const [selectedModelIds, setSelectedModelIds] = useState<Partial<Record<ProviderId, string>>>(() =>
    storage.getSelectedModels(),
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

  const [activeChatId, setActiveChatId] = useState<string | null>(() => storage.getActiveChatId());
  const [activeView, setActiveView] = useState<AppView>('chat');
  const [sidebarMobileOpen, setSidebarMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [modelSheetOpen, setModelSheetOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [installOpen, setInstallOpen] = useState(false);

  // PWA install prompt & standalone state
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);

  // Brief splash overlay
  const [showSplash, setShowSplash] = useState(true);

  const [modelsByProvider, setModelsByProvider] = useState<Partial<Record<ProviderId, AIModel[]>>>({});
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
  const providerMeta = PROVIDERS[provider];
  const currentApiKey = apiKeys[provider] ?? '';

  // Splash fade-out timer
  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 680);
    return () => window.clearTimeout(timer);
  }, []);

  // PWA beforeinstallprompt & shortcuts
  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as { standalone?: boolean }).standalone === true;
    setIsStandalone(standalone);

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const handleInstalled = () => {
      setInstallPrompt(null);
      setIsStandalone(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);

    const action = new URLSearchParams(window.location.search).get('action');
    if (action === 'models') setModelSheetOpen(true);
    else if (action === 'settings') setSettingsOpen(true);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  // Sync theme, font size, font style, language attributes
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', settings.theme === 'dark');
    root.dataset.fontSize = settings.fontSize;
    root.dataset.fontFamily = settings.fontFamily;
    root.dataset.lang = settings.language;
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', settings.theme === 'dark' ? '#0e0e11' : '#111111');
    }
    storage.setSettings(settings);
  }, [settings]);

  useEffect(() => {
    storage.setChats(chats);
  }, [chats]);

  useEffect(() => {
    storage.setActiveChatId(activeChatId);
  }, [activeChatId]);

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
        setInstallOpen(false);
        setSidebarMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const loadModels = useCallback(
    async (targetProvider: ProviderId, force = false) => {
      if (!force && modelsByProvider[targetProvider]?.length) return;
      setModelsLoading(true);
      const result = await fetchFreeModels(
        targetProvider,
        apiKeys[targetProvider],
        settings.language,
        settings.ollamaUrl,
      );
      setModelsByProvider((prev) => ({ ...prev, [targetProvider]: result.models }));
      setModelSourceByProvider((prev) => ({ ...prev, [targetProvider]: result.source }));
      setModelNoticeByProvider((prev) => ({ ...prev, [targetProvider]: result.notice }));
      setModelsLoading(false);

      setSelectedModelIds((prev) => {
        if (prev[targetProvider]) return prev;
        const firstId = result.models[0]?.id ?? FALLBACK_MODELS[targetProvider][0].id;
        storage.setSelectedModel(targetProvider, firstId);
        return { ...prev, [targetProvider]: firstId };
      });
    },
    [apiKeys, modelsByProvider, settings.language, settings.ollamaUrl],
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

  useEffect(() => {
    const count = activeChat?.messages.length ?? 0;
    const chatChanged = prevChatIdRef.current !== activeChatId;
    if (chatChanged) {
      prevChatIdRef.current = activeChatId;
      prevMsgCountRef.current = count;
      if (scrollContainerRef.current) scrollContainerRef.current.scrollTop = 0;
      return;
    }
    if (count > prevMsgCountRef.current || isGenerating) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
    prevMsgCountRef.current = count;
  }, [activeChatId, activeChat?.messages.length, isGenerating]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [input]);

  const updateSettings = (patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallPrompt(null);
      setInstallOpen(false);
    }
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
    if (activeChatId === id) setActiveChatId(null);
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
      const shortTitle = promptText.length > 32 ? `${promptText.slice(0, 32).trim()}...` : promptText;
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
        prev.map((c) => (c.id === targetChatId ? { ...c, updatedAt: nowIso, messages: baseMessages } : c)),
      );
    }

    // Only block if this provider actually requires an API key (Pollinations & Ollama work without one!)
    if (providerMeta.requiresKey && !currentApiKey.trim()) {
      const missingMsg: ChatMessage = {
        id: makeId('msg-err'),
        role: 'error',
        content: `${t.missingKeyPromptTitle}\n\n${t.missingKeyPromptBody} (${providerMeta.name}).\n\n*Tip: Switch to **Pollinations (No Key)** to chat immediately without any API key.*`,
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
        c.id === targetChatId ? { ...c, messages: [...baseMessages, placeholderMsg] } : c,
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
        ollamaUrl: settings.ollamaUrl,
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
        setChats((prev) =>
          prev.map((c) =>
            c.id === targetChatId
              ? {
                  ...c,
                  messages: c.messages.filter((m) => !(m.id === assistantMsgId && !m.content.trim())),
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
                    m.id === assistantMsgId ? { ...m, role: 'error', content: message } : m,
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
    const trimmed = activeChat.messages.slice(0, msgIndex);
    setChats((prev) => prev.map((c) => (c.id === activeChat.id ? { ...c, messages: trimmed } : c)));
    setTimeout(() => void triggerSend(prevUser.content, activeChat.id), 10);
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
    setTimeout(() => setCopiedMsgId(null), 1500);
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
    const plain = content.replace(/```[\s\S]*?```/g, ' ').replace(/[#*_`>|]/g, ' ').replace(/\s+/g, ' ').trim();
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
      setTimeout(() => setVoiceToast(null), 3000);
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
      const seed = input.trim();
      rec.onresult = (ev) => {
        let tr = '';
        for (let i = 0; i < ev.results.length; i += 1) tr += ev.results[i][0].transcript;
        setInput(seed ? `${seed} ${tr}` : tr);
      };
      rec.onerror = () => {
        setIsListening(false);
        setVoiceToast(t.voiceError);
        setTimeout(() => setVoiceToast(null), 2800);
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
      setTimeout(() => setVoiceToast(null), 2800);
    }
  };

  const handleMobileTab = (tab: MobileTab) => {
    if (tab === 'home') handleNewChat();
    else if (tab === 'chat') {
      setActiveView('chat');
      if (!activeChatId && chats.length > 0) setActiveChatId(chats[0].id);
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

  const quickCards = [
    { title: t.quickCards.createTitle, sub: t.quickCards.createSub, prompt: t.quickCards.createPrompt, icon: Lightbulb },
    { title: t.quickCards.codeTitle, sub: t.quickCards.codeSub, prompt: t.quickCards.codePrompt, icon: Code2 },
    { title: t.quickCards.designTitle, sub: t.quickCards.designSub, prompt: t.quickCards.designPrompt, icon: Palette },
    { title: t.quickCards.analyzeTitle, sub: t.quickCards.analyzeSub, prompt: t.quickCards.analyzePrompt, icon: BarChart3 },
  ];

  const userInitials = getInitials(user?.name);
  const compactModelName = activeModel
    ? activeModel.name.length > 26
      ? `${activeModel.name.slice(0, 26).trim()}…`
      : activeModel.name
    : activeModelId;

  if (!onboardingDone || !user) {
    return (
      <>
        {showSplash && (
          <div className="fixed inset-0 z-[100] bg-white dark:bg-[#0e0e11] flex flex-col items-center justify-center animate-splash">
            <img
              src="./logo-mark.png"
              alt={APP_INFO.platformName}
              className="w-16 h-16 rounded-full object-cover border border-zinc-200 dark:border-zinc-700"
            />
            <div className="mt-3 text-[15px] font-semibold tracking-tight text-zinc-900 dark:text-white">
              {APP_INFO.platformName}
            </div>
            <div className="text-[11px] text-zinc-500 mt-0.5">{APP_INFO.organization}</div>
          </div>
        )}
        <OnboardingFlow
          initialUser={user}
          initialProvider={provider}
          initialKeys={apiKeys}
          language={settings.language}
          onChangeLanguage={(lang) => updateSettings({ language: lang })}
          onComplete={handleOnboardingComplete}
        />
      </>
    );
  }

  return (
    <div className="h-[100dvh] w-full overflow-hidden app-backdrop flex text-zinc-900 dark:text-zinc-100">
      {/* Fast PWA Splash Screen */}
      {showSplash && (
        <div className="fixed inset-0 z-[100] bg-white dark:bg-[#0e0e11] flex flex-col items-center justify-center animate-splash pointer-events-none">
          <img
            src="./logo-mark.png"
            alt={APP_INFO.platformName}
            className="w-16 h-16 rounded-full object-cover border border-zinc-200 dark:border-zinc-700"
          />
          <div className="mt-3 text-[15px] font-semibold tracking-tight text-zinc-900 dark:text-white">
            {APP_INFO.platformName}
          </div>
          <div className="text-[11px] text-zinc-500 mt-0.5">{APP_INFO.organization}</div>
        </div>
      )}

      {/* Left Sidebar (Desktop 248px / Mobile Slide Drawer) */}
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
        onOpenInstall={() => setInstallOpen(true)}
        onOpenChatHistory={() => {
          setActiveView('chat');
          if (!activeChatId && chats[0]) setActiveChatId(chats[0].id);
        }}
      />

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Compact 48px Top Bar (Gmail / ChatGPT style) */}
        <header className="shrink-0 h-[48px] bg-white dark:bg-[#0e0e11] border-b border-zinc-200 dark:border-zinc-800 px-2.5 sm:px-4 flex items-center justify-between gap-2 z-20">
          <div className="flex items-center gap-2 min-w-0 flex-auto lg:flex-1">
            <button
              type="button"
              onClick={() => setSidebarMobileOpen(true)}
              className="lg:hidden w-8 h-8 rounded-lg inline-flex items-center justify-center hover:bg-zinc-100 dark:hover:bg-zinc-800 shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-[18px] h-[18px]" />
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden lg:inline-flex items-center gap-2 h-8 px-2.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 text-[12px] text-zinc-500 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition w-52 justify-between"
            >
              <span className="inline-flex items-center gap-1.5 truncate">
                <Search className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{t.searchChats}</span>
              </span>
              <kbd className="text-[9.5px] px-1 py-0.5 rounded bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-500">
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              onClick={handleNewChat}
              className="lg:hidden flex items-center gap-1.5 min-w-0 text-left"
            >
              <img
                src="./logo-mark.png"
                alt={APP_INFO.shortName}
                className="w-6 h-6 rounded-full object-cover border border-zinc-200 dark:border-zinc-700 shrink-0"
              />
              <span className="text-[13.5px] font-semibold tracking-tight truncate">
                {APP_INFO.shortName}
              </span>
            </button>
          </div>

          <div className="hidden lg:flex items-center justify-center gap-1.5 shrink-0">
            <img
              src="./logo-mark.png"
              alt={APP_INFO.platformName}
              className="w-5 h-5 rounded-full object-cover border border-zinc-200 dark:border-zinc-700"
            />
            <span className="text-[13.5px] font-semibold tracking-tight">
              {APP_INFO.platformName}
            </span>
          </div>

          <div className="flex items-center justify-end gap-1.5 shrink-0 lg:flex-1">
            <button
              type="button"
              onClick={() => setInstallOpen(true)}
              className="btn-primary inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-[10.5px] font-semibold tracking-wide uppercase whitespace-nowrap"
            >
              <Download className="w-3 h-3" />
              <span>{t.getApp}</span>
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              title={`${user.name} (${user.email})`}
              className="w-7 h-7 rounded-full bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-[10.5px] font-semibold inline-flex items-center justify-center shrink-0"
              aria-label={t.settings}
            >
              {userInitials}
            </button>
          </div>
        </header>

        {/* Scrollable Body */}
        {activeView === 'about' ? (
          <main className="flex-1 min-h-0 overflow-y-auto custom-scroll">
            <AboutView
              language={settings.language}
              onBack={() => setActiveView('chat')}
              onOpenInstall={() => setInstallOpen(true)}
            />
          </main>
        ) : (
          <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
            <div ref={scrollContainerRef} className="flex-1 min-h-0 overflow-y-auto custom-scroll">
              <div className="max-w-[760px] mx-auto px-3 sm:px-5 py-4 sm:py-5">
                {!activeChat || activeChat.messages.length === 0 ? (
                  /* Ultra-Clean Compact ChatGPT/Gemini Home */
                  <div className="min-h-[50vh] flex flex-col items-center justify-center text-center animate-fade-up">
                    <img
                      src="./logo-mark.png"
                      alt={APP_INFO.platformName}
                      className="w-11 h-11 rounded-full object-cover border border-zinc-200 dark:border-zinc-700 mb-3"
                    />
                    <h1 className="text-[20px] sm:text-[23px] font-semibold tracking-tight text-zinc-950 dark:text-white leading-snug">
                      {t.heroTitle}
                    </h1>
                    <p className="text-[13px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {t.heroSubtitle}
                    </p>

                    {/* Compact 2x2 Grid (Mobile) / 4-col (Desktop) */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 w-full mt-5">
                      {quickCards.map(({ title, sub, prompt, icon: Icon }) => (
                        <button
                          key={title}
                          type="button"
                          onClick={() => void triggerSend(prompt)}
                          className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] hover:bg-zinc-50 dark:hover:bg-zinc-900 p-2.5 sm:p-3 text-left transition flex flex-col justify-between min-h-[68px]"
                        >
                          <div className="flex items-center justify-between w-full">
                            <span className="w-6 h-6 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 inline-flex items-center justify-center">
                              <Icon className="w-3.5 h-3.5" />
                            </span>
                            <ArrowRight className="w-3 h-3 text-zinc-400" />
                          </div>
                          <div className="mt-2">
                            <div className="text-[12.5px] font-semibold text-zinc-900 dark:text-white leading-tight">
                              {title}
                            </div>
                            <div className="text-[10.5px] text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">
                              {sub}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>

                    {/* Quick Free Provider Pills */}
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5">
                      {(['pollinations', 'openrouter', 'groq', 'gemini'] as ProviderId[]).map((pid) => {
                        const active = provider === pid;
                        return (
                          <button
                            key={pid}
                            type="button"
                            onClick={() => {
                              updateSettings({ provider: pid });
                              void loadModels(pid);
                            }}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border transition ${
                              active
                                ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:border-zinc-100'
                                : 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                            }`}
                          >
                            <ProviderLogo provider={pid} className="w-3.5 h-3.5 rounded" />
                            <span>{PROVIDERS[pid].shortName}</span>
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        onClick={() => {
                          setModelSheetOpen(true);
                          void loadModels(provider);
                        }}
                        className="px-2.5 py-1 rounded-full text-[11px] font-medium border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                      >
                        +{PROVIDER_ORDER.length - 4} more
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Compact Chat Thread */
                  <div className="space-y-3.5">
                    {activeChat.messages.map((msg, idx) => {
                      if (msg.role === 'user') {
                        return (
                          <div key={msg.id} className="flex justify-end animate-fade-up">
                            <div className="max-w-[88%] sm:max-w-[75%] rounded-2xl rounded-br-sm bg-[#111111] text-white dark:bg-zinc-100 dark:text-zinc-950 px-3.5 py-2 text-[13.5px] leading-relaxed whitespace-pre-wrap break-words">
                              <div>{msg.content}</div>
                              <div className="flex items-center justify-end gap-1.5 mt-1 text-[10px] text-white/60 dark:text-zinc-500">
                                <span>{formatTime(msg.timestamp)}</span>
                                <button
                                  type="button"
                                  onClick={() => handleCopyMessage(msg.id, msg.content)}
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
                        );
                      }

                      if (msg.role === 'error') {
                        return (
                          <div key={msg.id} className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/35 p-3 text-[12.5px] text-amber-950 dark:text-amber-100 space-y-2 animate-fade-up">
                            <MarkdownRenderer content={msg.content} language={settings.language} />
                            <div className="flex flex-wrap gap-1.5">
                              <button
                                type="button"
                                onClick={() => setSettingsOpen(true)}
                                className="btn-primary inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11.5px] font-medium"
                              >
                                <KeyRound className="w-3 h-3" />
                                <span>{t.configureKeyBtn}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  updateSettings({ provider: 'pollinations' });
                                  void loadModels('pollinations');
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 text-[11.5px] font-medium"
                              >
                                <ProviderLogo provider="pollinations" className="w-3.5 h-3.5 rounded" />
                                <span>Use Pollinations (No Key)</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRegenerate(idx)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-amber-300 dark:border-amber-700 text-[11.5px] font-medium"
                              >
                                <RefreshCw className="w-3 h-3" />
                                <span>{t.retry}</span>
                              </button>
                            </div>
                          </div>
                        );
                      }

                      const isWaiting = !msg.content && isGenerating;
                      return (
                        <div key={msg.id} className="animate-fade-up">
                          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] px-3.5 sm:px-4 py-3 overflow-hidden">
                            <div className="flex items-center gap-2 mb-2">
                              <img
                                src="./logo-mark.png"
                                alt={APP_INFO.shortName}
                                className="w-5 h-5 rounded-full object-cover border border-zinc-200 dark:border-zinc-700 shrink-0"
                              />
                              <span className="text-[12.5px] font-semibold">{APP_INFO.shortName}</span>
                              {msg.modelName && (
                                <span className="px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-[10px] font-medium text-zinc-600 dark:text-zinc-300 truncate max-w-[160px]">
                                  {msg.modelName}
                                </span>
                              )}
                              {msg.isSample && (
                                <span className="px-1.5 py-0.5 rounded border border-zinc-200 dark:border-zinc-700 text-[9.5px] uppercase text-zinc-500">
                                  {t.sampleBadge}
                                </span>
                              )}
                            </div>

                            {isWaiting ? (
                              <div className="space-y-2 py-1">
                                <div className="flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 typing-dot" />
                                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 typing-dot" style={{ animationDelay: '0.15s' }} />
                                  <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 typing-dot" style={{ animationDelay: '0.3s' }} />
                                </div>
                                <div className="h-3 w-3/4 rounded skeleton-shimmer" />
                                <div className="h-3 w-1/2 rounded skeleton-shimmer" />
                              </div>
                            ) : (
                              <div className="text-[13.5px]">
                                <MarkdownRenderer content={msg.content} language={settings.language} />
                              </div>
                            )}

                            {msg.content && (
                              <div className="mt-2.5 pt-2 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-2 text-zinc-500">
                                <div className="flex items-center gap-0.5">
                                  <button
                                    type="button"
                                    onClick={() => handleCopyMessage(msg.id, msg.content)}
                                    className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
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
                                    className={`p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 ${msg.feedback === 'up' ? 'text-zinc-950 dark:text-white' : ''}`}
                                    aria-label="Thumbs up"
                                  >
                                    <ThumbsUp className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleFeedback(msg.id, 'down')}
                                    className={`p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 ${msg.feedback === 'down' ? 'text-zinc-950 dark:text-white' : ''}`}
                                    aria-label="Thumbs down"
                                  >
                                    <ThumbsDown className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRegenerate(idx)}
                                    disabled={isGenerating}
                                    className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40"
                                    aria-label={t.regenerate}
                                  >
                                    <RefreshCw className="w-3.5 h-3.5" />
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleReadAloud(msg.id, msg.content)}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-[11px] font-medium"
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
                            )}
                          </div>
                        </div>
                      );
                    })}
                    <div ref={scrollEndRef} />
                  </div>
                )}
              </div>
            </div>

            {/* Compact Docked Composer (normal flex shrink-0 — ZERO overlap!) */}
            <div className="shrink-0 bg-white dark:bg-[#0e0e11] border-t border-zinc-100 dark:border-zinc-800/80 px-3 sm:px-5 pt-2 pb-2">
              <div className="max-w-[760px] mx-auto">
                {(isListening || voiceToast) && (
                  <div className="mb-1.5 flex justify-center">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-900 text-white text-[11px]">
                      {isListening && <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />}
                      {isListening ? t.listening : voiceToast}
                    </span>
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void triggerSend();
                  }}
                  className="rounded-2xl border border-zinc-300/90 dark:border-zinc-700 bg-zinc-50/70 dark:bg-[#141418] pl-3 pr-1.5 py-1 flex items-end gap-1.5 focus-within:border-zinc-500 dark:focus-within:border-zinc-500 transition"
                >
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
                    className="flex-1 min-w-0 bg-transparent py-1.5 text-[13.5px] leading-snug resize-none max-h-[120px] focus:outline-none placeholder:text-zinc-400"
                  />

                  <button
                    type="button"
                    onClick={toggleVoiceInput}
                    className={`relative shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition ${
                      isListening
                        ? 'bg-red-600 text-white'
                        : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-zinc-800'
                    }`}
                    aria-label="Voice Input"
                  >
                    {isListening && <span className="absolute inset-0 rounded-full border border-red-500 animate-pulse-ring" />}
                    {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </button>

                  {isGenerating ? (
                    <button
                      type="button"
                      onClick={stopGeneration}
                      className="btn-primary shrink-0 w-8 h-8 rounded-full flex items-center justify-center"
                      aria-label="Stop"
                    >
                      <Square className="w-3.5 h-3.5 fill-current" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={!input.trim()}
                      className="btn-primary shrink-0 w-8 h-8 rounded-full flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed"
                      aria-label="Send message"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  )}
                </form>

                {/* Tight Model Selector Row */}
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => {
                        setModelSheetOpen(true);
                        void loadModels(provider);
                      }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] hover:bg-zinc-50 dark:hover:bg-zinc-800 text-[11px] font-medium transition max-w-[230px] sm:max-w-xs"
                    >
                      <ProviderLogo provider={provider} className="w-3.5 h-3.5 rounded shrink-0" />
                      <span className="truncate">{compactModelName}</span>
                      <ChevronDown className="w-3 h-3 text-zinc-400 shrink-0" />
                    </button>

                    <button
                      type="button"
                      onClick={() => updateSettings({ deepThink: !settings.deepThink })}
                      className={`hidden sm:inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-medium border transition ${
                        settings.deepThink
                          ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900'
                          : 'border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
                      }`}
                    >
                      <Brain className="w-3 h-3" />
                      <span>{t.deepThink}</span>
                    </button>

                    <span className="hidden md:inline text-[10px] text-zinc-400">
                      {!providerMeta.requiresKey ? 'No Key' : providerMeta.modelCountLabel}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[10px] text-zinc-400 shrink-0">
                    <span className="hidden sm:inline">
                      {PROVIDER_ORDER.length} providers
                    </span>
                    <span className="font-mono-code">{input.length}/4000</span>
                  </div>
                </div>

                {/* Desktop Footer */}
                <footer className="hidden lg:block mt-1.5 text-center text-[10.5px] text-zinc-500 dark:text-zinc-400">
                  <strong className="text-zinc-800 dark:text-zinc-200">
                    {t.developedBy} {APP_INFO.developer}
                  </strong>{' '}
                  · {APP_INFO.organization} ·{' '}
                  <a href={`mailto:${APP_INFO.email}`} className="hover:underline">
                    {APP_INFO.email}
                  </a>
                </footer>
              </div>
            </div>
          </main>
        )}

        {/* Mobile Bottom Tab Bar — IN FLEX FLOW (shrink-0), zero overlap ever! */}
        <MobileTabBar
          activeTab={activeMobileTab}
          language={settings.language}
          onSelect={handleMobileTab}
        />
      </div>

      {/* Modals & Bottom Sheets */}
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

      <InstallModal
        open={installOpen}
        language={settings.language}
        installPrompt={installPrompt}
        isStandalone={isStandalone}
        onInstall={() => void handleInstallClick()}
        onClose={() => setInstallOpen(false)}
      />

      <HelpModal open={helpOpen} language={settings.language} onClose={() => setHelpOpen(false)} />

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
