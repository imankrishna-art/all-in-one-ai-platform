import type { ProviderId } from '../types';

interface ProviderLogoProps {
  provider: ProviderId;
  className?: string;
}

export function ProviderLogo({ provider, className = 'w-5 h-5' }: ProviderLogoProps) {
  switch (provider) {
    case 'openrouter':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-label="OpenRouter">
          <rect width="32" height="32" rx="8" fill="#111827" />
          <path d="M7.5 16h6c2.2 0 3.3-3.4 5.5-3.4h4.5M19.8 9.2l4.4 3.4-4.4 3.4" stroke="#fff" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M7.5 16h6c2.2 0 3.3 3.4 5.5 3.4h4.5M19.8 22.8l4.4-3.4-4.4-3.4" stroke="#93C5FD" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'pollinations':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-label="Pollinations">
          <rect width="32" height="32" rx="8" fill="#0F172A" />
          <circle cx="16" cy="16" r="4.2" fill="#FACC15" />
          <circle cx="16" cy="8.5" r="2.6" fill="#38BDF8" />
          <circle cx="23.2" cy="13.5" r="2.6" fill="#A78BFA" />
          <circle cx="20.6" cy="22.1" r="2.6" fill="#34D399" />
          <circle cx="11.4" cy="22.1" r="2.6" fill="#F472B6" />
          <circle cx="8.8" cy="13.5" r="2.6" fill="#FB923C" />
        </svg>
      );
    case 'groq':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-label="Groq">
          <rect width="32" height="32" rx="8" fill="#F55036" />
          <path d="M16 8.5a7.5 7.5 0 1 0 7.5 7.5h-4.3a3.2 3.2 0 1 1-3.2-3.2h7.5" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'gemini':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-label="Google Gemini">
          <rect width="32" height="32" rx="8" fill="#EEF2FF" />
          <path d="M16 5.5c.7 5.6 4.9 9.8 10.5 10.5-5.6.7-9.8 4.9-10.5 10.5-.7-5.6-4.9-9.8-10.5-10.5 5.6-.7 9.8-4.9 10.5-10.5z" fill="#2563EB" />
        </svg>
      );
    case 'nanogpt':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-label="NanoGPT">
          <rect width="32" height="32" rx="8" fill="#18181B" />
          <path d="M9.5 22V10l13 12V10" stroke="#38BDF8" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'vercel':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-label="Vercel AI Gateway">
          <rect width="32" height="32" rx="8" fill="#000000" />
          <path d="M16 8.5l8.8 15H7.2L16 8.5z" fill="#FFFFFF" />
        </svg>
      );
    case 'requesty':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-label="Requesty">
          <rect width="32" height="32" rx="8" fill="#4F46E5" />
          <path d="M10.5 22.5v-13h6.2a4.3 4.3 0 0 1 0 8.6h-6.2M16.2 18.1l5.3 4.4" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'together':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-label="Together AI">
          <rect width="32" height="32" rx="8" fill="#0F4C81" />
          <circle cx="12.5" cy="13.5" r="4" fill="#38BDF8" />
          <circle cx="19.5" cy="13.5" r="4" fill="#FFFFFF" fillOpacity="0.92" />
          <circle cx="16" cy="19.5" r="4" fill="#60A5FA" />
        </svg>
      );
    case 'cometapi':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-label="CometAPI">
          <rect width="32" height="32" rx="8" fill="#1E1B4B" />
          <path d="M8 23L21 10M9 17.5l7.5-7.5M14.5 23L23 14.5" stroke="#A78BFA" strokeWidth="2" strokeLinecap="round" />
          <circle cx="21.5" cy="10.5" r="3.4" fill="#FDE047" />
        </svg>
      );
    case 'aimlapi':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-label="AI/ML API">
          <rect width="32" height="32" rx="8" fill="#09090B" />
          <path d="M8 22l4.5-12L17 22M10 18.5h5M20 10v12M20 10l4.5 12" stroke="#34D399" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'ollama':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-label="Ollama">
          <rect width="32" height="32" rx="8" fill="#F4F4F5" stroke="#E4E4E7" />
          <ellipse cx="16" cy="18.5" rx="7" ry="6" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.6" />
          <rect x="11.5" y="7.5" width="3" height="6.5" rx="1.5" fill="#18181B" />
          <rect x="17.5" y="7.5" width="3" height="6.5" rx="1.5" fill="#18181B" />
          <circle cx="13.5" cy="18" r="1.1" fill="#18181B" />
          <circle cx="18.5" cy="18" r="1.1" fill="#18181B" />
        </svg>
      );
    case 'huggingface':
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-label="Hugging Face">
          <rect width="32" height="32" rx="8" fill="#FFF7D6" />
          <circle cx="16" cy="16" r="8.8" fill="#FFD21E" stroke="#1F2937" strokeWidth="1.2" />
          <circle cx="12.8" cy="14" r="1.25" fill="#1F2937" />
          <circle cx="19.2" cy="14" r="1.25" fill="#1F2937" />
          <path d="M12.4 18.2c1 1.7 2.2 2.4 3.6 2.4s2.6-.7 3.6-2.4" stroke="#1F2937" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    default:
      // nvidia
      return (
        <svg viewBox="0 0 32 32" fill="none" className={className} aria-label="NVIDIA NIM">
          <rect width="32" height="32" rx="8" fill="#0F1F07" />
          <path d="M6.8 15.8C8.6 12.1 12.2 10 16.4 10c4.8 0 8.2 2.9 9 6.3-1.4 3.4-4.7 5.7-9 5.7-3.4 0-6.5-1.6-8.4-4.3" stroke="#76B900" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="16.2" cy="16.1" r="2" fill="#76B900" />
        </svg>
      );
  }
}
