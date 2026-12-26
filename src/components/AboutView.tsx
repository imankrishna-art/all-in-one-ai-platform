import {
  ArrowLeft,
  ArrowUpRight,
  Code2,
  Download,
  Globe,
  Layers,
  Lock,
  Mail,
  Mic,
  Sparkles,
  User,
} from 'lucide-react';
import { APP_INFO, COPY } from '../data/i18n';
import { PROVIDER_GROUPS, PROVIDERS } from '../data/providers';
import type { Language } from '../types';
import { ProviderLogo } from './ProviderLogo';

interface AboutViewProps {
  language: Language;
  onBack: () => void;
  onOpenInstall: () => void;
}

export function AboutView({ language, onBack, onOpenInstall }: AboutViewProps) {
  const t = COPY[language];

  const features = [
    {
      icon: Layers,
      title: language === 'bn' ? '১৩টি AI প্রোভাইডার' : '13 AI Providers',
      desc:
        language === 'bn'
          ? 'OpenRouter, Pollinations, Groq, Gemini, NanoGPT, Vercel, Requesty, Together, CometAPI, AI/ML, Ollama ও ঐচ্ছিক NVIDIA/HF।'
          : 'OpenRouter, Pollinations (No Key), Groq, Gemini, NanoGPT, Vercel, Requesty, Together, CometAPI, AI/ML, Ollama, plus optional NVIDIA/HF.',
    },
    {
      icon: Sparkles,
      title: language === 'bn' ? 'ফ্রি মডেল ফেচ' : 'Live Free Models',
      desc:
        language === 'bn'
          ? 'লাইভ ফ্রি মডেল সার্চ, ফিল্টার ও ফলব্যাক তালিকা।'
          : 'Live model discovery with search, badges, and smart fallbacks.',
    },
    {
      icon: Code2,
      title: language === 'bn' ? 'কোড, টেবিল ও চার্ট' : 'Code, Tables & Charts',
      desc:
        language === 'bn'
          ? 'সিনট্যাক্স হাইলাইট, Copy/Download, স্ক্রলযোগ্য টেবিল ও SVG চার্ট।'
          : 'Syntax-highlighted code boxes, horizontal-scroll tables, and SVG charts.',
    },
    {
      icon: Mic,
      title: language === 'bn' ? 'ভয়েস ইনপুট' : 'Voice & Read Aloud',
      desc:
        language === 'bn'
          ? 'বাংলা ও ইংরেজিতে মুখে বললেই লেখা হবে + Read aloud।'
          : 'Bengali & English speech-to-text input plus reply readout.',
    },
    {
      icon: Lock,
      title: language === 'bn' ? 'লোকাল প্রাইভেসি' : 'Local Privacy',
      desc:
        language === 'bn'
          ? 'API Key ও চ্যাট শুধু ব্রাউজারের localStorage-এ থাকে।'
          : 'Keys and chat history stay strictly inside browser localStorage.',
    },
    {
      icon: Globe,
      title: language === 'bn' ? 'PWA অ্যাপ সাপোর্ট' : 'Installable PWA',
      desc:
        language === 'bn'
          ? 'মোবাইল ও ডেস্কটপে সরাসরি ইনস্টল করে ফুল-স্ক্রিন চালান।'
          : 'Install directly from Chrome/Edge onto mobile or desktop.',
    },
  ];

  return (
    <div className="max-w-3xl mx-auto px-3.5 sm:px-6 py-4 sm:py-6 pb-8 animate-fade-up">
      <div className="flex items-center justify-between gap-2 mb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-[12.5px] font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{t.mobileChat}</span>
        </button>

        <button
          type="button"
          onClick={onOpenInstall}
          className="btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{t.installNow}</span>
        </button>
      </div>

      {/* Hero Developer Card */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] p-5 sm:p-6 text-center">
        <div className="mx-auto w-24 h-24 rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-white mb-3">
          <img
            src="./logo-full.jpg"
            alt={APP_INFO.platformName}
            className="w-full h-full object-cover"
          />
        </div>

        <span className="inline-block px-2 py-0.5 rounded bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-[10px] font-semibold uppercase tracking-wider mb-2">
          Version {APP_INFO.version} · PWA
        </span>

        <h1 className="text-[20px] sm:text-[24px] font-semibold tracking-tight">
          {APP_INFO.platformName}
        </h1>
        <p className="text-[12.5px] text-zinc-500 dark:text-zinc-400 mt-1 max-w-md mx-auto">
          {t.aboutSubtitle}
        </p>

        <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800 space-y-0.5">
          <div className="text-[10px] uppercase tracking-[0.1em] text-zinc-400 font-semibold">
            {t.developedBy}
          </div>
          <div className="text-[18px] font-bold tracking-tight">{APP_INFO.developer}</div>
          <div className="text-[12px] font-medium tracking-[0.08em] uppercase text-zinc-500">
            {APP_INFO.organization}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <a
            href={`mailto:${APP_INFO.email}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-[12px] font-medium"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>{APP_INFO.email}</span>
          </a>
          <a
            href={APP_INFO.portfolio}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[12px] font-medium"
          >
            <User className="w-3.5 h-3.5" />
            <span>Portfolio</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
          <a
            href={APP_INFO.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 text-[12px] font-medium"
          >
            <span>GitHub</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Features */}
      <h2 className="text-[14px] font-semibold mt-5 mb-2.5">{t.featuresTitle}</h2>
      <div className="grid sm:grid-cols-2 gap-2.5">
        {features.map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] p-3 flex items-start gap-2.5"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 shrink-0">
              <Icon className="w-3.5 h-3.5" />
            </span>
            <div>
              <h3 className="text-[12.5px] font-semibold">{title}</h3>
              <p className="text-[11.5px] text-zinc-500 dark:text-zinc-400 mt-0.5 leading-snug">
                {desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* All 13 Providers Grouped */}
      <h2 className="text-[14px] font-semibold mt-5 mb-2.5">{t.providersTitle} (13)</h2>
      <div className="space-y-3">
        {PROVIDER_GROUPS.map((group) => (
          <div key={group.id}>
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-zinc-400 mb-1.5">
              {language === 'bn' ? group.titleBn : group.titleEn}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {group.ids.map((id) => {
                const p = PROVIDERS[id];
                return (
                  <a
                    key={id}
                    href={p.keyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141418] p-2.5 hover:border-zinc-400 dark:hover:border-zinc-600 transition flex items-start gap-2"
                  >
                    <ProviderLogo provider={id} className="w-6 h-6 rounded-md shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="text-[12px] font-semibold truncate">{p.shortName}</div>
                      <div className="text-[10px] text-zinc-500 truncate">{p.modelCountLabel}</div>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 p-3 text-[11.5px] text-zinc-500">
        {t.roadmapNote}
      </div>
    </div>
  );
}
