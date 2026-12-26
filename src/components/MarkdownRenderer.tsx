import { useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import hljs from 'highlight.js/lib/core';
import javascript from 'highlight.js/lib/languages/javascript';
import typescript from 'highlight.js/lib/languages/typescript';
import python from 'highlight.js/lib/languages/python';
import xml from 'highlight.js/lib/languages/xml';
import css from 'highlight.js/lib/languages/css';
import json from 'highlight.js/lib/languages/json';
import bash from 'highlight.js/lib/languages/bash';
import sql from 'highlight.js/lib/languages/sql';
import java from 'highlight.js/lib/languages/java';
import cpp from 'highlight.js/lib/languages/cpp';
import { Check, Copy, Download, FileCode2 } from 'lucide-react';
import { ChartCard } from './ChartCard';
import type { ChartSpec, Language } from '../types';
import { COPY } from '../data/i18n';

hljs.registerLanguage('javascript', javascript);
hljs.registerLanguage('js', javascript);
hljs.registerLanguage('jsx', javascript);
hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('ts', typescript);
hljs.registerLanguage('tsx', typescript);
hljs.registerLanguage('python', python);
hljs.registerLanguage('py', python);
hljs.registerLanguage('html', xml);
hljs.registerLanguage('xml', xml);
hljs.registerLanguage('css', css);
hljs.registerLanguage('json', json);
hljs.registerLanguage('bash', bash);
hljs.registerLanguage('sh', bash);
hljs.registerLanguage('sql', sql);
hljs.registerLanguage('java', java);
hljs.registerLanguage('cpp', cpp);
hljs.registerLanguage('c', cpp);

const DEFAULT_FILENAMES: Record<string, string> = {
  html: 'index.html',
  xml: 'markup.xml',
  css: 'styles.css',
  javascript: 'script.js',
  js: 'script.js',
  jsx: 'Component.jsx',
  typescript: 'index.ts',
  ts: 'index.ts',
  tsx: 'Component.tsx',
  python: 'main.py',
  py: 'main.py',
  json: 'data.json',
  bash: 'terminal.sh',
  sh: 'terminal.sh',
  sql: 'query.sql',
  java: 'Main.java',
  cpp: 'main.cpp',
  c: 'main.c',
};

interface CodeBoxProps {
  code: string;
  lang: string;
  filename?: string;
  language: Language;
}

function CodeBox({ code, lang, filename, language }: CodeBoxProps) {
  const [copied, setCopied] = useState(false);
  const t = COPY[language];

  const cleanCode = code.replace(/\n$/, '');
  const displayName = filename || DEFAULT_FILENAMES[lang] || (lang ? `snippet.${lang}` : 'code.txt');

  const highlighted = useMemo(() => {
    try {
      if (lang && hljs.getLanguage(lang)) {
        return hljs.highlight(cleanCode, { language: lang }).value;
      }
      return hljs.highlightAuto(cleanCode).value;
    } catch {
      return cleanCode
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    }
  }, [cleanCode, lang]);

  const lines = useMemo(() => cleanCode.split('\n'), [cleanCode]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(cleanCode);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = cleanCode;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const blob = new Blob([cleanCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = displayName;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="my-4 rounded-2xl overflow-hidden border border-slate-800/80 shadow-lg code-editor-surface">
      <div className="flex items-center justify-between gap-2 px-3 sm:px-4 py-2 bg-[#1E2942] border-b border-white/[0.08]">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
          </div>
          <span className="inline-flex items-center gap-1.5 text-[12px] text-slate-100 font-mono-code whitespace-nowrap">
            <FileCode2 className="w-3.5 h-3.5 text-slate-300 shrink-0" />
            {displayName}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.1] hover:bg-white/[0.18] text-slate-100 text-[11.5px] font-medium transition active:scale-95 whitespace-nowrap"
            aria-label={t.copy}
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-300">{t.copied}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>{t.copy}</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="hidden sm:inline-flex items-center justify-center p-1.5 rounded-lg bg-white/[0.08] hover:bg-white/[0.16] text-slate-200 transition active:scale-95"
            title={t.download}
            aria-label={t.download}
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto custom-scroll py-3 px-0 text-[12.5px] leading-[1.65]">
        <div className="flex min-w-max">
          <div
            className="select-none text-right pr-3 pl-4 text-slate-500/80 font-mono-code border-r border-white/[0.06]"
            aria-hidden="true"
          >
            {lines.map((_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>
          <pre className="!m-0 !p-0 !pl-4 !pr-5 !bg-transparent font-mono-code">
            <code
              className={`language-${lang || 'plaintext'} font-mono-code`}
              dangerouslySetInnerHTML={{ __html: highlighted }}
            />
          </pre>
        </div>
      </div>
    </div>
  );
}

interface MarkdownRendererProps {
  content: string;
  language: Language;
}

export function MarkdownRenderer({ content, language }: MarkdownRendererProps) {
  return (
    <div className="prose-editorial text-[0.97rem]">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a({ href, children, ...props }) {
            return (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                {...props}
              >
                {children}
              </a>
            );
          },
          table({ children }) {
            return (
              <div className="my-4 w-full max-w-full overflow-x-auto table-scroll-wrap custom-scroll rounded-2xl border border-black/[0.08] dark:border-white/[0.1] bg-white/85 dark:bg-zinc-900/65">
                <table className="border-collapse text-left text-[13px] sm:text-sm">
                  {children}
                </table>
              </div>
            );
          },
          thead({ children }) {
            return (
              <thead className="bg-black/[0.035] dark:bg-white/[0.06] border-b border-black/[0.08] dark:border-white/[0.1]">
                {children}
              </thead>
            );
          },
          th({ children }) {
            return (
              <th className="px-3.5 py-2.5 font-semibold text-zinc-900 dark:text-zinc-100 whitespace-nowrap">
                {children}
              </th>
            );
          },
          td({ children }) {
            return (
              <td className="px-3.5 py-2.5 border-t border-black/[0.05] dark:border-white/[0.06] text-zinc-700 dark:text-zinc-300">
                {children}
              </td>
            );
          },
          pre({ children }) {
            return <>{children}</>;
          },
          code({ className, children, node }) {
            const rawCode = String(children ?? '');
            const match = /language-([\w+-]+)/.exec(className || '');
            const isBlock = Boolean(match) || rawCode.includes('\n');

            if (!isBlock) {
              return <code className="font-mono-code">{children}</code>;
            }

            const lang = (match?.[1] || '').toLowerCase();
            // Extract optional `filename=...` meta info from markdown fence
            const meta = (node?.data as { meta?: string } | undefined)?.meta || '';
            const filenameMatch = /filename=([^\s]+)/i.exec(meta);
            const filename = filenameMatch?.[1];

            if (lang === 'chart') {
              try {
                const parsed = JSON.parse(rawCode) as ChartSpec;
                if (parsed && Array.isArray(parsed.data)) {
                  return <ChartCard spec={parsed} />;
                }
              } catch {
                // Fall through to code box if chart JSON is incomplete during streaming
              }
            }

            return (
              <CodeBox
                code={rawCode}
                lang={lang}
                filename={filename}
                language={language}
              />
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
