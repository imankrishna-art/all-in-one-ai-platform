import { FALLBACK_MODELS, PROVIDERS } from '../data/providers';
import { APP_INFO, COPY } from '../data/i18n';
import type { AIModel, ChatMessage, Language, ModelFetchResult, ProviderId } from '../types';

const SYSTEM_PROMPT = `You are "All in One AI", an intelligent, calm, and helpful assistant inside All in One AI Platform by ANKAN CORPORATION (Developed by ANKAN BERA).
Format every answer cleanly using GitHub-Flavored Markdown:
- Use clear headings (###), concise paragraphs, bold highlights, and structured bullet/numbered lists.
- Use Markdown tables for comparisons, schedules, or structured summaries.
- Always wrap code in fenced code blocks with language and optional filename hint, e.g. \`\`\`html filename=index.html or \`\`\`python filename=main.py.
- When numeric comparison or trend visualization genuinely helps the user, you may include a \`\`\`chart block with valid JSON: {"title":"...","subtitle":"...","type":"bar"|"line","unit":"...","data":[{"label":"...","value":42}]}.
- Match the user's language (respond fluently in Bengali when asked in Bengali, or English when asked in English).`;

function humanizeModelName(id: string): string {
  const parts = id.split('/');
  const raw = parts[parts.length - 1] ?? id;
  return raw
    .replace(/:free$/i, ' (Free)')
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export async function fetchFreeModels(
  provider: ProviderId,
  apiKey: string | undefined,
  language: Language,
): Promise<ModelFetchResult> {
  const t = COPY[language];

  if (provider === 'openrouter') {
    try {
      const res = await fetch('https://openrouter.ai/api/v1/models', {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as {
        data?: Array<{
          id: string;
          name?: string;
          description?: string;
          context_length?: number;
          pricing?: { prompt?: string | number; completion?: string | number };
        }>;
      };
      const NON_CHAT_REGEX = /lyria|whisper|tts|embed|rerank|imagen|music|diffusion|audio-only|veo|sora|flux/i;
      const freeModels: AIModel[] = (json.data ?? [])
        .filter((m) => {
          if (NON_CHAT_REGEX.test(m.id) || NON_CHAT_REGEX.test(m.name ?? '')) return false;
          const p = Number(m.pricing?.prompt);
          const c = Number(m.pricing?.completion);
          return (
            m.id.toLowerCase().endsWith(':free') ||
            (!Number.isNaN(p) && p === 0 && !Number.isNaN(c) && c === 0)
          );
        })
        .sort((a, b) => {
          const aFreeTag = a.id.endsWith(':free') ? 0 : 1;
          const bFreeTag = b.id.endsWith(':free') ? 0 : 1;
          return aFreeTag - bFreeTag;
        })
        .map((m) => ({
          id: m.id,
          name: m.name || humanizeModelName(m.id),
          provider: 'openrouter' as const,
          description: m.description?.slice(0, 140),
          contextLength: m.context_length,
          isFree: true,
          source: 'live' as const,
        }));

      if (freeModels.length > 0) {
        return { models: freeModels, source: 'live' };
      }
      throw new Error('No free models found');
    } catch {
      return {
        models: FALLBACK_MODELS.openrouter,
        source: 'fallback',
        notice: t.errors.fetchFallback,
      };
    }
  }

  if (provider === 'huggingface') {
    // 1) Try HF OpenAI-compatible router endpoint first so returned IDs work directly for chat completions.
    try {
      const routerRes = await fetch('https://router.huggingface.co/v1/models', {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });
      if (routerRes.ok) {
        const routerJson = (await routerRes.json()) as {
          data?: Array<{ id: string; owned_by?: string }>;
        };
        const routerModels = (routerJson.data ?? []).slice(0, 45).map((m) => ({
          id: m.id,
          name: humanizeModelName(m.id),
          provider: 'huggingface' as const,
          description: m.owned_by ? `Hosted via HF Router · ${m.owned_by}` : 'Hugging Face Router chat model',
          isFree: true,
          source: 'live' as const,
        }));
        if (routerModels.length > 0) {
          return { models: routerModels, source: 'live' };
        }
      }
    } catch {
      // Fall through to standard HF Hub API
    }

    // 2) Fallback to public Hugging Face Hub top models API
    try {
      const hubRes = await fetch(
        'https://huggingface.co/api/models?pipeline_tag=text-generation&sort=downloads&direction=-1&limit=35',
        { method: 'GET', headers: { Accept: 'application/json' } },
      );
      if (!hubRes.ok) throw new Error(`HTTP ${hubRes.status}`);
      const list = (await hubRes.json()) as Array<{ id: string; downloads?: number }>;
      const models: AIModel[] = (Array.isArray(list) ? list : [])
        .filter((m) => m.id && !m.id.toLowerCase().includes('gpt2'))
        .slice(0, 30)
        .map((m) => ({
          id: m.id,
          name: humanizeModelName(m.id),
          provider: 'huggingface' as const,
          description: m.downloads
            ? `Top HF model · ${m.downloads.toLocaleString()} downloads`
            : 'Top Hugging Face text model',
          isFree: true,
          source: 'live' as const,
          downloads: m.downloads,
        }));
      if (models.length > 0) {
        return { models, source: 'live' };
      }
      throw new Error('Empty HF list');
    } catch {
      return {
        models: FALLBACK_MODELS.huggingface,
        source: 'fallback',
        notice: t.errors.fetchFallback,
      };
    }
  }

  // NVIDIA NIM
  try {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (apiKey?.trim()) {
      headers.Authorization = `Bearer ${apiKey.trim()}`;
    }
    const res = await fetch('https://integrate.api.nvidia.com/v1/models', {
      method: 'GET',
      headers,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as {
      data?: Array<{ id: string; owned_by?: string }>;
    };
    const models: AIModel[] = (json.data ?? [])
      .filter((m) => !/embed|rerank|guard|safety|whisper|tts/i.test(m.id))
      .slice(0, 50)
      .map((m) => ({
        id: m.id,
        name: humanizeModelName(m.id),
        provider: 'nvidia' as const,
        description: m.owned_by ? `NVIDIA NIM · ${m.owned_by}` : 'NVIDIA NIM hosted endpoint',
        isFree: true,
        source: 'live' as const,
      }));
    if (models.length > 0) {
      return { models, source: 'live' };
    }
    throw new Error('Empty NVIDIA list');
  } catch {
    return {
      models: FALLBACK_MODELS.nvidia,
      source: 'fallback',
      notice: t.errors.corsNvidia,
    };
  }
}

export function mapHttpError(status: number, language: Language, detail?: string): string {
  const e = COPY[language].errors;
  let base = e.unknown;
  if (status === 401 || status === 403) base = e.auth;
  else if (status === 429) base = e.rateLimit;
  else if (status === 404) base = e.notFound;
  else if (status >= 500) base = e.server;
  return detail ? `${base}\n\n\`${detail.slice(0, 220)}\`` : base;
}

interface StreamChatParams {
  provider: ProviderId;
  apiKey: string;
  modelId: string;
  history: ChatMessage[];
  deepThink: boolean;
  language: Language;
  signal: AbortSignal;
  onToken: (accumulatedText: string) => void;
}

export async function sendChatCompletion({
  provider,
  apiKey,
  modelId,
  history,
  deepThink,
  language,
  signal,
  onToken,
}: StreamChatParams): Promise<string> {
  const meta = PROVIDERS[provider];
  const url = `${meta.baseUrl}/chat/completions`;

  const systemContent = deepThink
    ? `${SYSTEM_PROMPT}\nProvide thorough, well-reasoned step-by-step analysis before presenting the concise final takeaway.`
    : SYSTEM_PROMPT;

  const formattedMessages = [
    { role: 'system', content: systemContent },
    ...history
      .filter((m) => (m.role === 'user' || m.role === 'assistant') && m.content.trim().length > 0)
      .slice(-16)
      .map((m) => ({ role: m.role, content: m.content })),
  ];

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${apiKey.trim()}`,
  };

  if (provider === 'openrouter') {
    headers['HTTP-Referer'] = APP_INFO.portfolio;
    headers['X-Title'] = APP_INFO.platformName;
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers,
      signal,
      body: JSON.stringify({
        model: modelId,
        messages: formattedMessages,
        stream: true,
        temperature: deepThink ? 0.45 : 0.7,
        max_tokens: 2048,
      }),
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    if (provider === 'nvidia') {
      throw new Error(COPY[language].errors.corsNvidia);
    }
    throw new Error(COPY[language].errors.network);
  }

  if (!response.ok) {
    let detail = '';
    try {
      const errBody = (await response.json()) as {
        error?: { message?: string } | string;
        message?: string;
      };
      if (typeof errBody.error === 'string') detail = errBody.error;
      else if (errBody.error?.message) detail = errBody.error.message;
      else if (errBody.message) detail = errBody.message;
    } catch {
      // Ignore unreadable body
    }
    throw new Error(mapHttpError(response.status, language, detail));
  }

  const contentType = response.headers.get('content-type') || '';

  // Non-streaming JSON fallback
  if (!contentType.includes('text/event-stream') || !response.body) {
    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string }; text?: string }>;
    };
    const fullText = data.choices?.[0]?.message?.content ?? data.choices?.[0]?.text ?? '';
    onToken(fullText);
    return fullText;
  }

  // SSE streaming parser
  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  let accumulated = '';

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith(':')) continue;
      if (!line.startsWith('data:')) continue;
      const payload = line.slice(5).trim();
      if (payload === '[DONE]') continue;

      try {
        const parsed = JSON.parse(payload) as {
          choices?: Array<{
            delta?: { content?: string; reasoning_content?: string };
            message?: { content?: string };
          }>;
          error?: { message?: string };
        };
        if (parsed.error?.message) {
          throw new Error(parsed.error.message);
        }
        const delta = parsed.choices?.[0]?.delta;
        const chunk = delta?.content ?? parsed.choices?.[0]?.message?.content ?? '';
        if (chunk) {
          accumulated += chunk;
          onToken(accumulated);
        }
      } catch (parseErr) {
        if (parseErr instanceof SyntaxError) continue;
        throw parseErr;
      }
    }
  }

  if (!accumulated.trim()) {
    throw new Error(COPY[language].errors.unknown);
  }
  return accumulated;
}
