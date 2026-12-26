import type { Language } from '../types';

export const APP_INFO = {
  platformName: 'All in One AI Platform',
  shortName: 'All in One AI',
  developer: 'ANKAN BERA',
  organization: 'ANKAN CORPORATION',
  email: 'imankrishna@gmail.com',
  portfolio: 'https://ankancorporation.netlify.app/',
  github: 'https://github.com/ANKANBERA',
  version: '1.0',
  modelPillBrand: 'All in One v2.0',
};

export interface CopySet {
  newChat: string;
  chatHistory: string;
  about: string;
  settings: string;
  help: string;
  getApp: string;
  recentChats: string;
  noChatsYet: string;
  searchChats: string;
  developer: string;
  developedBy: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  inputPlaceholder: string;
  freeModels: string;
  deepThink: string;
  enterToSend: string;
  shiftEnter: string;
  disclaimer: string;
  copy: string;
  copied: string;
  download: string;
  regenerate: string;
  readAloud: string;
  stopReading: string;
  listening: string;
  voiceUnsupported: string;
  voiceError: string;
  sampleBadge: string;
  deleteConfirm: string;
  cancel: string;
  delete: string;
  close: string;
  save: string;
  retry: string;
  refresh: string;
  clear: string;
  searchModels: string;
  selectModelTitle: string;
  liveBadge: string;
  fallbackBadge: string;
  noModelsFound: string;
  loadingModels: string;
  settingsTitle: string;
  themeLabel: string;
  light: string;
  dark: string;
  fontSizeLabel: string;
  fontFamilyLabel: string;
  fontSans: string;
  fontSerif: string;
  installTitle: string;
  installSubtitle: string;
  installNow: string;
  installedAlready: string;
  iosInstallHint: string;
  openGithub: string;
  noKeyReady: string;
  ollamaUrlLabel: string;
  fontSm: string;
  fontMd: string;
  fontLg: string;
  languageLabel: string;
  providerLabel: string;
  apiKeyLabel: string;
  apiKeyHint: string;
  apiKeySaved: string;
  apiKeyMissing: string;
  changeKey: string;
  clearKey: string;
  getKeyLink: string;
  dangerZone: string;
  clearAllChats: string;
  clearAllConfirm: string;
  allChatsCleared: string;
  logout: string;
  aboutTitle: string;
  aboutSubtitle: string;
  featuresTitle: string;
  providersTitle: string;
  roadmapNote: string;
  loginTitle: string;
  loginSubtitle: string;
  nameLabel: string;
  namePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  continueBtn: string;
  welcomeBack: string;
  chooseProviderTitle: string;
  chooseProviderSubtitle: string;
  setupKeyTitle: string;
  setupKeySubtitle: string;
  startChatting: string;
  skipForNow: string;
  localOnlyNote: string;
  missingKeyPromptTitle: string;
  missingKeyPromptBody: string;
  configureKeyBtn: string;
  mobileHome: string;
  mobileChat: string;
  mobileModels: string;
  mobileSettings: string;
  helpTitle: string;
  quickCards: {
    createTitle: string;
    createSub: string;
    createPrompt: string;
    codeTitle: string;
    codeSub: string;
    codePrompt: string;
    designTitle: string;
    designSub: string;
    designPrompt: string;
    analyzeTitle: string;
    analyzeSub: string;
    analyzePrompt: string;
  };
  errors: {
    network: string;
    auth: string;
    rateLimit: string;
    notFound: string;
    server: string;
    unknown: string;
    corsNvidia: string;
    fetchFallback: string;
    emptyNameEmail: string;
    invalidEmail: string;
    emptyKey: string;
  };
}

export const COPY: Record<Language, CopySet> = {
  en: {
    newChat: 'New Chat',
    chatHistory: 'Chat History',
    about: 'About',
    settings: 'Settings',
    help: 'Help',
    getApp: 'GET APP',
    recentChats: 'RECENT CHATS',
    noChatsYet: 'No conversations yet',
    searchChats: 'Search chats...',
    developer: 'Developer',
    developedBy: 'Developed By',
    heroEyebrow: 'All in One AI Platform',
    heroTitle: "Hello, I'm your All in One AI",
    heroSubtitle: 'How can I help you today?',
    inputPlaceholder: 'Ask me anything...',
    freeModels: 'Free Models',
    deepThink: 'Deep Think',
    enterToSend: 'Enter to send',
    shiftEnter: 'Shift + Enter for new line',
    disclaimer: 'All in One AI can make mistakes. Verify important details. Keys stay only in your browser.',
    copy: 'Copy',
    copied: 'Copied',
    download: 'Download',
    regenerate: 'Regenerate',
    readAloud: 'Read aloud',
    stopReading: 'Stop',
    listening: 'Listening... speak now',
    voiceUnsupported: 'Voice input is not supported in this browser. Please try Chrome or Edge.',
    voiceError: 'Could not capture voice input. Please check microphone permission.',
    sampleBadge: 'Sample',
    deleteConfirm: 'Delete?',
    cancel: 'Cancel',
    delete: 'Delete',
    close: 'Close',
    save: 'Save',
    retry: 'Retry',
    refresh: 'Refresh',
    clear: 'Clear',
    searchModels: 'Search free models...',
    selectModelTitle: 'Choose a Free Model',
    liveBadge: 'Live',
    fallbackBadge: 'Fallback List',
    noModelsFound: 'No models matched your search.',
    loadingModels: 'Fetching free models...',
    settingsTitle: 'Settings',
    themeLabel: 'Appearance Theme',
    light: 'Light',
    dark: 'Dark',
    fontSizeLabel: 'Font Size',
    fontFamilyLabel: 'Font Style',
    fontSans: 'Clean Sans',
    fontSerif: 'Editorial Serif',
    installTitle: 'Install All in One AI App',
    installSubtitle: 'Install as a lightweight standalone PWA for fast full-screen chat on mobile & desktop.',
    installNow: 'Install App',
    installedAlready: 'Already running as installed app',
    iosInstallHint: 'On iPhone/iPad Safari: tap Share → Add to Home Screen.',
    openGithub: 'View on GitHub',
    noKeyReady: 'No API Key needed — ready to chat!',
    ollamaUrlLabel: 'Ollama Base URL',
    fontSm: 'Small',
    fontMd: 'Medium',
    fontLg: 'Large',
    languageLabel: 'Interface Language',
    providerLabel: 'AI Provider',
    apiKeyLabel: 'API Key',
    apiKeyHint: 'Stored strictly in browser localStorage. Never sent to any third-party server.',
    apiKeySaved: 'Key saved locally',
    apiKeyMissing: 'No API key added yet',
    changeKey: 'Save / Change Key',
    clearKey: 'Clear Key',
    getKeyLink: 'Get API Key',
    dangerZone: 'Chat Storage',
    clearAllChats: 'Clear All Chat History',
    clearAllConfirm: 'Tap again to clear all',
    allChatsCleared: 'All chat history cleared.',
    logout: 'Switch Account',
    aboutTitle: 'About Platform',
    aboutSubtitle: 'An editorial, multi-provider AI chat workspace crafted for speed, clarity, and privacy.',
    featuresTitle: 'Platform Features',
    providersTitle: 'Supported AI Providers',
    roadmapNote: 'Note: This release focuses on the web AI chat platform (Version 1.0). Native mobile app & built-in IDE will be released in a future update.',
    loginTitle: 'Welcome to All in One AI',
    loginSubtitle: 'Sign in locally with your name and email to save chats and preferences on this device.',
    nameLabel: 'Full Name',
    namePlaceholder: 'e.g. Ankan Bera',
    emailLabel: 'Email Address',
    emailPlaceholder: 'you@example.com',
    continueBtn: 'Continue',
    welcomeBack: 'Welcome',
    chooseProviderTitle: 'Choose Your AI Provider',
    chooseProviderSubtitle: 'Select where your chats connect. You can switch providers anytime in Settings.',
    setupKeyTitle: 'Add Your API Key',
    setupKeySubtitle: 'Your key stays exclusively inside this browser via localStorage.',
    startChatting: 'Save & Start Chatting',
    skipForNow: 'Skip for now (Explore UI & Models)',
    localOnlyNote: '100% local privacy — no backend database.',
    missingKeyPromptTitle: 'API Key Required to Chat Live',
    missingKeyPromptBody: 'Add a free API key for the selected provider to send live messages and receive real AI replies.',
    configureKeyBtn: 'Configure API Key',
    mobileHome: 'Home',
    mobileChat: 'Chat',
    mobileModels: 'Models',
    mobileSettings: 'Settings',
    helpTitle: 'Help & Shortcuts',
    quickCards: {
      createTitle: 'Create',
      createSub: 'Write, brainstorm & more',
      createPrompt: 'Write a crisp editorial article introducing a modern All-in-One AI Workspace in Bengali and English.',
      codeTitle: 'Code',
      codeSub: 'Python, JS, Web & more',
      codePrompt: 'Create a responsive single-file HTML landing page hero section with glassmorphism and clean typography.',
      designTitle: 'Design',
      designSub: 'Layouts, UI & ideas',
      designPrompt: 'Compare ChatGPT, Gemini, and Claude UI layouts in a Markdown table and suggest 5 original improvements.',
      analyzeTitle: 'Analyze',
      analyzeSub: 'Data, charts & insights',
      analyzePrompt: 'Show a comparison of AI response latency and context window across 4 open models with a small bar chart and table.',
    },
    errors: {
      network: 'Network error: Unable to reach the AI provider. Check your internet connection and try again.',
      auth: 'Authentication failed (401/403): Your API key appears invalid or expired. Update it in Settings.',
      rateLimit: 'Rate limit reached (429): Please wait a moment or switch to another free model.',
      notFound: 'Model unavailable (404): This model may be deprecated. Pick another free model from the bottom sheet.',
      server: 'Provider server error (5xx): The AI service is temporarily busy. Try again shortly.',
      unknown: 'Something went wrong while contacting the provider.',
      corsNvidia: 'Direct browser requests to NVIDIA NIM may be blocked by CORS or require a valid key. Showing curated fallback models.',
      fetchFallback: 'Could not fetch live models right now. Showing curated fallback free models.',
      emptyNameEmail: 'Please enter both your name and email address.',
      invalidEmail: 'Please enter a valid email address.',
      emptyKey: 'Please paste a valid API key first.',
    },
  },
  bn: {
    newChat: 'নতুন চ্যাট',
    chatHistory: 'চ্যাট হিস্ট্রি',
    about: 'অ্যাবাউট',
    settings: 'সেটিংস',
    help: 'সাহায্য',
    getApp: 'GET APP',
    recentChats: 'সাম্প্রতিক চ্যাট',
    noChatsYet: 'এখনও কোনো চ্যাট নেই',
    searchChats: 'চ্যাট খুঁজুন...',
    developer: 'ডেভেলপার',
    developedBy: 'নির্মাতা',
    heroEyebrow: 'All in One AI Platform',
    heroTitle: 'নমস্কার, আমি আপনার All in One AI',
    heroSubtitle: 'আজ কীভাবে সাহায্য করতে পারি?',
    inputPlaceholder: 'যেকোনো প্রশ্ন লিখুন...',
    freeModels: 'ফ্রি মডেল',
    deepThink: 'ডিপ থিংক',
    enterToSend: 'পাঠাতে Enter',
    shiftEnter: 'নতুন লাইনের জন্য Shift + Enter',
    disclaimer: 'AI ভুল তথ্য দিতে পারে। গুরুত্বপূর্ণ তথ্য যাচাই করুন। আপনার API Key শুধু ব্রাউজারেই সংরক্ষিত থাকে।',
    copy: 'কপি',
    copied: 'কপি হয়েছে',
    download: 'ডাউনলোড',
    regenerate: 'আবার উত্তর',
    readAloud: 'শুনুন',
    stopReading: 'থামান',
    listening: 'শুনছি... এখন বলুন',
    voiceUnsupported: 'এই ব্রাউজারে ভয়েস ইনপুট সমর্থিত নয়। অনুগ্রহ করে Chrome বা Edge ব্যবহার করুন।',
    voiceError: 'মাইক্রোফোন থেকে কথা নেওয়া যায়নি। মাইক পারমিশন চেক করুন।',
    sampleBadge: 'নমুনা',
    deleteConfirm: 'মুছবেন?',
    cancel: 'বাতিল',
    delete: 'মুছুন',
    close: 'বন্ধ করুন',
    save: 'সেভ করুন',
    retry: 'আবার চেষ্টা',
    refresh: 'রিফ্রেশ',
    clear: 'মুছে ফেলুন',
    searchModels: 'ফ্রি মডেল খুঁজুন...',
    selectModelTitle: 'একটি ফ্রি মডেল বেছে নিন',
    liveBadge: 'লাইভ',
    fallbackBadge: 'ফলব্যাক লিস্ট',
    noModelsFound: 'আপনার খোঁজা কোনো মডেল পাওয়া যায়নি।',
    loadingModels: 'ফ্রি মডেল লোড হচ্ছে...',
    settingsTitle: 'সেটিংস',
    themeLabel: 'থিম নির্বাচন',
    light: 'লাইট',
    dark: 'ডার্ক',
    fontSizeLabel: 'লেখার সাইজ',
    fontFamilyLabel: 'ফন্ট স্টাইল',
    fontSans: 'ক্লিন স্যান্স',
    fontSerif: 'সেরিফ (বইয়ের মতো)',
    installTitle: 'All in One AI অ্যাপ ইনস্টল করুন',
    installSubtitle: 'মোবাইল ও ডেস্কটপে নেটিভ অ্যাপের মতো দ্রুত চালাতে PWA হিসেবে ইনস্টল করুন।',
    installNow: 'অ্যাপ ইনস্টল করুন',
    installedAlready: 'অ্যাপটি ইতিমধ্যেই ইনস্টল করা আছে',
    iosInstallHint: 'iPhone/iPad Safari-তে: Share → Add to Home Screen ট্যাপ করুন।',
    openGithub: 'GitHub-এ দেখুন',
    noKeyReady: 'API Key ছাড়াই সরাসরি চ্যাট শুরু করতে পারবেন!',
    ollamaUrlLabel: 'Ollama Base URL',
    fontSm: 'ছোট',
    fontMd: 'মাঝারি',
    fontLg: 'বড়',
    languageLabel: 'ভাষা',
    providerLabel: 'AI প্রোভাইডার',
    apiKeyLabel: 'API Key',
    apiKeyHint: 'API Key শুধুমাত্র আপনার ব্রাউজারের localStorage-এ সেভ থাকবে। বাইরে কোথাও পাঠানো হয় না।',
    apiKeySaved: 'Key ব্রাউজারে সেভ আছে',
    apiKeyMissing: 'এখনও কোনো API Key দেওয়া হয়নি',
    changeKey: 'Key সেভ / পরিবর্তন',
    clearKey: 'Key মুছে ফেলুন',
    getKeyLink: 'API Key নিন',
    dangerZone: 'চ্যাট স্টোরেজ',
    clearAllChats: 'সব চ্যাট হিস্ট্রি মুছে ফেলুন',
    clearAllConfirm: 'নিশ্চিত করতে আবার ক্লিক করুন',
    allChatsCleared: 'সব চ্যাট হিস্ট্রি মুছে ফেলা হয়েছে।',
    logout: 'অ্যাকাউন্ট পরিবর্তন',
    aboutTitle: 'প্ল্যাটফর্ম সম্পর্কে',
    aboutSubtitle: 'পরিষ্কার, দ্রুত ও গোপনীয়তা-সুরক্ষিত মাল্টি-প্রোভাইডার AI চ্যাট প্ল্যাটফর্ম।',
    featuresTitle: 'প্ল্যাটফর্মের বৈশিষ্ট্য',
    providersTitle: 'সমর্থিত AI প্রোভাইডার',
    roadmapNote: 'বিশেষ দ্রষ্টব্য: এই ভার্সনটি (Version 1.0) শুধুমাত্র ওয়েব AI চ্যাট প্ল্যাটফর্ম। নেটিভ মোবাইল অ্যাপ ও বিল্ট-ইন IDE পরবর্তী আপডেটে আসবে।',
    loginTitle: 'All in One AI-এ স্বাগতম',
    loginSubtitle: 'এই ডিভাইসে চ্যাট ও সেটিংস সেভ রাখতে আপনার নাম ও ইমেইল দিয়ে লগইন করুন।',
    nameLabel: 'আপনার নাম',
    namePlaceholder: 'যেমন: অঙ্কন বেরা',
    emailLabel: 'ইমেইল ঠিকানা',
    emailPlaceholder: 'you@example.com',
    continueBtn: 'এগিয়ে যান',
    welcomeBack: 'স্বাগতম',
    chooseProviderTitle: 'AI প্রোভাইডার বেছে নিন',
    chooseProviderSubtitle: 'কোন সার্ভিস ব্যবহার করতে চান নির্বাচন করুন। পরে Settings থেকে বদলাতে পারবেন।',
    setupKeyTitle: 'আপনার API Key দিন',
    setupKeySubtitle: 'Key শুধুমাত্র আপনার ব্রাউজারের localStorage-এ নিরাপদে থাকবে।',
    startChatting: 'সেভ করে চ্যাট শুরু করুন',
    skipForNow: 'এখন এড়িয়ে যান (UI ও মডেল দেখুন)',
    localOnlyNote: '১০০% লোকাল প্রাইভেসি — কোনো সার্ভারে ডেটা যায় না।',
    missingKeyPromptTitle: 'লাইভ চ্যাটের জন্য API Key প্রয়োজন',
    missingKeyPromptBody: 'রিয়েল AI উত্তর পেতে নির্বাচিত প্রোভাইডারের একটি ফ্রি API Key যুক্ত করুন।',
    configureKeyBtn: 'API Key দিন',
    mobileHome: 'হোম',
    mobileChat: 'চ্যাট',
    mobileModels: 'মডেল',
    mobileSettings: 'সেটিংস',
    helpTitle: 'সাহায্য ও শর্টকাট',
    quickCards: {
      createTitle: 'তৈরি করুন',
      createSub: 'লেখা, আইডিয়া ও গল্প',
      createPrompt: 'All in One AI Platform নিয়ে একটি সুন্দর ও সংক্ষিপ্ত প্রবন্ধ বাংলা ও ইংরেজিতে লিখে দাও।',
      codeTitle: 'কোড',
      codeSub: 'Python, JS, HTML ও ওয়েব',
      codePrompt: 'একটি আধুনিক Glassmorphism ল্যান্ডিং পেজ hero section-এর সম্পূর্ণ index.html কোড দাও।',
      designTitle: 'ডিজাইন',
      designSub: 'লেআউট, UI ও ধারণা',
      designPrompt: 'ChatGPT, Gemini এবং Claude-এর UI ডিজাইনের তুলনা করে একটি সুন্দর টেবিল দাও।',
      analyzeTitle: 'বিশ্লেষণ',
      analyzeSub: 'ডেটা, চার্ট ও তথ্য',
      analyzePrompt: '৪টি জনপ্রিয় ফ্রি AI মডেলের গতি ও কন্টেক্সট উইন্ডো তুলনা করে একটি চার্ট ও টেবিল দেখাও।',
    },
    errors: {
      network: 'নেটওয়ার্ক সমস্যা: AI সার্ভারে সংযোগ করা যাচ্ছে না। ইন্টারনেট চেক করে আবার চেষ্টা করুন।',
      auth: 'API Key ভুল বা মেয়াদোত্তীর্ণ (401/403)। অনুগ্রহ করে Settings থেকে সঠিক API Key দিন।',
      rateLimit: 'অনেক অনুরোধ হয়েছে (429)। কিছুক্ষণ অপেক্ষা করুন অথবা অন্য ফ্রি মডেল বেছে নিন।',
      notFound: 'এই মডেলটি এখন উপলব্ধ নয় (404)। নিচের Model List থেকে অন্য মডেল বেছে নিন।',
      server: 'সার্ভারে সাময়িক সমস্যা (5xx)। একটু পরে আবার চেষ্টা করুন।',
      unknown: 'প্রোভাইডারের সাথে যোগাযোগে একটি সমস্যা হয়েছে।',
      corsNvidia: 'ব্রাউজার থেকে NVIDIA NIM সরাসরি CORS বা Key-এর কারণে ব্লক হতে পারে। তাই ফলব্যাক মডেল তালিকা দেখানো হচ্ছে।',
      fetchFallback: 'এই মুহূর্তে লাইভ মডেল আনা যায়নি। তাই বাছাই করা ফলব্যাক ফ্রি মডেল তালিকা দেখানো হচ্ছে।',
      emptyNameEmail: 'অনুগ্রহ করে আপনার নাম ও ইমেইল দুটোই লিখুন।',
      invalidEmail: 'অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা লিখুন।',
      emptyKey: 'অনুগ্রহ করে প্রথমে একটি বৈধ API Key লিখুন।',
    },
  },
};
