export type ProviderId =
  | 'openrouter'
  | 'pollinations'
  | 'groq'
  | 'gemini'
  | 'nanogpt'
  | 'vercel'
  | 'requesty'
  | 'together'
  | 'cometapi'
  | 'aimlapi'
  | 'ollama'
  | 'nvidia'
  | 'huggingface';

export type ProviderGroup = 'free' | 'gateway' | 'local' | 'optional';

export type ThemeMode = 'light' | 'dark';

export type FontSize = 'sm' | 'md' | 'lg';

export type FontFamilyMode = 'sans' | 'serif';

export type Language = 'en' | 'bn';

export type AppView = 'chat' | 'about';

export interface UserProfile {
  name: string;
  email: string;
  loggedInAt: string;
}

export interface AIModel {
  id: string;
  name: string;
  provider: ProviderId;
  description?: string;
  contextLength?: number;
  isFree: boolean;
  source: 'live' | 'fallback';
  downloads?: number;
}

export interface ModelFetchResult {
  models: AIModel[];
  source: 'live' | 'fallback';
  notice?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'error';
  content: string;
  timestamp: string;
  modelName?: string;
  provider?: ProviderId;
  isSample?: boolean;
  feedback?: 'up' | 'down' | null;
}

export interface ChatSession {
  id: string;
  title: string;
  icon: 'code' | 'travel' | 'learn' | 'chat';
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
  isSample?: boolean;
}

export interface ChartDatum {
  label: string;
  value: number;
  color?: string;
}

export interface ChartSpec {
  title: string;
  subtitle?: string;
  type: 'bar' | 'line';
  unit?: string;
  data: ChartDatum[];
}

export interface ProviderMeta {
  id: ProviderId;
  name: string;
  shortName: string;
  group: ProviderGroup;
  requiresKey: boolean;
  requiresCard: boolean;
  modelCountLabel: string;
  baseUrl: string;
  modelsEndpoint: string;
  keyUrl: string;
  keyPlaceholder: string;
  taglineEn: string;
  taglineBn: string;
  badgeEn: string;
  badgeBn: string;
}

export interface AppSettings {
  theme: ThemeMode;
  fontSize: FontSize;
  fontFamily: FontFamilyMode;
  language: Language;
  provider: ProviderId;
  deepThink: boolean;
  ollamaUrl: string;
}
