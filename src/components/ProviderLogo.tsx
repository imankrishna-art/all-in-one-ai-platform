import type { ProviderId } from '../types';

interface ProviderLogoProps {
  provider: ProviderId;
  className?: string;
}

export function ProviderLogo({ provider, className = 'w-6 h-6' }: ProviderLogoProps) {
  if (provider === 'openrouter') {
    // OpenRouter crisp geometric routing mark
    return (
      <svg
        viewBox="0 0 32 32"
        fill="none"
        className={className}
        aria-label="OpenRouter logo"
      >
        <rect width="32" height="32" rx="9" fill="#111827" />
        <path
          d="M7.5 16h6.2c2.2 0 3.3-3.4 5.5-3.4h4.6M19.8 9.2l4.4 3.4-4.4 3.4"
          stroke="#FFFFFF"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M7.5 16h6.2c2.2 0 3.3 3.4 5.5 3.4h4.6M19.8 22.8l4.4-3.4-4.4-3.4"
          stroke="#A5B4FC"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (provider === 'huggingface') {
    // Hugging Face iconic cheerful warm mark
    return (
      <svg
        viewBox="0 0 32 32"
        fill="none"
        className={className}
        aria-label="Hugging Face logo"
      >
        <rect width="32" height="32" rx="9" fill="#FFF7D6" />
        <circle cx="16" cy="15.5" r="9" fill="#FFD21E" stroke="#1F2937" strokeWidth="1.2" />
        <circle cx="12.7" cy="13.6" r="1.35" fill="#1F2937" />
        <circle cx="19.3" cy="13.6" r="1.35" fill="#1F2937" />
        <path
          d="M12.2 17.8c1 1.9 2.4 2.7 3.8 2.7 1.4 0 2.8-.8 3.8-2.7"
          stroke="#1F2937"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M9 19.6c-1.4-.4-2.2 1-1.3 2.3.8 1.1 2.2 2.2 3.8 2.3.9.1 1.6-.6 1.2-1.4-.4-.9-2.2-1.2-2.6-2.2-.2-.5-.5-.9-1.1-1zM23 19.6c1.4-.4 2.2 1 1.3 2.3-.8 1.1-2.2 2.2-3.8 2.3-.9.1-1.6-.6-1.2-1.4.4-.9 2.2-1.2 2.6-2.2.2-.5.5-.9 1.1-1z"
          fill="#FFD21E"
          stroke="#1F2937"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  // NVIDIA NIM iconic emerald eye spiral mark
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-label="NVIDIA NIM logo"
    >
      <rect width="32" height="32" rx="9" fill="#0F1F07" />
      <path
        d="M6.8 15.8C8.6 12.1 12.2 10 16.4 10c4.8 0 8.2 2.9 9 6.3-1.4 3.4-4.7 5.7-9 5.7-3.4 0-6.5-1.6-8.4-4.3"
        stroke="#76B900"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M11 16.1c1.1-2 3-3.1 5.3-3.1 2.6 0 4.6 1.5 5.2 3.4-1 1.8-2.9 2.9-5.2 2.9-1.8 0-3.4-.8-4.5-2.1"
        stroke="#B8EA5C"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="16.2" cy="16.1" r="1.9" fill="#76B900" />
    </svg>
  );
}
