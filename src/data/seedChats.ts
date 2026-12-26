import type { ChatSession } from '../types';

export function createSeedChats(): ChatSession[] {
  const now = new Date();
  const fmt = (minsAgo: number) => new Date(now.getTime() - minsAgo * 60000).toISOString();

  return [
    {
      id: 'seed-ai-website-code',
      title: 'AI Website Code',
      icon: 'code',
      createdAt: fmt(42),
      updatedAt: fmt(40),
      isSample: true,
      messages: [
        {
          id: 'seed-m1-u',
          role: 'user',
          content: 'Create a clean, responsive AI landing page hero in index.html with modern typography, plus a small performance chart comparing open models.',
          timestamp: fmt(42),
          isSample: true,
        },
        {
          id: 'seed-m1-a',
          role: 'assistant',
          content: `Here is a crisp, responsive **index.html** hero page crafted for **All in One AI Platform**, followed by a quick comparison chart and model summary table.

\`\`\`html filename=index.html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>All in One AI Platform</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      font-family: Georgia, serif;
      background: #F8F8F8;
      color: #111111;
    }
    .hero {
      max-width: 680px;
      padding: 3rem 2.5rem;
      border-radius: 24px;
      background: rgba(255, 255, 255, 0.85);
      backdrop-filter: blur(20px);
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.06);
      text-align: center;
    }
    .cta {
      display: inline-block;
      margin-top: 1.5rem;
      padding: 0.85rem 1.75rem;
      border-radius: 999px;
      background: #111111;
      color: #FFFFFF;
      text-decoration: none;
    }
  </style>
</head>
<body>
  <main class="hero">
    <h1>Welcome to All in One AI</h1>
    <p>Build, write, and analyze with free open models.</p>
    <a class="cta" href="#chat">Start Chatting</a>
  </main>
</body>
</html>
\`\`\`

### Response Speed Overview

\`\`\`chart
{
  "title": "Sample Throughput Comparison (Tokens / sec)",
  "subtitle": "Illustrative benchmark for quick selection",
  "type": "bar",
  "unit": "t/s",
  "data": [
    { "label": "Llama 3.3", "value": 84 },
    { "label": "Qwen 2.5", "value": 72 },
    { "label": "Gemma 3", "value": 96 },
    { "label": "DeepSeek", "value": 58 },
    { "label": "Mistral", "value": 88 }
  ]
}
\`\`\`

| Model | Best For | Context Window | Access |
| :--- | :--- | :---: | :---: |
| **Llama 3.3 70B** | General chat & writing | 128K | Free |
| **DeepSeek R1** | Reasoning & debugging | 64K | Free |
| **Qwen 2.5 72B** | Bengali & English code | 32K–128K | Free |
| **Gemma 3 27B** | Fast everyday replies | 96K | Free |

> Tip: Switch between **OpenRouter**, **Hugging Face**, and **NVIDIA NIM** anytime using the **Model Selector** below the input box.`,
          timestamp: fmt(40),
          modelName: 'All in One v2.0',
          provider: 'openrouter',
          isSample: true,
        },
      ],
    },
    {
      id: 'seed-travel-plan',
      title: 'Travel Plan Idea',
      icon: 'travel',
      createdAt: fmt(360),
      updatedAt: fmt(358),
      isSample: true,
      messages: [
        {
          id: 'seed-m2-u',
          role: 'user',
          content: 'দার্জিলিং ও কালিম্পং-এর জন্য একটি সুন্দর ৩ দিনের ভ্রমণ পরিকল্পনা তৈরি করে দাও।',
          timestamp: fmt(360),
          isSample: true,
        },
        {
          id: 'seed-m2-a',
          role: 'assistant',
          content: `**দার্জিলিং ও কালিম্পং** ঘোরার জন্য একটি পরিষ্কার, আরামদায়ক **৩ দিনের পরিকল্পনা** নিচে দেওয়া হলো:

### দিনভিত্তিক সূচি

| দিন | সকাল | দুপুর | সন্ধ্যা |
| :--- | :--- | :--- | :--- |
| **দিন ১ (দার্জিলিং)** | NJP থেকে যাত্রা, হোটেলে চেক-ইন | হিমালয়ান জু ও হিমালয়ান মাউন্টেনিয়ারিং ইনস্টিটিউট | ম্যাল রোড ও কাভেন্টার্স-এ কফি |
| **দিন ২ (ভিউ ও চা)** | টাইগার হিল সূর্যোদয় ও বাতাসিয়া লুপ | পিস প্যাগোডা ও হ্যাপি ভ্যালি টি এস্টেট | ঘুম টয় ট্রেন অভিজ্ঞতা |
| **দিন ৩ (কালিম্পং)** | ডেলো হিল ও মর্গ্যান হাউস | ডারপিন মনেস্ট্রি ও ক্যাকটাস নার্সারি | ফেরার যাত্রা শুরু |

### আনুমানিক বাজেট বণ্টন (প্রতি জন)

\`\`\`chart
{
  "title": "Estimated 3-Day Budget Split (INR)",
  "subtitle": "Per person comfortable budget estimate",
  "type": "bar",
  "unit": "₹",
  "data": [
    { "label": "Stay", "value": 3600 },
    { "label": "Cab", "value": 2800 },
    { "label": "Food", "value": 1600 },
    { "label": "Tickets", "value": 900 }
  ]
}
\`\`\`

### প্রয়োজনীয় টিপস
- **পোশাক:** হালকা উলের জ্যাকেট ও আরামদায়ক হাঁটার জুতো সাথে রাখুন।
- **সময়:** টাইগার হিলে সূর্যোদয় দেখতে ভোর **৪:০০টার** মধ্যে রওনা দিন।
- **বুকিং:** পিক সিজনে আগে থেকেই হোটেল ও শেয়ারড ক্যাব বুক করে নেওয়া ভালো।`,
          timestamp: fmt(358),
          modelName: 'All in One v2.0',
          provider: 'openrouter',
          isSample: true,
        },
      ],
    },
    {
      id: 'seed-python-roadmap',
      title: 'Python Learning Roadmap',
      icon: 'learn',
      createdAt: fmt(1800),
      updatedAt: fmt(1795),
      isSample: true,
      messages: [
        {
          id: 'seed-m3-u',
          role: 'user',
          content: 'Give me an 8-week Python Learning Roadmap with a starter script and weekly practice chart.',
          timestamp: fmt(1800),
          isSample: true,
        },
        {
          id: 'seed-m3-a',
          role: 'assistant',
          content: `Here is a focused **8-week Python Learning Roadmap** built for steady daily progress.

### Core Milestones
1. **Weeks 1–2 — Foundations:** Variables, loops, conditionals, functions, lists, and dictionaries.
2. **Weeks 3–4 — Problem Solving:** File I/O, JSON, error handling, virtual environments, and OOP basics.
3. **Weeks 5–6 — Practical Projects:** Build REST APIs with **FastAPI**, scrape safely, or automate spreadsheets.
4. **Weeks 7–8 — Data & AI:** Learn \`pandas\`, clean visualization, and call LLM APIs.

\`\`\`python filename=roadmap_tracker.py
from dataclasses import dataclass

@dataclass
class WeekGoal:
    week: int
    topic: str
    hours: int
    completed: bool = False

plan = [
    WeekGoal(1, "Syntax & Data Types", 6, True),
    WeekGoal(2, "Functions & Collections", 8, True),
    WeekGoal(3, "OOP & Modules", 8, False),
    WeekGoal(4, "APIs & FastAPI", 10, False),
]

for item in plan:
    status = "Done" if item.completed else "Next"
    print(f"Week {item.week}: {item.topic} ({item.hours}h) — [{status}]")
\`\`\`

\`\`\`chart
{
  "title": "Recommended Weekly Practice Hours",
  "subtitle": "Steady 8-week growth curve",
  "type": "line",
  "unit": "hrs",
  "data": [
    { "label": "W1", "value": 5 },
    { "label": "W2", "value": 6 },
    { "label": "W3", "value": 7 },
    { "label": "W4", "value": 8 },
    { "label": "W5", "value": 9 },
    { "label": "W6", "value": 9 },
    { "label": "W7", "value": 10 },
    { "label": "W8", "value": 11 }
  ]
}
\`\`\`

Keep shipping **one tiny script every weekend** — consistency beats cramming.`,
          timestamp: fmt(1795),
          modelName: 'All in One v2.0',
          provider: 'huggingface',
          isSample: true,
        },
      ],
    },
  ];
}
