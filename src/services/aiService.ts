import { FALLBACK_MODELS, PROVIDERS } from '../data/providers';
import { APP_INFO, COPY } from '../data/i18n';
import type { AIModel, ChatMessage, Language, ModelFetchResult, ProviderId } from '../types';

const SYSTEM_PROMPT = `You are "All in One AI", a crisp, helpful assistant inside All in One AI Platform by ANKAN CORPORATION (Developed by ANKAN BERA).
Format every answer cleanly using GitHub-Flavored Markdown:
- Use concise headings (###), short readable paragraphs, bold highlights, and structured lists.
- Use Markdown tables for comparisons or schedules.
- Wrap code in fenced code blocks with language and optional filename hint, e.g. \`\`\`html filename=index.html.
- When numeric comparisons help, you may include a \`\`\`chart block with valid JSON: {"title":"...","type":"bar"|"line","unit":"...","data":[{"label":"...","value":42}]}.
- Respond in the user's language (Bengali when asked in Bengali, English when asked in English).`;

const NON_CHAT_REGEX =
  /lyria|whisper|tts|embed|rerank|imagen|music|diffusion|audio-only|veo|sora|flux|video|happywan|seedance|kling|wan\d|image-gen|stable-diffusion|midjourney/i;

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
  ollamaUrl?: string,
): Promise<ModelFetchResult> {
  const t = COPY[language];

  // 1) OpenRouter — live :free & zero-priced chat models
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
        .sort((a, b) => (a.id.endsWith(':free') ? 0 : 1) - (b.id.endsWith(':free') ? 0 : 1))
        .map((m) => ({
          id: m.id,
          name: m.name || humanizeModelName(m.id),
          provider: 'openrouter' as const,
          description: m.description?.slice(0, 120),
          contextLength: m.context_length,
          isFree: true,
          source: 'live' as const,
        }));
      if (freeModels.length > 0) return { models: freeModels, source: 'live' };
      throw new Error('Empty');
    } catch {
      return { models: FALLBACK_MODELS.openrouter, source: 'fallback', notice: t.errors.fetchFallback };
    }
  }

  // 2) Pollinations — live no-key model list
  if (provider === 'pollinations') {
    try {
      const res = await fetch('https://text.pollinations.ai/models', {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const list = (await res.json()) as Array<{
        name?: string;
        description?: string;
        input_modalities?: string[];
      }>;
      if (Array.isArray(list) && list.length > 0) {
        const models: AIModel[] = list
          .filter((m) => m.name)
          .map((m) => ({
            id: m.name!,
            name: humanizeModelName(m.name!),
            provider: 'pollinations' as const,
            description: m.description || 'Free anonymous model — no key required.',
            isFree: true,
            source: 'live' as const,
          }));
        if (models.length > 0) return { models, source: 'live' };
      }
      throw new Error('Empty');
    } catch {
      return { models: FALLBACK_MODELS.pollinations, source: 'fallback', notice: t.errors.fetchFallback };
    }
  }

  // 3) Ollama (Local)
  if (provider === 'ollama') {
    try {
      const base = (ollamaUrl || 'http://localhost:11434/v1').replace(/\/v1\/?$/, '').replace(/\/$/, '');
      const res = await fetch(`${base}/api/tags`, { method: 'GET' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as {
        models?: Array<{ name: string; details?: { parameter_size?: string; family?: string } }>;
      };
      const models: AIModel[] = (json.models ?? []).map((m) => ({
        id: m.name,
        name: m.name,
        provider: 'ollama' as const,
        description: m.details?.parameter_size
          ? `Local Ollama · ${m.details.family ?? ''} ${m.details.parameter_size}`.trim()
          : 'Local Ollama model',
        isFree: true,
        source: 'live' as const,
      }));
      if (models.length > 0) return { models, source: 'live' };
      throw new Error('No local models');
    } catch {
      return {
        models: FALLBACK_MODELS.ollama,
        source: 'fallback',
        notice:
          language === 'bn'
            ? 'লোকাল Ollama (localhost:11434) চালু নেই বা CORS বন্ধ। নমুনা তালিকা দেখানো হচ্ছে।'
            : 'Local Ollama (localhost:11434) is unreachable. Showing sample local models.',
      };
    }
  }

  // 4) Hugging Face (Optional)
  if (provider === 'huggingface') {
    try {
      const routerRes = await fetch('https://router.huggingface.co/v1/models', {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });
      if (routerRes.ok) {
        const routerJson = (await routerRes.json()) as { data?: Array<{ id: string; owned_by?: string }> };
        const routerModels = (routerJson.data ?? []).slice(0, 40).map((m) => ({
          id: m.id,
          name: humanizeModelName(m.id),
          provider: 'huggingface' as const,
          description: m.owned_by ? `HF Router · ${m.owned_by}` : 'Hugging Face Router model',
          isFree: true,
          source: 'live' as const,
        }));
        if (routerModels.length > 0) return { models: routerModels, source: 'live' };
      }
    } catch {
      // Fallback below
    }
    try {
      const hubRes = await fetch(
        'https://huggingface.co/api/models?pipeline_tag=text-generation&sort=downloads&direction=-1&limit=30',
      );
      if (!hubRes.ok) throw new Error(`HTTP ${hubRes.status}`);
      const list = (await hubRes.json()) as Array<{ id: string; downloads?: number }>;
      const models: AIModel[] = (Array.isArray(list) ? list : [])
        .filter((m) => m.id && !m.id.toLowerCase().includes('gpt2'))
        .map((m) => ({
          id: m.id,
          name: humanizeModelName(m.id),
          provider: 'huggingface' as const,
          description: m.downloads ? `${m.downloads.toLocaleString()} downloads` : 'HF open model',
          isFree: true,
          source: 'live' as const,
        }));
      if (models.length > 0) return { models, source: 'live' };
      throw new Error('Empty');
    } catch {
      return { models: FALLBACK_MODELS.huggingface, source: 'fallback', notice: t.errors.fetchFallback };
    }
  }

  // 5) Standard OpenAI-compatible gateways (NanoGPT, Vercel, Requesty, AIMLAPI, Groq, Gemini, Together, CometAPI, NVIDIA)
  const meta = PROVIDERS[provider];
  try {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (apiKey?.trim()) {
      headers.Authorization = `Bearer ${apiKey.trim()}`;
    }
    const res = await fetch(meta.modelsEndpoint, { method: 'GET', headers });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as {
      data?: Array<{
        id: string;
        name?: string;
        description?: string;
        context_length?: number;
        owned_by?: string;
      }>;
    };
    const raw = json.data ?? [];
    const models: AIModel[] = raw
      .filter((m) => m.id && !NON_CHAT_REGEX.test(m.id) && !NON_CHAT_REGEX.test(m.name ?? ''))
      .slice(0, 80)
      .map((m) => ({
        id: m.id,
        name: m.name || humanizeModelName(m.id),
        provider,
        description:
          m.description?.slice(0, 110) ||
          (m.owned_by ? `${meta.shortName} · ${m.owned_by}` : `${meta.shortName} model`),
        contextLength: m.context_length,
        isFree: !meta.requiresCard,
        source: 'live' as const,
      }));
    if (models.length > 0) return { models, source: 'live' };
    throw new Error('Empty');
  } catch {
    return {
      models: FALLBACK_MODELS[provider],
      source: 'fallback',
      notice: provider === 'nvidia' ? t.errors.corsNvidia : t.errors.fetchFallback,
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
  ollamaUrl?: string;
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
  ollamaUrl,
  signal,
  onToken,
}: StreamChatParams): Promise<string> {
  const meta = PROVIDERS[provider];
  const baseUrl =
    provider === 'ollama'
      ? (ollamaUrl || meta.baseUrl).replace(/\/$/, '')
      : meta.baseUrl;
  const url = `${baseUrl}/chat/completions`;

  const systemContent = deepThink
    ? `${SYSTEM_PROMPT}\nThink step-by-step carefully before presenting the concise final answer.`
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
  };

  if (apiKey.trim()) {
    headers.Authorization = `Bearer ${apiKey.trim()}`;
  } else if (provider === 'ollama') {
    headers.Authorization = 'Bearer ollama';
  }

  if (provider === 'openrouter') {
    headers['HTTP-Referer'] = APP_INFO.portfolio;
    headers['X-Title'] = APP_INFO.platformName;
  }

  const isPollinations = provider === 'pollinations';

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers,
      signal,
      body: JSON.stringify({
        model: modelId,
        messages: formattedMessages,
        stream: !isPollinations,
        temperature: deepThink ? 0.45 : 0.7,
        max_tokens: 2048,
      }),
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    if (provider === 'nvidia') throw new Error(COPY[language].errors.corsNvidia);
    if (provider === 'ollama') {
      throw new Error(
        language === 'bn'
          ? 'লোকাল Ollama সার্ভারে সংযোগ করা যাচ্ছে না। Ollama চালু আছে কি না ও OLLAMA_ORIGINS="*" সেট আছে কি না দেখুন।'
          : 'Could not reach local Ollama. Ensure Ollama is running with CORS enabled (OLLAMA_ORIGINS="*").',
      );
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
      // ignore
    }
    throw new Error(mapHttpError(response.status, language, detail));
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('text/event-stream') || !response.body) {
    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string }; text?: string }>;
    };
    const fullText = data.choices?.[0]?.message?.content ?? data.choices?.[0]?.text ?? '';
    if (!fullText.trim()) throw new Error(COPY[language].errors.unknown);
    onToken(fullText);
    return fullText;
  }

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
      if (!line || line.startsWith(':') || !line.startsWith('data:')) continue;
      const payload = line.slice(5).trim();
      if (payload === '[DONE]') continue;

      try {
        const parsed = JSON.parse(payload) as {
          choices?: Array<{
            delta?: { content?: string };
            message?: { content?: string };
          }>;
          error?: { message?: string };
        };
        if (parsed.error?.message) throw new Error(parsed.error.message);
        const chunk = parsed.choices?.[0]?.delta?.content ?? parsed.choices?.[0]?.message?.content ?? '';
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

  if (!accumulated.trim()) throw new Error(COPY[language].errors.unknown);
  return accumulated;
}
