import {
  ArrowLeft,
  ArrowUpRight,
  Code2,
  Globe,
  Layers,
  Lock,
  Mail,
  Mic,
  Sparkles,
  User,
} from 'lucide-react';
import { APP_INFO, COPY } from '../data/i18n';
import { PROVIDER_ORDER, PROVIDERS } from '../data/providers';
import type { Language } from '../types';
import { ProviderLogo } from './ProviderLogo';

interface AboutViewProps {
  language: Language;
  onBack: () => void;
}

export function AboutView({ language, onBack }: AboutViewProps) {
  const t = COPY[language];

  const features = [
    {
      icon: Layers,
      title: language === 'bn' ? 'মাল্টি-প্রোভাইডার AI' : 'Multi-Provider AI',
      desc:
        language === 'bn'
          ? 'OpenRouter, Hugging Face ও NVIDIA NIM — এক প্ল্যাটফর্মে সব।'
          : 'Switch seamlessly between OpenRouter, Hugging Face, and NVIDIA NIM.',
    },
    {
      icon: Sparkles,
      title: language === 'bn' ? 'লাইভ ফ্রি মডেল ফেচ' : 'Live Free Model Fetching',
      desc:
        language === 'bn'
          ? 'বটম শিট থেকে সার্চ করে সাথে সাথে ফ্রি মডেল বেছে নিন।'
          : 'Dynamically discovers free models with smart fallback lists and search.',
    },
    {
      icon: Code2,
      title: language === 'bn' ? 'কোড, টেবিল ও চার্ট' : 'Rich Markdown, Code & Charts',
      desc:
        language === 'bn'
          ? 'সিনট্যাক্স হাইলাইট কোড বক্স, কপি/ডাউনলোড, টেবিল ও SVG চার্ট।'
          : 'Syntax-highlighted code boxes with copy/download, tables, and crisp SVG charts.',
    },
    {
      icon: Mic,
      title: language === 'bn' ? 'ভয়েস ইনপুট ও রিড অ্যালাউড' : 'Voice-to-Text & Read Aloud',
      desc:
        language === 'bn'
          ? 'মাইকে ক্লিক করে বাংলা বা ইংরেজিতে বললেই লেখা হবে।'
          : 'Speak directly in Bengali or English using the Web Speech API.',
    },
    {
      icon: Lock,
      title: language === 'bn' ? '১০০% লোকাল প্রাইভেসি' : 'Local-First Privacy',
      desc:
        language === 'bn'
          ? 'আপনার API Key ও চ্যাট হিস্ট্রি শুধু ব্রাউজারের localStorage-এ থাকে।'
          : 'Your API keys and chat history remain exclusively inside browser localStorage.',
    },
    {
      icon: Globe,
      title: language === 'bn' ? 'বাংলা + English Serif UI' : 'Editorial Serif Design',
      desc:
        language === 'bn'
          ? 'Source Serif 4 ও Noto Serif Bengali সহ শান্ত Glassmorphism লুক।'
          : 'Book-like typography paired with clean Light & Dark glass surfaces.',
    },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-10 animate-fade-up">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/[0.09] dark:hover:bg-white/[0.14] text-sm font-medium mb-6 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{t.mobileChat}</span>
      </button>

      {/* Hero Developer & Logo Card */}
      <div className="glass-strong glass-gloss rounded-[26px] p-6 sm:p-8 text-center">
        <div className="mx-auto w-36 h-36 sm:w-44 sm:h-44 rounded-3xl overflow-hidden shadow-md ring-1 ring-black/[0.08] dark:ring-white/[0.12] bg-white mb-5">
          <img
            src="./logo-full.jpg"
            alt="All in One AI Platform by ANKAN BERA — ANKAN CORPORATION"
            className="w-full h-full object-cover"
          />
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black text-white dark:bg-white dark:text-black text-[11px] font-semibold tracking-wider uppercase mb-3">
          Version {APP_INFO.version}
        </span>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{APP_INFO.platformName}</h1>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-2 max-w-xl mx-auto">
          {t.aboutSubtitle}
        </p>

        {/* Prominent Developer Credit Block */}
        <div className="mt-6 pt-6 border-t border-black/[0.08] dark:border-white/[0.09] space-y-1.5">
          <div className="text-xs uppercase tracking-[0.12em] text-zinc-500 dark:text-zinc-400 font-semibold">
            {t.developedBy}
          </div>
          <div className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
            {APP_INFO.developer}
          </div>
          <div className="text-sm font-semibold tracking-[0.1em] uppercase text-zinc-600 dark:text-zinc-300">
            {APP_INFO.organization}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <a
            href={`mailto:${APP_INFO.email}`}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-black/[0.05] dark:bg-white/[0.09] hover:bg-black/[0.1] dark:hover:bg-white/[0.15] text-sm font-medium transition"
          >
            <Mail className="w-4 h-4" />
            <span>{APP_INFO.email}</span>
          </a>

          <a
            href={APP_INFO.portfolio}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-sm font-semibold"
          >
            <User className="w-4 h-4" />
            <span>Portfolio</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>

          <a
            href={APP_INFO.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl border border-black/[0.12] dark:border-white/[0.14] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] text-sm font-semibold transition"
          >
            <span>GitHub</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Features Grid */}
      <div className="mt-6">
        <h2 className="text-lg font-bold tracking-tight mb-3">{t.featuresTitle}</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="glass-card rounded-2xl p-4">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-black text-white dark:bg-white dark:text-black shrink-0">
                  <Icon className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold">{title}</h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
                    {desc}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Providers */}
      <div className="mt-6">
        <h2 className="text-lg font-bold tracking-tight mb-3">{t.providersTitle}</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          {PROVIDER_ORDER.map((id) => {
            const p = PROVIDERS[id];
            return (
              <a
                key={id}
                href={p.keyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-card rounded-2xl p-4 hover:-translate-y-0.5 transition-transform"
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <ProviderLogo provider={id} className="w-8 h-8 rounded-lg" />
                  <ArrowUpRight className="w-4 h-4 text-zinc-400" />
                </div>
                <div className="text-sm font-bold">{p.name}</div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
                  {language === 'bn' ? p.taglineBn : p.taglineEn}
                </p>
              </a>
            );
          })}
        </div>
      </div>

      {/* Roadmap Note */}
      <div className="mt-6 rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-black/[0.03] dark:bg-white/[0.04] p-4 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
        {t.roadmapNote}
      </div>
    </div>
  );
}
