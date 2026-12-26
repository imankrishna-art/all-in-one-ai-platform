import type { AppSettings, ChatSession, ProviderId, UserProfile } from '../types';

const KEYS = {
  user: 'aio_ai_user_v1',
  settings: 'aio_ai_settings_v2',
  apiKeys: 'aio_ai_api_keys_v1',
  selectedModels: 'aio_ai_selected_models_v1',
  chats: 'aio_ai_chats_v1',
  activeChatId: 'aio_ai_active_chat_v1',
  onboardingDone: 'aio_ai_onboarding_done_v1',
} as const;

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  fontSize: 'md',
  fontFamily: 'sans',
  language: 'en',
  provider: 'openrouter',
  deepThink: false,
  ollamaUrl: 'http://localhost:11434/v1',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota / privacy errors
  }
}

export const storage = {
  getUser(): UserProfile | null {
    return safeRead<UserProfile | null>(KEYS.user, null);
  },
  setUser(user: UserProfile | null): void {
    if (!user) {
      localStorage.removeItem(KEYS.user);
      return;
    }
    safeWrite(KEYS.user, user);
  },

  isOnboardingDone(): boolean {
    return safeRead<boolean>(KEYS.onboardingDone, false);
  },
  setOnboardingDone(done: boolean): void {
    safeWrite(KEYS.onboardingDone, done);
  },

  getSettings(): AppSettings {
    return { ...DEFAULT_SETTINGS, ...safeRead<Partial<AppSettings>>(KEYS.settings, {}) };
  },
  setSettings(settings: AppSettings): void {
    safeWrite(KEYS.settings, settings);
  },

  getApiKeys(): Partial<Record<ProviderId, string>> {
    return safeRead<Partial<Record<ProviderId, string>>>(KEYS.apiKeys, {});
  },
  setApiKey(provider: ProviderId, key: string): void {
    const current = storage.getApiKeys();
    const trimmed = key.trim();
    if (!trimmed) delete current[provider];
    else current[provider] = trimmed;
    safeWrite(KEYS.apiKeys, current);
  },
  clearApiKey(provider: ProviderId): void {
    const current = storage.getApiKeys();
    delete current[provider];
    safeWrite(KEYS.apiKeys, current);
  },

  getSelectedModels(): Partial<Record<ProviderId, string>> {
    return safeRead<Partial<Record<ProviderId, string>>>(KEYS.selectedModels, {});
  },
  setSelectedModel(provider: ProviderId, modelId: string): void {
    const current = storage.getSelectedModels();
    current[provider] = modelId;
    safeWrite(KEYS.selectedModels, current);
  },

  getChats(): ChatSession[] | null {
    try {
      const raw = localStorage.getItem(KEYS.chats);
      if (raw === null) return null;
      return JSON.parse(raw) as ChatSession[];
    } catch {
      return null;
    }
  },
  setChats(chats: ChatSession[]): void {
    safeWrite(KEYS.chats, chats);
  },

  getActiveChatId(): string | null {
    return safeRead<string | null>(KEYS.activeChatId, null);
  },
  setActiveChatId(id: string | null): void {
    if (!id) {
      localStorage.removeItem(KEYS.activeChatId);
      return;
    }
    safeWrite(KEYS.activeChatId, id);
  },
};
