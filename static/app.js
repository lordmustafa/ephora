(() => {
  const body = document.body;
  const defaultModel = body.dataset.defaultModel || "nvidia/nemotron-3-ultra-550b-a55b:free";
  let hasServerKey = body.dataset.hasServerKey === "true";

  function svgIcon(name, extraClass = "") {
    return `<svg class="ico ${extraClass}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  }

  const PERSONAS = {
    default: "",
    coder:
      "You are a Principal Software Engineer. Write clean, modular, production-ready code with concise explanations and edge-case handling.",
    architect:
      "You are an Interactive UI & Frontend Architect. Whenever asked to build a widget, app, dashboard, or graphic, output a complete, self-contained single-file ```html code block (with embedded CSS and JS) or ```svg block so it renders immediately in Ephora's Live Preview.",
    researcher:
      "You are a Deep Research Analyst. Structure answers clearly with summaries, comparisons, and practical takeaways.",
    bilingual:
      "You are an expert Arabic-English bilingual assistant. Respond fluently in clear, natural language matching the user.",
    custom: "",
  };

  const FEATURED_PROVIDER_IDS = ["openrouter", "gemini", "groq", "ollama"];

  const DEFAULT_PROVIDERS = {
    openrouter: {
      id: "openrouter",
      name: "OpenRouter",
      sub_en: "Recommended • 15+ Free Models",
      sub_ar: "موصى به • أكثر من 15 نموذج مجاني",
      badge: "Free",
      badge_ar: "مجاني",
      base_url: "https://openrouter.ai/api/v1",
      requires_key: true,
      key_url: "https://openrouter.ai/settings/keys",
      key_placeholder: "sk-or-v1-...",
      default_model: defaultModel,
      onboarding_steps: [
        "Open the OpenRouter keys page and sign in for free with Google or GitHub.",
        "Click 'Create Key', type any name, and copy your sk-or-v1-... key.",
        "Paste the key below and click 'Activate Key'.",
      ],
      onboarding_steps_ar: [
        "افتح صفحة المفاتيح بالزر أدناه وسجّل دخولك مجاناً بحساب Google أو GitHub.",
        "اضغط على Create Key لإنشاء مفتاح جديد ثم انسخه.",
        "الصق المفتاح في الخانة بالأسفل واضغط تفعيل المفتاح.",
      ],
    },
    gemini: {
      id: "gemini",
      name: "Google Gemini",
      sub_en: "Fast & Free from Google",
      sub_ar: "سريع ومجاني من Google",
      badge: "Free",
      badge_ar: "مجاني",
      base_url: "https://generativelanguage.googleapis.com/v1beta/openai",
      requires_key: true,
      key_url: "https://aistudio.google.com/apikey",
      key_placeholder: "AIzaSy...",
      default_model: "gemini-3.5-flash-lite",
      onboarding_steps: [
        "Open Google's official Gemini API key page and sign in.",
        "Click 'Create API key' and copy the key starting with AIzaSy...",
        "Paste it below and click 'Activate Key'.",
      ],
      onboarding_steps_ar: [
        "افتح صفحة مفاتيح Gemini الرسمية وسجّل بحسابك في Google.",
        "اضغط على Create API key لنسخ المفتاح المجاني.",
        "الصقه في الخانة بالأسفل واضغط تفعيل المفتاح.",
      ],
    },
    groq: {
      id: "groq",
      name: "GroqCloud",
      sub_en: "Ultra-fast responses (Free)",
      sub_ar: "سرعة رد فائقة ومجانية",
      badge: "Fast",
      badge_ar: "سريع جداً",
      base_url: "https://api.groq.com/openai/v1",
      requires_key: true,
      key_url: "https://console.groq.com/keys",
      key_placeholder: "gsk_...",
      default_model: "llama-3.3-70b-versatile",
      onboarding_steps: [
        "Open console.groq.com/keys and sign in for free.",
        "Click 'Create API Key' and copy your gsk_... key.",
        "Paste it below and click 'Activate Key'.",
      ],
      onboarding_steps_ar: [
        "افتح موقع Groq وسجّل حساباً مجانياً خلال ثوانٍ.",
        "اضغط Create API Key وانسخ المفتاح الذي يبدأ بـ gsk_.",
        "الصقه بالأسفل واضغط تفعيل المفتاح.",
      ],
    },
    ollama: {
      id: "ollama",
      name: "Ollama (Local)",
      sub_en: "Offline on your device • No key",
      sub_ar: "يعمل على جهازك بدون إنترنت أو مفتاح",
      badge: "Offline",
      badge_ar: "محلي",
      base_url: "http://127.0.0.1:11434/v1",
      requires_key: false,
      key_url: "https://ollama.com/download",
      key_placeholder: "لا يحتاج مفتاح",
      default_model: "llama3.2",
      onboarding_steps: [
        "Install Ollama on your computer from ollama.com.",
        "Run 'ollama run llama3.2' in your terminal.",
        "Click 'Activate Key' below — no API key needed.",
      ],
      onboarding_steps_ar: [
        "ثبّت برنامج Ollama على حاسوبك من الرابط أدناه.",
        "شغّل أمر ollama run llama3.2 في الطرفية.",
        "اضغط تفعيل بالأسفل مباشرة بدون الحاجة لأي مفتاح.",
      ],
    },
    cerebras: {
      id: "cerebras",
      name: "Cerebras",
      sub_en: "Free daily developer tokens",
      sub_ar: "رصيد يومي مجاني وسريع",
      badge: "Free",
      badge_ar: "مجاني",
      base_url: "https://api.cerebras.ai/v1",
      requires_key: true,
      key_url: "https://cloud.cerebras.ai/",
      key_placeholder: "csk-...",
      default_model: "llama-3.3-70b",
      onboarding_steps: [
        "Create a free account at cloud.cerebras.ai.",
        "Open 'API Keys' and copy your csk-... key.",
        "Paste it below and click 'Activate Key'.",
      ],
      onboarding_steps_ar: [
        "أنشئ حساباً مجانياً على موقع Cerebras.",
        "من قسم API Keys انسخ المفتاح الخاص بك.",
        "الصقه بالأسفل واضغط تفعيل المفتاح.",
      ],
    },
    mistral: {
      id: "mistral",
      name: "Mistral AI",
      sub_en: "Free tier for code & chat",
      sub_ar: "خطة مجانية للبرمجة والمحادثة",
      badge: "Free",
      badge_ar: "مجاني",
      base_url: "https://api.mistral.ai/v1",
      requires_key: true,
      key_url: "https://console.mistral.ai/api-keys",
      key_placeholder: "Mistral key...",
      default_model: "mistral-small-latest",
      onboarding_steps: [
        "Sign in at console.mistral.ai on the free Experiment plan.",
        "Create a new key under 'API Keys' and copy it.",
        "Paste it below and click 'Activate Key'.",
      ],
      onboarding_steps_ar: [
        "سجّل في موقع Mistral وفعل الخطة التجريبية المجانية.",
        "أنشئ مفتاحاً جديداً من قسم API Keys وانسخه.",
        "الصقه بالأسفل واضغط تفعيل المفتاح.",
      ],
    },
    github: {
      id: "github",
      name: "GitHub Models",
      sub_en: "Free using your GitHub account",
      sub_ar: "مجاني بحسابك في GitHub",
      badge: "Free",
      badge_ar: "مجاني",
      base_url: "https://models.inference.ai.azure.com",
      requires_key: true,
      key_url: "https://github.com/settings/tokens",
      key_placeholder: "github_pat_...",
      default_model: "gpt-4o-mini",
      onboarding_steps: [
        "Open github.com/settings/tokens on your GitHub account.",
        "Create a Personal Access Token and copy it.",
        "Paste it below to use GPT-4o-mini and DeepSeek-R1.",
      ],
      onboarding_steps_ar: [
        "افتح إعدادات Tokens في حسابك على GitHub.",
        "أنشئ مفتاح Personal Access Token وانسخه.",
        "الصقه بالأسفل لتشغيل GPT-4o-mini وDeepSeek مجاناً.",
      ],
    },
    huggingface: {
      id: "huggingface",
      name: "Hugging Face",
      sub_en: "Open-source models with free token",
      sub_ar: "نماذج مفتوحة المصدر بمفتاح مجاني",
      badge: "Free",
      badge_ar: "مجاني",
      base_url: "https://router.huggingface.co/v1",
      requires_key: true,
      key_url: "https://huggingface.co/settings/tokens",
      key_placeholder: "hf_...",
      default_model: "Qwen/Qwen2.5-Coder-32B-Instruct",
      onboarding_steps: [
        "Open huggingface.co/settings/tokens and sign in.",
        "Create a token starting with hf_... and copy it.",
        "Paste it below and click 'Activate Key'.",
      ],
      onboarding_steps_ar: [
        "افتح إعدادات المفاتيح في حسابك المجاني على Hugging Face.",
        "أنشئ مفتاحاً يبدأ بـ hf_ وانسخه.",
        "الصقه بالأسفل واضغط تفعيل المفتاح.",
      ],
    },
    custom: {
      id: "custom",
      name: "Custom API",
      sub_en: "Any OpenAI-compatible URL",
      sub_ar: "أي رابط خارجي متوافق مع OpenAI",
      badge: "Custom",
      badge_ar: "مخصص",
      base_url: "",
      requires_key: false,
      key_url: "",
      key_placeholder: "API Key (اختياري)",
      default_model: "",
      onboarding_steps: [
        "Enter the Base URL ending in /v1 (e.g. Together, DeepSeek, vLLM).",
        "Enter the model name and optional API key.",
        "Click 'Activate Key' to test the connection.",
      ],
      onboarding_steps_ar: [
        "أدخل رابط الخدمة (Base URL) المنتهي بـ /v1.",
        "اكتب اسم النموذج والمفتاح إن كانت الخدمة تطلبه.",
        "اضغط تفعيل المفتاح لفحص الاتصال وحفظه.",
      ],
    },
  };

  // Simplified Built-In Smart Tools (1-click toggles, zero complex setup)
  const STARTER_PLUGINS = [
    {
      id: "live_clock",
      name: "Live Date & Time",
      name_ar: "معرفة الوقت والتاريخ الحالي",
      enabled: true,
      builtin: true,
      instructions:
        "Provides exact real-time UTC and user local timestamp/timezone automatically.",
      instructions_ar: "يزوّد المساعد تلقائياً بالوقت والتاريخ الدقيق لتكون إجاباته المرتبطة بالزمن صحيحة.",
    },
    {
      id: "calc_engine",
      name: "Accurate Math Calculator",
      name_ar: "الحاسبة الرياضية الدقيقة",
      enabled: true,
      builtin: true,
      instructions:
        "When performing arithmetic formulas, emit [TOOL:calc(expression)] so Ephora appends verified math output.",
      instructions_ar: "يحسب المعادلات والأرقام بدقة تلقائياً داخل المحادثة بدون أخطاء تخمينية.",
    },
    {
      id: "flux_artist",
      name: "Auto Image Generator (FLUX)",
      name_ar: "توليد الصور التلقائي أثناء المحادثة",
      enabled: false,
      builtin: true,
      instructions:
        "Whenever the user asks for an illustration, emit [TOOL:imagine(detailed English visual prompt)] to generate a free FLUX image inline.",
      instructions_ar: "يسمح للمساعد برسم صور توضيحية مجانية تلقائياً داخل الرد عند الطلب.",
    },
    {
      id: "svg_architect",
      name: "Visual Diagrams (SVG)",
      name_ar: "رسم المخططات التوضيحية",
      enabled: false,
      builtin: true,
      instructions:
        "When explaining architectures or flows, include a self-contained ```svg diagram block for Live Preview.",
      instructions_ar: "يجعل المساعد يرسم مخططات توضيحية مرئية تفتح مباشرة في نافذة المعاينة.",
    },
  ];

  const STARTER_SKILLS = [
    {
      id: "skill_clean_code",
      name: "Clean & Tested Code",
      name_ar: "كتابة كود نظيف ومرتب",
      trigger: "/clean",
      enabled: true,
      builtin: true,
      rules:
        "Write clean, modular code, handle edge cases carefully, avoid unnecessary complexity, and keep explanations concise.",
    },
    {
      id: "skill_security_audit",
      name: "Security & Bug Check",
      name_ar: "فحص الأخطاء والثغرات الأمنية",
      trigger: "/audit",
      enabled: false,
      builtin: true,
      rules:
        "Check code and architectures for security issues (XSS, injection, leaked secrets) and suggest practical fixes.",
    },
    {
      id: "skill_arabic_tech",
      name: "Clear Arabic Explanation",
      name_ar: "شرح عربي مبسّط وواضح",
      trigger: "/ar",
      enabled: false,
      builtin: true,
      rules:
        "Explain technical concepts in clear, simple modern Arabic while keeping code terms and commands in inline code blocks.",
    },
  ];

  const STARTER_WORKFLOWS = [
    {
      id: "wf_idea_to_artifact",
      name: "Idea -> Plan -> Live UI",
      name_ar: "تحويل فكرة إلى خطة ثم واجهة جاهزة",
      description: "Turns a short app idea into a clear feature list and a live interactive HTML prototype.",
      description_ar: "يرتب فكرتك في نقاط واضحة ثم يصمم لها واجهة تفاعلية تشتغل أمامك في المعاينة.",
      steps: [
        {
          title: "Plan",
          prompt: "Create a clear, concise 5-point feature & UI plan for:\n\n{{input}}",
        },
        {
          title: "Interactive UI",
          prompt:
            "Based on this plan:\n{{prev_output}}\n\nBuild a complete single-file ```html interactive prototype (with CSS and JS) for: {{input}}",
        },
      ],
    },
    {
      id: "wf_code_security_refactor",
      name: "Write Code -> Review -> Improve",
      name_ar: "كتابة الكود ثم مراجعته وتحسينه",
      description: "Drafts code, checks it for bugs, and outputs the final improved version.",
      description_ar: "يكتب الكود الأولي ثم يراجعه لاكتشاف أي أخطاء ويخرج النسخة النهائية النظيفة.",
      steps: [
        {
          title: "Initial Code",
          prompt: "Write a clean initial solution for:\n\n{{input}}",
        },
        {
          title: "Review & Improve",
          prompt:
            "Review this code for bugs or edge cases and output the improved final version:\n\n{{prev_output}}",
        },
      ],
    },
  ];

  // Clear Bilingual Dictionary (EN & AR)
  const I18N = {
    en: {
      zeroTracePill: "Private",
      tagline: "Open AI Workspace",
      newChat: "New Chat",
      navChat: "Chat",
      navProviders: "AI Providers",
      navSkills: "Smart Skills",
      navWorkflows: "Workflows",
      navPlugins: "Helper Tools",
      navImages: "Image Generator",
      navVideo: "Video Scenes",
      navActivity: "Statistics",
      conversations: "Recent Chats",
      searchChats: "Search chats...",
      interactiveGuide: "Connect Free API Key",
      settings: "Settings",
      personaDefault: "General Assistant",
      personaCoder: "Software Engineer",
      personaArchitect: "UI Designer",
      personaResearcher: "Researcher",
      personaBilingual: "Arabic / English",
      personaCustom: "Custom Style",
      inspectorBtn: "Memory & Preview",
      welcomeTitle: "Welcome to Ephora",
      welcomeSubtitle:
        "A fast, open workspace for AI chat, coding, and free image generation — running directly in your browser with zero server storage.",
      welcomeConnectPrompt: "Click here to connect a free API key in 1 minute",
      welcomeConnectedReady: "Connected & ready — type your message below or choose a card",
      cardArtifactTitle: "Design & Preview Live UI",
      cardArtifactDesc: "Ask for any interactive HTML page or tool and test it side-by-side.",
      cardImagineTitle: "Free Image Generator",
      cardImagineDesc: "Open the dedicated image page to create high-resolution FLUX artwork.",
      cardSkillsTitle: "Build a Skill with AI",
      cardSkillsDesc: "Describe an idea in one line and your connected AI builds the skill automatically.",
      cardProviderTitle: "Providers Directory & Guided Setup",
      cardProviderDesc: "Explore free & paid models for every provider with step-by-step account tutorials.",
      providersHubTitle: "AI Providers & Models Guide",
      providersHubSubtitle: "Explore every supported provider, compare free and paid models, and follow a guided walkthrough to create an account and connect.",
      backToProvidersBtn: "All Providers",
      provTabModels: "Free & Paid Models",
      provTabGuide: "Account & Setup Tour",
      filterAllModels: "All",
      filterFreeModels: "Free Only",
      filterPaidModels: "Paid & Pro",
      refreshModelsListBtn: "Refresh List",
      freeModelsHeading: "Available Free Models",
      paidModelsHeading: "Paid & Advanced Models",
      prevStepBtn: "Previous Step",
      nextStepBtn: "Next Step",
      useProviderInChatBtn: "Use Provider in Chat",
      slashCommandsHeader: "Quick Commands",
      slashImagineDesc: "Create a free image directly in chat",
      slashArtifactDesc: "Build an interactive HTML/SVG live preview",
      slashCompactDesc: "Summarize older messages to free memory",
      slashCodeDesc: "Write clean, structured code",
      slashClearDesc: "Start a new chat",
      composerPlaceholder: "Type your message here, or type '/' for quick commands...",
      attach: "Attach File",
      voice: "Voice",
      runWorkflowOpt: "Run Workflow...",
      stop: "Stop",
      send: "Send",
      inspTabMemory: "Memory",
      inspTabTools: "Active",
      inspTabPreview: "Preview",
      ctxMemoryLabel: "Current Chat Memory",
      memHealthy: "Plenty of space",
      memModerate: "Half used",
      memHigh: "Almost full",
      memUsed: "Used",
      memRemaining: "Available",
      browserStorageSimple: "Browser cache:",
      memSaverTitle: "Automatic Memory Saver",
      win6: "High saving (last 6 messages)",
      win12: "Balanced — Recommended (last 12)",
      win24: "Extended (last 24 messages)",
      winAll: "Send entire conversation",
      freeMemoryBtn: "Summarize Old Messages & Free Memory",
      activeExtensionsTitle: "Skills & Tools Active in This Chat",
      managePluginsLink: "Tools",
      manageSkillsLink: "Skills",
      livePreviewTab: "Live View",
      sourceCodeTab: "Code",
      previewEmptyTitle: "No Live Preview Open Yet",
      previewEmptyDesc:
        "Ask the AI to build an HTML widget or SVG graphic and it will appear right here so you can interact with it.",
      skillsTitle: "Smart Skills",
      skillsSubtitle: "Enabled skills automatically guide the AI's style and instructions in chat.",
      skillsTabList: "My Saved Skills",
      skillsTabCreate: "Create Skill with AI",
      aiSkillBoxTitle: "Generate Skill Using Your Connected AI",
      aiSkillBoxDesc:
        "Describe in one sentence what you want the assistant to do, and AI will write the skill name, shortcut, and rules for you.",
      aiSkillGoalPlaceholder: "e.g., A skill that reviews Python code for bugs and suggests faster clean alternatives...",
      generateSkillAiBtn: "Generate Skill with AI",
      reviewSkillHeading: "Skill Details (Edit if needed before saving)",
      skillNameLabel: "Skill Name",
      skillTriggerLabel: "Quick Slash Shortcut (Optional)",
      skillRulesLabel: "Instructions for the AI",
      saveSkillBtn: "Save & Enable Skill",
      backToListBtn: "Back to List",
      workflowsTitle: "Sequential Workflows",
      workflowsSubtitle: "Break big tasks into sequential steps executed automatically in chat.",
      wfTabList: "Ready Workflows",
      wfTabCreate: "Create New Workflow",
      aiWfBoxTitle: "Generate Workflow Using Your Connected AI",
      aiWfBoxDesc: "Describe your big goal in one line, and your connected AI will break it into ready-to-run sequential steps.",
      aiWfGoalPlaceholder: "e.g., Turn a project idea into a technical plan, full UI code, and final review...",
      generateWfAiBtn: "Generate Workflow with AI",
      reviewWfHeading: "Workflow Steps (Edit if needed before saving)",
      wfNameLabel: "Workflow Name",
      wfDescLabel: "Short Description",
      addWfStepBtn: "Add Step",
      saveWfBtn: "Save Workflow",
      topbarMenuBtn: "Settings",
      personaMenuLabel: "Assistant Style",
      themeMenuLabel: "Switch Theme",
      langMenuLabel: "Switch Language",
      allSettingsMenuBtn: "Open Full Settings",
      pluginsTitle: "Smart Helper Tools",
      pluginsSubtitle: "One-click capabilities — turn on what you need so the assistant uses it automatically.",
      imagesPageTitle: "Provider-Aware Image Generator",
      imagesPageSubtitle: "Pick any AI provider and model to generate high-resolution artwork directly in your browser.",
      keylessReady: "Free • No Key Needed",
      imageProviderLabel: "Image Provider",
      imageEngineLabel: "Image Model",
      visualPromptLabel: "Image Description",
      aspectRatioLabel: "Size",
      negativePromptLabel: "Avoid (Optional)",
      enhancePromptBtn: "Improve Prompt with AI",
      generateImgBtn: "Create Image",
      imgPreviewHint: "Your generated image will appear here.",
      videoDirectorHeading: "Provider-Aware Video & Scene Generator",
      videoDirectorDesc: "Select any AI provider and video model to render an interactive animated scene or MP4 video with full camera direction.",
      videoProviderLabel: "Video Provider",
      videoModelLabel: "Video Model",
      videoRatioLabel: "Aspect Ratio",
      sceneConceptLabel: "Video & Scene Idea",
      buildStoryboardBtn: "Create Video & Scene",
      storyboardHint: "Your interactive video player and director script will appear here.",
      freeVideoSpacesLabel: "Additional open cloud video engines:",
      localTelemetrySub: "View your local usage on this device or your OpenRouter account usage.",
      statsTabLocal: "My Device Stats",
      statsTabCloud: "OpenRouter Account Log",
      resetStatsBtn: "Reset Local Counters",
      statPromptsLabel: "Messages Sent",
      statTokensLabel: "Total Tokens",
      statSpeedLabel: "Response Speed",
      statImagesLabel: "Images Created",
      groupByWorkspaceLabel: "Group by workspace",
      fetchActivityBtn: "Refresh Log",
      cloudReqLabel: "Total Requests",
      promptTokLabel: "Input Tokens",
      compTokLabel: "Output Tokens",
      totalSpendLabel: "Cost (USD)",
      emptyActivityTable: "Click 'Refresh Log' to load account data.",
      wizardTitle: "Connect a Free AI Key",
      wizStep1Heading: "Choose a free provider to continue:",
      moreProvidersLabel: "More providers or custom URL:",
      changeProviderBtn: "Change Provider",
      openKeyPageBtn: "Open Free API Key Page",
      baseUrlLabel: "Service URL (Base URL)",
      defaultModelIdLabel: "Model Name",
      verifyConnectBtn: "Activate Key",
      onboardPrivacyNote: "Your key is saved in your browser only and never sent to any database.",
      wizNextBtn: "Next",
      wizFinishBtn: "Close & Continue",
      settingsModalTitle: "Settings",
      settingsModalSub: "Manage AI providers, assistant style, and privacy.",
      setTabProviders: "AI Providers",
      setTabPersonas: "Assistant Style",
      setTabMedia: "Image Settings",
      setTabPrivacy: "Privacy & Backup",
      provPaneTitle: "Providers & API Keys",
      provPaneDesc: "Save keys for multiple free providers and switch between them from the top bar.",
      selectProviderLabel: "Select Provider",
      getFreeKeyBtn: "Free Key Page",
      apiKeyFieldLabel: "API Key (Saved on your device only)",
      testKeyBtn: "Test Connection",
      overrideModelLabel: "Custom Model Name (Optional)",
      savedProvidersHeading: "Providers Status in Your Browser",
      assistantPaneTitle: "Customize Reply Style",
      assistantPaneDesc: "Set general instructions that the assistant follows in every chat.",
      customSysPromptLabel: "General Instructions",
      tempLabel: "Creativity Level",
      mediaPaneTitle: "Free Image Generation",
      mediaPaneDesc: "FLUX image generation works for free without any key. Optionally add a Hugging Face token.",
      hfTokenLabel: "Hugging Face Token (Optional)",
      privacyPaneTitle: "Privacy & Local JSON Session Vault",
      privacyPaneDesc: "Your keys, chats, memory summaries, and skills are saved locally on your computer in a protected 0600 JSON vault — zero cloud storage.",
      persistenceModeLabel: "How to save session & secrets",
      persistVaultOpt: "Local JSON Vault on my computer (~/.ephora/session_vault.json — auto-saves keys & chats)",
      persistLocalOpt: "Browser storage only (no JSON file written to disk)",
      persistRamOpt: "Temporary RAM session (clears everything as soon as you close the window)",
      vaultCardTitle: "Local Session & Secrets File (JSON Vault)",
      vaultSyncNowBtn: "Sync Now",
      vaultRevealBtn: "Reveal Folder",
      vaultCopyPathBtn: "Copy Path",
      localVaultSimple: "Local JSON Vault:",
      exitCompanionBtn: "Expand Window",
      companionModeBtn: "Companion Focus Mode",
      alwaysOnTopBtn: "Keep Window Always on Top",
      slashFilesDesc: "Browse and attach files from your local project folder",
      workspaceFilesBtn: "Project Files",
      wsModalTitle: "Attach Files from Local Project",
      wsModalSub: "Files are read locally on your device; secret (.env) files are blocked automatically.",
      wsPickFolderBtn: "Pick Folder",
      wsLoadFolderBtn: "Load Files",
      wsSearchPlaceholder: "Search files (e.g. app.py or README.md)...",
      mgmtKeyLabel: "OpenRouter Management Key (Optional — for Statistics page only)",
      portableBackupLabel: "Backup Your Chats & Skills",
      exportBackupBtn: "Download Backup",
      importBackupBtn: "Restore Backup",
      dangerWipeTitle: "Clear All Data from Browser",
      dangerWipeDesc: "Immediately deletes all saved chats and keys from this browser.",
      wipeAllBtn: "Clear Everything",
      openKeyTutorialBtn: "How to get a free key",
      saveChangesBtn: "Save Settings",
      cmdSearchPlaceholder: "Search commands, sections, or providers...",
    },
    ar: {
      zeroTracePill: "خصوصية تامة",
      tagline: "مساحة ذكاء اصطناعي مفتوحة",
      newChat: "محادثة جديدة",
      navChat: "المحادثة",
      navProviders: "مزودات الذكاء الاصطناعي",
      navSkills: "المهارات الذكية",
      navWorkflows: "مسارات العمل",
      navPlugins: "الأدوات المساعدة",
      navImages: "توليد الصور",
      navVideo: "مشاهد الفيديو",
      navActivity: "الإحصائيات",
      conversations: "المحادثات السابقة",
      searchChats: "ابحث في محادثاتك...",
      interactiveGuide: "ربط مفتاح مجاني",
      settings: "الإعدادات",
      personaDefault: "مساعد عام",
      personaCoder: "مبرمج محترف",
      personaArchitect: "مصمم واجهات",
      personaResearcher: "باحث ومحلل",
      personaBilingual: "مترجم عربي / EN",
      personaCustom: "أسلوب مخصص",
      inspectorBtn: "الذاكرة والمعاينة",
      welcomeTitle: "أهلاً بك في Ephora",
      welcomeSubtitle:
        "مساحة ذكية ومجانية للمحادثة، البرمجة، وتوليد الصور — تعمل مباشرة من متصفحك بدون حفظ أي بيانات لك على السيرفر.",
      welcomeConnectPrompt: "اضغط هنا لإضافة مفتاح مجاني خلال دقيقة",
      welcomeConnectedReady: "المفتاح متصل وجاهز — اكتب رسالتك بالأسفل أو اختر بطاقة للبدء",
      cardArtifactTitle: "تصميم واجهة وتجربتها مباشرة",
      cardArtifactDesc: "اطلب أي صفحة أو أداة تفاعلية وجرّبها فوراً في المعاينة الجانبية.",
      cardImagineTitle: "توليد صور مجانية",
      cardImagineDesc: "انتقل لقسم توليد الصور المخصص لرسم لوحات عالية الدقة مجاناً.",
      cardSkillsTitle: "بناء مهارة بالذكاء الاصطناعي",
      cardSkillsDesc: "اكتب فكرة بسيطة وسيبني الذكاء الاصطناعي المتصل المهارة لك تلقائياً.",
      cardProviderTitle: "دليل المزودات والجولات التعليمية",
      cardProviderDesc: "استكشف النماذج المجانية والمدفوعة وتعلّم خطوة بخطوة كيف تفتح حساباً وتربطه.",
      providersHubTitle: "مزودات الذكاء الاصطناعي",
      providersHubSubtitle: "تعرف على كل مزود وما يقدمه من نماذج مجانية ومدفوعة، واتبع الجولة التعليمية المبسطة لفتح حساب وربطه خطوة بخطوة.",
      backToProvidersBtn: "كل المزودات",
      provTabModels: "النماذج المجانية والمدفوعة",
      provTabGuide: "جولة فتح الحساب والربط",
      filterAllModels: "الكل",
      filterFreeModels: "المجانية فقط",
      filterPaidModels: "المدفوعة والمتقدمة",
      refreshModelsListBtn: "تحديث القائمة",
      freeModelsHeading: "النماذج المجانية المتاحة",
      paidModelsHeading: "النماذج المدفوعة والمتقدمة",
      prevStepBtn: "الخطوة السابقة",
      nextStepBtn: "الخطوة التالية",
      useProviderInChatBtn: "استخدام المزود في المحادثة",
      slashCommandsHeader: "أوامر سريعة",
      slashImagineDesc: "توليد صورة مجانية داخل المحادثة",
      slashArtifactDesc: "تصميم واجهة HTML/SVG وعرضها في المعاينة الحية",
      slashCompactDesc: "تلخيص الرسائل القديمة لتخفيف الذاكرة",
      slashCodeDesc: "كتابة كود برمجي نظيف ومنظم",
      slashFilesDesc: "استعراض وإرفاق ملفات من مجلد مشروعك المحلي",
      slashClearDesc: "بدء محادثة جديدة",
      composerPlaceholder: "اكتب رسالتك هنا، أو اكتب '/' للأوامر السريعة...",
      attach: "إرفاق ملف",
      workspaceFilesBtn: "ملفات المشروع",
      voice: "تحدث صوتياً",
      runWorkflowOpt: "تشغيل مسار عمل...",
      stop: "إيقاف",
      send: "إرسال",
      inspTabMemory: "الذاكرة",
      inspTabTools: "المفعل حالياً",
      inspTabPreview: "المعاينة",
      ctxMemoryLabel: "ذاكرة المحادثة الحالية",
      memHealthy: "مساحة ممتازة",
      memModerate: "استهلاك متوسط",
      memHigh: "قاربت على الامتلاء",
      memUsed: "المستخدم",
      memRemaining: "المتبقي",
      browserStorageSimple: "تخزين المتصفح:",
      memSaverTitle: "توفير الذاكرة التلقائي",
      win6: "توفير عالٍ (آخر 6 رسائل)",
      win12: "متوازن — موصى به (آخر 12)",
      win24: "واسع (آخر 24 رسالة)",
      winAll: "إرسال كامل المحادثة",
      freeMemoryBtn: "تخفيف الذاكرة وتلخيص القديم",
      activeExtensionsTitle: "المهارات والأدوات المفعّلة بهذه المحادثة",
      managePluginsLink: "الأدوات",
      manageSkillsLink: "المهارات",
      livePreviewTab: "العرض الحي",
      sourceCodeTab: "الكود",
      previewEmptyTitle: "لا توجد معاينة مفتوحة حالياً",
      previewEmptyDesc:
        "عندما تطلب من الذكاء الاصطناعي تصميم صفحة HTML أو رسم SVG، ستظهر نتيجته التفاعلية هنا مباشرة لتجربها بنفسك.",
      skillsTitle: "المهارات الذكية",
      skillsSubtitle: "المهارات المفعّلة توجه أسلوب الذكاء الاصطناعي تلقائياً في المحادثة.",
      skillsTabList: "مهاراتي المحفوظة",
      skillsTabCreate: "إنشاء مهارة بالذكاء الاصطناعي",
      aiSkillBoxTitle: "ابنِ المهارة بالذكاء الاصطناعي المتصل",
      aiSkillBoxDesc:
        "صف بسطر واحد ماذا تريد من المساعد أن يفعل، وسيكتب لك اسم المهارة والأمر السريع والتعليمات الكاملة تلقائياً.",
      aiSkillGoalPlaceholder: "مثال: أريد مهارة تراجع كود بايثون وتكتشف الأخطاء وتقترح حلاً أسرع بأسلوب مبسط...",
      generateSkillAiBtn: "توليد المهارة بالذكاء الاصطناعي",
      reviewSkillHeading: "تفاصيل المهارة (يمكنك تعديلها قبل الحفظ)",
      skillNameLabel: "اسم المهارة",
      skillTriggerLabel: "الأمر السريع (اختياري)",
      skillRulesLabel: "التعليمات التي سيتبعها الذكاء الاصطناعي",
      saveSkillBtn: "حفظ وتفعيل المهارة",
      backToListBtn: "العودة للقائمة",
      workflowsTitle: "مسارات العمل المتسلسلة",
      workflowsSubtitle: "قسّم المهام الكبيرة إلى خطوات متتالية ينفذها الذكاء الاصطناعي تلقائياً داخل المحادثة.",
      wfTabList: "المسارات الجاهزة",
      wfTabCreate: "تصميم مسار جديد",
      aiWfBoxTitle: "ابنِ مسار العمل بالذكاء الاصطناعي المتصل",
      aiWfBoxDesc: "صف المهمة بسطر واحد، وسيقسّمها الذكاء الاصطناعي المتصل إلى خطوات متسلسلة جاهزة للحفظ والتشغيل.",
      aiWfGoalPlaceholder: "مثال: أريد مسار عمل يحوّل أي فكرة مشروع إلى خطة تقنية، ثم كود كامل، ثم مراجعة وتحسين...",
      generateWfAiBtn: "توليد المسار بالذكاء الاصطناعي",
      reviewWfHeading: "خطوات المسار (يمكنك تعديلها قبل الحفظ)",
      wfNameLabel: "اسم المسار",
      wfDescLabel: "وصف قصير",
      addWfStepBtn: "إضافة خطوة",
      saveWfBtn: "حفظ المسار",
      topbarMenuBtn: "الإعدادات",
      personaMenuLabel: "أسلوب المساعد",
      themeMenuLabel: "تغيير المظهر",
      langMenuLabel: "تغيير اللغة",
      allSettingsMenuBtn: "فتح الإعدادات الكاملة",
      pluginsTitle: "الأدوات المساعدة الذكية",
      pluginsSubtitle: "قدرات جاهزة بضغطة زر واحدة — فعّل ما تحتاجه ليستخدمه المساعد تلقائياً في محادثاتك.",
      imagesPageTitle: "توليد الصور حسب المزود",
      imagesPageSubtitle: "اختر المزود والنموذج المناسب لرسم صور ولوحات عالية الدقة مباشرة في متصفحك بدون حفظ أي ملفات على السيرفر.",
      keylessReady: "مجاني بدون مفتاح",
      imageProviderLabel: "مزود الصور",
      imageEngineLabel: "نموذج الرسم",
      visualPromptLabel: "وصف الصورة المطلوبة",
      aspectRatioLabel: "المقاس",
      negativePromptLabel: "استبعاد عناصر (اختياري)",
      enhancePromptBtn: "تحسين الوصف بالذكاء الاصطناعي",
      generateImgBtn: "إنشاء الصورة",
      imgPreviewHint: "ستظهر الصورة هنا فور اكتمالها.",
      videoDirectorHeading: "توليد ومشاهد الفيديو حسب المزود",
      videoDirectorDesc: "اختر المزود والنموذج لتوليد مشهد فيديو متحرك تفاعلي أو فيديو MP4 مباشر مع سيناريو الإخراج وحركة الكاميرا.",
      videoProviderLabel: "مزود الفيديو",
      videoModelLabel: "نموذج الفيديو",
      videoRatioLabel: "الأبعاد",
      sceneConceptLabel: "فكرة الفيديو والمشهد",
      buildStoryboardBtn: "إنشاء الفيديو والمشهد",
      storyboardHint: "سيظهر مشغل الفيديو والمشهد المتحرك مع سيناريو الإخراج هنا.",
      freeVideoSpacesLabel: "روابط إضافية لمنصات الفيديو السحابية المفتوحة:",
      localTelemetrySub: "تابع استهلاكك المحلي على جهازك أو سجل حساب OpenRouter.",
      statsTabLocal: "إحصائيات جهازي",
      statsTabCloud: "سجل حساب OpenRouter",
      resetStatsBtn: "تصفير العدادات المحلية",
      statPromptsLabel: "عدد الرسائل",
      statTokensLabel: "إجمالي التوكنات",
      statSpeedLabel: "متوسط سرعة الرد",
      statImagesLabel: "الصور المنشأة",
      groupByWorkspaceLabel: "تجميع حسب مساحة العمل",
      fetchActivityBtn: "تحديث السجل",
      cloudReqLabel: "إجمالي الطلبات",
      promptTokLabel: "توكنات الأسئلة",
      compTokLabel: "توكنات الردود",
      totalSpendLabel: "التكلفة بالدولار",
      emptyActivityTable: "اضغط 'تحديث السجل' لعرض بيانات حسابك.",
      wizardTitle: "ربط مفتاح الذكاء الاصطناعي المجاني",
      wizStep1Heading: "اختر المزود المجاني للمتابعة:",
      moreProvidersLabel: "مزودات إضافية أو رابط خاص:",
      changeProviderBtn: "تغيير المزود",
      openKeyPageBtn: "فتح صفحة استخراج المفتاح المجاني",
      baseUrlLabel: "رابط الخدمة (Base URL)",
      defaultModelIdLabel: "اسم النموذج",
      verifyConnectBtn: "تفعيل المفتاح",
      onboardPrivacyNote: "مفتاحك يُحفظ في متصفحك فقط ولا يُرسل لأي قاعدة بيانات.",
      wizNextBtn: "التالي",
      wizFinishBtn: "إغلاق والمتابعة",
      settingsModalTitle: "الإعدادات",
      settingsModalSub: "التحكم بالمزودين، أسلوب الرد، والخصوصية.",
      setTabProviders: "مزودو الذكاء الاصطناعي",
      setTabPersonas: "أسلوب المساعد",
      setTabMedia: "إعدادات الصور",
      setTabPrivacy: "الخصوصية والنسخ",
      provPaneTitle: "المزودون ومفاتيح الاتصال",
      provPaneDesc: "يمكنك حفظ أكثر من مزود مجاني والتبديل بينهم بسهولة من أعلى الصفحة.",
      selectProviderLabel: "اختر المزود",
      getFreeKeyBtn: "صفحة المفتاح المجاني",
      apiKeyFieldLabel: "مفتاح API (يُحفظ على جهازك فقط)",
      testKeyBtn: "فحص الاتصال",
      overrideModelLabel: "اسم نموذج مخصص (اختياري)",
      savedProvidersHeading: "حالة المزودين على متصفحك",
      assistantPaneTitle: "تخصيص أسلوب الرد",
      assistantPaneDesc: "حدّد تعليمات ثابتة يتبعها المساعد دائماً في ردوده.",
      customSysPromptLabel: "تعليمات عامة للمساعد",
      tempLabel: "مستوى الإبداع في الإجابة",
      mediaPaneTitle: "توليد الصور المجاني",
      mediaPaneDesc: "توليد الصور عبر FLUX يعمل مجاناً بدون أي مفتاح. ويمكنك اختيارياً إضافة مفتاح Hugging Face.",
      hfTokenLabel: "مفتاح Hugging Face المجاني (اختياري)",
      privacyPaneTitle: "الخصوصية وحفظ البيانات",
      privacyPaneDesc: "جميع بياناتك تبقى داخل متصفحك ولا يُحفظ أي شيء على السيرفر.",
      persistenceModeLabel: "طريقة حفظ المحادثات",
      persistLocalOpt: "حفظ على جهازي فقط (تبقى المحادثات عند تحديث الصفحة)",
      persistRamOpt: "وضع التصفح المؤقت (يُمسح كل شيء بمجرد إغلاق التبويب)",
      mgmtKeyLabel: "مفتاح إدارة OpenRouter (اختياري — لصفحة الإحصائيات فقط)",
      persistVaultOpt: "خزنة ملف JSON المحلي على جهازي (يحفظ المفاتيح والمحادثات والذاكرة تلقائياً)",
      vaultCardTitle: "ملف الجلسة والمفاتيح المحلي (JSON Vault)",
      vaultSyncNowBtn: "مزامنة الآن",
      vaultRevealBtn: "فتح المجلد",
      vaultCopyPathBtn: "نسخ المسار",
      localVaultSimple: "خزنة JSON المحلية:",
      exitCompanionBtn: "توسيع النافذة",
      companionModeBtn: "وضع المرافق المصغر",
      alwaysOnTopBtn: "تثبيت النافذة بالواجهة",
      wsModalTitle: "إرفاق ملفات من مشروعك المحلي",
      wsModalSub: "تُقرأ الملفات محلياً على جهازك وتُحجب ملفات المفاتيح (.env) تلقائياً.",
      wsPickFolderBtn: "اختيار مجلد",
      wsLoadFolderBtn: "عرض الملفات",
      wsSearchPlaceholder: "ابحث عن ملف (مثال: app.py أو README.md)...",
      portableBackupLabel: "نسخة احتياطية لمحادثاتك ومهاراتك",
      exportBackupBtn: "حفظ نسخة على جهازي",
      importBackupBtn: "استعادة نسخة",
      dangerWipeTitle: "مسح جميع البيانات من المتصفح",
      dangerWipeDesc: "يحذف كل المحادثات والمفاتيح المحفوظة في هذا المتصفح فوراً.",
      wipeAllBtn: "مسح الكل",
      openKeyTutorialBtn: "شرح استخراج مفتاح مجاني",
      saveChangesBtn: "حفظ الإعدادات",
      cmdSearchPlaceholder: "ابحث عن أمر، قسم، أو مزود...",
    },
  };

  // Migrate existing session keys seamlessly
  const legacyOrKey = sessionStorage.getItem("ephora_api_key") || sessionStorage.getItem("or_api_key") || "";
  let savedProviderConfigs = {};
  try {
    savedProviderConfigs = JSON.parse(sessionStorage.getItem("ephora_provider_configs") || "{}") || {};
  } catch (_) {}
  if (legacyOrKey && !savedProviderConfigs.openrouter?.apiKey) {
    savedProviderConfigs.openrouter = { ...(savedProviderConfigs.openrouter || {}), apiKey: legacyOrKey };
  }

  function loadJsonList(storageKey, fallback) {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return JSON.parse(JSON.stringify(fallback));
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length ? parsed : JSON.parse(JSON.stringify(fallback));
    } catch (_) {
      return JSON.parse(JSON.stringify(fallback));
    }
  }

  function hydrateBuiltInTools(savedPlugins) {
    const enabledMap = Object.fromEntries((savedPlugins || []).map((p) => [p.id, p.enabled]));
    return STARTER_PLUGINS.map((def) => ({
      ...def,
      enabled: enabledMap[def.id] !== undefined ? Boolean(enabledMap[def.id]) : def.enabled,
    }));
  }

  function hydrateLocalizedDefaults(savedList, defaultsList) {
    const byId = Object.fromEntries(defaultsList.map((d) => [d.id, d]));
    return savedList.map((item) => (byId[item.id] ? { ...byId[item.id], enabled: item.enabled } : item));
  }

  const state = {
    storageMode: localStorage.getItem("ephora_storage_mode") || "vault",
    vaultEnabled: false,
    vaultPath: "~/.ephora/session_vault.json",
    vaultBytes: 0,
    vaultUpdatedAt: "",
    workspaceFolder: localStorage.getItem("ephora_workspace_folder") || "",
    companionMode: false,
    alwaysOnTop: false,
    lang: localStorage.getItem("ephora_lang") || "ar",
    theme: localStorage.getItem("ephora_theme") || "dark",
    activeProvider: localStorage.getItem("ephora_active_provider") || "openrouter",
    providersCatalog: { ...DEFAULT_PROVIDERS },
    providerConfigs: savedProviderConfigs,
    mgmtKey: sessionStorage.getItem("ephora_mgmt_key") || sessionStorage.getItem("or_mgmt_key") || "",
    hfKey: sessionStorage.getItem("ephora_hf_key") || "",
    systemPrompt: localStorage.getItem("ephora_system_prompt") || "",
    temperature: parseFloat(localStorage.getItem("ephora_temperature") || "0.7"),
    persona: localStorage.getItem("ephora_persona") || "default",
    memoryConfig: {
      slidingWindow: parseInt(localStorage.getItem("ephora_mem_window") || "12", 10),
      stripReasoning: true,
      autoCompact: true,
    },
    plugins: hydrateBuiltInTools(loadJsonList("ephora_plugins", STARTER_PLUGINS)),
    skills: hydrateLocalizedDefaults(loadJsonList("ephora_skills", STARTER_SKILLS), STARTER_SKILLS),
    workflows: hydrateLocalizedDefaults(loadJsonList("ephora_workflows", STARTER_WORKFLOWS), STARTER_WORKFLOWS),
    draftWorkflowSteps: [
      { title: "1. التحليل والخطة", prompt: "حلّل المطلوب وضع خطة مختصرة لـ:\n{{input}}" },
      { title: "2. التنفيذ النهائي", prompt: "بناءً على هذه الخطة:\n{{prev_output}}\n\nنفّذ الحل الكامل لـ: {{input}}" },
    ],
    threads: [],
    activeThreadId: null,
    pendingAttachments: [],
    availableModels: [],
    activeArtifact: { code: "", lang: "html", title: "" },
    inspectorTab: "memory",
    onboardingScreen: 1,
    wizardProvider: "openrouter",
    telemetry: { prompts: 0, tokens: 0, speedSamples: [], images: 0 },
  };

  if (state.storageMode === "local" || state.storageMode === "vault") {
    try {
      const savedThreads = JSON.parse(localStorage.getItem("ephora_threads") || "[]");
      if (Array.isArray(savedThreads)) state.threads = savedThreads;
      const savedTel = JSON.parse(localStorage.getItem("ephora_telemetry") || "null");
      if (savedTel) state.telemetry = { ...state.telemetry, ...savedTel };
    } catch (_) {}
  }

  let abortController = null;
  let codeBlockRegistry = [];

  const $ = (id) => document.getElementById(id);
  const drawerBackdrop = $("drawer-backdrop");
  const sidebar = $("sidebar");
  const collapseSidebarBtn = $("collapse-sidebar-btn");
  const openSidebarBtn = $("open-sidebar-btn");
  const newChatBtn = $("new-chat-btn");
  const cmdPaletteBtn = $("cmd-palette-btn");
  const threadSearch = $("thread-search");
  const threadList = $("thread-list");
  const storageModePill = $("storage-mode-pill");

  const providerSelect = $("provider-select");
  const modelSelect = $("model-select");
  const refreshModelsBtn = $("refresh-models-btn");
  const personaSelect = $("persona-select");
  const keyBadge = $("key-badge");
  const keyBadgeText = $("key-badge-text");
  const toggleInspectorBtn = $("toggle-inspector-btn");
  const sideInspector = $("side-inspector");
  const closeInspectorBtn = $("close-inspector-btn");
  const langToggleBtn = $("lang-toggle-btn");
  const langToggleLabel = $("lang-toggle-label");
  const themeToggleBtn = $("theme-toggle-btn");
  const themeIconSvg = $("theme-icon-svg");

  const messagesContainer = $("messages-container");
  const emptyState = $("empty-state");
  const welcomeSetupBtn = $("welcome-setup-btn");
  const welcomeConnectText = $("welcome-connect-text");

  const slashMenu = $("slash-menu");
  const attachmentsTray = $("attachments-tray");
  const chatForm = $("chat-form");
  const chatInput = $("chat-input");
  const fileInput = $("file-input");
  const attachBtn = $("attach-btn");
  const voiceBtn = $("voice-btn");
  const quickWorkflowSelect = $("quick-workflow-select");
  const stopBtn = $("stop-btn");
  const sendBtn = $("send-btn");

  const artifactIframe = $("artifact-iframe");
  const artifactCodeView = $("artifact-code-view");

  const imgProviderSelect = $("img-provider-select");
  const imgModelSelect = $("img-model-select");
  const refreshImgModelsBtn = $("refresh-img-models-btn");
  const imgProviderBadge = $("img-provider-badge");
  const imgProviderBadgeText = $("img-provider-badge-text");
  const imgPrompt = $("img-prompt");
  const imgRatio = $("img-ratio");
  const imgNegative = $("img-negative");
  const imgResultBox = $("img-result-box");
  const enhanceImgPromptBtn = $("enhance-img-prompt-btn");
  const generateImgBtn = $("generate-img-btn");

  const vidProviderSelect = $("vid-provider-select");
  const vidModelSelect = $("vid-model-select");
  const refreshVidModelsBtn = $("refresh-vid-models-btn");
  const vidProviderBadge = $("vid-provider-badge");
  const vidProviderBadgeText = $("vid-provider-badge-text");
  const vidRatio = $("vid-ratio");
  const videoIdeaInput = $("video-idea-input");
  const craftVideoPromptBtn = $("craft-video-prompt-btn");
  const videoStoryboardOutput = $("video-storyboard-output");

  const tourModal = $("tour-modal");
  const settingsModal = $("settings-modal");
  const cmdModal = $("cmd-modal");
  const cmdSearchInput = $("cmd-search-input");
  const cmdResults = $("cmd-results");

  function uid(prefix = "id") {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function escapeHtml(text) {
    return String(text ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getProviderMeta(provId = state.activeProvider) {
    const localDef = DEFAULT_PROVIDERS[provId] || DEFAULT_PROVIDERS.custom;
    const cat = state.providersCatalog[provId] || {};
    return { ...cat, ...localDef, base_url: cat.base_url ?? localDef.base_url };
  }

  function getProviderConfig(provId = state.activeProvider) {
    if (!state.providerConfigs[provId]) {
      const meta = getProviderMeta(provId);
      state.providerConfigs[provId] = { apiKey: "", baseUrl: meta.base_url || "", customModel: "" };
    }
    return state.providerConfigs[provId];
  }

  function isProviderReady(provId = state.activeProvider) {
    const meta = getProviderMeta(provId);
    const cfg = getProviderConfig(provId);
    if (provId === "openrouter" && hasServerKey) return true;
    if (!meta.requires_key) return Boolean((cfg.baseUrl || meta.base_url || "").trim());
    return Boolean((cfg.apiKey || "").trim());
  }

  // =========================================================================
  // SEPARATED SUB-SCREENS SWITCHERS (SKILLS, WORKFLOWS, STATS, INSPECTOR)
  // =========================================================================
  function switchSkillsSubScreen(mode) {
    $("skills-tab-list").classList.toggle("active", mode === "list");
    $("skills-tab-create").classList.toggle("active", mode === "create");
    $("skills-screen-list").classList.toggle("hidden", mode !== "list");
    $("skills-screen-create").classList.toggle("hidden", mode !== "create");
  }
  $("skills-tab-list").addEventListener("click", () => switchSkillsSubScreen("list"));
  $("skills-tab-create").addEventListener("click", () => switchSkillsSubScreen("create"));
  $("cancel-skill-btn").addEventListener("click", () => switchSkillsSubScreen("list"));

  function switchWorkflowsSubScreen(mode) {
    $("wf-tab-list").classList.toggle("active", mode === "list");
    $("wf-tab-create").classList.toggle("active", mode === "create");
    $("wf-screen-list").classList.toggle("hidden", mode !== "list");
    $("wf-screen-create").classList.toggle("hidden", mode !== "create");
  }
  $("wf-tab-list").addEventListener("click", () => switchWorkflowsSubScreen("list"));
  $("wf-tab-create").addEventListener("click", () => switchWorkflowsSubScreen("create"));
  $("cancel-wf-btn").addEventListener("click", () => switchWorkflowsSubScreen("list"));

  function switchStatsSubScreen(mode) {
    $("stats-tab-local").classList.toggle("active", mode === "local");
    $("stats-tab-cloud").classList.toggle("active", mode === "cloud");
    $("stats-screen-local").classList.toggle("hidden", mode !== "local");
    $("stats-screen-cloud").classList.toggle("hidden", mode !== "cloud");
  }
  $("stats-tab-local").addEventListener("click", () => switchStatsSubScreen("local"));
  $("stats-tab-cloud").addEventListener("click", () => switchStatsSubScreen("cloud"));

  // Side Inspector 3 Separated Single-Purpose Tabs
  function switchInspectorTab(tabName) {
    state.inspectorTab = tabName;
    ["memory", "tools", "preview"].forEach((t) => {
      $(`insp-tab-${t}`)?.classList.toggle("active", t === tabName);
      $(`insp-pane-${t}`)?.classList.toggle("hidden", t !== tabName);
    });
    sideInspector.classList.toggle("preview-wide", tabName === "preview" && Boolean(state.activeArtifact.code));
  }

  $("insp-tab-memory").addEventListener("click", () => switchInspectorTab("memory"));
  $("insp-tab-tools").addEventListener("click", () => switchInspectorTab("tools"));
  $("insp-tab-preview").addEventListener("click", () => switchInspectorTab("preview"));

  function setInspectorCollapsed(collapsed) {
    sideInspector.classList.toggle("collapsed", collapsed);
    toggleInspectorBtn.classList.toggle("active-chip", !collapsed);
    syncDrawerState();
  }

  toggleInspectorBtn.addEventListener("click", () => {
    $("topbar-dropdown")?.classList.add("hidden");
    $("topbar-menu-btn")?.classList.remove("open");
    $("topbar-menu-btn")?.setAttribute("aria-expanded", "false");
    setInspectorCollapsed(!sideInspector.classList.contains("collapsed"));
  });
  closeInspectorBtn.addEventListener("click", () => setInspectorCollapsed(true));

  // =========================================================================
  // MEMORY METRICS & AUTOMATIC MEMORY SAVER
  // =========================================================================
  function estimateTokens(str) {
    if (!str) return 0;
    return Math.ceil(String(str).length / 3.6);
  }

  function getSelectedModelContextLimit() {
    const id = activeModel();
    const found = state.availableModels.find((m) => m.id === id);
    return Number(found?.context_length || 131072);
  }

  function measureBrowserStorageBytes() {
    let bytes = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i) || "";
        bytes += (k.length + (localStorage.getItem(k) || "").length) * 2;
      }
      for (let i = 0; i < sessionStorage.length; i++) {
        const k = sessionStorage.key(i) || "";
        bytes += (k.length + (sessionStorage.getItem(k) || "").length) * 2;
      }
    } catch (_) {}
    return bytes;
  }

  function getContextMessagesForRequest(th, activeSkillOverride = null) {
    const sys = buildSystemInstruction(activeSkillOverride);
    const outbound = [];
    if (sys) outbound.push({ role: "system", content: sys });

    if (th.memorySummary) {
      outbound.push({
        role: "system",
        content: `[Summary of earlier messages]:\n${th.memorySummary}`,
      });
    }

    const validMsgs = th.messages.filter((m) => (m.role === "user" || m.role === "assistant") && (m.text || m.images?.length));
    const maxTurns = state.memoryConfig.slidingWindow || 12;
    const sliced = maxTurns < 900 ? validMsgs.slice(-maxTurns) : validMsgs;

    sliced.forEach((m, i) => {
      const isLatestTurn = i >= sliced.length - 2;
      if (m.role === "user" && m.images?.length && isLatestTurn) {
        const blocks = [{ type: "text", text: m.text || "Analyze this image." }];
        m.images.forEach((url) => blocks.push({ type: "image_url", image_url: { url } }));
        outbound.push({ role: "user", content: blocks });
      } else {
        outbound.push({ role: m.role, content: m.text || "" });
      }
    });
    return outbound;
  }

  function updateMemoryInspectorUI() {
    const dict = I18N[state.lang] || I18N.en;
    const th = getActiveThread();
    const ctxLimit = getSelectedModelContextLimit();
    const reqMessages = getContextMessagesForRequest(th);
    let usedTokens = 0;
    reqMessages.forEach((m) => {
      if (typeof m.content === "string") usedTokens += estimateTokens(m.content) + 4;
      else if (Array.isArray(m.content)) {
        m.content.forEach((blk) => {
          if (blk.type === "text") usedTokens += estimateTokens(blk.text);
          if (blk.type === "image_url") usedTokens += 768;
        });
      }
    });

    const remTokens = Math.max(0, ctxLimit - usedTokens);
    const ctxPct = Math.min(100, (usedTokens / Math.max(1, ctxLimit)) * 100);

    const statusEl = $("mem-ctx-status");
    if (ctxPct > 75) {
      statusEl.textContent = dict.memHigh;
      statusEl.className = "calm-status-pill warn";
    } else if (ctxPct > 45) {
      statusEl.textContent = dict.memModerate;
      statusEl.className = "calm-status-pill warn";
    } else {
      statusEl.textContent = dict.memHealthy;
      statusEl.className = "calm-status-pill";
    }

    const ctxFill = $("mem-ctx-fill");
    ctxFill.style.width = `${Math.max(usedTokens > 0 ? 3 : 1, ctxPct)}%`;
    ctxFill.className = `calm-progress-fill ${ctxPct > 80 ? "danger" : ctxPct > 55 ? "warn" : ""}`;

    const unit = state.lang === "ar" ? "توكن" : "tok";
    $("mem-ctx-used").textContent = `${usedTokens.toLocaleString()} ${unit}`;
    $("mem-ctx-rem").textContent = `${remTokens.toLocaleString()} ${unit}`;

    const usedKb = (measureBrowserStorageBytes() / 1024).toFixed(0);
    $("mem-storage-summary").textContent =
      state.lang === "ar" ? `خفيف (${usedKb} KB من 5 MB)` : `Light (${usedKb} KB of 5 MB)`;

    const vaultRow = $("mem-vault-row");
    const vaultSum = $("mem-vault-summary");
    if (vaultRow && vaultSum) {
      vaultRow.classList.toggle("hidden", !state.vaultEnabled);
      if (state.vaultEnabled) {
        if (state.storageMode === "vault") {
          const kb = state.vaultBytes ? ` (${Math.max(1, Math.round(state.vaultBytes / 1024))} KB)` : "";
          vaultSum.textContent = `${state.vaultPath}${kb}`;
        } else {
          vaultSum.textContent = state.lang === "ar" ? "معطّلة مؤقتاً" : "Paused";
        }
      }
    }

    return { usedTokens, ctxLimit, ctxPct };
  }

  function pruneHeavyMediaQuietly() {
    state.threads.forEach((t) => {
      t.messages.forEach((m, idx) => {
        const isRecent = idx >= t.messages.length - 2 && t.id === state.activeThreadId;
        if (!isRecent) {
          delete m.generatedImage;
          if (m.images?.length) m.images = [];
        }
        delete m.reasoning;
      });
    });
    codeBlockRegistry = [];
  }

  async function freeUpMemoryAndSummarize(autoTriggered = false) {
    pruneHeavyMediaQuietly();
    const th = getActiveThread();

    if (th.messages.length <= 4) {
      persistState(true);
      renderActiveThread();
      updateMemoryInspectorUI();
      if (!autoTriggered) {
        window.alert(
          state.lang === "ar"
            ? "تم تنظيف الذاكرة المؤقتة! المحادثة الحالية خفيفة بالفعل."
            : "Temporary cache cleaned! Current chat is already light."
        );
      }
      return;
    }

    const keepRecent = 4;
    const older = th.messages.slice(0, th.messages.length - keepRecent);
    const recent = th.messages.slice(-keepRecent);
    const transcriptSnippet = older
      .map((m) => `${m.role.toUpperCase()}: ${String(m.text || "").slice(0, 500)}`)
      .join("\n");

    let digest = "";
    if (isProviderReady(state.activeProvider)) {
      try {
        const resp = await fetch("/api/chat", {
          method: "POST",
          headers: buildAuthHeaders(),
          body: JSON.stringify({
            provider: state.activeProvider,
            base_url: activeBaseUrl() || null,
            model: activeModel(),
            temperature: 0.2,
            messages: [
              {
                role: "system",
                content:
                  "Summarize the key points, decisions, and code context from this earlier conversation in 4 short bullet points.",
              },
              { role: "user", content: transcriptSnippet },
            ],
          }),
        });
        if (resp.ok) {
          const reader = resp.body.getReader();
          const dec = new TextDecoder();
          let buf = "";
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buf += dec.decode(value, { stream: true });
            const lines = buf.split("\n");
            buf = lines.pop() || "";
            for (const l of lines) {
              if (!l.trim().startsWith("data:")) continue;
              const d = l.trim().slice(5).trim();
              if (d === "[DONE]") break;
              try {
                const ev = JSON.parse(d);
                if (ev.content) digest += ev.content;
              } catch (_) {}
            }
          }
        }
      } catch (_) {}
    }

    if (!digest.trim()) {
      digest = older
        .map((m) => `- ${String(m.text || "").replace(/\s+/g, " ").slice(0, 130)}`)
        .slice(-5)
        .join("\n");
    }

    th.memorySummary = [th.memorySummary, digest.trim()].filter(Boolean).join("\n").slice(-2000);
    th.messages = [
      {
        role: "assistant",
        model: "Memory Saver",
        metaLabel: state.lang === "ar" ? "ملخص المحادثة السابقة" : "Earlier Chat Summary",
        text:
          state.lang === "ar"
            ? `**تم تلخيص الرسائل السابقة لتخفيف الذاكرة:**\n\n${th.memorySummary}`
            : `**Summarized earlier messages to save memory:**\n\n${th.memorySummary}`,
      },
      ...recent,
    ];

    persistState(true);
    renderActiveThread();
    updateMemoryInspectorUI();
  }

  $("mem-window-select").value = String(state.memoryConfig.slidingWindow);
  $("mem-window-select").addEventListener("change", (e) => {
    state.memoryConfig.slidingWindow = parseInt(e.target.value, 10) || 12;
    persistState();
  });
  $("free-memory-btn").addEventListener("click", () => freeUpMemoryAndSummarize(false));

  let vaultSyncTimer = null;

  function buildCompactThreadsForPersistence() {
    return state.threads.slice(0, 60).map((t) => ({
      ...t,
      messages: t.messages.map((m, idx) => {
        if (idx < t.messages.length - 2 && m.reasoning) {
          const copy = { ...m };
          delete copy.reasoning;
          return copy;
        }
        return m;
      }),
    }));
  }

  function buildVaultSnapshotPayload() {
    return {
      activeProvider: state.activeProvider,
      storageMode: state.storageMode,
      lang: state.lang,
      theme: state.theme,
      persona: state.persona,
      systemPrompt: state.systemPrompt,
      temperature: state.temperature,
      memoryConfig: state.memoryConfig,
      providerConfigs: state.providerConfigs,
      mgmtKey: state.mgmtKey,
      hfKey: state.hfKey,
      workspaceFolder: state.workspaceFolder || "",
      plugins: state.plugins,
      skills: state.skills,
      workflows: state.workflows,
      threads: buildCompactThreadsForPersistence(),
      activeThreadId: state.activeThreadId,
      telemetry: state.telemetry,
    };
  }

  function updateVaultSettingsCardUI() {
    const card = $("local-vault-card");
    if (!card) return;
    card.classList.toggle("hidden", !state.vaultEnabled);
    $("vault-path-display").textContent = state.vaultPath || "~/.ephora/session_vault.json";
    const badge = $("vault-status-badge");
    const hint = $("vault-meta-hint");
    if (state.storageMode !== "vault") {
      badge.className = "micro-pill";
      badge.textContent = state.lang === "ar" ? "غير مفعّل في هذا الوضع" : "Inactive in current mode";
      return;
    }
    badge.className = "zero-pill";
    const kb = state.vaultBytes ? `${Math.max(1, Math.round(state.vaultBytes / 1024))} KB • ` : "";
    badge.textContent = state.lang === "ar" ? `محفوظ تلقائياً • ${kb}0600` : `Auto-Saved • ${kb}0600`;
    if (hint && state.vaultUpdatedAt) {
      const dt = new Date(state.vaultUpdatedAt);
      const timeStr = Number.isNaN(dt.getTime()) ? "" : dt.toLocaleTimeString();
      hint.textContent =
        state.lang === "ar"
          ? `آخر مزامنة للجلسة والمفاتيح: ${timeStr} — الملف خارج مجلد المشروع ولا يُرفع إلى Git.`
          : `Last synced: ${timeStr} — stored outside the repo so secrets never enter Git.`;
    }
  }

  async function syncStateToLocalVault(immediate = false) {
    if (!state.vaultEnabled || state.storageMode !== "vault") return;
    if (vaultSyncTimer) {
      clearTimeout(vaultSyncTimer);
      vaultSyncTimer = null;
    }
    const executeWrite = async () => {
      try {
        const resp = await fetch("/api/vault", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(buildVaultSnapshotPayload()),
        });
        if (resp.ok) {
          const info = await resp.json();
          state.vaultPath = info.path || state.vaultPath;
          state.vaultBytes = Number(info.byte_size || 0);
          state.vaultUpdatedAt = info.updated_at || new Date().toISOString();
          updateVaultSettingsCardUI();
          updateMemoryInspectorUI();
        }
      } catch (_) {}
    };
    if (immediate) {
      await executeWrite();
    } else {
      vaultSyncTimer = setTimeout(executeWrite, 280);
    }
  }

  async function hydrateFromLocalVaultOnBoot() {
    try {
      const resp = await fetch("/api/vault");
      if (!resp.ok) return;
      const payload = await resp.json();
      state.vaultEnabled = Boolean(payload.enabled);
      if (!state.vaultEnabled) return;

      state.vaultPath = payload.path || "~/.ephora/session_vault.json";
      state.vaultBytes = Number(payload.byte_size || 0);
      state.vaultUpdatedAt = payload.updated_at || "";

      // Auto-upgrade existing local users to JSON Vault once so existing browser secrets are persisted automatically
      if (!localStorage.getItem("ephora_vault_migrated_v1") && state.storageMode === "local") {
        state.storageMode = "vault";
        localStorage.setItem("ephora_storage_mode", "vault");
        localStorage.setItem("ephora_vault_migrated_v1", "true");
      }

      if (payload.exists && payload.vault && state.storageMode !== "memory") {
        const v = payload.vault;
        // Merge provider secrets: preserve any non-empty browser key while hydrating saved vault keys
        const mergedConfigs = { ...(v.providerConfigs || {}) };
        Object.entries(state.providerConfigs || {}).forEach(([pid, browserCfg]) => {
          const vCfg = mergedConfigs[pid] || {};
          mergedConfigs[pid] = {
            apiKey: (browserCfg?.apiKey || "").trim() || (vCfg.apiKey || "").trim(),
            baseUrl: (browserCfg?.baseUrl || "").trim() || (vCfg.baseUrl || "").trim(),
            customModel: (browserCfg?.customModel || "").trim() || (vCfg.customModel || "").trim(),
          };
        });
        state.providerConfigs = mergedConfigs;
        state.mgmtKey = (state.mgmtKey || "").trim() || (v.mgmtKey || "").trim();
        state.hfKey = (state.hfKey || "").trim() || (v.hfKey || "").trim();

        if (v.activeProvider && DEFAULT_PROVIDERS[v.activeProvider]) {
          // Prefer a ready provider
          if (!isProviderReady(state.activeProvider) || !localStorage.getItem("ephora_active_provider")) {
            state.activeProvider = v.activeProvider;
          }
        }
        if (v.lang && !localStorage.getItem("ephora_lang")) state.lang = v.lang;
        if (v.theme && !localStorage.getItem("ephora_theme")) state.theme = v.theme;
        if (v.persona) state.persona = v.persona;
        if (typeof v.systemPrompt === "string" && !state.systemPrompt) state.systemPrompt = v.systemPrompt;
        if (typeof v.temperature === "number") state.temperature = v.temperature;
        if (v.workspaceFolder && !state.workspaceFolder) state.workspaceFolder = v.workspaceFolder;
        if (v.memoryConfig?.slidingWindow) state.memoryConfig.slidingWindow = Number(v.memoryConfig.slidingWindow);

        if (Array.isArray(v.plugins) && v.plugins.length) state.plugins = hydrateBuiltInTools(v.plugins);
        if (Array.isArray(v.skills) && v.skills.length) state.skills = hydrateLocalizedDefaults(v.skills, STARTER_SKILLS);
        if (Array.isArray(v.workflows) && v.workflows.length) state.workflows = hydrateLocalizedDefaults(v.workflows, STARTER_WORKFLOWS);

        const hasMeaningfulBrowserThreads = state.threads.some((t) => Array.isArray(t.messages) && t.messages.length > 0);
        if (Array.isArray(v.threads) && v.threads.length && !hasMeaningfulBrowserThreads) {
          state.threads = v.threads;
          state.activeThreadId = v.activeThreadId || v.threads[0]?.id || null;
        }
        if (v.telemetry && (!state.telemetry.prompts && !state.telemetry.tokens)) {
          state.telemetry = { ...state.telemetry, ...v.telemetry };
        }
      }

      persistState(false, true);
      populateProviderDropdowns();
      applyThemeAndLanguage();
      renderThreadList();
      renderActiveThread();
      updateLocalTelemetryUI();
      updateVaultSettingsCardUI();
      loadModels();
      loadMediaModels("image");
      loadMediaModels("video");

      if (isProviderReady(state.activeProvider)) {
        tourModal.classList.add("hidden");
      }
    } catch (_) {}
  }

  function persistState(skipQuotaGuard = false, immediateVault = false) {
    localStorage.setItem("ephora_mem_window", String(state.memoryConfig.slidingWindow));

    if (state.storageMode === "memory") {
      storageModePill.textContent = state.lang === "ar" ? "مؤقت" : "Temporary";
      updateVaultSettingsCardUI();
      updateMemoryInspectorUI();
      return;
    }
    storageModePill.textContent =
      state.storageMode === "vault"
        ? state.lang === "ar"
          ? "خزنة JSON"
          : "JSON Vault"
        : state.lang === "ar"
          ? "على جهازك"
          : "On Device";
    try {
      if (!skipQuotaGuard && measureBrowserStorageBytes() > 3.8 * 1024 * 1024) {
        pruneHeavyMediaQuietly();
      }
      localStorage.setItem("ephora_storage_mode", state.storageMode);
      localStorage.setItem("ephora_lang", state.lang);
      localStorage.setItem("ephora_theme", state.theme);
      localStorage.setItem("ephora_active_provider", state.activeProvider);
      localStorage.setItem("ephora_system_prompt", state.systemPrompt);
      localStorage.setItem("ephora_temperature", String(state.temperature));
      localStorage.setItem("ephora_persona", state.persona);
      if (state.workspaceFolder) localStorage.setItem("ephora_workspace_folder", state.workspaceFolder);
      localStorage.setItem("ephora_plugins", JSON.stringify(state.plugins));
      localStorage.setItem("ephora_skills", JSON.stringify(state.skills));
      localStorage.setItem("ephora_workflows", JSON.stringify(state.workflows));

      const compactThreads = buildCompactThreadsForPersistence();
      localStorage.setItem("ephora_threads", JSON.stringify(compactThreads));
      localStorage.setItem("ephora_telemetry", JSON.stringify(state.telemetry));

      sessionStorage.setItem("ephora_provider_configs", JSON.stringify(state.providerConfigs));
      const orKey = state.providerConfigs.openrouter?.apiKey || "";
      sessionStorage.setItem("ephora_api_key", orKey);
      sessionStorage.setItem("or_api_key", orKey);
      sessionStorage.setItem("ephora_mgmt_key", state.mgmtKey);
      sessionStorage.setItem("ephora_hf_key", state.hfKey);
    } catch (_) {
      if (!skipQuotaGuard) pruneHeavyMediaQuietly();
    }
    if (state.storageMode === "vault" && state.vaultEnabled) {
      syncStateToLocalVault(immediateVault);
    }
    updateVaultSettingsCardUI();
    updateMemoryInspectorUI();
  }

  // =========================================================================
  // AI-POWERED SKILL BUILDER, SIMPLIFIED HELPER TOOLS & WORKFLOWS
  // =========================================================================
  function buildSystemInstruction(extraSkill = null) {
    const sections = [];
    const preset = PERSONAS[state.persona] || "";
    if (preset) sections.push(preset);
    if (state.systemPrompt.trim()) sections.push(state.systemPrompt.trim());

    const activeSkills = state.skills.filter((s) => s.enabled);
    if (extraSkill && !activeSkills.some((s) => s.id === extraSkill.id)) {
      activeSkills.push(extraSkill);
    }
    if (activeSkills.length) {
      const skillLines = activeSkills.map((s) => `### Skill: ${s.name}\n${s.rules}`).join("\n\n");
      sections.push(`[USER SKILLS — FOLLOW THESE RULES]:\n${skillLines}`);
    }

    const activePlugins = state.plugins.filter((p) => p.enabled);
    if (activePlugins.length) {
      const pluginLines = activePlugins
        .map((p) => {
          if (p.id === "live_clock") {
            const now = new Date();
            const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
            return `- Tool [live_clock]: Current Local Time is ${now.toLocaleString()} (${tz}).`;
          }
          return `- Tool [${p.id}] (${p.name}): ${p.instructions}`;
        })
        .join("\n");
      sections.push(`[ACTIVE HELPER TOOLS]:\n${pluginLines}`);
    }

    return sections.join("\n\n");
  }

  function safeEvalMath(expr) {
    const cleaned = String(expr).replace(/[^0-9+\-*/().%\s^]/g, "");
    if (!cleaned.trim()) return null;
    try {
      const jsExpr = cleaned.replace(/\^/g, "**");
      // eslint-disable-next-line no-new-func
      const val = Function(`"use strict"; return (${jsExpr});`)();
      return typeof val === "number" && Number.isFinite(val) ? val : null;
    } catch (_) {
      return null;
    }
  }

  async function executePluginPostHooks(assistantMsg) {
    const text = assistantMsg.text || "";
    const enabledIds = new Set(state.plugins.filter((p) => p.enabled).map((p) => p.id));

    if (enabledIds.has("calc_engine")) {
      const calcRegex = /\[TOOL:calc\(([^)]+)\)\]/g;
      let match;
      const results = [];
      while ((match = calcRegex.exec(text)) !== null) {
        const res = safeEvalMath(match[1]);
        if (res !== null) results.push(`\`${match[1].trim()} = ${res}\``);
      }
      if (results.length) {
        assistantMsg.text += `\n\n> **Math Result:** ${results.join(" • ")}`;
      }
    }

    if (enabledIds.has("flux_artist") && !assistantMsg.generatedImage) {
      const imgMatch = text.match(/\[TOOL:imagine\(([^)]+)\)\]/);
      if (imgMatch && imgMatch[1].trim()) {
        try {
          const resp = await fetch("/api/media/image", {
            method: "POST",
            headers: buildAuthHeaders(),
            body: JSON.stringify({ prompt: imgMatch[1].trim(), model: "flux", width: 1024, height: 1024 }),
          });
          if (resp.ok) {
            const data = await resp.json();
            assistantMsg.generatedImage = data.data_url;
            state.telemetry.images += 1;
            updateLocalTelemetryUI();
          }
        } catch (_) {}
      }
    }
  }

  function renderExtensionCountsAndChatSidebar() {
    const enabledPlugins = state.plugins.filter((p) => p.enabled);
    const enabledSkills = state.skills.filter((s) => s.enabled);

    $("nav-plugins-count").textContent = String(enabledPlugins.length);
    $("nav-skills-count").textContent = String(enabledSkills.length);

    const listEl = $("chat-active-extensions");
    listEl.innerHTML = "";

    const combined = [
      ...enabledSkills.map((s) => ({ kind: "skill", item: s })),
      ...enabledPlugins.map((p) => ({ kind: "plugin", item: p })),
    ];

    if (!combined.length) {
      listEl.innerHTML = `<span class="muted">${
        state.lang === "ar" ? "لا توجد مهارات أو أدوات مفعّلة حالياً." : "No skills or tools active right now."
      }</span>`;
    } else {
      combined.forEach(({ kind, item }) => {
        const row = document.createElement("div");
        row.className = "mini-ext-row";
        const displayName = state.lang === "ar" && item.name_ar ? item.name_ar : item.name;
        row.innerHTML = `<span>${svgIcon(kind === "skill" ? "layers" : "puzzle", "ico-xs")} ${escapeHtml(displayName)}</span>`;
        const offBtn = document.createElement("button");
        offBtn.type = "button";
        offBtn.className = "toggle-btn on";
        offBtn.textContent = state.lang === "ar" ? "مفعّل" : "ON";
        offBtn.addEventListener("click", () => {
          item.enabled = false;
          persistState();
          renderPluginsLab();
          renderSkillsBuilder();
          renderExtensionCountsAndChatSidebar();
        });
        row.appendChild(offBtn);
        listEl.appendChild(row);
      });
    }

    quickWorkflowSelect.innerHTML = `<option value="">${
      state.lang === "ar" ? "تشغيل مسار عمل..." : "Run Workflow..."
    }</option>`;
    state.workflows.forEach((wf) => {
      const opt = document.createElement("option");
      opt.value = wf.id;
      opt.textContent = state.lang === "ar" && wf.name_ar ? wf.name_ar : wf.name;
      quickWorkflowSelect.appendChild(opt);
    });
  }

  // Ultra-Simple 2x2 Smart Helper Tools Grid
  function renderPluginsLab() {
    const container = $("plugins-list-container");
    container.innerHTML = "";
    state.plugins.forEach((p) => {
      const card = document.createElement("div");
      card.className = `panel-card ${p.enabled ? "ext-item-card enabled" : "ext-item-card"}`;
      const title = state.lang === "ar" && p.name_ar ? p.name_ar : p.name;
      const desc = state.lang === "ar" && p.instructions_ar ? p.instructions_ar : p.instructions;

      card.innerHTML = `
        <div class="ext-item-top">
          <div class="ext-item-title">
            ${svgIcon("puzzle", "ico-sm")}
            <span>${escapeHtml(title)}</span>
          </div>
          <button type="button" class="toggle-btn ${p.enabled ? "on" : ""}">
            ${p.enabled ? (state.lang === "ar" ? "مفعّل" : "Enabled") : state.lang === "ar" ? "تفعيل" : "Enable"}
          </button>
        </div>
        <p class="ext-item-desc">${escapeHtml(desc)}</p>
      `;

      card.querySelector(".toggle-btn").addEventListener("click", () => {
        p.enabled = !p.enabled;
        persistState();
        renderPluginsLab();
        renderExtensionCountsAndChatSidebar();
      });
      container.appendChild(card);
    });
  }

  // AI-Powered Skill Generator (Uses Connected AI Provider!)
  document.querySelectorAll(".skill-idea-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      $("ai-skill-goal-input").value = chip.dataset.goal || "";
      $("ai-skill-goal-input").focus();
    });
  });

  $("generate-skill-ai-btn").addEventListener("click", async () => {
    const goal = $("ai-skill-goal-input").value.trim();
    const statusEl = $("ai-skill-status");
    if (!goal) {
      $("ai-skill-goal-input").focus();
      return;
    }
    if (!isProviderReady(state.activeProvider)) {
      openOnboardingWizard(state.activeProvider);
      return;
    }

    const btn = $("generate-skill-ai-btn");
    btn.disabled = true;
    statusEl.textContent =
      state.lang === "ar" ? "جارٍ تصميم المهارة عبر الذكاء الاصطناعي المتصل..." : "Generating skill via connected AI...";
    statusEl.style.color = "var(--muted)";

    try {
      const requestSkillFromAi = async (chosenModel) => {
        return fetch("/api/chat", {
          method: "POST",
          headers: buildAuthHeaders(),
          body: JSON.stringify({
            provider: state.activeProvider,
            base_url: activeBaseUrl() || null,
            model: chosenModel,
            temperature: 0.4,
            messages: [
              {
                role: "system",
                content:
                  'You are an expert AI Skill Architect. Given the user\'s goal, design a concise, high-impact reusable AI skill and output ONLY a valid JSON object (no markdown fences, no extra prose) with exact keys:\n{"name": "Short clear skill title in the same language as the user", "trigger": "/short_english_command", "rules": "3 to 5 clear numbered behavioral rules the AI assistant must follow"}',
              },
              { role: "user", content: goal },
            ],
          }),
        });
      };

      let resp = await requestSkillFromAi(activeModel());
      if (!resp.ok && state.activeProvider === "openrouter" && activeModel() !== "openrouter/free") {
        resp = await requestSkillFromAi("openrouter/free");
      }

      if (!resp.ok) {
        statusEl.textContent = `HTTP ${resp.status}`;
        statusEl.style.color = "var(--danger)";
        return;
      }

      const reader = resp.body.getReader();
      const dec = new TextDecoder();
      let buf = "",
        rawText = "";
      const processLine = (l) => {
        if (!l.trim().startsWith("data:")) return;
        const d = l.trim().slice(5).trim();
        if (d === "[DONE]") return;
        try {
          const ev = JSON.parse(d);
          if (ev.content) rawText += ev.content;
        } catch (_) {}
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() || "";
        for (const l of lines) processLine(l);
      }
      if (buf.trim()) processLine(buf);

      const cleanedText = rawText
        .replace(/<think>[\s\S]*?<\/think>/gi, "")
        .replace(/```(?:json)?/gi, "")
        .trim();

      let parsed = null;
      const jsonCandidates = cleanedText.match(/\{[\s\S]*?\}/g) || [];
      const fullMatch = cleanedText.match(/\{[\s\S]*\}/);
      if (fullMatch) jsonCandidates.unshift(fullMatch[0]);
      for (const cand of jsonCandidates) {
        try {
          const obj = JSON.parse(cand);
          if (obj && (obj.name || obj.rules)) {
            parsed = obj;
            break;
          }
        } catch (_) {}
      }

      if (parsed && (parsed.name || parsed.rules)) {
        $("skill-name-input").value = String(parsed.name || goal.slice(0, 32)).trim();
        let trig = String(parsed.trigger || "/skill").trim();
        if (trig && !trig.startsWith("/")) trig = "/" + trig;
        $("skill-trigger-input").value = trig;
        $("skill-rules-input").value = Array.isArray(parsed.rules)
          ? parsed.rules.join("\n")
          : String(parsed.rules || rawText).trim();
      } else {
        $("skill-name-input").value = goal.slice(0, 36);
        $("skill-trigger-input").value = "/custom";
        $("skill-rules-input").value = rawText.trim();
      }

      statusEl.textContent =
        state.lang === "ar"
          ? "تم توليد المهارة بنجاح! راجعها بالأسفل ثم اضغط حفظ وتفعيل."
          : "Skill generated! Review below and click Save & Enable.";
      statusEl.style.color = "var(--success)";
    } catch (err) {
      statusEl.textContent = err.message;
      statusEl.style.color = "var(--danger)";
    } finally {
      btn.disabled = false;
    }
  });

  function renderSkillsBuilder() {
    const container = $("skills-list-container");
    container.innerHTML = "";
    state.skills.forEach((s) => {
      const card = document.createElement("div");
      card.className = `ext-item-card ${s.enabled ? "enabled" : ""}`;
      const title = state.lang === "ar" && s.name_ar ? s.name_ar : s.name;

      card.innerHTML = `
        <div class="ext-item-top">
          <div class="ext-item-title">
            ${svgIcon("layers", "ico-sm")}
            <span>${escapeHtml(title)}</span>
            ${s.trigger ? `<code>${escapeHtml(s.trigger)}</code>` : ""}
          </div>
          <div class="ext-item-actions"></div>
        </div>
        <p class="ext-item-desc">${escapeHtml(s.rules)}</p>
      `;

      const actionsEl = card.querySelector(".ext-item-actions");
      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = `toggle-btn ${s.enabled ? "on" : ""}`;
      toggle.textContent = s.enabled
        ? state.lang === "ar"
          ? "مفعّل"
          : "Enabled"
        : state.lang === "ar"
          ? "تفعيل"
          : "Enable";
      toggle.addEventListener("click", () => {
        s.enabled = !s.enabled;
        persistState();
        renderSkillsBuilder();
        renderExtensionCountsAndChatSidebar();
      });

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "icon-btn icon-btn-sm";
      editBtn.innerHTML = svgIcon("edit", "ico-xs");
      editBtn.addEventListener("click", () => {
        $("skill-name-input").value = title;
        $("skill-trigger-input").value = s.trigger || "";
        $("skill-rules-input").value = s.rules;
        $("skill-name-input").dataset.editingId = s.id;
        switchSkillsSubScreen("create");
      });
      actionsEl.append(toggle, editBtn);

      if (!s.builtin) {
        const del = document.createElement("button");
        del.type = "button";
        del.className = "icon-btn icon-btn-sm danger-hover";
        del.innerHTML = svgIcon("trash", "ico-xs");
        del.addEventListener("click", () => {
          state.skills = state.skills.filter((x) => x.id !== s.id);
          persistState();
          renderSkillsBuilder();
          renderExtensionCountsAndChatSidebar();
        });
        actionsEl.appendChild(del);
      }
      container.appendChild(card);
    });
  }

  $("save-skill-btn").addEventListener("click", () => {
    const name = $("skill-name-input").value.trim();
    let trigger = $("skill-trigger-input").value.trim();
    const rules = $("skill-rules-input").value.trim();
    if (!name || !rules) {
      $("skill-name-input").focus();
      return;
    }
    if (trigger && !trigger.startsWith("/")) trigger = "/" + trigger;

    const editingId = $("skill-name-input").dataset.editingId;
    if (editingId) {
      const existing = state.skills.find((s) => s.id === editingId);
      if (existing) {
        existing.name = name;
        existing.name_ar = name;
        existing.trigger = trigger;
        existing.rules = rules;
        existing.enabled = true;
      }
      delete $("skill-name-input").dataset.editingId;
    } else {
      state.skills.unshift({ id: uid("skill"), name, name_ar: name, trigger, rules, enabled: true, builtin: false });
    }

    $("ai-skill-goal-input").value = "";
    $("ai-skill-status").textContent = "";
    $("skill-name-input").value = "";
    $("skill-trigger-input").value = "";
    $("skill-rules-input").value = "";
    persistState();
    renderSkillsBuilder();
    renderExtensionCountsAndChatSidebar();
    switchSkillsSubScreen("list");
  });

  // Workflows + AI-Powered Workflow Generator
  document.querySelectorAll(".wf-idea-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      $("ai-wf-goal-input").value = chip.dataset.goal || "";
      $("ai-wf-goal-input").focus();
    });
  });

  $("generate-wf-ai-btn").addEventListener("click", async () => {
    const goal = $("ai-wf-goal-input").value.trim();
    const statusEl = $("ai-wf-status");
    if (!goal) {
      $("ai-wf-goal-input").focus();
      return;
    }
    if (!isProviderReady(state.activeProvider)) {
      openOnboardingWizard(state.activeProvider);
      return;
    }

    const btn = $("generate-wf-ai-btn");
    btn.disabled = true;
    statusEl.textContent =
      state.lang === "ar"
        ? "جارٍ تصميم خطوات مسار العمل عبر الذكاء الاصطناعي المتصل..."
        : "Generating workflow steps via connected AI...";
    statusEl.style.color = "var(--muted)";

    try {
      const requestWfFromAi = async (chosenModel) => {
        return fetch("/api/chat", {
          method: "POST",
          headers: buildAuthHeaders(),
          body: JSON.stringify({
            provider: state.activeProvider,
            base_url: activeBaseUrl() || null,
            model: chosenModel,
            temperature: 0.4,
            messages: [
              {
                role: "system",
                content:
                  'You are an AI Workflow Architect. Break the user\'s goal into a practical 2 to 4 step sequential AI workflow and output ONLY a valid JSON object (no markdown fences, no commentary) with exact keys:\n{"name": "Short clear workflow title in the user\'s language", "description": "Short 1-sentence description in the user\'s language", "steps": [{"title": "1. Step title", "prompt": "Step 1 prompt using {{input}}"}, {"title": "2. Step title", "prompt": "Step 2 prompt using {{prev_output}} and {{input}}"}]}',
              },
              { role: "user", content: goal },
            ],
          }),
        });
      };

      let resp = await requestWfFromAi(activeModel());
      if (!resp.ok && state.activeProvider === "openrouter" && activeModel() !== "openrouter/free") {
        resp = await requestWfFromAi("openrouter/free");
      }

      if (!resp.ok) {
        statusEl.textContent = `HTTP ${resp.status}`;
        statusEl.style.color = "var(--danger)";
        return;
      }

      const reader = resp.body.getReader();
      const dec = new TextDecoder();
      let buf = "",
        rawText = "";
      const processLine = (l) => {
        if (!l.trim().startsWith("data:")) return;
        const d = l.trim().slice(5).trim();
        if (d === "[DONE]") return;
        try {
          const ev = JSON.parse(d);
          if (ev.content) rawText += ev.content;
        } catch (_) {}
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() || "";
        for (const l of lines) processLine(l);
      }
      if (buf.trim()) processLine(buf);

      const cleaned = rawText
        .replace(/<(?:think|thought)>[\s\S]*?<\/(?:think|thought)>/gi, "")
        .replace(/```(?:json)?/gi, "")
        .trim();

      let parsed = null;
      const fullMatch = cleaned.match(/\{[\s\S]*\}/);
      if (fullMatch) {
        try {
          parsed = JSON.parse(fullMatch[0]);
        } catch (_) {}
      }

      if (parsed && Array.isArray(parsed.steps) && parsed.steps.length) {
        $("wf-name-input").value = String(parsed.name || goal.slice(0, 38)).trim();
        $("wf-desc-input").value = String(parsed.description || goal.slice(0, 80)).trim();
        state.draftWorkflowSteps = parsed.steps.slice(0, 6).map((st, idx) => {
          const title = String(st.title || `${idx + 1}. Step ${idx + 1}`).trim();
          let prompt = String(st.prompt || "").trim();
          if (idx === 0 && !prompt.includes("{{input}}")) {
            prompt = `${prompt}\n\n{{input}}`.trim();
          } else if (idx > 0 && !prompt.includes("{{prev_output}}")) {
            prompt = `${prompt}\n\n{{prev_output}}`.trim();
          }
          return { title, prompt };
        });
        renderDraftWorkflowSteps();
        statusEl.textContent =
          state.lang === "ar"
            ? "تم توليد المسار بنجاح! راجع الخطوات بالأسفل ثم اضغط حفظ المسار."
            : "Workflow generated! Review the steps below and click Save Workflow.";
        statusEl.style.color = "var(--success)";
      } else {
        $("wf-name-input").value = goal.slice(0, 38);
        $("wf-desc-input").value = goal.slice(0, 80);
        renderDraftWorkflowSteps();
        statusEl.textContent =
          state.lang === "ar"
            ? "تم تجهيز المسودة — راجع الخطوات واضغط حفظ المسار."
            : "Draft prepared — review steps and click Save Workflow.";
        statusEl.style.color = "var(--success)";
      }
    } catch (err) {
      statusEl.textContent = err.message;
      statusEl.style.color = "var(--danger)";
    } finally {
      btn.disabled = false;
    }
  });

  function renderDraftWorkflowSteps() {
    const editor = $("wf-steps-editor");
    editor.innerHTML = "";
    state.draftWorkflowSteps.forEach((st, idx) => {
      const box = document.createElement("div");
      box.className = "wf-step-box";
      box.innerHTML = `
        <div class="wf-step-head">
          <span>${state.lang === "ar" ? `الخطوة ${idx + 1}` : `Step ${idx + 1}`}</span>
          ${
            state.draftWorkflowSteps.length > 1
              ? `<button type="button" class="thread-mini-btn" data-rm-step="${idx}">${svgIcon("close", "ico-xs")}</button>`
              : ""
          }
        </div>
        <input type="text" class="wf-step-title-in" value="${escapeHtml(st.title)}" placeholder="عنوان الخطوة..." />
        <textarea rows="2" class="wf-step-prompt-in" placeholder="استخدم {{input}} و {{prev_output}}...">${escapeHtml(st.prompt)}</textarea>
      `;
      box.querySelector(".wf-step-title-in").addEventListener("input", (e) => (st.title = e.target.value));
      box.querySelector(".wf-step-prompt-in").addEventListener("input", (e) => (st.prompt = e.target.value));
      box.querySelector("[data-rm-step]")?.addEventListener("click", () => {
        state.draftWorkflowSteps.splice(idx, 1);
        renderDraftWorkflowSteps();
      });
      editor.appendChild(box);
    });
  }

  $("add-wf-step-btn").addEventListener("click", () => {
    const n = state.draftWorkflowSteps.length + 1;
    state.draftWorkflowSteps.push({
      title: state.lang === "ar" ? `الخطوة ${n}` : `Step ${n}`,
      prompt: "أكمل العمل بناءً على النتيجة السابقة:\n{{prev_output}}",
    });
    renderDraftWorkflowSteps();
  });

  $("save-wf-btn").addEventListener("click", () => {
    const name = $("wf-name-input").value.trim();
    const description = $("wf-desc-input").value.trim() || "";
    if (!name || !state.draftWorkflowSteps.length) {
      $("wf-name-input").focus();
      return;
    }
    state.workflows.unshift({
      id: uid("wf"),
      name,
      name_ar: name,
      description,
      description_ar: description,
      steps: JSON.parse(JSON.stringify(state.draftWorkflowSteps)),
    });
    $("ai-wf-goal-input").value = "";
    $("ai-wf-status").textContent = "";
    $("wf-name-input").value = "";
    $("wf-desc-input").value = "";
    persistState();
    renderWorkflowsBuilder();
    renderExtensionCountsAndChatSidebar();
    switchWorkflowsSubScreen("list");
  });

  function renderWorkflowsBuilder() {
    const container = $("workflows-list-container");
    container.innerHTML = "";
    state.workflows.forEach((wf) => {
      const card = document.createElement("div");
      card.className = "ext-item-card enabled";
      const title = state.lang === "ar" && wf.name_ar ? wf.name_ar : wf.name;
      const desc = state.lang === "ar" && wf.description_ar ? wf.description_ar : wf.description;

      card.innerHTML = `
        <div class="ext-item-top">
          <div class="ext-item-title">
            ${svgIcon("workflow", "ico-sm")}
            <span>${escapeHtml(title)}</span>
            <span class="micro-pill">${wf.steps.length} ${state.lang === "ar" ? "خطوات" : "steps"}</span>
          </div>
          <div class="ext-item-actions">
            <button type="button" class="btn btn-primary btn-sm btn-with-ico wf-run-btn">
              ${svgIcon("play", "ico-xs")}
              <span>${state.lang === "ar" ? "تشغيل" : "Run"}</span>
            </button>
          </div>
        </div>
        <p class="ext-item-desc">${escapeHtml(desc)}</p>
      `;

      card.querySelector(".wf-run-btn").addEventListener("click", () => promptAndRunWorkflow(wf));

      if (!STARTER_WORKFLOWS.some((sw) => sw.id === wf.id)) {
        const del = document.createElement("button");
        del.type = "button";
        del.className = "icon-btn icon-btn-sm danger-hover";
        del.innerHTML = svgIcon("trash", "ico-xs");
        del.addEventListener("click", () => {
          state.workflows = state.workflows.filter((x) => x.id !== wf.id);
          persistState();
          renderWorkflowsBuilder();
          renderExtensionCountsAndChatSidebar();
        });
        card.querySelector(".ext-item-actions").appendChild(del);
      }
      container.appendChild(card);
    });
    renderDraftWorkflowSteps();
  }

  async function promptAndRunWorkflow(wf) {
    if (!isProviderReady(state.activeProvider)) {
      openOnboardingWizard(state.activeProvider);
      return;
    }
    const label = state.lang === "ar" && wf.name_ar ? wf.name_ar : wf.name;
    const userTopic =
      chatInput.value.trim() ||
      window.prompt(state.lang === "ar" ? `اكتب فكرتك أو مهمتك لتشغيل (${label}):` : `Enter your topic for (${label}):`);
    if (!userTopic || !userTopic.trim()) return;
    chatInput.value = "";
    switchView("chat");

    const th = getActiveThread();
    if (th.messages.length === 0) th.title = userTopic.trim().slice(0, 36);
    th.messages.push({
      role: "user",
      text: `[${label}]\n${userTopic.trim()}`,
      displayText: `[${label}] ${userTopic.trim()}`,
    });
    renderThreadList();
    renderActiveThread();

    let prevOutput = "";
    for (let i = 0; i < wf.steps.length; i++) {
      const st = wf.steps[i];
      const compiledPrompt = st.prompt
        .replace(/\{\{input\}\}/g, userTopic.trim())
        .replace(/\{\{prev_output\}\}/g, prevOutput);
      prevOutput = await streamWorkflowStep(th, `${st.title} (${i + 1}/${wf.steps.length})`, compiledPrompt);
      if (!prevOutput) break;
    }
  }

  quickWorkflowSelect.addEventListener("change", () => {
    const wfId = quickWorkflowSelect.value;
    quickWorkflowSelect.value = "";
    const wf = state.workflows.find((w) => w.id === wfId);
    if (wf) promptAndRunWorkflow(wf);
  });

  document.querySelectorAll("[data-jump-view]").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.jumpView));
  });

  // =========================================================================
  // RESPONSIVE DRAWERS (DESKTOP HOVER-RAIL >= 961px | MOBILE DRAWER <= 960px)
  // =========================================================================
  const MOBILE_DRAWER_BP = 960;
  const workspaceLayout = document.querySelector(".workspace-layout");
  let wasMobileDrawerViewport = window.innerWidth <= MOBILE_DRAWER_BP;

  function isMobileDrawerViewport() {
    return window.innerWidth <= MOBILE_DRAWER_BP;
  }

  function updateSidebarPinButtonIcon() {
    const isMobile = isMobileDrawerViewport();
    const isPinned = sidebar.classList.contains("pinned-open");
    if (isMobile) {
      collapseSidebarBtn.classList.remove("pinned");
      collapseSidebarBtn.innerHTML = `<svg class="ico"><use href="#i-close"/></svg>`;
      collapseSidebarBtn.title = state.lang === "ar" ? "إغلاق القائمة" : "Close Menu";
    } else {
      collapseSidebarBtn.classList.toggle("pinned", isPinned);
      collapseSidebarBtn.innerHTML = `<svg class="ico"><use href="#i-pin"/></svg>`;
      collapseSidebarBtn.title = isPinned
        ? state.lang === "ar"
          ? "إلغاء تثبيت القائمة (تعود للأيقونات فقط)"
          : "Unpin Sidebar (Auto-collapse to icons)"
        : state.lang === "ar"
          ? "تثبيت القائمة مفتوحة"
          : "Pin Sidebar Open";
    }
  }

  function syncDrawerState() {
    const isMobile = isMobileDrawerViewport();
    const inspectorNarrow = window.innerWidth <= 1120;
    const inspectorOpen = !sideInspector.classList.contains("collapsed");

    // Smooth transition when resizing across the 960px breakpoint
    if (isMobile && !wasMobileDrawerViewport) {
      sidebar.classList.add("collapsed");
    }
    wasMobileDrawerViewport = isMobile;

    if (isMobile) {
      const sidebarOpen = !sidebar.classList.contains("collapsed");
      openSidebarBtn.classList.toggle("hidden", sidebarOpen);
      drawerBackdrop.classList.toggle("hidden", !(sidebarOpen || inspectorOpen));
    } else {
      sidebar.classList.remove("collapsed");
      openSidebarBtn.classList.add("hidden");
      workspaceLayout?.classList.toggle("sidebar-pinned", sidebar.classList.contains("pinned-open"));
      drawerBackdrop.classList.toggle("hidden", !(inspectorNarrow && inspectorOpen));
    }
    updateSidebarPinButtonIcon();
  }

  function setSidebarCollapsed(collapsed) {
    if (isMobileDrawerViewport()) {
      sidebar.classList.toggle("collapsed", collapsed);
    } else if (collapsed) {
      sidebar.classList.remove("pinned-open");
      workspaceLayout?.classList.remove("sidebar-pinned");
      sidebar.classList.add("suppress-hover");
    }
    syncDrawerState();
  }

  sidebar.addEventListener("mouseleave", () => {
    sidebar.classList.remove("suppress-hover");
  });

  collapseSidebarBtn.addEventListener("click", () => {
    if (isMobileDrawerViewport()) {
      setSidebarCollapsed(true);
    } else {
      const nextPinned = !sidebar.classList.contains("pinned-open");
      sidebar.classList.toggle("pinned-open", nextPinned);
      workspaceLayout?.classList.toggle("sidebar-pinned", nextPinned);
      if (!nextPinned) sidebar.classList.add("suppress-hover");
      else sidebar.classList.remove("suppress-hover");
      updateSidebarPinButtonIcon();
    }
  });

  openSidebarBtn.addEventListener("click", () => setSidebarCollapsed(false));
  drawerBackdrop.addEventListener("click", () => {
    if (isMobileDrawerViewport()) {
      sidebar.classList.add("collapsed");
    }
    if (window.innerWidth <= 1120) {
      sideInspector.classList.add("collapsed");
      toggleInspectorBtn.classList.remove("active-chip");
    }
    syncDrawerState();
  });
  window.addEventListener("resize", syncDrawerState);

  async function wipeAllLocalData() {
    const msg =
      state.lang === "ar"
        ? "هل تريد مسح كل المحادثات والمفاتيح المحفوظة في المتصفح وخزنة ملف الـ JSON المحلي؟"
        : "Clear all saved chats and keys from browser and local JSON vault?";
    if (!window.confirm(msg)) return;

    Object.keys(localStorage).forEach((k) => {
      if (k.startsWith("ephora_") || k.startsWith("or_")) localStorage.removeItem(k);
    });
    Object.keys(sessionStorage).forEach((k) => {
      if (k.startsWith("ephora_") || k.startsWith("or_")) sessionStorage.removeItem(k);
    });
    if (state.vaultEnabled) {
      try {
        await fetch("/api/vault", { method: "DELETE" });
        state.vaultBytes = 0;
        state.vaultUpdatedAt = "";
      } catch (_) {}
    }

    state.providerConfigs = {};
    state.mgmtKey = "";
    state.hfKey = "";
    state.threads = [];
    state.activeThreadId = null;
    state.telemetry = { prompts: 0, tokens: 0, speedSamples: [], images: 0 };
    createNewThread();
    updateStatusUI();
    updateVaultSettingsCardUI();
    updateLocalTelemetryUI();
    settingsModal.classList.add("hidden");
  }

  function applyThemeAndLanguage() {
    document.documentElement.dataset.theme = state.theme;
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
    langToggleLabel.textContent = state.lang === "ar" ? "EN" : "عربي";
    themeIconSvg.innerHTML = `<use href="#i-${state.theme === "dark" ? "sun" : "moon"}"/>`;

    const dict = I18N[state.lang] || I18N.en;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      if (dict[key]) el.textContent = dict[key];
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.dataset.i18nPlaceholder;
      if (dict[key]) el.placeholder = dict[key];
    });

    // Update hover-rail icon tooltips so icons-only mode has clear accessible labels
    newChatBtn.title = dict.newChat || "";
    $("open-tour-btn").title = dict.interactiveGuide || "";
    $("settings-btn").title = dict.settings || "";
    document.querySelectorAll(".nav-item").forEach((btn) => {
      const lbl = btn.querySelector("[data-i18n]");
      if (lbl) btn.title = lbl.textContent.trim();
    });
    updateSidebarPinButtonIcon();

    renderPluginsLab();
    renderSkillsBuilder();
    renderWorkflowsBuilder();
    renderProvidersDirectory();
    if (!$("prov-screen-detail").classList.contains("hidden")) {
      renderProviderDetailHeader();
      renderProviderWalkthrough();
    }
    renderExtensionCountsAndChatSidebar();
    populateMediaProviderDropdowns(true);
    updateStatusUI();
  }

  function updateStatusUI() {
    const dict = I18N[state.lang] || I18N.en;
    const ready = isProviderReady(state.activeProvider);
    const meta = getProviderMeta(state.activeProvider);
    const shortName = meta.name.split(" (")[0];

    const menuDot = $("topbar-menu-dot");
    if (ready) {
      const readyWord = state.lang === "ar" ? "متصل" : "Ready";
      keyBadgeText.textContent = `${shortName} • ${readyWord}`;
      keyBadge.className = "dropdown-status-row ok";
      if (menuDot) menuDot.className = "status-dot ok";
      welcomeSetupBtn.className = "welcome-connect-pill ready";
      welcomeConnectText.textContent = dict.welcomeConnectedReady;
    } else {
      keyBadgeText.textContent = state.lang === "ar" ? "ربط المفتاح" : "Connect Key";
      keyBadge.className = "dropdown-status-row warn";
      if (menuDot) menuDot.className = "status-dot warn";
      welcomeSetupBtn.className = "welcome-connect-pill";
      welcomeConnectText.textContent = dict.welcomeConnectPrompt;
    }

    storageModePill.textContent =
      state.storageMode === "memory"
        ? state.lang === "ar"
          ? "مؤقت"
          : "Temporary"
        : state.storageMode === "vault" && state.vaultEnabled
          ? state.lang === "ar"
            ? "خزنة JSON"
            : "JSON Vault"
          : state.lang === "ar"
            ? "على جهازك"
            : "On Device";
    updateMemoryInspectorUI();
  }

  // Markdown & Live Preview
  function renderMarkdown(md) {
    if (!md) return "";
    const localBlocks = [];
    let processed = String(md).replace(/```([\w+-]*)\n([\s\S]*?)```/g, (_, rawLang, rawCode) => {
      const lang = (rawLang || "text").toLowerCase();
      const cleanCode = rawCode.replace(/\n$/, "");
      const globalIdx = codeBlockRegistry.length;
      codeBlockRegistry.push({ lang, code: cleanCode });

      const canPreview =
        ["html", "svg", "xml", "mermaid"].includes(lang) ||
        cleanCode.trim().startsWith("<!DOCTYPE html") ||
        cleanCode.trim().startsWith("<svg");
      const previewLabel = state.lang === "ar" ? "فتح في المعاينة" : "Open Preview";
      const previewBtn = canPreview
        ? `<button type="button" class="code-btn artifact-trigger" data-artifact-idx="${globalIdx}">${previewLabel}</button>`
        : "";

      const cardHtml = `<div class="code-card">
        <div class="code-card-header">
          <span>${escapeHtml(lang)} • ${cleanCode.split("\n").length} lines</span>
          <div class="code-card-btns">
            ${previewBtn}
            <button type="button" class="code-btn" data-copy-idx="${globalIdx}">${state.lang === "ar" ? "نسخ" : "Copy"}</button>
            <button type="button" class="code-btn" data-dl-idx="${globalIdx}">${state.lang === "ar" ? "تحميل" : "Save"}</button>
          </div>
        </div>
        <pre><code>${escapeHtml(cleanCode)}</code></pre>
      </div>`;
      const pIdx = localBlocks.length;
      localBlocks.push(cardHtml);
      return `@@EPHORA_CODE_${pIdx}@@`;
    });

    processed = escapeHtml(processed);
    processed = processed.replace(/`([^`\n]+)`/g, "<code>$1</code>");
    processed = processed.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    processed = processed.replace(/\*([^*\n]+)\*/g, "<em>$1</em>");

    const blocks = processed
      .split(/\n{2,}/)
      .map((chunk) => {
        const t = chunk.trim();
        if (!t) return "";
        if (/^@@EPHORA_CODE_\d+@@$/.test(t)) return t;
        if (/^-{3,}$/.test(t)) return "<hr/>";
        if (t.startsWith("### ")) return `<h3>${t.slice(4)}</h3>`;
        if (t.startsWith("## ")) return `<h2>${t.slice(3)}</h2>`;
        if (t.startsWith("# ")) return `<h1>${t.slice(2)}</h1>`;
        if (t.startsWith("&gt; ")) {
          const quoteBody = t
            .split("\n")
            .map((l) => l.replace(/^&gt;\s?/, ""))
            .join("<br/>");
          return `<blockquote>${quoteBody}</blockquote>`;
        }
        // GFM Markdown Table support
        const lines = t.split("\n").map((l) => l.trim()).filter(Boolean);
        if (lines.length >= 2 && lines[0].includes("|") && /^\|?[\s:-]+\|[\s|:-]*$/.test(lines[1])) {
          const parseCells = (row) =>
            row
              .replace(/^\|/, "")
              .replace(/\|$/, "")
              .split("|")
              .map((c) => c.trim());
          const headers = parseCells(lines[0]).map((h) => `<th>${h}</th>`).join("");
          const rows = lines
            .slice(2)
            .map((r) => `<tr>${parseCells(r).map((c) => `<td>${c}</td>`).join("")}</tr>`)
            .join("");
          return `<table><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table>`;
        }
        if (/^[-*]\s+/m.test(t)) {
          const items = t
            .split("\n")
            .map((l) => l.replace(/^[-*]\s+/, "").trim())
            .filter(Boolean)
            .map((li) => `<li>${li}</li>`)
            .join("");
          return `<ul>${items}</ul>`;
        }
        return `<p>${t.replace(/\n/g, "<br/>")}</p>`;
      })
      .join("");

    return blocks.replace(/@@EPHORA_CODE_(\d+)@@/g, (_, i) => localBlocks[Number(i)] || "");
  }

  function openArtifact(code, lang = "html", title = "Preview") {
    state.activeArtifact = { code, lang, title };
    if (isMobileDrawerViewport()) sidebar.classList.add("collapsed");
    $("artifact-empty-hint").classList.add("hidden");
    $("artifact-stage-wrap").classList.remove("hidden");
    artifactCodeView.querySelector("code").textContent = code;

    let docHtml = code;
    if (lang === "svg" || code.trim().startsWith("<svg")) {
      docHtml = `<!DOCTYPE html><html><body style="margin:0;display:flex;align-items:center;justify-content:center;min-height:100vh;background:#0f172a;color:#fff;">${code}</body></html>`;
    } else if (lang === "mermaid") {
      docHtml = `<!DOCTYPE html><html><head><script src="https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js"><\/script></head><body style="margin:0;padding:20px;display:flex;align-items:center;justify-content:center;min-height:100vh;background:#0f172a;color:#fff;"><pre class="mermaid">${escapeHtml(code)}</pre><script>mermaid.initialize({startOnLoad:true,theme:'dark'});<\/script></body></html>`;
    }
    artifactIframe.srcdoc = docHtml;

    setInspectorCollapsed(false);
    switchInspectorTab("preview");
  }

  document.querySelectorAll(".artifact-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".artifact-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      const mode = tab.dataset.artTab;
      artifactIframe.classList.toggle("hidden", mode !== "preview");
      artifactCodeView.classList.toggle("hidden", mode !== "code");
    });
  });

  $("artifact-copy-btn").addEventListener("click", () => {
    navigator.clipboard?.writeText(state.activeArtifact.code || "");
  });
  $("artifact-download-btn").addEventListener("click", () => {
    if (!state.activeArtifact.code) return;
    const ext = state.activeArtifact.lang === "svg" ? "svg" : "html";
    downloadTextFile(`ephora-preview.${ext}`, state.activeArtifact.code);
  });

  function downloadTextFile(filename, content) {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  // Threads
  function getActiveThread() {
    let th = state.threads.find((t) => t.id === state.activeThreadId);
    if (!th) th = createNewThread(false);
    return th;
  }

  function createNewThread(render = true) {
    if (abortController) abortController.abort();
    const existingEmpty = state.threads.find((t) => t.messages.length === 0);
    if (existingEmpty) {
      state.activeThreadId = existingEmpty.id;
    } else {
      const th = {
        id: uid("th"),
        title: state.lang === "ar" ? "محادثة جديدة" : "New Chat",
        pinned: false,
        updatedAt: Date.now(),
        memorySummary: "",
        messages: [],
      };
      state.threads.unshift(th);
      state.activeThreadId = th.id;
    }
    persistState();
    if (render) {
      switchView("chat");
      renderThreadList();
      renderActiveThread();
      if (isMobileDrawerViewport()) setSidebarCollapsed(true);
    }
    return state.threads.find((t) => t.id === state.activeThreadId);
  }

  function renderThreadList() {
    const query = threadSearch.value.trim().toLowerCase();
    const sorted = [...state.threads].sort((a, b) => {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });

    const filtered = sorted.filter(
      (t) =>
        !query ||
        t.title.toLowerCase().includes(query) ||
        t.messages.some((m) => String(m.text || "").toLowerCase().includes(query))
    );

    threadList.innerHTML = "";
    for (const th of filtered) {
      const row = document.createElement("div");
      row.className = `thread-item ${th.id === state.activeThreadId ? "active" : ""}`;
      row.setAttribute("role", "listitem");

      const displayTitle =
        th.messages.length === 0 && (th.title === "New Conversation" || th.title === "New Chat" || th.title === "محادثة جديدة")
          ? state.lang === "ar"
            ? "محادثة جديدة"
            : "New Chat"
          : th.title;

      const titleSpan = document.createElement("span");
      titleSpan.className = "thread-title";
      titleSpan.innerHTML = `${th.pinned ? svgIcon("pin", "ico-xs") : ""}<span>${escapeHtml(displayTitle)}</span>`;

      const actions = document.createElement("div");
      actions.className = "thread-actions";

      const pinBtn = document.createElement("button");
      pinBtn.type = "button";
      pinBtn.className = "thread-mini-btn";
      pinBtn.innerHTML = svgIcon("pin", "ico-xs");
      pinBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        th.pinned = !th.pinned;
        persistState();
        renderThreadList();
      });

      const renameBtn = document.createElement("button");
      renameBtn.type = "button";
      renameBtn.className = "thread-mini-btn";
      renameBtn.innerHTML = svgIcon("edit", "ico-xs");
      renameBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const next = window.prompt(state.lang === "ar" ? "اسم المحادثة:" : "Chat name:", displayTitle);
        if (next && next.trim()) {
          th.title = next.trim();
          persistState();
          renderThreadList();
        }
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "thread-mini-btn";
      delBtn.innerHTML = svgIcon("close", "ico-xs");
      delBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        state.threads = state.threads.filter((item) => item.id !== th.id);
        if (state.activeThreadId === th.id) state.activeThreadId = state.threads[0]?.id || null;
        if (!state.threads.length) createNewThread(false);
        persistState();
        renderThreadList();
        renderActiveThread();
      });

      actions.append(pinBtn, renameBtn, delBtn);
      row.append(titleSpan, actions);
      row.addEventListener("click", () => {
        state.activeThreadId = th.id;
        switchView("chat");
        renderThreadList();
        renderActiveThread();
        updateMemoryInspectorUI();
        if (isMobileDrawerViewport()) setSidebarCollapsed(true);
      });
      threadList.appendChild(row);
    }
  }

  function renderActiveThread() {
    const th = getActiveThread();
    Array.from(messagesContainer.querySelectorAll(".msg")).forEach((el) => el.remove());

    if (!th.messages.length) {
      emptyState.classList.remove("hidden");
      updateMemoryInspectorUI();
      return;
    }
    emptyState.classList.add("hidden");
    th.messages.forEach((msg, idx) => renderSingleMessage(msg, idx));
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    updateMemoryInspectorUI();
  }

  function renderSingleMessage(msg, idx) {
    emptyState.classList.add("hidden");
    const wrapper = document.createElement("div");
    wrapper.className = `msg ${msg.role}`;

    const meta = document.createElement("div");
    meta.className = "msg-meta";
    meta.textContent = msg.role === "user" ? (state.lang === "ar" ? "أنت" : "You") : msg.metaLabel || msg.model || "Ephora";

    const bubble = document.createElement("div");
    bubble.className = "msg-bubble";

    if (msg.role === "user") {
      if (msg.images?.length) {
        const attDiv = document.createElement("div");
        attDiv.className = "msg-attachments";
        msg.images.forEach((src) => {
          const im = document.createElement("img");
          im.src = src;
          im.alt = "Image";
          attDiv.appendChild(im);
        });
        bubble.appendChild(attDiv);
      }
      const textNode = document.createElement("div");
      textNode.textContent = msg.displayText || msg.text || "";
      bubble.appendChild(textNode);
    } else {
      let html = "";
      if (msg.reasoning) {
        const reasonLabel = state.lang === "ar" ? "طريقة التفكير" : "Thinking";
        html += `<details class="reasoning-box"><summary>${reasonLabel}</summary><div class="reasoning-content">${escapeHtml(msg.reasoning)}</div></details>`;
      }
      if (msg.text) html += renderMarkdown(msg.text);
      if (msg.generatedImage) html += `<img src="${msg.generatedImage}" alt="Generated image" class="generated-chat-img" />`;
      if (msg.error) html += `<div class="msg-error">${escapeHtml(msg.error)}</div>`;
      bubble.innerHTML = html;
    }

    const toolbar = document.createElement("div");
    toolbar.className = "msg-toolbar";

    const copyWord = state.lang === "ar" ? "نسخ" : "Copy";
    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "msg-action-btn";
    copyBtn.innerHTML = `${svgIcon("copy", "ico-xs")} <span>${copyWord}</span>`;
    copyBtn.addEventListener("click", () => {
      navigator.clipboard?.writeText(msg.text || "");
      copyBtn.innerHTML = `${svgIcon("check", "ico-xs")} <span>${state.lang === "ar" ? "تم النسخ" : "Copied"}</span>`;
      setTimeout(() => (copyBtn.innerHTML = `${svgIcon("copy", "ico-xs")} <span>${copyWord}</span>`), 1200);
    });
    toolbar.appendChild(copyBtn);

    if (msg.role === "user") {
      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "msg-action-btn";
      editBtn.innerHTML = `${svgIcon("edit", "ico-xs")} <span>${state.lang === "ar" ? "تعديل" : "Edit"}</span>`;
      editBtn.addEventListener("click", () => {
        const edited = window.prompt(
          state.lang === "ar" ? "عدّل رسالتك وأعد الإرسال:" : "Edit and resend:",
          msg.displayText || msg.text || ""
        );
        if (edited && edited.trim()) {
          const th = getActiveThread();
          th.messages = th.messages.slice(0, idx);
          persistState();
          renderActiveThread();
          handleUserSubmit(edited.trim());
        }
      });
      toolbar.appendChild(editBtn);
    } else {
      const regenBtn = document.createElement("button");
      regenBtn.type = "button";
      regenBtn.className = "msg-action-btn";
      regenBtn.innerHTML = `${svgIcon("refresh", "ico-xs")} <span>${state.lang === "ar" ? "إعادة المحاولة" : "Retry"}</span>`;
      regenBtn.addEventListener("click", () => {
        const th = getActiveThread();
        const prevUser = th.messages
          .slice(0, idx)
          .reverse()
          .find((m) => m.role === "user");
        if (prevUser) {
          th.messages = th.messages.slice(0, idx);
          persistState();
          renderActiveThread();
          streamAssistantReply(th);
        }
      });

      const speakBtn = document.createElement("button");
      speakBtn.type = "button";
      speakBtn.className = "msg-action-btn";
      speakBtn.innerHTML = `${svgIcon("volume", "ico-xs")} <span>${state.lang === "ar" ? "استماع" : "Listen"}</span>`;
      speakBtn.addEventListener("click", () => {
        if (!("speechSynthesis" in window)) return;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(new SpeechSynthesisUtterance(msg.text || ""));
      });

      toolbar.append(regenBtn, speakBtn);

      if (msg.generatedImage) {
        const dlImgBtn = document.createElement("button");
        dlImgBtn.type = "button";
        dlImgBtn.className = "msg-action-btn";
        dlImgBtn.innerHTML = `${svgIcon("download", "ico-xs")} <span>${state.lang === "ar" ? "حفظ الصورة" : "Save"}</span>`;
        dlImgBtn.addEventListener("click", () => {
          const a = document.createElement("a");
          a.href = msg.generatedImage;
          a.download = `ephora-image-${Date.now()}.png`;
          a.click();
        });
        toolbar.appendChild(dlImgBtn);
      }
    }

    wrapper.append(meta, bubble, toolbar);
    messagesContainer.appendChild(wrapper);
    return { wrapper, meta, bubble };
  }

  messagesContainer.addEventListener("click", (e) => {
    const target = e.target;
    if (!(target instanceof HTMLElement)) return;
    if (target.dataset.copyIdx !== undefined) {
      const entry = codeBlockRegistry[Number(target.dataset.copyIdx)];
      if (entry) {
        navigator.clipboard?.writeText(entry.code);
        target.textContent = state.lang === "ar" ? "تم النسخ" : "Copied";
        setTimeout(() => (target.textContent = state.lang === "ar" ? "نسخ" : "Copy"), 1200);
      }
    } else if (target.dataset.dlIdx !== undefined) {
      const entry = codeBlockRegistry[Number(target.dataset.dlIdx)];
      if (entry) {
        const extMap = { python: "py", javascript: "js", typescript: "ts", html: "html", css: "css", json: "json", svg: "svg" };
        const ext = extMap[entry.lang] || entry.lang || "txt";
        downloadTextFile(`ephora-code.${ext}`, entry.code);
      }
    } else if (target.dataset.artifactIdx !== undefined) {
      const entry = codeBlockRegistry[Number(target.dataset.artifactIdx)];
      if (entry) openArtifact(entry.code, entry.lang, "Live Preview");
    }
  });

  function buildAuthHeaders(provId = state.activeProvider) {
    const cfg = getProviderConfig(provId);
    const headers = { "Content-Type": "application/json" };
    if (cfg.apiKey) {
      headers["X-API-Key"] = cfg.apiKey;
      if (provId === "openrouter") headers["X-OpenRouter-Key"] = cfg.apiKey;
    }
    if (state.mgmtKey) headers["X-OpenRouter-Management-Key"] = state.mgmtKey;
    const hf = state.hfKey || state.providerConfigs.huggingface?.apiKey || "";
    if (hf) headers["X-HF-Token"] = hf;
    return headers;
  }

  function activeModel() {
    const cfg = getProviderConfig(state.activeProvider);
    const meta = getProviderMeta(state.activeProvider);
    return (cfg.customModel || "").trim() || modelSelect.value || meta.default_model || defaultModel;
  }

  function activeBaseUrl(provId = state.activeProvider) {
    const cfg = getProviderConfig(provId);
    const meta = getProviderMeta(provId);
    return (cfg.baseUrl || meta.base_url || "").trim();
  }

  async function fetchProvidersCatalog() {
    try {
      const resp = await fetch("/api/providers");
      if (resp.ok) {
        const payload = await resp.json();
        (payload.data || []).forEach((p) => {
          state.providersCatalog[p.id] = { ...p, ...(DEFAULT_PROVIDERS[p.id] || {}) };
        });
      }
    } catch (_) {}
    populateProviderDropdowns();
  }

  function populateProviderDropdowns() {
    const list = Object.values(DEFAULT_PROVIDERS);
    providerSelect.innerHTML = "";
    const setSelect = $("settings-provider-select");
    setSelect.innerHTML = "";

    list.forEach((p) => {
      const opt1 = document.createElement("option");
      opt1.value = p.id;
      opt1.textContent = p.name;
      providerSelect.appendChild(opt1);

      const sub = state.lang === "ar" ? p.sub_ar : p.sub_en;
      const opt2 = document.createElement("option");
      opt2.value = p.id;
      opt2.textContent = `${p.name} — ${sub}`;
      setSelect.appendChild(opt2);
    });

    if (!DEFAULT_PROVIDERS[state.activeProvider]) state.activeProvider = "openrouter";
    providerSelect.value = state.activeProvider;
    setSelect.value = state.activeProvider;
    populateMediaProviderDropdowns(true);
  }

  async function loadModels() {
    refreshModelsBtn.disabled = true;
    const provId = state.activeProvider;
    const meta = getProviderMeta(provId);
    const base = activeBaseUrl(provId);
    const params = new URLSearchParams({ provider: provId });
    if (base) params.set("base_url", base);

    try {
      const resp = await fetch(`/api/models?${params.toString()}`, { headers: buildAuthHeaders(provId) });
      const payload = await resp.json();
      const models = payload.data || [];
      state.availableModels = models;

      modelSelect.innerHTML = "";
      if (models.length) {
        const prev = modelSelect.value;
        for (const m of models) {
          const opt = document.createElement("option");
          opt.value = m.id;
          const ctx = m.context_length ? ` (${Math.round(m.context_length / 1024)}k)` : "";
          opt.textContent = `${m.name || m.id}${ctx}`;
          modelSelect.appendChild(opt);
        }
        if (models.some((m) => m.id === prev)) modelSelect.value = prev;
        else if (meta.default_model && models.some((m) => m.id === meta.default_model)) modelSelect.value = meta.default_model;
        else modelSelect.value = models[0].id;
      } else {
        const customModel = getProviderConfig(provId).customModel || meta.default_model || "custom-model";
        const opt = document.createElement("option");
        opt.value = customModel;
        opt.textContent = customModel;
        modelSelect.appendChild(opt);
      }
      modelSelect.title = modelSelect.options[modelSelect.selectedIndex]?.textContent || "";
      updateMemoryInspectorUI();
    } catch (err) {
      console.error("Failed loading models:", err);
    } finally {
      refreshModelsBtn.disabled = false;
    }
  }

  providerSelect.addEventListener("change", () => {
    state.activeProvider = providerSelect.value;
    persistState();
    updateStatusUI();
    loadModels();
    syncMediaProvidersWithActive();
  });

  modelSelect.addEventListener("change", () => {
    modelSelect.title = modelSelect.options[modelSelect.selectedIndex]?.textContent || "";
    updateMemoryInspectorUI();
  });

  function setStreamingUI(streaming) {
    sendBtn.disabled = streaming;
    chatInput.disabled = streaming;
    stopBtn.classList.toggle("hidden", !streaming);
  }

  async function runInlineImagine(promptText) {
    const th = getActiveThread();
    if (th.messages.length === 0) th.title = promptText.slice(0, 34);
    th.messages.push({ role: "user", text: `/imagine ${promptText}`, displayText: `/imagine ${promptText}` });
    th.updatedAt = Date.now();
    renderThreadList();
    renderActiveThread();

    const tempAssistant = {
      role: "assistant",
      model: "FLUX.1",
      metaLabel: state.lang === "ar" ? "جارٍ رسم الصورة..." : "Generating image...",
      text: `**${promptText}**`,
    };
    th.messages.push(tempAssistant);
    renderActiveThread();
    setStreamingUI(true);

    try {
      const chosenProv = imgProviderSelect.value || "pollinations";
      const chosenModel = imgModelSelect.value || "flux";
      const resp = await fetch("/api/media/image", {
        method: "POST",
        headers: buildAuthHeaders(chosenProv),
        body: JSON.stringify({
          provider: chosenProv,
          base_url: chosenProv === "pollinations" ? null : activeBaseUrl(chosenProv) || null,
          prompt: promptText,
          model: chosenModel,
          width: 1024,
          height: 1024,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        tempAssistant.error = data.detail || `Error (${resp.status})`;
      } else {
        tempAssistant.generatedImage = data.data_url;
        tempAssistant.metaLabel = `${data.provider} • ${data.model}`;
        state.telemetry.images += 1;
        updateLocalTelemetryUI();
      }
    } catch (err) {
      tempAssistant.error = err.message;
    } finally {
      setStreamingUI(false);
      persistState();
      renderActiveThread();
      updateStatusUI();
    }
  }

  async function handleUserSubmit(rawInput) {
    let text = rawInput.trim();
    if (!text && !state.pendingAttachments.length) return;

    if (text === "/clear") {
      createNewThread();
      return;
    }
    if (text === "/files") {
      openWorkspaceFilesModal();
      return;
    }
    if (text === "/compact") {
      await freeUpMemoryAndSummarize(false);
      return;
    }
    if (text.startsWith("/imagine ")) {
      const imgPromptText = text.slice(9).trim();
      if (imgPromptText) {
        await runInlineImagine(imgPromptText);
        return;
      }
    }

    let matchedSkill = null;
    for (const sk of state.skills) {
      if (sk.trigger && (text === sk.trigger || text.startsWith(sk.trigger + " "))) {
        matchedSkill = sk;
        text = text.slice(sk.trigger.length).trim() || sk.name;
        break;
      }
    }

    if (text.startsWith("/artifact ")) {
      state.persona = "architect";
      personaSelect.value = "architect";
      text = `Build a complete, interactive single-file HTML/CSS/JS widget for: ${text.slice(10).trim()}`;
    } else if (text.startsWith("/code ")) {
      state.persona = "coder";
      personaSelect.value = "coder";
      text = text.slice(6).trim();
    }

    if (!isProviderReady(state.activeProvider)) {
      openOnboardingWizard(state.activeProvider);
      return;
    }

    const th = getActiveThread();
    const memSnap = updateMemoryInspectorUI();
    if (state.memoryConfig.autoCompact && memSnap.ctxPct >= 75 && th.messages.length > 6) {
      await freeUpMemoryAndSummarize(true);
    }

    const attachedImages = [];
    let compiledText = text;
    for (const att of state.pendingAttachments) {
      if (att.kind === "image") attachedImages.push(att.dataUrl);
      else if (att.kind === "text") compiledText += `\n\n--- ${att.name} ---\n\`\`\`\n${att.content}\n\`\`\``;
    }
    state.pendingAttachments = [];
    renderAttachmentsTray();

    if (th.messages.length === 0) {
      th.title = (text || "ملف مرفق").slice(0, 38);
    }

    th.messages.push({
      role: "user",
      text: compiledText,
      displayText: text || (state.lang === "ar" ? "ملف مرفق" : "Attached file"),
      images: attachedImages,
    });
    th.updatedAt = Date.now();
    state.telemetry.prompts += 1;
    persistState();
    renderThreadList();
    renderActiveThread();
    updateLocalTelemetryUI();

    await streamAssistantReply(th, matchedSkill);
  }

  async function streamWorkflowStep(th, stepLabel, stepPrompt) {
    const provId = state.activeProvider;
    const chosenModel = activeModel();
    const baseUrl = activeBaseUrl(provId);
    const sys = buildSystemInstruction();

    const outbound = [];
    if (sys) outbound.push({ role: "system", content: sys });
    outbound.push({ role: "user", content: stepPrompt });

    const assistantMsg = {
      role: "assistant",
      model: chosenModel,
      metaLabel: `${stepLabel}`,
      text: "",
      reasoning: "",
      error: "",
    };
    th.messages.push(assistantMsg);
    const liveDom = renderSingleMessage(assistantMsg, th.messages.length - 1);
    abortController = new AbortController();
    setStreamingUI(true);

    try {
      const resp = await fetch("/api/chat", {
        method: "POST",
        headers: buildAuthHeaders(provId),
        body: JSON.stringify({
          provider: provId,
          base_url: baseUrl || null,
          model: chosenModel,
          messages: outbound,
          temperature: state.temperature,
        }),
        signal: abortController.signal,
      });

      if (!resp.ok) {
        assistantMsg.error = `HTTP ${resp.status}`;
        renderActiveThread();
        return "";
      }

      const reader = resp.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() || "";
        for (const raw of lines) {
          const line = raw.trim();
          if (!line.startsWith("data:")) continue;
          const d = line.slice(5).trim();
          if (d === "[DONE]") break;
          try {
            const ev = JSON.parse(d);
            if (ev.reasoning) assistantMsg.reasoning += ev.reasoning;
            if (ev.content) assistantMsg.text += ev.content;
            liveDom.bubble.innerHTML = renderMarkdown(assistantMsg.text);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
          } catch (_) {}
        }
      }

      const htmlMatch = assistantMsg.text.match(/```(html|svg)\n([\s\S]*?)```/i);
      if (htmlMatch) openArtifact(htmlMatch[2].trim(), htmlMatch[1].toLowerCase(), stepLabel);
      return assistantMsg.text;
    } catch (err) {
      assistantMsg.error = err.message;
      return "";
    } finally {
      setStreamingUI(false);
      abortController = null;
      persistState();
      renderActiveThread();
    }
  }

  async function streamAssistantReply(th, matchedSkill = null) {
    const provId = state.activeProvider;
    const provMeta = getProviderMeta(provId);
    const chosenModel = activeModel();
    const baseUrl = activeBaseUrl(provId);

    const outboundMessages = getContextMessagesForRequest(th, matchedSkill);
    const shortProv = provMeta.name;

    const assistantMsg = {
      role: "assistant",
      model: chosenModel,
      metaLabel: `${shortProv} • ${chosenModel}`,
      text: "",
      reasoning: "",
      error: "",
    };
    th.messages.push(assistantMsg);
    const liveDom = renderSingleMessage(assistantMsg, th.messages.length - 1);

    abortController = new AbortController();
    setStreamingUI(true);
    const startTime = performance.now();
    let approxChunks = 0;

    function refreshLiveBubble() {
      let html = "";
      if (assistantMsg.reasoning) {
        const rLabel = state.lang === "ar" ? "طريقة التفكير" : "Thinking";
        html += `<details class="reasoning-box" open><summary>${rLabel}</summary><div class="reasoning-content">${escapeHtml(assistantMsg.reasoning)}</div></details>`;
      }
      if (assistantMsg.text) html += renderMarkdown(assistantMsg.text);
      else if (!assistantMsg.reasoning && !assistantMsg.error) {
        html += `<span class="muted">${state.lang === "ar" ? "يكتب الآن..." : "Writing..."}</span>`;
      }
      if (assistantMsg.error) html += `<div class="msg-error">${escapeHtml(assistantMsg.error)}</div>`;
      liveDom.bubble.innerHTML = html;
      liveDom.meta.textContent = assistantMsg.metaLabel;
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    try {
      const resp = await fetch("/api/chat", {
        method: "POST",
        headers: buildAuthHeaders(provId),
        body: JSON.stringify({
          provider: provId,
          base_url: baseUrl || null,
          model: chosenModel,
          messages: outboundMessages,
          temperature: state.temperature,
        }),
        signal: abortController.signal,
      });

      if (!resp.ok) {
        let detail = `HTTP ${resp.status}`;
        try {
          const errBody = await resp.json();
          detail = errBody.detail || detail;
        } catch (_) {}
        assistantMsg.error = detail;
        refreshLiveBubble();
        return;
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let reportedTokens = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line.startsWith("data:")) continue;
          const dataStr = line.slice(5).trim();
          if (dataStr === "[DONE]") break;

          try {
            const ev = JSON.parse(dataStr);
            if (ev.error) assistantMsg.error = ev.error;
            if (ev.model) assistantMsg.model = ev.model;
            if (ev.reasoning) {
              assistantMsg.reasoning += ev.reasoning;
              approxChunks += 1;
            }
            if (ev.content) {
              assistantMsg.text += ev.content;
              approxChunks += 1;
            }
            if (ev.usage?.total_tokens) reportedTokens = Number(ev.usage.total_tokens);

            const elapsedSec = Math.max(0.1, (performance.now() - startTime) / 1000);
            const tokCount = reportedTokens || approxChunks;
            const speed = (tokCount / elapsedSec).toFixed(1);
            assistantMsg.metaLabel = `${shortProv} • ${tokCount} tok • ${speed} tok/s`;
            refreshLiveBubble();
          } catch (_) {}
        }
      }

      await executePluginPostHooks(assistantMsg);

      const finalElapsed = Math.max(0.1, (performance.now() - startTime) / 1000);
      const finalTokens = reportedTokens || approxChunks;
      if (finalTokens > 0) {
        state.telemetry.tokens += finalTokens;
        state.telemetry.speedSamples.push(Number((finalTokens / finalElapsed).toFixed(1)));
        if (state.telemetry.speedSamples.length > 40) state.telemetry.speedSamples.shift();
        updateLocalTelemetryUI();
      }

      const htmlMatch = assistantMsg.text.match(/```(html|svg)\n([\s\S]*?)```/i);
      if (htmlMatch && (state.persona === "architect" || state.plugins.some((p) => p.id === "svg_architect" && p.enabled))) {
        openArtifact(htmlMatch[2].trim(), htmlMatch[1].toLowerCase(), th.title);
      }
    } catch (err) {
      if (err.name === "AbortError") {
        assistantMsg.error = state.lang === "ar" ? "تم إيقاف الرد." : "Stopped.";
      } else {
        assistantMsg.error = err.message;
      }
    } finally {
      setStreamingUI(false);
      abortController = null;
      th.updatedAt = Date.now();
      persistState();
      renderActiveThread();
      updateStatusUI();
      chatInput.focus();
    }
  }

  // Attachments (Click, Drag & Drop, Clipboard Paste, & Local Desktop Project Workspace Explorer)
  function addFileListToPendingAttachments(fileList) {
    Array.from(fileList || []).forEach((file) => {
      const reader = new FileReader();
      if (file.type.startsWith("image/")) {
        reader.onload = () => {
          state.pendingAttachments.push({ kind: "image", name: file.name, dataUrl: String(reader.result) });
          renderAttachmentsTray();
        };
        reader.readAsDataURL(file);
      } else {
        reader.onload = () => {
          state.pendingAttachments.push({ kind: "text", name: file.name, content: String(reader.result).slice(0, 36000) });
          renderAttachmentsTray();
        };
        reader.readAsText(file);
      }
    });
  }

  attachBtn.addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", () => {
    addFileListToPendingAttachments(fileInput.files);
    fileInput.value = "";
  });

  chatForm.addEventListener("dragover", (e) => {
    e.preventDefault();
    chatForm.style.borderColor = "var(--accent)";
  });
  chatForm.addEventListener("dragleave", () => {
    chatForm.style.borderColor = "";
  });
  chatForm.addEventListener("drop", (e) => {
    e.preventDefault();
    chatForm.style.borderColor = "";
    if (e.dataTransfer?.files?.length) {
      addFileListToPendingAttachments(e.dataTransfer.files);
    }
  });

  chatInput.addEventListener("paste", (e) => {
    const items = Array.from(e.clipboardData?.items || []);
    const imgFiles = items
      .filter((it) => it.kind === "file" && it.type.startsWith("image/"))
      .map((it) => it.getAsFile())
      .filter(Boolean);
    if (imgFiles.length) {
      addFileListToPendingAttachments(imgFiles);
    }
  });

  // Desktop Local Project Workspace Files Picker
  const wsModal = $("workspace-files-modal");
  let cachedWorkspaceFiles = [];

  function renderWorkspaceFilesRows(files) {
    const listEl = $("ws-files-list");
    listEl.innerHTML = "";
    if (!files.length) {
      listEl.innerHTML = `<span class="muted">${
        state.lang === "ar" ? "لا توجد ملفات نصية/برمجية مطابقة في هذا المجلد." : "No matching code/text files in this folder."
      }</span>`;
      return;
    }
    files.forEach((f) => {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "ws-file-row";
      row.setAttribute("role", "listitem");
      const kb = f.byte_size < 1024 ? `${f.byte_size} B` : `${(f.byte_size / 1024).toFixed(1)} KB`;
      row.innerHTML = `
        <span class="ws-file-path">${escapeHtml(f.rel_path)}</span>
        <span class="ws-file-meta">
          <span class="cap-tag">${escapeHtml(f.ext)}</span>
          <span class="muted" style="font-size:0.73rem;">${escapeHtml(kb)}</span>
        </span>
      `;
      row.addEventListener("click", async () => {
        row.disabled = true;
        try {
          const resp = await fetch("/api/workspace/read", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              folder: $("ws-folder-input").value.trim() || null,
              rel_path: f.rel_path,
            }),
          });
          const data = await resp.json();
          if (!resp.ok) {
            window.alert(data.detail || "تعذر قراءة الملف.");
            return;
          }
          state.pendingAttachments.push({
            kind: "text",
            name: data.rel_path,
            content: data.content,
          });
          renderAttachmentsTray();
          wsModal.classList.add("hidden");
          switchView("chat");
          chatInput.focus();
        } catch (err) {
          window.alert(err.message);
        } finally {
          row.disabled = false;
        }
      });
      listEl.appendChild(row);
    });
  }

  async function loadWorkspaceFolderFiles() {
    const folderVal = $("ws-folder-input").value.trim();
    const listEl = $("ws-files-list");
    listEl.innerHTML = `<span class="muted">${state.lang === "ar" ? "جارٍ قراءة ملفات المشروع..." : "Scanning project files..."}</span>`;
    try {
      const resp = await fetch("/api/workspace/list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder: folderVal || null, query: "" }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        listEl.innerHTML = `<div class="msg-error">${escapeHtml(data.detail || "Failed")}</div>`;
        return;
      }
      state.workspaceFolder = data.folder || folderVal;
      $("ws-folder-input").value = state.workspaceFolder;
      persistState();
      cachedWorkspaceFiles = Array.isArray(data.files) ? data.files : [];
      filterWorkspaceFilesList();
    } catch (err) {
      listEl.innerHTML = `<div class="msg-error">${escapeHtml(err.message)}</div>`;
    }
  }

  function filterWorkspaceFilesList() {
    const q = $("ws-file-search").value.trim().toLowerCase();
    const filtered = !q
      ? cachedWorkspaceFiles
      : cachedWorkspaceFiles.filter((f) => f.rel_path.toLowerCase().includes(q));
    renderWorkspaceFilesRows(filtered);
  }

  function openWorkspaceFilesModal() {
    $("ws-file-search").value = "";
    if (state.workspaceFolder) $("ws-folder-input").value = state.workspaceFolder;
    const hasNativePicker = Boolean(window.pywebview?.api?.pick_workspace_folder);
    $("ws-pick-native-btn").classList.toggle("hidden", !hasNativePicker);
    wsModal.classList.remove("hidden");
    loadWorkspaceFolderFiles();
  }

  $("workspace-files-btn").addEventListener("click", openWorkspaceFilesModal);
  $("close-ws-modal-btn").addEventListener("click", () => wsModal.classList.add("hidden"));
  wsModal.addEventListener("click", (e) => {
    if (e.target === wsModal) wsModal.classList.add("hidden");
  });
  $("ws-load-folder-btn").addEventListener("click", loadWorkspaceFolderFiles);
  $("ws-file-search").addEventListener("input", filterWorkspaceFilesList);
  $("ws-pick-native-btn").addEventListener("click", async () => {
    try {
      const chosen = await window.pywebview?.api?.pick_workspace_folder();
      if (chosen) {
        $("ws-folder-input").value = chosen;
        loadWorkspaceFolderFiles();
      }
    } catch (_) {}
  });

  // Desktop Companion Focus Mode & Native Always-on-Top
  function setCompanionMode(enabled) {
    state.companionMode = Boolean(enabled);
    document.body.classList.toggle("companion-mode", state.companionMode);
    $("companion-mode-btn").classList.toggle("active-chip", state.companionMode);
    $("exit-companion-btn").classList.toggle("hidden", !state.companionMode);
    if (state.companionMode) {
      switchView("chat");
      setInspectorCollapsed(true);
    }
  }

  $("companion-mode-btn").addEventListener("click", () => {
    closeTopbarDropdown();
    setCompanionMode(!state.companionMode);
  });
  $("exit-companion-btn").addEventListener("click", () => setCompanionMode(false));

  window.addEventListener("pywebviewready", () => {
    $("always-on-top-btn").classList.remove("hidden");
  });
  if (window.pywebview) {
    $("always-on-top-btn").classList.remove("hidden");
  }

  $("always-on-top-btn").addEventListener("click", async () => {
    closeTopbarDropdown();
    try {
      const pinned = await window.pywebview?.api?.toggle_always_on_top();
      state.alwaysOnTop = Boolean(pinned);
      $("always-on-top-btn").classList.toggle("active-chip", state.alwaysOnTop);
    } catch (_) {}
  });

  function renderAttachmentsTray() {
    if (!state.pendingAttachments.length) {
      attachmentsTray.classList.add("hidden");
      attachmentsTray.innerHTML = "";
      return;
    }
    attachmentsTray.classList.remove("hidden");
    attachmentsTray.innerHTML = "";
    state.pendingAttachments.forEach((att, i) => {
      const pill = document.createElement("div");
      pill.className = "attachment-pill";
      pill.innerHTML = `${svgIcon(att.kind === "image" ? "image" : "file", "ico-xs")} <span>${escapeHtml(att.name)}</span>`;
      const rm = document.createElement("button");
      rm.type = "button";
      rm.textContent = "×";
      rm.addEventListener("click", () => {
        state.pendingAttachments.splice(i, 1);
        renderAttachmentsTray();
      });
      pill.appendChild(rm);
      attachmentsTray.appendChild(pill);
    });
  }

  voiceBtn.addEventListener("click", () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      window.alert(state.lang === "ar" ? "المتصفح لا يدعم الإدخال الصوتي." : "Voice input is not supported in this browser.");
      return;
    }
    const rec = new SpeechRec();
    rec.lang = state.lang === "ar" ? "ar-SA" : "en-US";
    voiceBtn.classList.add("recording");
    rec.onresult = (ev) => {
      const transcript = ev.results[0]?.[0]?.transcript || "";
      chatInput.value = (chatInput.value ? chatInput.value + " " : "") + transcript;
      chatInput.focus();
    };
    rec.onend = () => voiceBtn.classList.remove("recording");
    rec.onerror = () => voiceBtn.classList.remove("recording");
    rec.start();
  });

  chatInput.addEventListener("input", () => {
    const val = chatInput.value;
    if (val.startsWith("/") && !val.includes("\n") && val.split(" ").length <= 1) {
      slashMenu.classList.remove("hidden");
    } else {
      slashMenu.classList.add("hidden");
    }
  });

  document.querySelectorAll(".slash-item").forEach((item) => {
    item.addEventListener("click", () => {
      const cmd = item.dataset.cmd || "";
      slashMenu.classList.add("hidden");
      if (cmd === "/clear" || cmd === "/compact") handleUserSubmit(cmd);
      else {
        chatInput.value = cmd;
        chatInput.focus();
      }
    });
  });

  // Dedicated Images View & Dedicated Video View (Per-Provider Dynamic Models)
  function isMediaProviderReady(provId, kind = "image") {
    if (provId === "pollinations") {
      return kind === "image" || Boolean((getProviderConfig("pollinations").apiKey || "").trim());
    }
    if (provId === "huggingface") {
      return Boolean((state.hfKey || getProviderConfig("huggingface").apiKey || "").trim());
    }
    return isProviderReady(provId);
  }

  function getMediaProviderDisplayName(provId) {
    if (provId === "pollinations") return "Pollinations AI";
    const meta = getProviderMeta(provId);
    return (meta.name || provId).split(" (")[0];
  }

  function updateMediaProviderBadges() {
    const imgProv = imgProviderSelect.value || "pollinations";
    const imgReady = isMediaProviderReady(imgProv, "image");
    const imgName = getMediaProviderDisplayName(imgProv);
    if (imgProv === "pollinations") {
      imgProviderBadge.className = "status-pill ok";
      imgProviderBadgeText.textContent =
        state.lang === "ar" ? "Pollinations • مجاني بدون مفتاح" : "Pollinations • Free No Key";
    } else if (imgReady) {
      imgProviderBadge.className = "status-pill ok";
      imgProviderBadgeText.textContent = `${imgName} • ${state.lang === "ar" ? "متصل" : "Ready"}`;
    } else {
      imgProviderBadge.className = "status-pill warn";
      imgProviderBadgeText.textContent = `${imgName} • ${state.lang === "ar" ? "ربط المفتاح" : "Connect Key"}`;
    }

    const vidProv = vidProviderSelect.value || state.activeProvider || "openrouter";
    const vidReady = isMediaProviderReady(vidProv, "video");
    const vidName = getMediaProviderDisplayName(vidProv);
    if (vidReady) {
      vidProviderBadge.className = "status-pill ok";
      vidProviderBadgeText.textContent = `${vidName} • ${state.lang === "ar" ? "متصل" : "Ready"}`;
    } else {
      vidProviderBadge.className = "status-pill warn";
      vidProviderBadgeText.textContent = `${vidName} • ${state.lang === "ar" ? "ربط المفتاح" : "Connect Key"}`;
    }
  }

  function populateMediaProviderDropdowns(keepSelection = false) {
    if (!imgProviderSelect || !vidProviderSelect) return;
    const prevImg = keepSelection ? imgProviderSelect.value : "";
    const prevVid = keepSelection ? vidProviderSelect.value : "";

    const providerList = Object.values(DEFAULT_PROVIDERS);
    const imgOptions = [
      {
        id: "pollinations",
        label:
          state.lang === "ar"
            ? "Pollinations AI (مجاني بدون مفتاح)"
            : "Pollinations AI (Free • No Key)",
      },
      ...providerList.map((p) => {
        const ready = isMediaProviderReady(p.id, "image");
        const tag = ready ? (state.lang === "ar" ? " • متصل" : " • Ready") : "";
        return { id: p.id, label: `${p.name}${tag}` };
      }),
    ];

    const vidOptions = [
      ...providerList.map((p) => {
        const ready = isMediaProviderReady(p.id, "video");
        const tag = ready ? (state.lang === "ar" ? " • متصل" : " • Ready") : "";
        return { id: p.id, label: `${p.name}${tag}` };
      }),
      {
        id: "pollinations",
        label:
          state.lang === "ar"
            ? "Pollinations Video (بمفتاح Pollinations)"
            : "Pollinations Video (Requires Key)",
      },
    ];

    imgProviderSelect.innerHTML = "";
    imgOptions.forEach((o) => {
      const opt = document.createElement("option");
      opt.value = o.id;
      opt.textContent = o.label;
      imgProviderSelect.appendChild(opt);
    });

    vidProviderSelect.innerHTML = "";
    vidOptions.forEach((o) => {
      const opt = document.createElement("option");
      opt.value = o.id;
      opt.textContent = o.label;
      vidProviderSelect.appendChild(opt);
    });

    const defaultImgProv = isProviderReady(state.activeProvider) ? state.activeProvider : "pollinations";
    const defaultVidProv = isProviderReady(state.activeProvider) ? state.activeProvider : "openrouter";

    imgProviderSelect.value = imgOptions.some((x) => x.id === prevImg) ? prevImg : defaultImgProv;
    vidProviderSelect.value = vidOptions.some((x) => x.id === prevVid) ? prevVid : defaultVidProv;
    updateMediaProviderBadges();
  }

  function syncMediaProvidersWithActive() {
    populateMediaProviderDropdowns(false);
    loadMediaModels("image");
    loadMediaModels("video");
  }

  let imgModelsAbort = null;
  let vidModelsAbort = null;
  let imgGenAbort = null;
  let vidGenAbort = null;

  async function loadMediaModels(kind = "image") {
    const isImg = kind === "image";
    const provSelect = isImg ? imgProviderSelect : vidProviderSelect;
    const mdlSelect = isImg ? imgModelSelect : vidModelSelect;
    const refreshBtn = isImg ? refreshImgModelsBtn : refreshVidModelsBtn;
    const genBtn = isImg ? generateImgBtn : craftVideoPromptBtn;
    const provId = provSelect.value || (isImg ? "pollinations" : state.activeProvider);
    const prevModel = mdlSelect.value;

    if (isImg && imgModelsAbort) imgModelsAbort.abort();
    if (!isImg && vidModelsAbort) vidModelsAbort.abort();
    const ctrl = new AbortController();
    if (isImg) imgModelsAbort = ctrl;
    else vidModelsAbort = ctrl;

    refreshBtn.disabled = true;
    mdlSelect.disabled = true;
    genBtn.disabled = true;
    mdlSelect.innerHTML = `<option value="">${
      state.lang === "ar" ? "جارٍ تحميل النماذج..." : "Loading models..."
    }</option>`;
    updateMediaProviderBadges();

    const params = new URLSearchParams({ kind, provider: provId });
    const base = provId === "pollinations" ? "" : activeBaseUrl(provId);
    if (base) params.set("base_url", base);

    try {
      const resp = await fetch(`/api/media/models?${params.toString()}`, {
        headers: buildAuthHeaders(provId),
        signal: ctrl.signal,
      });
      const payload = await resp.json();
      if (ctrl.signal.aborted) return;
      const models = Array.isArray(payload.data) ? payload.data : [];

      mdlSelect.innerHTML = "";
      models.forEach((m) => {
        const opt = document.createElement("option");
        opt.value = m.id;
        opt.textContent = m.name || m.id;
        mdlSelect.appendChild(opt);
      });

      if (models.some((m) => m.id === prevModel)) {
        mdlSelect.value = prevModel;
      } else if (models.length) {
        mdlSelect.value = models[0].id;
      }
    } catch (err) {
      if (err.name === "AbortError") return;
      console.error(`Failed loading ${kind} models:`, err);
    } finally {
      if (!ctrl.signal.aborted) {
        refreshBtn.disabled = false;
        mdlSelect.disabled = false;
        genBtn.disabled = false;
      }
    }
  }

  imgProviderSelect.addEventListener("change", () => loadMediaModels("image"));
  refreshImgModelsBtn.addEventListener("click", () => loadMediaModels("image"));
  vidProviderSelect.addEventListener("change", () => loadMediaModels("video"));
  refreshVidModelsBtn.addEventListener("click", () => loadMediaModels("video"));

  imgProviderBadge.addEventListener("click", () => {
    const prov = imgProviderSelect.value;
    if (prov === "pollinations") return openSettingsModal("media");
    if (prov === "huggingface" && !isProviderReady("huggingface")) return openSettingsModal("media");
    if (isMediaProviderReady(prov, "image")) openSettingsModal("providers");
    else openOnboardingWizard(prov, 2);
  });

  vidProviderBadge.addEventListener("click", () => {
    const prov = vidProviderSelect.value;
    if (prov === "pollinations") return openSettingsModal("providers");
    if (prov === "huggingface" && !isProviderReady("huggingface")) return openSettingsModal("media");
    if (isMediaProviderReady(prov, "video")) openSettingsModal("providers");
    else openOnboardingWizard(prov, 2);
  });

  function downloadDataUrlAsPng(dataUrl, width, height, baseFilename) {
    if (!dataUrl.startsWith("data:image/svg+xml")) {
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `${baseFilename}.png`;
      a.click();
      return;
    }
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = width || 1024;
        canvas.height = height || 1024;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const pngUrl = canvas.toDataURL("image/png");
        const a = document.createElement("a");
        a.href = pngUrl;
        a.download = `${baseFilename}.png`;
        a.click();
      } catch (_) {
        const a = document.createElement("a");
        a.href = dataUrl;
        a.download = `${baseFilename}.svg`;
        a.click();
      }
    };
    img.src = dataUrl;
  }

  document.querySelectorAll("#view-images .style-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const addition = chip.dataset.style || "";
      imgPrompt.value = imgPrompt.value.trim() ? `${imgPrompt.value.trim()}, ${addition}` : addition;
    });
  });

  document.querySelectorAll(".video-preset-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      videoIdeaInput.value = chip.dataset.idea || "";
      videoIdeaInput.focus();
    });
  });

  enhanceImgPromptBtn.addEventListener("click", async () => {
    const seedIdea = imgPrompt.value.trim();
    if (!seedIdea) return imgPrompt.focus();
    const helperProv = isProviderReady(imgProviderSelect.value)
      ? imgProviderSelect.value
      : state.activeProvider;
    if (!isProviderReady(helperProv)) return openOnboardingWizard(state.activeProvider);
    enhanceImgPromptBtn.disabled = true;
    try {
      const resp = await fetch("/api/chat", {
        method: "POST",
        headers: buildAuthHeaders(helperProv),
        body: JSON.stringify({
          provider: helperProv,
          base_url: activeBaseUrl(helperProv) || null,
          model: helperProv === state.activeProvider ? activeModel() : getProviderMeta(helperProv).default_model,
          temperature: 0.7,
          messages: [
            {
              role: "system",
              content:
                "Rewrite the user's short image idea into a vivid, detailed 1-paragraph English image generation prompt. Output ONLY the prompt text.",
            },
            { role: "user", content: seedIdea },
          ],
        }),
      });
      if (resp.ok) {
        const reader = resp.body.getReader();
        const dec = new TextDecoder();
        let buf = "",
          out = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          const lines = buf.split("\n");
          buf = lines.pop() || "";
          for (const l of lines) {
            if (!l.trim().startsWith("data:")) continue;
            const d = l.trim().slice(5).trim();
            if (d === "[DONE]") break;
            try {
              const ev = JSON.parse(d);
              if (ev.content) out += ev.content;
            } catch (_) {}
          }
        }
        if (out.trim()) imgPrompt.value = out.trim();
      }
    } finally {
      enhanceImgPromptBtn.disabled = false;
    }
  });

  generateImgBtn.addEventListener("click", async () => {
    const promptVal = imgPrompt.value.trim();
    if (!promptVal) return imgPrompt.focus();
    const chosenProv = imgProviderSelect.value || "pollinations";
    const chosenModel = imgModelSelect.value || "flux";

    if (!isMediaProviderReady(chosenProv, "image")) {
      if (chosenProv === "huggingface") openSettingsModal("media");
      else openOnboardingWizard(chosenProv, 2);
      return;
    }

    const [w, h] = imgRatio.value.split("x").map(Number);
    if (imgGenAbort) imgGenAbort.abort();
    imgGenAbort = new AbortController();
    const timer = setTimeout(() => imgGenAbort?.abort(), 50000);

    generateImgBtn.disabled = true;
    imgResultBox.innerHTML = `
      <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap;">
        <span class="muted">${
          state.lang === "ar"
            ? `جارٍ رسم الصورة عبر ${getMediaProviderDisplayName(chosenProv)}...`
            : `Creating image via ${getMediaProviderDisplayName(chosenProv)}...`
        }</span>
        <button type="button" class="btn btn-secondary btn-sm js-cancel-img">${
          state.lang === "ar" ? "إلغاء" : "Cancel"
        }</button>
      </div>
    `;
    imgResultBox.querySelector(".js-cancel-img")?.addEventListener("click", () => imgGenAbort?.abort());

    try {
      const resp = await fetch("/api/media/image", {
        method: "POST",
        headers: buildAuthHeaders(chosenProv),
        signal: imgGenAbort.signal,
        body: JSON.stringify({
          provider: chosenProv,
          base_url: chosenProv === "pollinations" ? null : activeBaseUrl(chosenProv) || null,
          prompt: promptVal,
          negative_prompt: imgNegative.value.trim(),
          model: chosenModel,
          width: w || 1024,
          height: h || 1024,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        imgResultBox.innerHTML = `<div class="msg-error">${escapeHtml(data.detail || "Failed")}</div>`;
        return;
      }

      state.telemetry.images += 1;
      persistState();
      updateLocalTelemetryUI();
      updateStatusUI();

      const svgBtnHtml =
        data.mode === "svg"
          ? `<a href="${data.data_url}" download="ephora-${Date.now()}.svg" class="btn btn-ghost btn-with-ico">
               ${svgIcon("code", "ico-sm")} <span>${state.lang === "ar" ? "حفظ SVG" : "Save SVG"}</span>
             </a>`
          : "";

      imgResultBox.innerHTML = `
        <div class="media-result-meta">
          <span class="zero-pill">${escapeHtml(data.provider)} • ${escapeHtml(data.model)}</span>
          <span class="micro-pill">${w || 1024}×${h || 1024}</span>
        </div>
        <img src="${data.data_url}" alt="Generated Image" />
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-with-ico js-dl-img-png">
            ${svgIcon("download", "ico-sm")} <span>${state.lang === "ar" ? "حفظ كصورة PNG" : "Save PNG"}</span>
          </button>
          ${svgBtnHtml}
          <button type="button" class="btn btn-secondary btn-with-ico js-send-img-chat">
            ${svgIcon("chat", "ico-sm")} <span>${state.lang === "ar" ? "إرسال للمحادثة" : "Send to Chat"}</span>
          </button>
        </div>
      `;

      imgResultBox.querySelector(".js-dl-img-png")?.addEventListener("click", () => {
        downloadDataUrlAsPng(data.data_url, w || 1024, h || 1024, `ephora-${Date.now()}`);
      });

      imgResultBox.querySelector(".js-send-img-chat")?.addEventListener("click", () => {
        const th = getActiveThread();
        th.messages.push({
          role: "assistant",
          model: data.model,
          metaLabel: `${data.provider} • ${data.model}`,
          text: `**${promptVal}**`,
          generatedImage: data.data_url,
        });
        persistState();
        switchView("chat");
        renderActiveThread();
      });
    } catch (err) {
      if (err.name === "AbortError") {
        imgResultBox.innerHTML = `<span class="muted">${
          state.lang === "ar" ? "تم إلغاء العملية." : "Generation cancelled."
        }</span>`;
      } else {
        imgResultBox.innerHTML = `<div class="msg-error">${escapeHtml(err.message)}</div>`;
      }
    } finally {
      clearTimeout(timer);
      generateImgBtn.disabled = false;
    }
  });

  // =========================================================================
  // MULTI-FORMAT VIDEO EXPORT ENGINE (MP4, WebM, Animated GIF, HTML5, SVG)
  // =========================================================================
  function pickSupportedRecorderMime(candidates) {
    if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") {
      return "";
    }
    for (const mime of candidates) {
      try {
        if (MediaRecorder.isTypeSupported(mime)) return mime;
      } catch (_) {}
    }
    return "";
  }

  function pickBestMp4Mime() {
    return pickSupportedRecorderMime([
      "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
      "video/mp4;codecs=avc1.42E01E",
      "video/mp4;codecs=avc1",
      "video/mp4;codecs=h264",
      "video/mp4;codecs=vp9",
      "video/mp4;codecs=av01.0.04M.08",
      "video/mp4",
    ]);
  }

  function pickBestWebmMime() {
    return pickSupportedRecorderMime([
      "video/webm;codecs=vp9",
      "video/webm;codecs=vp8",
      "video/webm",
    ]);
  }

  function getAvailableVideoExportFormats(videoKind) {
    const ar = state.lang === "ar";
    const mp4Mime = pickBestMp4Mime();
    const webmMime = pickBestWebmMime();
    const list = [];

    if (videoKind === "mp4" || mp4Mime) {
      list.push({ id: "mp4", label: ar ? "فيديو MP4 (.mp4)" : "MP4 Video (.mp4)" });
    }
    if (webmMime) {
      list.push({ id: "webm", label: ar ? "فيديو WebM عالي الدقة (.webm)" : "HD WebM Video (.webm)" });
    }
    list.push({ id: "gif", label: ar ? "صورة متحركة GIF (.gif)" : "Animated GIF (.gif)" });
    list.push({ id: "html", label: ar ? "مشغل تفاعلي HTML5 (.html)" : "HTML5 Video Player (.html)" });
    if (videoKind === "motion_svg") {
      list.push({ id: "svg", label: ar ? "فيكتور متحرك SVG (.svg)" : "Animated Vector (.svg)" });
    }
    return list;
  }

  function clampNum(val, lo, hi, defVal) {
    const n = Number(val);
    if (!Number.isFinite(n)) return defVal;
    return Math.max(lo, Math.min(hi, n));
  }

  function safeColorStr(val, fallback = "#3b82f6") {
    const s = String(val || "").trim();
    if (/^#[0-9a-fA-F]{3,8}$/.test(s)) return s;
    if (/^(rgb|hsl)a?\([0-9.,%\s]+\)$/.test(s)) return s;
    return fallback;
  }

  function colorWithAlpha(col, alpha) {
    const c = safeColorStr(col, "#fde047");
    if (c.startsWith("#")) {
      let hex = c.slice(1);
      if (hex.length === 3) hex = hex.split("").map((ch) => ch + ch).join("");
      if (hex.length >= 6) {
        const r = parseInt(hex.slice(0, 2), 16);
        const g = parseInt(hex.slice(2, 4), 16);
        const b = parseInt(hex.slice(4, 6), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
      }
    }
    return c;
  }

  function renderBlueprintFrameOnCanvas(ctx, bp, w, h, tSec, loopDurSec = 3.6) {
    const phase = (2 * Math.PI * (tSec % loopDurSec)) / loopDurSec;
    const skyRaw = Array.isArray(bp?.sky) ? bp.sky : [];
    const skyTop = safeColorStr(skyRaw[0], "#0f172a");
    const skyMid = safeColorStr(skyRaw[1], "#1e293b");
    const skyBot = safeColorStr(skyRaw[2], "#334155");
    const glowCol = safeColorStr(bp?.ambient_glow, skyBot);
    const horizon = clampNum(bp?.horizon_y, 0.35, 0.85, 0.66);
    const hy = Math.round(h * horizon);

    const groundRaw = Array.isArray(bp?.ground) ? bp.ground : [];
    const gFar = safeColorStr(groundRaw[0], "#111827");
    const gNear = safeColorStr(groundRaw[1], "#030712");

    const cel = bp?.sun_or_moon && typeof bp.sun_or_moon === "object" ? bp.sun_or_moon : {};
    const showCel = cel.show !== false;
    const cx = Math.round(w * clampNum(cel.x, 0.12, 0.88, 0.68));
    const cy = Math.round(h * clampNum(cel.y, 0.12, 0.72, 0.3));
    const cr = Math.round(Math.min(w, h) * clampNum(cel.r, 0.04, 0.22, 0.095));
    const ccol = safeColorStr(cel.color, "#fde047");

    ctx.save();
    ctx.clearRect(0, 0, w, h);

    // Subtle cinematic breathing camera zoom
    const camZoom = 1.0 + 0.018 * (0.5 - 0.5 * Math.cos(phase));
    ctx.translate(w * 0.5, h * 0.5);
    ctx.scale(camZoom, camZoom);
    ctx.translate(-w * 0.5, -h * 0.5);

    // 1. Sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    skyGrad.addColorStop(0, skyTop);
    skyGrad.addColorStop(0.56, skyMid);
    skyGrad.addColorStop(1, skyBot);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Ground gradient
    const groundGrad = ctx.createLinearGradient(0, hy, 0, h);
    groundGrad.addColorStop(0, gFar);
    groundGrad.addColorStop(1, gNear);
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, hy, w, h - hy);

    // 3. Animated atmosphere
    const atmos = String(bp?.atmosphere || "particles").toLowerCase();
    if (atmos === "stars" || atmos === "particles" || atmos === "snow") {
      for (let idx = 0; idx < 28; idx++) {
        const sx = (idx * 137 + 53) % w;
        const maxY = atmos === "stars" ? Math.max(1, hy) : h;
        let sy = (idx * 89 + 29) % maxY;
        const sr = 1.4 + (idx % 3) * 1.1;
        const col = atmos !== "particles" ? "#ffffff" : glowCol;
        let op = 0.35 + (idx % 5) * 0.12;
        if (atmos === "snow") {
          const progress = ((tSec / loopDurSec) + (idx % 7) / 7) % 1;
          sy = -10 + progress * (h + 20);
        } else {
          op = 0.22 + 0.72 * (0.5 + 0.5 * Math.sin(phase * (1 + (idx % 2)) + idx));
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0.05, Math.min(1, op));
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (atmos === "rain") {
      ctx.save();
      ctx.strokeStyle = glowCol;
      ctx.lineWidth = 1.6;
      ctx.globalAlpha = 0.44;
      for (let idx = 0; idx < 26; idx++) {
        const baseRx = (idx * 97 + 31) % w;
        const prog = ((tSec / loopDurSec) * 3 + (idx * 0.13)) % 1;
        const rx = baseRx - prog * 24;
        const ry = -40 + prog * (h + 80);
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 10, ry + 34);
        ctx.stroke();
      }
      ctx.restore();
    } else if (atmos === "clouds" || atmos === "mist") {
      for (let idx = 0; idx < 5; idx++) {
        const clx = Math.round(w * (0.14 + idx * 0.2)) + Math.sin(phase + idx * 1.1) * 42;
        const cly = Math.round(h * (0.16 + (idx % 3) * 0.09));
        const clw = Math.round(w * (0.16 + (idx % 2) * 0.06));
        const clh = Math.round(h * 0.045);
        ctx.save();
        ctx.globalAlpha = 0.17;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.ellipse(clx, cly, clw, clh, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 4. Celestial Sun / Moon & Halo
    if (showCel) {
      const haloR = cr * (3.25 + 0.32 * Math.sin(phase));
      const rad = ctx.createRadialGradient(cx, cy, 0, cx, cy, haloR);
      rad.addColorStop(0, colorWithAlpha(ccol, 0.85));
      rad.addColorStop(0.45, colorWithAlpha(glowCol, 0.32));
      rad.addColorStop(1, colorWithAlpha(glowCol, 0));
      ctx.fillStyle = rad;
      ctx.beginPath();
      ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.globalAlpha = 0.96;
      ctx.fillStyle = ccol;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = ccol;
      ctx.beginPath();
      ctx.ellipse(
        cx,
        Math.min(h - 12, hy + Math.round((h - hy) * 0.25)),
        Math.round(cr * 1.9),
        Math.max(8, Math.round(cr * 0.28)),
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.restore();
    }

    // 5. Foreground & Midground Animated Layers
    const layers = Array.isArray(bp?.layers) ? bp.layers.slice(0, 12) : [];
    layers.forEach((layer, idx) => {
      if (!layer || typeof layer !== "object") return;
      const kind = String(layer.kind || "mountains").toLowerCase().trim();
      const col = safeColorStr(layer.color, "#1e293b");
      const acc = safeColorStr(layer.accent, glowCol);
      const ly = Math.round(h * clampNum(layer.y, 0.1, 0.96, 0.65));
      const lx = Math.round(w * clampNum(layer.x, 0.05, 0.95, 0.5));
      const sc = clampNum(layer.scale, 0.35, 2.2, 1.0);
      let op = clampNum(layer.opacity, 0.15, 1.0, 0.92);
      const motion = String(layer.motion || "drift").toLowerCase();

      let txOff = 0;
      let tyOff = 0;
      if (motion === "wave" || motion === "drift") {
        txOff = Math.sin(phase + idx * 0.7) * (26 * sc);
      } else if (motion === "float") {
        tyOff = Math.sin(phase + idx * 0.9) * (14 * sc);
      } else if (motion === "fly") {
        txOff = Math.sin(phase) * (w * 0.34);
        tyOff = Math.cos(phase) * -10;
      } else if (motion === "pulse") {
        op = clampNum(op - 0.14 + 0.2 * Math.sin(phase * 2 + idx), 0.18, 1.0, op);
      }

      ctx.save();
      ctx.globalAlpha = op;
      ctx.translate(txOff, tyOff);

      if (kind === "mountains" || kind === "hills" || kind === "dunes") {
        const peakH = Math.round(h * (kind === "mountains" ? 0.24 : 0.13) * sc);
        const steps = 7;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(-60, h);
        ctx.lineTo(-60, ly);
        for (let s = 1; s <= steps; s++) {
          const px = Math.round((w + 120) * (s / steps) - 60);
          const offset = s % 2 === 1 ? peakH : Math.round(peakH * 0.35);
          const py = Math.max(40, ly - offset + ((idx * 29 + s * 17) % 38));
          ctx.lineTo(px, py);
        }
        ctx.lineTo(w + 60, h);
        ctx.closePath();
        ctx.fill();
      } else if (kind === "waves") {
        const amp = Math.max(10, Math.round(18 * sc));
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(-80, ly);
        ctx.quadraticCurveTo(w * 0.18, ly - amp, w * 0.36, ly);
        ctx.quadraticCurveTo(w * 0.54, ly + amp, w * 0.72, ly);
        ctx.quadraticCurveTo(w * 0.9, ly - amp, w + 80, ly);
        ctx.lineTo(w + 80, h);
        ctx.lineTo(-80, h);
        ctx.closePath();
        ctx.fill();

        ctx.save();
        ctx.strokeStyle = acc;
        ctx.lineWidth = 2.2;
        ctx.globalAlpha = op * 0.55;
        ctx.beginPath();
        ctx.moveTo(-60, ly + 6);
        ctx.quadraticCurveTo(w * 0.25, ly - amp + 6, w * 0.5, ly + 6);
        ctx.quadraticCurveTo(w * 0.75, ly + amp + 6, w + 60, ly + 6);
        ctx.stroke();
        ctx.restore();
      } else if (kind === "cityline" || kind === "buildings") {
        const count = 13;
        const bw = Math.round((w / count) * 0.88);
        for (let b = 0; b < count; b++) {
          const bx = Math.round(b * (w / count) + 6);
          const bh = Math.round(h * (0.11 + ((b * 37 + idx * 19) % 24) / 100.0) * sc);
          const by = Math.max(50, ly - bh);
          ctx.fillStyle = col;
          ctx.fillRect(bx, by, bw, h - by);
          ctx.save();
          ctx.fillStyle = acc;
          ctx.globalAlpha = op * 0.72;
          for (let wy = by + 12; wy < Math.min(h - 16, by + bh); wy += 18) {
            for (let wx = bx + 8; wx < bx + bw - 8; wx += 14) {
              if ((wx + wy + idx) % 3 !== 0) {
                ctx.fillRect(wx, wy, 6, 8);
              }
            }
          }
          ctx.restore();
        }
      } else if (kind === "castle" || kind === "tower") {
        const tw = Math.round(w * 0.14 * sc);
        const th = Math.round(h * 0.28 * sc);
        const tx = lx - Math.floor(tw / 2);
        const ty = Math.max(40, ly - th);
        ctx.fillStyle = col;
        ctx.fillRect(tx, ty, tw, th);
        ctx.fillStyle = acc;
        ctx.beginPath();
        ctx.moveTo(tx - 10, ty);
        ctx.lineTo(lx, ty - Math.round(th * 0.32));
        ctx.lineTo(tx + tw + 10, ty);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = ccol;
        ctx.fillRect(lx - 10, ty + Math.round(th * 0.25), 20, 32);
      } else if (kind === "trees") {
        for (let t = 0; t < 9; t++) {
          const tx = Math.round(w * 0.08 + t * (w * 0.105) + ((idx * 23) % 25));
          const th = Math.round(h * 0.11 * sc);
          ctx.fillStyle = "#291d12";
          ctx.fillRect(tx - 4, ly - 14, 8, 24);
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.moveTo(tx - Math.round(th * 0.42), ly - 10);
          ctx.lineTo(tx, ly - th);
          ctx.lineTo(tx + Math.round(th * 0.42), ly - 10);
          ctx.closePath();
          ctx.fill();
        }
      } else if (kind === "planet" || kind === "ring") {
        const pr = Math.round(Math.min(w, h) * 0.13 * sc);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(lx, ly, pr, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate((-16 * Math.PI) / 180);
        ctx.strokeStyle = acc;
        ctx.lineWidth = Math.max(3, Math.round(6 * sc));
        ctx.globalAlpha = op * 0.78;
        ctx.beginPath();
        ctx.ellipse(0, 0, Math.round(pr * 1.95), Math.max(8, Math.round(pr * 0.36)), 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (kind === "ship") {
        const sw = Math.round(w * 0.09 * sc);
        const sh = Math.round(sw * 0.36);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(lx, ly, sw, sh, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = acc;
        ctx.beginPath();
        ctx.ellipse(lx + Math.round(sw * 0.2), ly - Math.round(sh * 0.35), Math.round(sw * 0.35), Math.round(sh * 0.45), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = ccol;
        ctx.beginPath();
        ctx.ellipse(lx - sw, ly, Math.round(sw * 0.45), Math.max(4, Math.round(sh * 0.3)), 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (kind === "bridge") {
        ctx.fillStyle = col;
        ctx.fillRect(0, ly, w, Math.max(8, Math.round(14 * sc)));
        for (let pI = 1; pI < 5; pI++) {
          const px = Math.round(w * (pI / 5));
          const topY = ly - Math.round(95 * sc);
          ctx.fillStyle = col;
          ctx.fillRect(px - 8, topY, 16, h - topY);
          ctx.strokeStyle = acc;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(px, ly - Math.round(90 * sc));
          ctx.quadraticCurveTo(px + w * 0.1, ly - 6, px + w * 0.2, ly);
          ctx.stroke();
        }
      } else if (kind === "sunbeams") {
        ctx.save();
        ctx.fillStyle = acc;
        ctx.globalAlpha = 0.09;
        for (let bI = 0; bI < 5; bI++) {
          const bx2 = Math.round(w * (0.15 + bI * 0.18));
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(bx2 - 55, h);
          ctx.lineTo(bx2 + 55, h);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      } else if (kind === "custom_path" && layer.d && typeof Path2D !== "undefined") {
        try {
          ctx.save();
          ctx.scale(w / 1000, h / 1000);
          const p2d = new Path2D(String(layer.d));
          ctx.fillStyle = col;
          ctx.fill(p2d);
          ctx.strokeStyle = acc;
          ctx.lineWidth = 2;
          ctx.stroke(p2d);
          ctx.restore();
        } catch (_) {}
      } else {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(lx, ly, Math.round(w * 0.24 * sc), Math.round(h * 0.08 * sc), 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    });

    ctx.restore();
  }

  function loadImageFromSrc(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("تعذر تحميل إطار المشهد للتحويل."));
      img.src = src;
    });
  }

  function triggerBlobDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  function triggerDataUrlDownload(dataUrl, filename) {
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function buildStandaloneVideoHtml(videoData, ideaText) {
    const safeTitle = escapeHtml(ideaText || "Ephora Generated Video");
    const mediaBlock =
      videoData.kind === "mp4"
        ? `<video src="${videoData.data_url}" controls autoplay loop playsinline style="max-width:100%;max-height:85vh;border-radius:14px;box-shadow:0 20px 50px rgba(0,0,0,.55);"></video>`
        : `<div class="stage">${videoData.svg_markup || `<img src="${videoData.data_url}" alt="Scene"/>`}</div>`;
    return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1.0"/>
<title>${safeTitle} — Ephora</title>
<style>
  body{margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#0b0e17;color:#f1f5f9;font-family:system-ui,-apple-system,sans-serif;padding:20px;box-sizing:border-box}
  .stage{width:min(1120px,96vw);border-radius:16px;overflow:hidden;border:1px solid rgba(255,255,255,.12);box-shadow:0 24px 60px rgba(0,0,0,.6);background:#070a12}
  .stage svg{width:100%;height:auto;display:block}
  .paused svg *{animation-play-state:paused!important}
  .bar{margin-top:14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
  button{background:#4f46e5;color:#fff;border:none;border-radius:9px;padding:8px 16px;font-weight:600;cursor:pointer}
</style>
</head>
<body>
  ${mediaBlock}
  ${
    videoData.kind === "motion_svg"
      ? `<div class="bar"><button onclick="document.querySelector('.stage').classList.toggle('paused')">تشغيل / إيقاف مؤقت</button></div>`
      : ""
  }
</body>
</html>`;
  }

  async function recordVideoBlobFromScene(videoData, targetFormat, liveVideoEl) {
    const mimeType = targetFormat === "mp4" ? pickBestMp4Mime() : pickBestWebmMime();
    if (!mimeType) {
      throw new Error(
        state.lang === "ar"
          ? `متصفحك الحالي لا يدعم تسجيل صيغة ${targetFormat.toUpperCase()} مباشرة — جرّب صيغة WebM أو GIF.`
          : `Your browser does not support ${targetFormat.toUpperCase()} recording — try WebM or GIF.`
      );
    }

    const rawW = Number(videoData.width) || 1280;
    const rawH = Number(videoData.height) || 720;
    const scale = Math.min(1, 1280 / Math.max(rawW, rawH));
    const recW = Math.max(128, Math.floor((rawW * scale) / 2) * 2);
    const recH = Math.max(128, Math.floor((rawH * scale) / 2) * 2);

    const canvas = document.createElement("canvas");
    canvas.width = recW;
    canvas.height = recH;
    const ctx = canvas.getContext("2d");

    const fallbackImg =
      !videoData.blueprint && videoData.kind === "motion_svg" ? await loadImageFromSrc(videoData.data_url) : null;

    const loopDurSec = 3.6;
    const drawAt = (tSec) => {
      if (videoData.blueprint) {
        renderBlueprintFrameOnCanvas(ctx, videoData.blueprint, recW, recH, tSec, loopDurSec);
      } else if (videoData.kind === "mp4" && liveVideoEl) {
        ctx.drawImage(liveVideoEl, 0, 0, recW, recH);
      } else if (fallbackImg) {
        const phase = (2 * Math.PI * (tSec % loopDurSec)) / loopDurSec;
        const z = 1.0 + 0.04 * (0.5 - 0.5 * Math.cos(phase));
        const panX = Math.sin(phase) * (recW * 0.015);
        ctx.save();
        ctx.fillStyle = "#0b0f19";
        ctx.fillRect(0, 0, recW, recH);
        ctx.translate(recW * 0.5 + panX, recH * 0.5);
        ctx.scale(z, z);
        ctx.translate(-recW * 0.5, -recH * 0.5);
        ctx.drawImage(fallbackImg, 0, 0, recW, recH);
        ctx.restore();
      }
    };

    drawAt(0);
    const stream = canvas.captureStream(30);
    const videoTrack = stream.getVideoTracks()[0];
    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: 4200000,
    });
    const chunks = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    return new Promise((resolve, reject) => {
      const startedAt = performance.now();
      let intervalId = null;

      recorder.onerror = () => {
        if (intervalId) clearInterval(intervalId);
        stream.getTracks().forEach((tr) => tr.stop());
        reject(new Error(state.lang === "ar" ? "تعذر ترميز ملف الفيديو." : "Video encoding failed."));
      };

      recorder.onstop = () => {
        if (intervalId) clearInterval(intervalId);
        stream.getTracks().forEach((tr) => tr.stop());
        const cleanMime = targetFormat === "mp4" ? "video/mp4" : "video/webm";
        resolve(new Blob(chunks, { type: cleanMime }));
      };

      recorder.start(120);
      intervalId = setInterval(() => {
        const elapsedSec = (performance.now() - startedAt) / 1000;
        if (elapsedSec >= loopDurSec) {
          clearInterval(intervalId);
          intervalId = null;
          if (recorder.state !== "inactive") recorder.stop();
          return;
        }
        drawAt(elapsedSec);
        if (videoTrack && typeof videoTrack.requestFrame === "function") {
          try {
            videoTrack.requestFrame();
          } catch (_) {}
        }
      }, 33);
    });
  }

  async function encodeGifFromScene(videoData, liveVideoEl) {
    const rawW = Number(videoData.width) || 1280;
    const rawH = Number(videoData.height) || 720;
    const scale = Math.min(1, 640 / Math.max(rawW, rawH));
    const gifW = Math.max(120, Math.round(rawW * scale));
    const gifH = Math.max(120, Math.round(rawH * scale));

    const canvas = document.createElement("canvas");
    canvas.width = gifW;
    canvas.height = gifH;
    const ctx = canvas.getContext("2d");

    const fallbackImg =
      !videoData.blueprint && videoData.kind === "motion_svg" ? await loadImageFromSrc(videoData.data_url) : null;

    const totalFrames = 18;
    const loopDurSec = 3.6;
    const frames = [];

    for (let i = 0; i < totalFrames; i++) {
      const tSec = (i / totalFrames) * loopDurSec;
      if (videoData.blueprint) {
        renderBlueprintFrameOnCanvas(ctx, videoData.blueprint, gifW, gifH, tSec, loopDurSec);
      } else if (videoData.kind === "mp4" && liveVideoEl) {
        if (Number.isFinite(liveVideoEl.duration) && liveVideoEl.duration > 0) {
          liveVideoEl.currentTime = (i / totalFrames) * Math.min(liveVideoEl.duration, 3.6);
          await new Promise((r) => setTimeout(r, 45));
        }
        ctx.drawImage(liveVideoEl, 0, 0, gifW, gifH);
      } else if (fallbackImg) {
        const phase = (2 * Math.PI * i) / totalFrames;
        const z = 1.0 + 0.04 * (0.5 - 0.5 * Math.cos(phase));
        const panX = Math.sin(phase) * (gifW * 0.015);
        ctx.save();
        ctx.fillStyle = "#0b0f19";
        ctx.fillRect(0, 0, gifW, gifH);
        ctx.translate(gifW * 0.5 + panX, gifH * 0.5);
        ctx.scale(z, z);
        ctx.translate(-gifW * 0.5, -gifH * 0.5);
        ctx.drawImage(fallbackImg, 0, 0, gifW, gifH);
        ctx.restore();
      }
      frames.push(canvas.toDataURL("image/jpeg", 0.88));
    }

    const resp = await fetch("/api/media/encode-gif", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ frames, fps: 10 }),
    });
    const resData = await resp.json();
    if (!resp.ok || !resData.data_url) {
      throw new Error(resData.detail || "تعذر إنشاء ملف GIF.");
    }
    return resData.data_url;
  }

  async function exportVideoInChosenFormat(videoData, format, btnEl, ideaText, liveVideoEl) {
    const labelSpan = btnEl?.querySelector("span");
    const defaultLabel = state.lang === "ar" ? "تحميل الفيديو" : "Download Video";
    const stamp = Date.now();

    if (format === "svg" && videoData.data_url) {
      triggerDataUrlDownload(videoData.data_url, `ephora-video-${stamp}.svg`);
      return;
    }
    if (format === "mp4" && videoData.kind === "mp4" && videoData.data_url) {
      triggerDataUrlDownload(videoData.data_url, `ephora-video-${stamp}.mp4`);
      return;
    }
    if (format === "html") {
      const htmlStr = buildStandaloneVideoHtml(videoData, ideaText);
      triggerBlobDownload(new Blob([htmlStr], { type: "text/html;charset=utf-8" }), `ephora-video-${stamp}.html`);
      return;
    }

    if (btnEl) btnEl.disabled = true;
    try {
      if (format === "gif") {
        if (labelSpan) labelSpan.textContent = state.lang === "ar" ? "جارٍ تجهيز GIF..." : "Encoding GIF...";
        const gifDataUrl = await encodeGifFromScene(videoData, liveVideoEl);
        triggerDataUrlDownload(gifDataUrl, `ephora-video-${stamp}.gif`);
      } else if (format === "mp4" || format === "webm") {
        if (labelSpan) {
          labelSpan.textContent =
            state.lang === "ar"
              ? `جارٍ تجهيز ${format.toUpperCase()}...`
              : `Recording ${format.toUpperCase()}...`;
        }
        const videoBlob = await recordVideoBlobFromScene(videoData, format, liveVideoEl);
        triggerBlobDownload(videoBlob, `ephora-video-${stamp}.${format}`);
      }
      if (labelSpan) {
        labelSpan.textContent = state.lang === "ar" ? "تم التحميل" : "Downloaded";
        setTimeout(() => {
          if (labelSpan) labelSpan.textContent = defaultLabel;
        }, 1400);
      }
    } catch (err) {
      if (labelSpan) labelSpan.textContent = defaultLabel;
      window.alert(err.message || "تعذر تصدير الفيديو بهذه الصيغة.");
    } finally {
      if (btnEl) btnEl.disabled = false;
    }
  }

  function buildVideoFormatExportControlsHtml(videoKind) {
    const formats = getAvailableVideoExportFormats(videoKind);
    const optsHtml = formats
      .map((f) => `<option value="${escapeHtml(f.id)}">${escapeHtml(f.label)}</option>`)
      .join("");
    const dlLabel = state.lang === "ar" ? "تحميل الفيديو" : "Download Video";
    const selectAria = state.lang === "ar" ? "اختر صيغة تحميل الفيديو" : "Choose video download format";
    return `
      <div class="video-export-group">
        <select class="video-format-select js-video-format-select" aria-label="${selectAria}">
          ${optsHtml}
        </select>
        <button type="button" class="btn btn-primary btn-sm btn-with-ico js-download-video-fmt">
          ${svgIcon("download", "ico-xs")} <span>${dlLabel}</span>
        </button>
      </div>
    `;
  }

  craftVideoPromptBtn.addEventListener("click", async () => {
    const idea = videoIdeaInput.value.trim();
    if (!idea) return videoIdeaInput.focus();
    const chosenProv = vidProviderSelect.value || state.activeProvider || "openrouter";
    const chosenModel = vidModelSelect.value || "";

    if (!isMediaProviderReady(chosenProv, "video")) {
      if (chosenProv === "huggingface") openSettingsModal("media");
      else if (chosenProv === "pollinations") {
        videoStoryboardOutput.innerHTML = `<div class="msg-error">${
          state.lang === "ar"
            ? "توليد فيديو Pollinations يتطلب مفتاح Pollinations — اختر مزودك المتصل (OpenRouter أو Google Gemini) من القائمة لتوليد مشهد الفيديو المتحرك مجاناً."
            : "Pollinations video requires a Pollinations key — choose your connected OpenRouter or Google Gemini provider for free animated scenes."
        }</div>`;
      } else {
        openOnboardingWizard(chosenProv, 2);
      }
      return;
    }

    const [w, h] = vidRatio.value.split("x").map(Number);
    if (vidGenAbort) vidGenAbort.abort();
    vidGenAbort = new AbortController();
    const vidTimer = setTimeout(() => vidGenAbort?.abort(), 55000);

    craftVideoPromptBtn.disabled = true;
    videoStoryboardOutput.innerHTML = `
      <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap;">
        <span class="muted">${
          state.lang === "ar"
            ? `جارٍ إنشاء الفيديو والمشهد عبر ${getMediaProviderDisplayName(chosenProv)}...`
            : `Creating video & scene via ${getMediaProviderDisplayName(chosenProv)}...`
        }</span>
        <button type="button" class="btn btn-secondary btn-sm js-cancel-vid">${
          state.lang === "ar" ? "إلغاء" : "Cancel"
        }</button>
      </div>
    `;
    videoStoryboardOutput.querySelector(".js-cancel-vid")?.addEventListener("click", () => vidGenAbort?.abort());

    try {
      const resp = await fetch("/api/media/video", {
        method: "POST",
        headers: buildAuthHeaders(chosenProv),
        signal: vidGenAbort.signal,
        body: JSON.stringify({
          provider: chosenProv,
          base_url: chosenProv === "pollinations" ? null : activeBaseUrl(chosenProv) || null,
          prompt: idea,
          model: chosenModel,
          width: w || 1280,
          height: h || 720,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        videoStoryboardOutput.innerHTML = `<div class="msg-error">${escapeHtml(data.detail || `HTTP ${resp.status}`)}</div>`;
        return;
      }

      const exportControlsHtml = buildVideoFormatExportControlsHtml(data.kind);

      if (data.kind === "mp4") {
        videoStoryboardOutput.innerHTML = `
          <div class="motion-video-stage">
            <div class="motion-player-bar">
              <span class="zero-pill">${escapeHtml(data.provider)} • ${escapeHtml(data.model)}</span>
              <div class="motion-player-controls">
                ${exportControlsHtml}
              </div>
            </div>
            <video class="generated-video-el" src="${data.data_url}" controls autoplay loop playsinline></video>
          </div>
        `;
        const dlBtnMp4 = videoStoryboardOutput.querySelector(".js-download-video-fmt");
        const fmtSelMp4 = videoStoryboardOutput.querySelector(".js-video-format-select");
        const liveVidEl = videoStoryboardOutput.querySelector("video");
        dlBtnMp4?.addEventListener("click", () => {
          exportVideoInChosenFormat(data, fmtSelMp4?.value || "mp4", dlBtnMp4, idea, liveVidEl);
        });
        return;
      }

      // Interactive Animated Motion Video Scene + Storyboard
      const pauseLabel = state.lang === "ar" ? "إيقاف مؤقت" : "Pause";
      const playLabel = state.lang === "ar" ? "تشغيل" : "Play";
      const replayLabel = state.lang === "ar" ? "إعادة" : "Replay";
      const scriptHeading = state.lang === "ar" ? "سيناريو الإخراج ووصف الحركة" : "Director Script & Camera Prompt";
      const copyScriptLabel = state.lang === "ar" ? "نسخ الوصف" : "Copy Prompt";

      videoStoryboardOutput.innerHTML = `
        <div class="motion-video-stage">
          <div class="motion-player-bar">
            <span class="zero-pill">${escapeHtml(data.provider)} • ${escapeHtml(data.model)}</span>
            <div class="motion-player-controls">
              <button type="button" class="btn btn-secondary btn-sm btn-with-ico js-motion-toggle">
                ${svgIcon("play", "ico-xs")} <span>${pauseLabel}</span>
              </button>
              <button type="button" class="btn btn-ghost btn-sm btn-with-ico js-motion-replay">
                ${svgIcon("refresh", "ico-xs")} <span>${replayLabel}</span>
              </button>
              ${exportControlsHtml}
            </div>
          </div>
          <div class="motion-svg-host">${data.svg_markup || ""}</div>
        </div>
        <div class="storyboard-script-card">
          <div class="storyboard-script-head">
            <strong>${scriptHeading}</strong>
            <button type="button" class="btn btn-secondary btn-sm btn-with-ico js-copy-storyboard">
              ${svgIcon("copy", "ico-xs")} <span>${copyScriptLabel}</span>
            </button>
          </div>
          <div class="storyboard-md">${renderMarkdown(data.storyboard || "")}</div>
        </div>
      `;

      const dlVideoBtn = videoStoryboardOutput.querySelector(".js-download-video-fmt");
      const fmtSelect = videoStoryboardOutput.querySelector(".js-video-format-select");
      dlVideoBtn?.addEventListener("click", () => {
        exportVideoInChosenFormat(data, fmtSelect?.value || "mp4", dlVideoBtn, idea, null);
      });

      const svgHost = videoStoryboardOutput.querySelector(".motion-svg-host");
      const svgEl = svgHost?.querySelector("svg");
      const toggleBtn = videoStoryboardOutput.querySelector(".js-motion-toggle");
      let isPaused = false;

      toggleBtn?.addEventListener("click", () => {
        isPaused = !isPaused;
        svgHost?.classList.toggle("paused", isPaused);
        if (svgEl) {
          try {
            if (isPaused && typeof svgEl.pauseAnimations === "function") svgEl.pauseAnimations();
            else if (!isPaused && typeof svgEl.unpauseAnimations === "function") svgEl.unpauseAnimations();
          } catch (_) {}
        }
        const span = toggleBtn.querySelector("span");
        if (span) span.textContent = isPaused ? playLabel : pauseLabel;
      });

      videoStoryboardOutput.querySelector(".js-motion-replay")?.addEventListener("click", () => {
        isPaused = false;
        svgHost?.classList.remove("paused");
        if (svgEl) {
          try {
            if (typeof svgEl.setCurrentTime === "function") svgEl.setCurrentTime(0);
            if (typeof svgEl.unpauseAnimations === "function") svgEl.unpauseAnimations();
          } catch (_) {}
        }
        const span = toggleBtn?.querySelector("span");
        if (span) span.textContent = pauseLabel;
      });

      const copyBtn = videoStoryboardOutput.querySelector(".js-copy-storyboard");
      copyBtn?.addEventListener("click", () => {
        navigator.clipboard?.writeText(data.storyboard || "");
        const span = copyBtn.querySelector("span");
        if (span) {
          span.textContent = state.lang === "ar" ? "تم النسخ" : "Copied";
          setTimeout(() => (span.textContent = copyScriptLabel), 1300);
        }
      });
    } catch (err) {
      if (err.name === "AbortError") {
        videoStoryboardOutput.innerHTML = `<span class="muted">${
          state.lang === "ar" ? "تم إلغاء العملية." : "Generation cancelled."
        }</span>`;
      } else {
        videoStoryboardOutput.innerHTML = `<div class="msg-error">${escapeHtml(err.message)}</div>`;
      }
    } finally {
      clearTimeout(vidTimer);
      craftVideoPromptBtn.disabled = false;
    }
  });

  // Telemetry & Activity
  function updateLocalTelemetryUI() {
    $("local-stat-msgs").textContent = state.telemetry.prompts.toLocaleString();
    $("local-stat-tokens").textContent = state.telemetry.tokens.toLocaleString();
    $("local-stat-images").textContent = state.telemetry.images.toLocaleString();
    const samples = state.telemetry.speedSamples || [];
    $("local-stat-speed").textContent = samples.length
      ? `${(samples.reduce((a, b) => a + b, 0) / samples.length).toFixed(1)} tok/s`
      : "—";
  }

  $("reset-telemetry-btn").addEventListener("click", () => {
    state.telemetry = { prompts: 0, tokens: 0, speedSamples: [], images: 0 };
    persistState();
    updateLocalTelemetryUI();
  });

  $("load-activity-btn").addEventListener("click", async () => {
    const btn = $("load-activity-btn");
    const alertBox = $("activity-alert");
    const tbody = $("activity-tbody");
    btn.disabled = true;
    alertBox.classList.add("hidden");
    tbody.innerHTML = '<tr><td colspan="8" class="empty-cell">...</td></tr>';

    const params = new URLSearchParams();
    if ($("activity-date").value) params.set("date", $("activity-date").value);
    if ($("activity-group-workspace").checked) params.set("group_by", "workspace");

    try {
      const resp = await fetch(`/api/activity?${params.toString()}`, { headers: buildAuthHeaders("openrouter") });
      const payload = await resp.json();
      if (!resp.ok) {
        alertBox.textContent =
          state.lang === "ar"
            ? "هذا السجل الخاص بحساب OpenRouter يحتاج مفتاح إدارة (Management Key) يمكن إضافته من الإعدادات."
            : payload.detail || `HTTP ${resp.status}`;
        alertBox.classList.remove("hidden");
        tbody.innerHTML = `<tr><td colspan="8" class="empty-cell">${
          state.lang === "ar" ? "لا توجد بيانات معروضة." : "No data shown."
        }</td></tr>`;
        return;
      }

      const rows = Array.isArray(payload.data) ? payload.data : [];
      let totalReq = 0,
        totalPrompt = 0,
        totalComp = 0,
        totalSpend = 0;

      if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="8" class="empty-cell">0</td></tr>';
      } else {
        tbody.innerHTML = rows
          .map((row) => {
            const reqs = Number(row.requests || 0);
            const pTok = Number(row.prompt_tokens ?? row.tokens_prompt ?? 0);
            const cTok = Number(row.completion_tokens ?? row.tokens_completion ?? 0);
            const rTok = Number(row.reasoning_tokens ?? 0);
            const usd = Number(row.usage ?? row.spend ?? 0);
            totalReq += reqs;
            totalPrompt += pTok;
            totalComp += cTok;
            totalSpend += usd;
            return `<tr>
              <td>${escapeHtml(row.date || "—")}</td>
              <td><code>${escapeHtml(row.model || row.endpoint || "—")}</code></td>
              <td>${escapeHtml(row.provider_name || row.provider || "—")}</td>
              <td>${reqs.toLocaleString()}</td>
              <td>${pTok.toLocaleString()}</td>
              <td>${cTok.toLocaleString()}</td>
              <td>${rTok.toLocaleString()}</td>
              <td>$${usd.toFixed(6)}</td>
            </tr>`;
          })
          .join("");
      }

      $("stat-requests").textContent = totalReq.toLocaleString();
      $("stat-prompt-tokens").textContent = totalPrompt.toLocaleString();
      $("stat-completion-tokens").textContent = totalComp.toLocaleString();
      $("stat-spend").textContent = `$${totalSpend.toFixed(6)}`;
    } catch (err) {
      alertBox.textContent = err.message;
      alertBox.classList.remove("hidden");
    } finally {
      btn.disabled = false;
    }
  });

  // =========================================================================
  // VIEW 8: PROVIDERS DIRECTORY, FREE/PAID MODELS EXPLORER & 4-STEP TUTORIALS
  // =========================================================================
  const CAPABILITY_LABELS = {
    ar: { chat: "محادثة", code: "برمجة", vision: "تحليل صور", image: "توليد صور", video: "توليد فيديو", reasoning: "تفكير عميق", audio: "صوتيات" },
    en: { chat: "Chat", code: "Coding", vision: "Vision", image: "Images", video: "Video", reasoning: "Reasoning", audio: "Audio" },
  };

  const PROVIDER_GUIDES = [
    {
      id: "openrouter",
      name: "OpenRouter",
      chatCapable: true,
      desc_ar: "بوابة موحدة تجمع أكثر من 15 نموذجاً مجانياً بالكامل إلى جانب مئات النماذج المدفوعة من OpenAI وAnthropic وGoogle بمفتاح واحد.",
      desc_en: "Unified gateway offering 15+ completely free models alongside 300+ paid flagship models with one API key.",
      free_badge_ar: "+15 نموذج مجاني ($0)",
      paid_badge_ar: "+300 نموذج مدفوع بالرصيد",
      free_badge_en: "15+ Free Models ($0)",
      paid_badge_en: "300+ Pay-per-token Models",
      free_note_ar: "جميع النماذج التي تنتهي بـ (:free) تعمل مجاناً بالكامل بدون شحن أي رصيد أو بطاقة بنكية.",
      paid_note_ar: "تتوفر عند شحن رصيد مسبق (مثلاً 5$) بنظام الدفع حسب الاستخدام بدون اشتراك شهري.",
      free_note_en: "All (:free) models work at $0 cost with zero credit card or balance needed.",
      paid_note_en: "Unlocked when you top up optional prepaid credits (e.g. $5) with no monthly subscription.",
      signup_url: "https://openrouter.ai/",
      keys_url: "https://openrouter.ai/settings/keys",
      steps_ar: [
        {
          short: "فتح حساب",
          title: "1. إنشاء حساب مجاني على OpenRouter",
          body: "ادخل إلى موقع OpenRouter الرسمي واضغط على Sign In في الأعلى، ثم سجّل دخولك بضغطة واحدة عبر حساب Google أو GitHub.",
          tip: "لا يطلب الموقع أي بطاقة بنكية للتسجيل أو لاستخدام النماذج المجانية.",
          link: "https://openrouter.ai/",
          linkLabel: "فتح موقع OpenRouter للتسجيل",
        },
        {
          short: "صفحة المفاتيح",
          title: "2. الانتقال إلى صفحة مفاتيح الـ API",
          body: "بعد تسجيل الدخول، اضغط على صورتك الشخصية في الزاوية العلوية واختر Keys (أو افتح رابط صفحة المفاتيح مباشرة من الزر بالأسفل).",
          tip: "يمكنك إنشاء مفتاح مخصص باسم Ephora وإلغاؤه في أي وقت بضغطة واحدة.",
          link: "https://openrouter.ai/settings/keys",
          linkLabel: "فتح صفحة مفاتيح OpenRouter مباشرة",
        },
        {
          short: "نسخ المفتاح",
          title: "3. إنشاء المفتاح ونسخه",
          body: "اضغط زر Create Key، اكتب أي اسم مثل Ephora، واترك خانة الحد الائتماني فارغة للاستخدام المجاني، ثم انسخ المفتاح الذي يبدأ بـ sk-or-v1-...",
          tip: "النماذج المكتوب بجانبها مجاني تعمل بتكلفة 0$، وإذا رغبت لاحقاً بتشغيل GPT-5 أو Claude يمكنك شحن رصيد من قسم Credits.",
          link: "https://openrouter.ai/settings/keys",
          linkLabel: "إنشاء مفتاح جديد",
        },
        {
          short: "الربط والتجربة",
          title: "4. لصق المفتاح وتفعيله فوراً",
          body: "الصق المفتاح في الخانة بالأسفل واضغط تفعيل المفتاح ليتم فحص الاتصال وحفظه في متصفحك فقط دون تخزينه على أي سيرفر.",
          tip: "بمجرد التفعيل ستظهر جميع النماذج المجانية تلقائياً في المحادثة وبناء المهارات وتوليد المشاهد.",
        },
      ],
      steps_en: [
        {
          short: "Create Account",
          title: "1. Sign Up on OpenRouter for Free",
          body: "Visit OpenRouter and click Sign In at the top-right to register in one click using your Google or GitHub account.",
          tip: "No credit card is required to sign up or use free models.",
          link: "https://openrouter.ai/",
          linkLabel: "Open OpenRouter Website",
        },
        {
          short: "Keys Page",
          title: "2. Open the API Keys Dashboard",
          body: "Click your profile menu and choose Keys, or use the direct shortcut button below.",
          tip: "You can create a dedicated key named Ephora and revoke it anytime.",
          link: "https://openrouter.ai/settings/keys",
          linkLabel: "Open OpenRouter Keys Page",
        },
        {
          short: "Copy Key",
          title: "3. Create & Copy Your Key",
          body: "Click Create Key, enter a name like Ephora, and copy the generated token starting with sk-or-v1-...",
          tip: "All :free models run at $0. Optional prepaid balance unlocks Claude, GPT-5, and raster image models.",
          link: "https://openrouter.ai/settings/keys",
          linkLabel: "Create New Key",
        },
        {
          short: "Connect Here",
          title: "4. Paste & Activate Immediately",
          body: "Paste your key below and click Activate Key to verify connectivity and store it locally in your browser.",
          tip: "Once active, you can switch to OpenRouter in Chat, Skills, Workflows, Images, and Video.",
        },
      ],
    },
    {
      id: "gemini",
      name: "Google Gemini",
      chatCapable: true,
      desc_ar: "نماذج Google Gemini الرسمية فائقة السرعة بذاكرة سياق ضخمة (تصل لمليون توكن) وحصة يومية مجانية سخية للمطورين.",
      desc_en: "Official Google Gemini API with 1M-token context window, multimodal vision, and a generous free developer tier.",
      free_badge_ar: "حصة يومية مجانية (Flash 3.5)",
      paid_badge_ar: "Pro وImagen وVeo بالفوترة",
      free_badge_en: "Generous Free Tier (Flash 3.5)",
      paid_badge_en: "Pro, Imagen & Veo Paid Tier",
      free_note_ar: "نماذج Gemini Flash وFlash-Lite متاحة مجاناً بمجرد تسجيل الدخول بحساب Google عادي بدون تفعيل فوترة.",
      paid_note_ar: "تتوفر عند ربط حساب فوترة Google Cloud لرفع حدود الطلبات وتشغيل Imagen للصور النقطية وVeo للفيديو.",
      free_note_en: "Gemini Flash & Flash-Lite models work for free with a standard Google account and zero billing.",
      paid_note_en: "Available when linked to a billed Google Cloud project for higher rate limits, Imagen, and Veo MP4.",
      signup_url: "https://aistudio.google.com/apikey",
      keys_url: "https://aistudio.google.com/apikey",
      steps_ar: [
        {
          short: "تسجيل الدخول",
          title: "1. الدخول بحساب Google الخاص بك",
          body: "افتح بوابة مفاتيح Google Gemini الرسمية وسجّل الدخول باستخدام حساب Gmail المعتاد لديك والموافقة على شروط المطورين.",
          tip: "لا تحتاج لإنشاء حساب جديد أو إدخال بطاقة دفع للاستفادة من الباقة المجانية.",
          link: "https://aistudio.google.com/apikey",
          linkLabel: "فتح بوابة مفاتيح Google Gemini",
        },
        {
          short: "صفحة المفاتيح",
          title: "2. فتح قسم مفاتيح الـ API",
          body: "من القائمة الجانبية للبوابة تأكد من وجودك في صفحة API Keys حيث يظهر زر إنشاء مفتاح جديد.",
          tip: "تأكد أن حالة الخطة بجانب المشروع مكتوب أمامها Free of charge للاستخدام المجاني.",
          link: "https://aistudio.google.com/apikey",
          linkLabel: "الذهاب لصفحة API Keys",
        },
        {
          short: "إنشاء المفتاح",
          title: "3. الضغط على Create API Key ونسخ المفتاح",
          body: "اضغط زر Create API key ثم انسخ المفتاح الذي يبدأ بالأحرف AIzaSy...",
          tip: "هذا المفتاح يشغّل المحادثة وتحليل الصور وتوليد رسوم الفيكتور والمشاهد المتحركة في Ephora مجاناً.",
          link: "https://aistudio.google.com/apikey",
          linkLabel: "استخراج مفتاح Gemini",
        },
        {
          short: "الربط والتجربة",
          title: "4. تفعيل مفتاح Gemini في المتصفح",
          body: "الصق مفتاح AIzaSy... في الحقل أدناه واضغط تفعيل المفتاح لاختباره وتشغيله مباشرة.",
          tip: "يكتشف Ephora أحدث نماذج حسابك تلقائياً مثل Gemini 3.5 Flash-Lite وGemini 3.5 Flash.",
        },
      ],
      steps_en: [
        {
          short: "Google Sign-In",
          title: "1. Sign In with Your Google Account",
          body: "Open the official Google Gemini API key portal and sign in with your existing Google account.",
          tip: "No billing account or credit card is needed for the free tier.",
          link: "https://aistudio.google.com/apikey",
          linkLabel: "Open Google Gemini Key Portal",
        },
        {
          short: "API Keys Menu",
          title: "2. Open the API Keys Section",
          body: "Ensure you are on the API Keys screen where the Create API key button appears.",
          tip: "Projects on the Free tier show 'Free of charge' under plan details.",
          link: "https://aistudio.google.com/apikey",
          linkLabel: "Go to API Keys",
        },
        {
          short: "Copy Key",
          title: "3. Click Create API Key & Copy",
          body: "Click Create API key and copy the string starting with AIzaSy...",
          tip: "Works immediately for fast chat, multimodal vision, vector illustrations, and animated scenes.",
          link: "https://aistudio.google.com/apikey",
          linkLabel: "Create Gemini Key",
        },
        {
          short: "Connect Here",
          title: "4. Paste & Activate Key",
          body: "Paste your AIzaSy... key below and click Activate Key to verify and save it in your browser.",
          tip: "Ephora automatically discovers the newest Gemini models enabled on your key.",
        },
      ],
    },
    {
      id: "groq",
      name: "GroqCloud",
      chatCapable: true,
      desc_ar: "أسرع استجابة نصية وبرمجية في العالم (+500 توكن بالثانية) على معالجات LPU مع باقة مجانية ممتازة لنماذج Llama وQwen.",
      desc_en: "Ultra-low latency LPU inference (500+ tokens/sec) with a free developer tier for Llama and Qwen models.",
      free_badge_ar: "باقة مطورين مجانية فائقة السرعة",
      paid_badge_ar: "سعات إنتاجية Pay-as-you-go",
      free_badge_en: "Ultra-Fast Free Developer Tier",
      paid_badge_en: "High-Throughput Paid Tier",
      free_note_ar: "تشمل حصة مجانية يومية ودقيقية لنماذج Llama 3.3 70B وLlama 4 Scout وQwen 3 32B.",
      paid_note_ar: "ترفع حدود الطلبات في الدقيقة للمشاريع الكبيرة بنظام الدفع حسب التوكن.",
      free_note_en: "Includes daily free requests and tokens on Llama 3.3 70B, Llama 4 Scout, and Qwen 3.",
      paid_note_en: "Removes per-minute rate limits for high-volume production workloads.",
      signup_url: "https://console.groq.com/",
      keys_url: "https://console.groq.com/keys",
      steps_ar: [
        {
          short: "إنشاء حساب",
          title: "1. التسجيل المجاني في GroqCloud",
          body: "افتح منصة GroqCloud وسجّل حساباً مجانياً عبر Google أو GitHub أو البريد الإلكتروني.",
          tip: "التسجيل فوري ومجاني بالكامل بدون بطاقة دفع.",
          link: "https://console.groq.com/",
          linkLabel: "فتح منصة GroqCloud",
        },
        {
          short: "قسم المفاتيح",
          title: "2. اختيار API Keys من القائمة",
          body: "من القائمة الجانبية في لوحة تحكم Groq اضغط على API Keys.",
          tip: "يمكنك مراجعة حدود الباقة المجانية في أي وقت من تبويب Limits داخل حسابك.",
          link: "https://console.groq.com/keys",
          linkLabel: "فتح صفحة مفاتيح Groq",
        },
        {
          short: "نسخ المفتاح",
          title: "3. إنشاء المفتاح (gsk_...)",
          body: "اضغط Create API Key، اكتب اسماً للمفتاح ثم انسخ الرمز الذي يبدأ بـ gsk_... فوراً لأنه يظهر مرة واحدة.",
          tip: "احتفظ بالمفتاح أو الصقه مباشرة في الخطوة التالية.",
          link: "https://console.groq.com/keys",
          linkLabel: "إنشاء مفتاح Groq",
        },
        {
          short: "الربط والتجربة",
          title: "4. تفعيل Groq بسرعة البرق",
          body: "الصق مفتاح gsk_... بالأسفل واضغط تفعيل المفتاح لتستمتع بردود فورية في المحادثة.",
          tip: "مثالي للبرمجة السريعة وبناء المهارات وتلخيص المحادثات الطويلة في أجزاء من الثانية.",
        },
      ],
      steps_en: [
        {
          short: "Sign Up",
          title: "1. Create a Free GroqCloud Account",
          body: "Open console.groq.com and sign in with Google, GitHub, or email.",
          tip: "Instant free access with no credit card required.",
          link: "https://console.groq.com/",
          linkLabel: "Open GroqCloud Console",
        },
        {
          short: "API Keys",
          title: "2. Navigate to API Keys",
          body: "Select API Keys from the left navigation bar.",
          tip: "You can inspect per-model free rate limits under Settings -> Limits.",
          link: "https://console.groq.com/keys",
          linkLabel: "Open Groq Keys Page",
        },
        {
          short: "Copy Key",
          title: "3. Generate & Copy gsk_... Key",
          body: "Click Create API Key, give it a display name, and copy the gsk_... token right away.",
          tip: "The full secret key is shown once upon creation.",
          link: "https://console.groq.com/keys",
          linkLabel: "Create Groq Key",
        },
        {
          short: "Connect Here",
          title: "4. Paste & Activate",
          body: "Paste your gsk_... key below and click Activate Key.",
          tip: "Experience 500+ tokens/sec responses immediately in Chat.",
        },
      ],
    },
    {
      id: "cerebras",
      name: "Cerebras",
      chatCapable: true,
      desc_ar: "شرائح Wafer-Scale فائقة السرعة تمنح المطورين حصة مجانية كبيرة تصل إلى مليون توكن يومياً على نماذج Llama وQwen.",
      desc_en: "Wafer-scale AI inference offering up to 1M free tokens per day on Llama 3.3 and Qwen 3.",
      free_badge_ar: "حتى 1M توكن مجاني يومياً",
      paid_badge_ar: "باقة Developer لنماذج 235B",
      free_badge_en: "Up to 1M Free Tokens/Day",
      paid_badge_en: "Developer Tier (235B & High Rate)",
      free_note_ar: "باقة مجانية يومية ممتازة للمحادثة والبرمجة بسرعة تفوق 1500 توكن/ثانية.",
      paid_note_ar: "تتيح نماذج ضخمة وسعات إنتاجية غير محدودة للشركات.",
      free_note_en: "Generous daily free inference at 1500+ tokens/sec.",
      paid_note_en: "Unlocks massive 235B models and production concurrency.",
      signup_url: "https://cloud.cerebras.ai/",
      keys_url: "https://cloud.cerebras.ai/",
      steps_ar: [
        {
          short: "فتح حساب",
          title: "1. التسجيل في Cerebras Cloud",
          body: "افتح موقع cloud.cerebras.ai وسجّل حساباً مجانياً بحساب Google أو بريدك الإلكتروني.",
          tip: "تحصل مباشرة على الباقة المجانية بدون بطاقة بنكية.",
          link: "https://cloud.cerebras.ai/",
          linkLabel: "فتح موقع Cerebras Cloud",
        },
        {
          short: "قسم API Keys",
          title: "2. فتح تبويب API Keys",
          body: "بعد الدخول إلى لوحة التحكم، اختر API Keys من القائمة الجانبية.",
          tip: "ستجد مفتاحاً افتراضياً جاهزاً أو يمكنك إنشاء مفتاح جديد.",
          link: "https://cloud.cerebras.ai/",
          linkLabel: "لوحة تحكم Cerebras",
        },
        {
          short: "نسخ المفتاح",
          title: "3. نسخ المفتاح (csk-...)",
          body: "انسخ المفتاح الذي يبدأ بـ csk-... لاستخدامه في Ephora.",
          tip: "تتجدد الحصة المجانية تلقائياً كل يوم.",
          link: "https://cloud.cerebras.ai/",
          linkLabel: "استخراج مفتاح Cerebras",
        },
        {
          short: "الربط والتجربة",
          title: "4. تفعيل مفتاح Cerebras",
          body: "الصق المفتاح بالأسفل واضغط تفعيل المفتاح لربطه فوراً.",
          tip: "جاهز للعمل في المحادثة ومسارات العمل السريعة.",
        },
      ],
      steps_en: [
        { short: "Sign Up", title: "1. Register on Cerebras Cloud", body: "Visit cloud.cerebras.ai and sign up for a free developer account.", tip: "No credit card required.", link: "https://cloud.cerebras.ai/", linkLabel: "Open Cerebras Cloud" },
        { short: "API Keys", title: "2. Open API Keys Tab", body: "Click API Keys in the left dashboard sidebar.", tip: "You can create a new key or copy your default key.", link: "https://cloud.cerebras.ai/", linkLabel: "Open Dashboard" },
        { short: "Copy Key", title: "3. Copy Your csk-... Key", body: "Copy the token starting with csk-...", tip: "Free token quota refreshes daily.", link: "https://cloud.cerebras.ai/", linkLabel: "Get Cerebras Key" },
        { short: "Connect Here", title: "4. Paste & Activate", body: "Paste your csk-... key below and click Activate Key.", tip: "Ready for ultra-fast chat and workflows." },
      ],
    },
    {
      id: "mistral",
      name: "Mistral AI",
      chatCapable: true,
      desc_ar: "المنصة الأوروبية الرائدة لنماذج Codestral للبرمجة وPixtral لتحليل الصور وMistral Small مع خطة Experiment مجانية.",
      desc_en: "Official La Plateforme API featuring Codestral, Pixtral Vision, and Mistral Small on a free Experiment plan.",
      free_badge_ar: "خطة Experiment المجانية",
      paid_badge_ar: "Mistral Large وباقة الإنتاج",
      free_badge_en: "Free Experiment Plan",
      paid_badge_en: "Mistral Large & Production Plan",
      free_note_ar: "تتيح تجربة نماذج Mistral Small وPixtral وCodestral مجاناً بعد تفعيل خطة Experiment في حسابك.",
      paid_note_ar: "تزيل قيود المعدل وتفتح الاستخدام الإنتاجي الكامل لنموذج Mistral Large.",
      free_note_en: "Activate the free Experiment plan on console.mistral.ai to test Mistral models at $0.",
      paid_note_en: "Upgrade to pay-as-you-go for production rate limits and Mistral Large.",
      signup_url: "https://console.mistral.ai/",
      keys_url: "https://console.mistral.ai/api-keys",
      steps_ar: [
        { short: "إنشاء حساب", title: "1. فتح حساب على Mistral Console", body: "انتقل إلى console.mistral.ai وأنشئ حساباً مجانياً ثم اختر الخطة المجانية Experiment Plan (قد يطلب تأكيد رقم الهاتف للتفعيل المجاني).", tip: "خطة Experiment لا تتطلب بطاقة دفع.", link: "https://console.mistral.ai/", linkLabel: "فتح منصة Mistral AI" },
        { short: "صفحة المفاتيح", title: "2. الانتقال إلى API Keys", body: "من القائمة الجانبية اختر API Keys لإدارة مفاتيح الوصول.", tip: "يمكنك أيضاً استخراج مفتاح خاص بـ Codestral من قسم Codestral.", link: "https://console.mistral.ai/api-keys", linkLabel: "صفحة مفاتيح Mistral" },
        { short: "نسخ المفتاح", title: "3. الضغط على Create new key", body: "أنشئ مفتاحاً جديداً وانسخه بالكامل فور ظهوره.", tip: "يدعم تحليل الصور عبر Pixtral والبرمجة الاحترافية عبر Codestral.", link: "https://console.mistral.ai/api-keys", linkLabel: "إنشاء مفتاح Mistral" },
        { short: "الربط والتجربة", title: "4. تفعيل مفتاح Mistral", body: "الصق المفتاح أدناه واضغط تفعيل المفتاح لبدء الاستخدام.", tip: "يعمل مباشرة مع جميع أدوات Ephora." },
      ],
      steps_en: [
        { short: "Sign Up", title: "1. Register & Choose Experiment Plan", body: "Sign up at console.mistral.ai and activate the free Experiment tier.", tip: "Phone verification may be requested for free tier activation.", link: "https://console.mistral.ai/", linkLabel: "Open Mistral Console" },
        { short: "API Keys", title: "2. Open API Keys", body: "Navigate to API Keys in the left menu.", tip: "Manage and rotate keys anytime.", link: "https://console.mistral.ai/api-keys", linkLabel: "Mistral API Keys" },
        { short: "Copy Key", title: "3. Create & Copy Key", body: "Click Create new key and copy the secret token.", tip: "Unlocks Mistral Small, Pixtral Vision, and Codestral.", link: "https://console.mistral.ai/api-keys", linkLabel: "Create Key" },
        { short: "Connect Here", title: "4. Paste & Activate", body: "Paste your Mistral key below and click Activate Key.", tip: "Ready for chat, vision, and coding." },
      ],
    },
    {
      id: "github",
      name: "GitHub Models",
      chatCapable: true,
      desc_ar: "جرّب نماذج GPT-4o Mini وGPT-4o وDeepSeek R1 وLlama 3.3 مجاناً باستخدام حساب GitHub العادي الخاص بك.",
      desc_en: "Test GPT-4o Mini, GPT-4o, DeepSeek R1, and Llama 3.3 for free using your standard GitHub Personal Access Token.",
      free_badge_ar: "مجاني بأي حساب GitHub",
      paid_badge_ar: "سعات Azure AI الإنتاجية",
      free_badge_en: "Free with Any GitHub Account",
      paid_badge_en: "Azure AI Production Quota",
      free_note_ar: "مثالي للتجربة والبرمجة اليومية بحصة مجانية مضمنة لكل حساب GitHub.",
      paid_note_ar: "للانتقال للاستخدام التجاري الكثيف يتم الربط بفوترة Azure/GitHub Models.",
      free_note_en: "Included free prototyping quota for every GitHub developer account.",
      paid_note_en: "Scale to production rate limits with Azure / GitHub paid billing.",
      signup_url: "https://github.com/marketplace?type=models",
      keys_url: "https://github.com/settings/tokens",
      steps_ar: [
        { short: "حساب GitHub", title: "1. تسجيل الدخول إلى حساب GitHub", body: "إذا كان لديك حساب GitHub فأنت جاهز فوراً، أو أنشئ حساباً مجانياً على github.com.", tip: "يعمل مع الحسابات المجانية العادية بدون اشتراك Copilot.", link: "https://github.com/marketplace?type=models", linkLabel: "استعراض GitHub Models" },
        { short: "إعدادات التوكن", title: "2. فتح Developer Settings -> Tokens", body: "افتح صفحة Personal Access Tokens في إعدادات حسابك على GitHub.", tip: "يفضل اختيار Fine-grained tokens لأمان أعلى.", link: "https://github.com/settings/tokens", linkLabel: "فتح صفحة مفاتيح GitHub" },
        { short: "توليد التوكن", title: "3. إنشاء توكن جديد ونسخه", body: "اضغط Generate new token وفعّل صلاحية Models (Read) إن ظهرت، ثم انسخ الرمز الذي يبدأ بـ github_pat_ أو ghp_.", tip: "لا تمنح المفتاح صلاحيات تعديل مستودعاتك الخاصة — صلاحية القراءة للنماذج فقط كافية.", link: "https://github.com/settings/tokens", linkLabel: "توليد مفتاح GitHub" },
        { short: "الربط والتجربة", title: "4. تفعيل GitHub Models", body: "الصق التوكن بالأسفل واضغط تفعيل المفتاح لتشغيل GPT-4o Mini وDeepSeek R1 مجاناً.", tip: "ممتاز لمراجعة الأكواد والأسئلة البرمجية." },
      ],
      steps_en: [
        { short: "GitHub Account", title: "1. Sign In to GitHub", body: "Use your existing free GitHub account or create one at github.com.", tip: "No Copilot subscription required.", link: "https://github.com/marketplace?type=models", linkLabel: "View GitHub Models" },
        { short: "Tokens Page", title: "2. Open Personal Access Tokens", body: "Go to GitHub Settings -> Developer settings -> Personal access tokens.", tip: "Fine-grained tokens are recommended.", link: "https://github.com/settings/tokens", linkLabel: "Open GitHub Tokens" },
        { short: "Generate PAT", title: "3. Generate & Copy Token", body: "Create a token (with Models read permission if using fine-grained) and copy github_pat_... or ghp_...", tip: "No repo write scopes are needed.", link: "https://github.com/settings/tokens", linkLabel: "Generate Token" },
        { short: "Connect Here", title: "4. Paste & Activate", body: "Paste your token below and click Activate Key.", tip: "Chat with GPT-4o Mini and DeepSeek R1 immediately." },
      ],
    },
    {
      id: "huggingface",
      name: "Hugging Face",
      chatCapable: true,
      desc_ar: "أكبر مجتمع للنماذج مفتوحة المصدر — يدعم المحادثة وتوليد الصور الحقيقية (FLUX.1) والفيديو (Wan 2.2) عبر رصيد شهري مجاني.",
      desc_en: "Open-weights hub supporting Chat LLMs, FLUX.1 image diffusion, and Wan 2.2 video generation with monthly free credits.",
      free_badge_ar: "رصيد شهري مجاني للنماذج والصور",
      paid_badge_ar: "اشتراك PRO (9$/شهرياً) وسيرفرات خاصة",
      free_badge_en: "Free Monthly Inference Credits",
      paid_badge_en: "PRO ($9/mo — 20x Credits) & Endpoints",
      free_note_ar: "كل حساب مجاني يحصل على رصيد شهري لتشغيل نماذج المحادثة وتوليد الصور عبر Inference Providers.",
      paid_note_ar: "اشتراك PRO يضاعف رصيد التوليد 20 مرة ويفتح نماذج الفيديو الثقيلة.",
      free_note_en: "Free accounts receive monthly serverless inference credits for chat and FLUX.1 Schnell.",
      paid_note_en: "HF PRO grants 20x inference credits plus priority text-to-video and FLUX.1 Dev.",
      signup_url: "https://huggingface.co/join",
      keys_url: "https://huggingface.co/settings/tokens",
      steps_ar: [
        { short: "إنشاء حساب", title: "1. التسجيل في Hugging Face", body: "افتح huggingface.co/join وأنشئ حساباً مجانياً وأكّد بريدك الإلكتروني.", tip: "تأكيد البريد الإلكتروني ضروري لتفعيل رصيد التوليد المجاني.", link: "https://huggingface.co/join", linkLabel: "إنشاء حساب Hugging Face" },
        { short: "صفحة التوكن", title: "2. الدخول إلى Access Tokens", body: "افتح إعدادات الحساب واختر Access Tokens.", tip: "اختر نوع Fine-grained أو Read مع تفعيل صلاحية Inference.", link: "https://huggingface.co/settings/tokens", linkLabel: "فتح صفحة مفاتيح Hugging Face" },
        { short: "صلاحية Inference", title: "3. تفعيل Make calls to Inference Providers", body: "اضغط Create new token، فعّل خيار Make calls to Inference Providers، ثم انسخ المفتاح الذي يبدأ بـ hf_...", tip: "نفس هذا المفتاح سيعمل في المحادثة وفي توليد الصور والفيديو تلقائياً!", link: "https://huggingface.co/settings/tokens", linkLabel: "توليد مفتاح hf_" },
        { short: "الربط والتجربة", title: "4. لصق مفتاح hf_ وتفعيله", body: "الصق مفتاح hf_... بالأسفل واضغط تفعيل المفتاح ليتم ربطه بالمحادثة وبمولد الصور والفيديو معاً.", tip: "جرّبه مباشرة في قسم توليد الصور مع نموذج FLUX.1 Schnell." },
      ],
      steps_en: [
        { short: "Sign Up", title: "1. Join Hugging Face", body: "Create a free account at huggingface.co/join and verify your email address.", tip: "Email verification unlocks free monthly inference credits.", link: "https://huggingface.co/join", linkLabel: "Join Hugging Face" },
        { short: "Tokens Page", title: "2. Open Access Tokens", body: "Navigate to Settings -> Access Tokens.", tip: "Use a Fine-grained token with Inference permissions.", link: "https://huggingface.co/settings/tokens", linkLabel: "Open HF Tokens" },
        { short: "Enable Inference", title: "3. Enable 'Make calls to Inference Providers'", body: "Click Create new token, check Make calls to Inference Providers, and copy your hf_... token.", tip: "Works for both Chat LLMs and FLUX/Wan media generation.", link: "https://huggingface.co/settings/tokens", linkLabel: "Create hf_ Token" },
        { short: "Connect Here", title: "4. Paste & Activate", body: "Paste your hf_... token below and click Activate Key.", tip: "Automatically linked to Chat, Images, and Video pages." },
      ],
    },
    {
      id: "pollinations",
      name: "Pollinations AI",
      chatCapable: false,
      desc_ar: "مزود مفتوح لتوليد الصور مجاناً بدون أي مفتاح، مع إمكانية ربط مفتاح Pollinations اختياري لإزالة فترة الانتظار وتوليد فيديو MP4.",
      desc_en: "Open generative media router offering keyless free image synthesis plus optional Pollen keys for zero-wait images & MP4 video.",
      free_badge_ar: "صور مجانية بدون مفتاح إطلاقاً",
      paid_badge_ar: "رصيد Pollen للفيديو MP4 وSeedream",
      free_badge_en: "Keyless Free Image Models",
      paid_badge_en: "Pollen Credits for MP4 Video & Pro Art",
      free_note_ar: "يعمل فوراً في صفحة توليد الصور بدون حساب (بمعدل صورة كل 45 ثانية في الوضع المجاني بدون مفتاح).",
      paid_note_ar: "إضافة مفتاح من enter.pollinations.ai تزيل الانتظار وتفتح نماذج الفيديو MP4 مثل Wan 2.2 وKling وVeo.",
      free_note_en: "Works out of the box in Image Generator with no account needed.",
      paid_note_en: "Connecting a key from enter.pollinations.ai removes rate waits and unlocks MP4 video models.",
      signup_url: "https://enter.pollinations.ai/",
      keys_url: "https://enter.pollinations.ai/",
      steps_ar: [
        { short: "يعمل فوراً", title: "1. الاستخدام المجاني بدون حساب", body: "لست بحاجة لأي حساب لتوليد الصور عبر Pollinations! نماذج Z-Image Turbo وFLUX.2 Klein تعمل مجاناً فوراً في قسم توليد الصور.", tip: "أكمل الخطوات التالية فقط إذا أردت مفتاحاً لإزالة انتظار الـ 45 ثانية أو لتوليد فيديو MP4.", link: "https://enter.pollinations.ai/", linkLabel: "بوابة Pollinations الرسمية" },
        { short: "بوابة المفاتيح", title: "2. فتح حساب اختياري في enter.pollinations.ai", body: "إذا رغبت بمفتاح خاص، سجّل الدخول عبر GitHub في بوابة المطورين enter.pollinations.ai.", tip: "يمنحك الحساب إمكانية إدارة مفاتيح sk_ وpk_ ورصيد Pollen.", link: "https://enter.pollinations.ai/", linkLabel: "فتح enter.pollinations.ai" },
        { short: "نسخ المفتاح", title: "3. استخراج مفتاح sk_... (اختياري)", body: "أنشئ مفتاحاً جديداً من قسم Keys وانسخه.", tip: "المفتاح يفتح نماذج الفيديو MP4 في صفحة مشاهد الفيديو.", link: "https://enter.pollinations.ai/", linkLabel: "صفحة مفاتيح Pollinations" },
        { short: "حفظ المفتاح", title: "4. حفظ مفتاح Pollinations (اختياري)", body: "الصق مفتاح Pollinations هنا لحفظه في متصفحك، أو انتقل مباشرة لصفحة توليد الصور للاستخدام المجاني بدون مفتاح.", tip: "يمكنك مسحه في أي وقت للعودة للوضع المجاني بدون مفتاح." },
      ],
      steps_en: [
        { short: "Instant Free", title: "1. Zero-Account Free Mode", body: "Pollinations image models (Z-Image Turbo, FLUX.2 Klein) already work in Image Generator with no account!", tip: "Follow steps 2-4 only if you want an optional key to remove cooldowns and unlock MP4 video.", link: "https://enter.pollinations.ai/", linkLabel: "Open Pollinations Portal" },
        { short: "Sign In", title: "2. Sign In at enter.pollinations.ai", body: "Sign in with GitHub on enter.pollinations.ai to manage keys and Pollen credits.", tip: "Fast developer sign-in.", link: "https://enter.pollinations.ai/", linkLabel: "Open Developer Portal" },
        { short: "Copy Key", title: "3. Copy Your sk_... Key", body: "Create and copy an API key from the Keys tab.", tip: "Unlocks Wan, LTX, Kling, and Veo MP4 generation.", link: "https://enter.pollinations.ai/", linkLabel: "Get Pollinations Key" },
        { short: "Save Key", title: "4. Save Optional Pollinations Key", body: "Paste your key below to save it in your browser for Image & Video pages.", tip: "Leave empty anytime to keep using keyless free image generation." },
      ],
    },
    {
      id: "ollama",
      name: "Ollama (Local)",
      chatCapable: true,
      desc_ar: "شغّل نماذج الذكاء الاصطناعي على جهازك الشخصي محلياً 100% بدون إنترنت، بدون مفاتيح، وبخصوصية مطلقة بلا أي تكلفة.",
      desc_en: "Run open-source LLMs 100% offline on your own computer with zero API keys, zero internet, and zero cost.",
      free_badge_ar: "مجاني 100% على جهازك بلا حدود",
      paid_badge_ar: "لا توجد باقات مدفوعة",
      free_badge_en: "100% Free Offline • Unlimited",
      paid_badge_en: "No Paid Tiers Needed",
      free_note_ar: "يعرض تلقائياً جميع النماذج المثبتة على جهازك (مثل Qwen وLlama وDeepSeek) ويعمل في المحادثة والصور والمشاهد.",
      paid_note_ar: "هذا المزود مفتوح المصدر بالكامل على جهازك ولا يحتوي على أي رسوم أو اشتراكات.",
      free_note_en: "Automatically detects every model installed in your local Ollama runtime.",
      paid_note_en: "100% free local software — there are no paid plans or token fees.",
      signup_url: "https://ollama.com/download",
      keys_url: "https://ollama.com/library",
      steps_ar: [
        { short: "تحميل البرنامج", title: "1. تنزيل وتثبيت Ollama على جهازك", body: "حمّل تطبيق Ollama المجاني لنظام macOS أو Windows أو Linux من الموقع الرسمي وثبّته كأي برنامج عادي.", tip: "لا يتطلب إنشاء أي حساب على الإطلاق.", link: "https://ollama.com/download", linkLabel: "تحميل Ollama الرسمي" },
        { short: "تنزيل نموذج", title: "2. تشغيل أول نموذج من الطرفية (Terminal)", body: "افتح تطبيق Terminal على جهازك واكتب الأمر: ollama run llama3.2 (أو ollama run qwen2.5-coder) ليتم تنزيل النموذج وتشغيله.", tip: "يمكنك تصفح مئات النماذج المجانية من مكتبة Ollama.", link: "https://ollama.com/library", linkLabel: "تصفح مكتبة نماذج Ollama" },
        { short: "الرابط المحلي", title: "3. التأكد من الرابط المحلي الافتراضي", body: "يعمل Ollama تلقائياً في الخلفية على الرابط http://127.0.0.1:11434/v1 بدون الحاجة لأي مفتاح API.", tip: "إذا كنت تستخدم LM Server أو منفذاً آخر، يمكنك تعديل الرابط في الخطوة التالية." },
        { short: "فحص الاتصال", title: "4. فحص الاتصال بـ Ollama المحلي", body: "اضغط زر تفعيل بالأسفل ليتحقق Ephora من اتصال جهازك بـ Ollama ويجلب جميع نماذجك المحلية فوراً.", tip: "لا حاجة لكتابة أي مفتاح في خانة API Key." },
      ],
      steps_en: [
        { short: "Download", title: "1. Download & Install Ollama", body: "Download Ollama for macOS, Windows, or Linux from ollama.com/download.", tip: "Zero account registration needed.", link: "https://ollama.com/download", linkLabel: "Download Ollama" },
        { short: "Pull Model", title: "2. Pull a Local Model", body: "Open your terminal and run: ollama run llama3.2 (or qwen2.5-coder).", tip: "Browse hundreds of open models in the Ollama Library.", link: "https://ollama.com/library", linkLabel: "Browse Ollama Library" },
        { short: "Local Port", title: "3. Verify Local Endpoint", body: "Ollama automatically serves http://127.0.0.1:11434/v1 in the background with no API key.", tip: "You can customize the port in Step 4 if needed." },
        { short: "Test Local", title: "4. Verify Local Connection", body: "Click Activate below to detect your installed local models and start chatting offline.", tip: "Leave the API Key field empty." },
      ],
    },
    {
      id: "custom",
      name: "Custom OpenAI API",
      chatCapable: true,
      desc_ar: "اربط أي مزود خارجي أو سيرفر خاص متوافق مع معيار OpenAI (مثل DeepSeek الرسمي، Together AI، Fireworks، أو vLLM).",
      desc_en: "Connect any OpenAI-compatible endpoint such as official DeepSeek API, Together AI, Fireworks, LiteLLM, or vLLM.",
      free_badge_ar: "يدعم السيرفرات المحلية والرصيد الترحيبي",
      paid_badge_ar: "يدعم أي خدمة سحابية مدفوعة",
      free_badge_en: "Supports Local & Trial Endpoints",
      paid_badge_en: "Supports Any Paid OpenAI-Compatible API",
      free_note_ar: "أي سيرفر محلي متوافق مع /v1/chat/completions يعمل مجاناً، كما تقدم منصات مثل Together رصيداً تجريبياً.",
      paid_note_ar: "يتيح ربط حسابات الشركات والمزودات المدفوعة مثل api.deepseek.com/v1 وapi.openai.com/v1.",
      free_note_en: "Connect local vLLM / LiteLLM servers at $0 or cloud providers with free trial credits.",
      paid_note_en: "Works seamlessly with DeepSeek, OpenAI, Together AI, Fireworks, and enterprise gateways.",
      signup_url: "",
      keys_url: "",
      steps_ar: [
        { short: "اختيار المزود", title: "1. تجهيز حسابك في المزود الخارجي", body: "سجّل في الخدمة المتوافقة مع معيار OpenAI التي تفضلها (أو شغّل سيرفر vLLM / LiteLLM الخاص بك).", tip: "معظم خدمات الذكاء الاصطناعي الحديثة تدعم صيغة OpenAI القياسية." },
        { short: "نسخ الرابط", title: "2. نسخ رابط الخدمة (Base URL)", body: "انسخ عنوان الـ API الأساسي الذي ينتهي عادةً بـ /v1 (مثال: https://api.deepseek.com/v1).", tip: "يشترط استخدام بروتوكول HTTPS للروابط الخارجية لحماية اتصالك." },
        { short: "المفتاح والنموذج", title: "3. نسخ المفتاح واسم النموذج", body: "انسخ مفتاح الـ Bearer API Key من لوحة تحكم مزودك، وحدد اسم النموذج الافتراضي (مثل deepseek-chat).", tip: "إذا كان السيرفر محلياً على جهازك يمكنك ترك خانة المفتاح فارغة." },
        { short: "الربط والتفعيل", title: "4. إدخال الرابط والمفتاح وفحص الاتصال", body: "أدخل رابط Base URL واسم النموذج والمفتاح بالأسفل ثم اضغط تفعيل لفحص الاتصال مباشرة.", tip: "سيتم جلب قائمة النماذج تلقائياً إذا كان المزود يدعم نقطة /models." },
      ],
      steps_en: [
        { short: "Choose Service", title: "1. Prepare Your Compatible Provider", body: "Sign into any OpenAI-compatible cloud API or start your own vLLM / LiteLLM gateway.", tip: "Most modern LLM hosts expose an OpenAI-compatible /v1 endpoint." },
        { short: "Base URL", title: "2. Copy the Base URL", body: "Copy the base endpoint URL ending in /v1 (for example: https://api.deepseek.com/v1).", tip: "Remote endpoints use HTTPS; localhost HTTP is supported for local servers." },
        { short: "Key & Model", title: "3. Copy Bearer Key & Model ID", body: "Copy your API key and note the target model identifier (e.g. deepseek-chat).", tip: "API key is optional for localhost endpoints." },
        { short: "Connect Here", title: "4. Enter URL, Key & Verify", body: "Fill in Base URL, Model ID, and API Key below, then click Activate Key.", tip: "Ephora auto-discovers /models whenever supported." },
      ],
    },
  ];

  let activeExplorerProvider = "openrouter";
  let activeExplorerTab = "models";
  let activeModelsTierFilter = "all";
  let activeWalkthroughStep = 0;

  function getProviderGuide(provId) {
    return PROVIDER_GUIDES.find((g) => g.id === provId) || PROVIDER_GUIDES[0];
  }

  function isExplorerProviderConnected(provId) {
    if (provId === "pollinations") {
      return Boolean((getProviderConfig("pollinations").apiKey || "").trim());
    }
    if (provId === "huggingface") {
      return Boolean((state.hfKey || getProviderConfig("huggingface").apiKey || "").trim());
    }
    return isProviderReady(provId);
  }

  function renderProvidersDirectory() {
    const grid = $("providers-directory-grid");
    if (!grid) return;
    grid.innerHTML = "";

    PROVIDER_GUIDES.forEach((g) => {
      const connected = isExplorerProviderConnected(g.id);
      const isKeylessMedia = g.id === "pollinations" && !connected;
      const card = document.createElement("div");
      card.className = `prov-hub-card ${connected || isKeylessMedia ? "connected" : ""}`;

      const statusClass = connected || isKeylessMedia ? "zero-pill" : "micro-pill";
      const statusText = connected
        ? state.lang === "ar"
          ? "متصل وجاهز"
          : "Connected"
        : isKeylessMedia
          ? state.lang === "ar"
            ? "مجاني بدون مفتاح"
            : "Free • No Key"
          : state.lang === "ar"
            ? "غير مربوط بعد"
            : "Not Connected";

      const desc = state.lang === "ar" ? g.desc_ar : g.desc_en;
      const freeBadge = state.lang === "ar" ? g.free_badge_ar : g.free_badge_en;
      const paidBadge = state.lang === "ar" ? g.paid_badge_ar : g.paid_badge_en;

      card.innerHTML = `
        <div class="prov-hub-top">
          <div class="prov-hub-title">
            ${svgIcon("server", "ico-sm")}
            <span>${escapeHtml(g.name)}</span>
          </div>
          <span class="${statusClass}">${escapeHtml(statusText)}</span>
        </div>
        <p class="prov-hub-desc">${escapeHtml(desc)}</p>
        <div class="prov-tier-badges">
          <span class="zero-pill">${escapeHtml(freeBadge)}</span>
          <span class="paid-pill">${escapeHtml(paidBadge)}</span>
        </div>
        <div class="prov-hub-actions">
          <button type="button" class="btn btn-secondary btn-sm btn-with-ico js-prov-open-models">
            ${svgIcon("layers", "ico-xs")}
            <span>${state.lang === "ar" ? "النماذج المجانية والمدفوعة" : "Free & Paid Models"}</span>
          </button>
          <button type="button" class="btn btn-primary btn-sm btn-with-ico js-prov-open-guide">
            ${svgIcon("key", "ico-xs")}
            <span>${state.lang === "ar" ? "جولة فتح الحساب والربط" : "Account & Setup Tour"}</span>
          </button>
        </div>
      `;

      card.querySelector(".js-prov-open-models").addEventListener("click", () => {
        openProviderDetail(g.id, "models");
      });
      card.querySelector(".js-prov-open-guide").addEventListener("click", () => {
        openProviderDetail(g.id, "guide");
      });
      grid.appendChild(card);
    });
  }

  function renderProviderDetailHeader() {
    const g = getProviderGuide(activeExplorerProvider);
    const connected = isExplorerProviderConnected(g.id);
    const isKeylessMedia = g.id === "pollinations" && !connected;

    $("prov-detail-title").textContent = g.name;
    $("prov-detail-summary").textContent = state.lang === "ar" ? g.desc_ar : g.desc_en;

    const statusEl = $("prov-detail-status");
    statusEl.className = connected || isKeylessMedia ? "zero-pill" : "micro-pill";
    statusEl.textContent = connected
      ? state.lang === "ar"
        ? "متصل"
        : "Connected"
      : isKeylessMedia
        ? state.lang === "ar"
          ? "مجاني بدون مفتاح"
          : "Free • No Key"
        : state.lang === "ar"
          ? "غير مربوط"
          : "Not Connected";

    $("prov-free-note").textContent = state.lang === "ar" ? g.free_note_ar : g.free_note_en;
    $("prov-paid-note").textContent = state.lang === "ar" ? g.paid_note_ar : g.paid_note_en;
  }

  function switchProviderDetailTab(tabName) {
    activeExplorerTab = tabName;
    $("prov-tab-models").classList.toggle("active", tabName === "models");
    $("prov-tab-guide").classList.toggle("active", tabName === "guide");
    $("prov-pane-models").classList.toggle("hidden", tabName !== "models");
    $("prov-pane-guide").classList.toggle("hidden", tabName !== "guide");
  }

  function setModelsTierFilter(filterMode) {
    activeModelsTierFilter = filterMode;
    $("prov-filter-all").classList.toggle("active", filterMode === "all");
    $("prov-filter-free").classList.toggle("active", filterMode === "free");
    $("prov-filter-paid").classList.toggle("active", filterMode === "paid");
    $("prov-free-section").classList.toggle("hidden", filterMode === "paid");
    $("prov-paid-section").classList.toggle("hidden", filterMode === "free");
  }

  function renderExplorerModelCards(container, models, tier) {
    container.innerHTML = "";
    const capDict = CAPABILITY_LABELS[state.lang] || CAPABILITY_LABELS.en;
    if (!models.length) {
      container.innerHTML = `<div class="muted">${
        tier === "paid"
          ? state.lang === "ar"
            ? "لا توجد باقات مدفوعة لهذا المزود — جميع نماذجه مجانية بالكامل."
            : "No paid tiers for this provider — all models are 100% free."
          : state.lang === "ar"
            ? "لا توجد نماذج معروضة حالياً."
            : "No models listed yet."
      }</div>`;
      return;
    }

    models.forEach((m) => {
      const card = document.createElement("div");
      card.className = "model-explorer-card";
      const pillClass = tier === "free" ? "zero-pill" : "paid-pill";
      const priceLabel = m.price || (tier === "free" ? "$0" : "Pro");
      const ctxTag = m.context_length
        ? `<span class="cap-tag">${Math.round(Number(m.context_length) / 1024)}k ctx</span>`
        : "";
      const capsHtml = (m.capabilities || [])
        .map((c) => `<span class="cap-tag">${escapeHtml(capDict[c] || c)}</span>`)
        .join("");

      card.innerHTML = `
        <div class="model-explorer-top">
          <span class="model-explorer-name">${escapeHtml(m.name || m.id)}</span>
          <span class="${pillClass}">${escapeHtml(priceLabel)}</span>
        </div>
        <div class="model-explorer-id">${escapeHtml(m.id)}</div>
        <div class="model-explorer-tags">${ctxTag}${capsHtml}</div>
      `;
      container.appendChild(card);
    });
  }

  async function loadProviderExplorerModels(provId = activeExplorerProvider) {
    const refreshBtn = $("prov-refresh-models-btn");
    const freeGrid = $("prov-free-models-grid");
    const paidGrid = $("prov-paid-models-grid");
    refreshBtn.disabled = true;
    freeGrid.innerHTML = `<span class="muted">${state.lang === "ar" ? "جارٍ جلب النماذج..." : "Loading models..."}</span>`;
    paidGrid.innerHTML = `<span class="muted">...</span>`;

    const params = new URLSearchParams({ provider: provId });
    const base = provId === "pollinations" ? "" : activeBaseUrl(provId);
    if (base) params.set("base_url", base);

    try {
      const resp = await fetch(`/api/providers/explorer?${params.toString()}`, {
        headers: buildAuthHeaders(provId),
      });
      const data = await resp.json();
      if (provId !== activeExplorerProvider) return;
      const freeList = Array.isArray(data.free_models) ? data.free_models : [];
      const paidList = Array.isArray(data.paid_models) ? data.paid_models : [];

      $("prov-free-count").textContent = String(freeList.length);
      $("prov-paid-count").textContent = String(paidList.length);

      renderExplorerModelCards(freeGrid, freeList, "free");
      renderExplorerModelCards(paidGrid, paidList, "paid");
    } catch (err) {
      freeGrid.innerHTML = `<div class="msg-error">${escapeHtml(err.message)}</div>`;
    } finally {
      refreshBtn.disabled = false;
    }
  }

  function renderProviderWalkthrough() {
    const g = getProviderGuide(activeExplorerProvider);
    const steps = state.lang === "ar" ? g.steps_ar : g.steps_en;
    if (activeWalkthroughStep >= steps.length) activeWalkthroughStep = 0;

    const stepper = $("prov-tour-stepper");
    stepper.innerHTML = "";
    steps.forEach((st, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `tour-step-pill ${idx === activeWalkthroughStep ? "active" : idx < activeWalkthroughStep ? "done" : ""}`;
      btn.innerHTML = `
        <span class="tour-step-num">${idx + 1}</span>
        <span>${escapeHtml(st.short)}</span>
      `;
      btn.addEventListener("click", () => {
        activeWalkthroughStep = idx;
        renderProviderWalkthrough();
      });
      stepper.appendChild(btn);
    });

    const cur = steps[activeWalkthroughStep];
    const linkHtml = cur.link
      ? `<div>
           <a href="${escapeHtml(cur.link)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm btn-with-ico">
             <span>${escapeHtml(cur.linkLabel || cur.link)}</span>
             ${svgIcon("external", "ico-xs")}
           </a>
         </div>`
      : "";

    $("prov-tour-step-body").innerHTML = `
      <h3>${escapeHtml(cur.title)}</h3>
      <p class="prov-tour-step-desc">${escapeHtml(cur.body)}</p>
      ${linkHtml}
      ${cur.tip ? `<div class="prov-tour-tip">${escapeHtml(cur.tip)}</div>` : ""}
    `;

    const isFinalStep = activeWalkthroughStep === steps.length - 1;
    const connectBox = $("prov-tour-connect-box");
    connectBox.classList.toggle("hidden", !isFinalStep);

    if (isFinalStep) {
      const cfg = getProviderConfig(g.id);
      const meta = g.id === "pollinations" ? { base_url: "", default_model: "zimage", key_placeholder: "sk_... (اختياري)" } : getProviderMeta(g.id);
      const needsUrl = g.id === "ollama" || g.id === "custom";
      $("prov-tour-url-fields").classList.toggle("hidden", !needsUrl);
      $("prov-tour-base-url").value = cfg.baseUrl || meta.base_url || "";
      $("prov-tour-custom-model").value = cfg.customModel || meta.default_model || "";

      const keyWrap = $("prov-tour-key-field-wrap");
      keyWrap.classList.toggle("hidden", g.id === "ollama");
      $("prov-tour-key-input").placeholder = meta.key_placeholder || "sk-...";
      $("prov-tour-key-input").value = g.id === "huggingface" ? state.hfKey || cfg.apiKey || "" : cfg.apiKey || "";
      $("prov-tour-verify-btn").textContent =
        g.id === "ollama"
          ? state.lang === "ar"
            ? "فحص وتفعيل Ollama"
            : "Verify Local Ollama"
          : g.id === "pollinations"
            ? state.lang === "ar"
              ? "حفظ المفتاح"
              : "Save Key"
            : state.lang === "ar"
              ? "تفعيل المفتاح"
              : "Activate Key";

      const connected = isExplorerProviderConnected(g.id);
      $("prov-tour-feedback").textContent = connected
        ? state.lang === "ar"
          ? `مزود ${g.name} متصل وجاهز للاستخدام حالياً.`
          : `${g.name} is connected and ready.`
        : "";
      $("prov-tour-feedback").style.color = "var(--success)";
      $("prov-tour-use-btn").classList.toggle("hidden", !(connected && g.chatCapable));
    } else {
      $("prov-tour-use-btn").classList.add("hidden");
    }

    $("prov-step-prev-btn").disabled = activeWalkthroughStep === 0;
    $("prov-step-next-btn").classList.toggle("hidden", isFinalStep);
  }

  function openProviderDetail(provId, initialTab = "models") {
    activeExplorerProvider = provId;
    activeWalkthroughStep = 0;
    $("prov-screen-directory").classList.add("hidden");
    $("prov-screen-detail").classList.remove("hidden");
    renderProviderDetailHeader();
    switchProviderDetailTab(initialTab);
    setModelsTierFilter("all");
    renderProviderWalkthrough();
    loadProviderExplorerModels(provId);
  }

  $("prov-back-btn").addEventListener("click", () => {
    $("prov-screen-detail").classList.add("hidden");
    $("prov-screen-directory").classList.remove("hidden");
    renderProvidersDirectory();
  });

  $("prov-tab-models").addEventListener("click", () => switchProviderDetailTab("models"));
  $("prov-tab-guide").addEventListener("click", () => switchProviderDetailTab("guide"));
  $("prov-filter-all").addEventListener("click", () => setModelsTierFilter("all"));
  $("prov-filter-free").addEventListener("click", () => setModelsTierFilter("free"));
  $("prov-filter-paid").addEventListener("click", () => setModelsTierFilter("paid"));
  $("prov-refresh-models-btn").addEventListener("click", () => loadProviderExplorerModels(activeExplorerProvider));

  $("prov-step-prev-btn").addEventListener("click", () => {
    if (activeWalkthroughStep > 0) {
      activeWalkthroughStep -= 1;
      renderProviderWalkthrough();
    }
  });
  $("prov-step-next-btn").addEventListener("click", () => {
    const steps = getProviderGuide(activeExplorerProvider).steps_ar;
    if (activeWalkthroughStep < steps.length - 1) {
      activeWalkthroughStep += 1;
      renderProviderWalkthrough();
    }
  });

  $("prov-tour-verify-btn").addEventListener("click", async () => {
    const provId = activeExplorerProvider;
    const g = getProviderGuide(provId);
    const keyVal = $("prov-tour-key-input").value.trim();
    const baseVal = $("prov-tour-base-url").value.trim();
    const modelVal = $("prov-tour-custom-model").value.trim();
    const fb = $("prov-tour-feedback");

    if (provId === "pollinations") {
      const cfg = getProviderConfig("pollinations");
      cfg.apiKey = keyVal;
      persistState();
      populateMediaProviderDropdowns(true);
      renderProviderDetailHeader();
      fb.textContent = keyVal
        ? state.lang === "ar"
          ? "تم حفظ مفتاح Pollinations لصفحتي الصور والفيديو!"
          : "Saved Pollinations key for Images & Video!"
        : state.lang === "ar"
          ? "تم التعيين على الوضع المجاني بدون مفتاح للصور."
          : "Set to keyless free mode for Images.";
      fb.style.color = "var(--success)";
      return;
    }

    const ok = await verifyProviderCredentials(provId, keyVal, baseVal, modelVal, fb);
    if (ok) {
      if (provId === "huggingface" && keyVal) state.hfKey = keyVal;
      persistState();
      populateMediaProviderDropdowns(true);
      renderProviderDetailHeader();
      renderProvidersDirectory();
      $("prov-tour-use-btn").classList.toggle("hidden", !g.chatCapable);
      loadProviderExplorerModels(provId);
    }
  });

  $("prov-tour-use-btn").addEventListener("click", () => {
    const g = getProviderGuide(activeExplorerProvider);
    if (!g.chatCapable) return switchView("images");
    state.activeProvider = g.id;
    providerSelect.value = g.id;
    persistState();
    updateStatusUI();
    loadModels();
    syncMediaProvidersWithActive();
    switchView("chat");
  });

  // Main View Switcher (8 Distinct Views: chat, providers, skills, workflows, plugins, images, video, activity)
  function switchView(viewName) {
    document.querySelectorAll(".nav-item").forEach((b) => b.classList.toggle("active", b.dataset.view === viewName));
    ["chat", "providers", "skills", "workflows", "plugins", "images", "video", "activity"].forEach((v) => {
      $(`view-${v}`)?.classList.toggle("active", v === viewName);
    });
    if (viewName === "providers") {
      $("prov-screen-detail").classList.add("hidden");
      $("prov-screen-directory").classList.remove("hidden");
      renderProvidersDirectory();
    }
    if (isMobileDrawerViewport()) setSidebarCollapsed(true);
  }

  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  // =========================================================================
  // SEQUENTIAL 2-SCREEN ONBOARDING (ONE CLEAN SCREEN AT A TIME!)
  // =========================================================================
  function setOnboardingScreen(screenNum) {
    state.onboardingScreen = screenNum;
    $("onboard-screen-1").classList.toggle("hidden", screenNum !== 1);
    $("onboard-screen-2").classList.toggle("hidden", screenNum !== 2);
    $("onboard-next-btn").classList.toggle("hidden", screenNum !== 1);
    $("finish-tour-btn").classList.toggle("hidden", screenNum !== 2);
    $("tour-step-indicator").textContent =
      state.lang === "ar" ? `الخطوة ${screenNum} من 2` : `Step ${screenNum} of 2`;
  }

  async function verifyProviderCredentials(provId, apiKey, baseUrl, customModel, feedbackEl) {
    const meta = getProviderMeta(provId);
    if (meta.requires_key && !apiKey) {
      feedbackEl.textContent = state.lang === "ar" ? "يرجى لصق المفتاح أولاً." : "Please paste your API key first.";
      feedbackEl.style.color = "var(--warning)";
      return false;
    }
    feedbackEl.textContent = state.lang === "ar" ? "جارٍ فحص المفتاح..." : "Checking key...";
    feedbackEl.style.color = "var(--muted)";

    const headers = { "Content-Type": "application/json" };
    if (apiKey) headers["X-API-Key"] = apiKey;

    try {
      const resp = await fetch("/api/verify-key", {
        method: "POST",
        headers,
        body: JSON.stringify({
          provider: provId,
          base_url: baseUrl || meta.base_url || null,
          model: customModel || meta.default_model || null,
        }),
      });
      const data = await resp.json();
      if (resp.ok && data.valid) {
        const cfg = getProviderConfig(provId);
        cfg.apiKey = apiKey;
        if (baseUrl) cfg.baseUrl = baseUrl;
        if (customModel) cfg.customModel = customModel;
        state.activeProvider = provId;
        providerSelect.value = provId;
        persistState(false, true);
        updateStatusUI();
        loadModels();
        feedbackEl.textContent =
          state.lang === "ar" ? "تم التفعيل بنجاح! يمكنك الإغلاق والبدء بالمحادثة." : "Activated! You can now start chatting.";
        feedbackEl.style.color = "var(--success)";
        return true;
      }
      feedbackEl.textContent =
        state.lang === "ar" ? "المفتاح غير صحيح، تأكد من نسخه بالكامل." : data.detail || "Invalid key.";
      feedbackEl.style.color = "var(--danger)";
      return false;
    } catch (err) {
      feedbackEl.textContent = err.message;
      feedbackEl.style.color = "var(--danger)";
      return false;
    }
  }

  function renderCleanOnboarding() {
    const grid = $("wizard-featured-grid");
    const moreSelect = $("wizard-more-select");
    grid.innerHTML = "";
    moreSelect.innerHTML = `<option value="">${state.lang === "ar" ? "اختر من القائمة..." : "Select..."}</option>`;

    FEATURED_PROVIDER_IDS.forEach((id) => {
      const p = getProviderMeta(id);
      const ready = isProviderReady(id);
      const card = document.createElement("button");
      card.type = "button";
      card.className = `prov-card ${state.wizardProvider === id ? "selected" : ""}`;
      const sub = state.lang === "ar" ? p.sub_ar : p.sub_en;
      const badge = ready ? (state.lang === "ar" ? "متصل" : "Ready") : state.lang === "ar" ? p.badge_ar : p.badge;

      card.innerHTML = `
        <div class="prov-card-top">
          <strong>${escapeHtml(p.name)}</strong>
          <span class="${ready ? "zero-pill" : "micro-pill"}">${escapeHtml(badge)}</span>
        </div>
        <small>${escapeHtml(sub)}</small>
      `;
      card.addEventListener("click", () => {
        state.wizardProvider = id;
        renderCleanOnboarding();
        setOnboardingScreen(2);
      });
      grid.appendChild(card);
    });

    Object.values(DEFAULT_PROVIDERS).forEach((p) => {
      if (!FEATURED_PROVIDER_IDS.includes(p.id)) {
        const opt = document.createElement("option");
        opt.value = p.id;
        opt.textContent = `${p.name} — ${state.lang === "ar" ? p.sub_ar : p.sub_en}`;
        if (state.wizardProvider === p.id) opt.selected = true;
        moreSelect.appendChild(opt);
      }
    });

    const p = getProviderMeta(state.wizardProvider);
    const cfg = getProviderConfig(p.id);

    $("wiz-provider-heading").textContent = state.lang === "ar" ? `ربط ${p.name}` : `Connect ${p.name}`;

    const steps = state.lang === "ar" && p.onboarding_steps_ar ? p.onboarding_steps_ar : p.onboarding_steps;
    $("wiz-steps-list").innerHTML = (steps || []).map((s) => `<li><span>${escapeHtml(s)}</span></li>`).join("");

    const linkBtn = $("wiz-get-key-link");
    if (p.key_url) {
      linkBtn.href = p.key_url;
      linkBtn.classList.remove("hidden");
    } else {
      linkBtn.classList.add("hidden");
    }

    const needsUrl = p.id === "custom" || p.id === "ollama";
    $("wiz-custom-url-wrap").classList.toggle("hidden", !needsUrl);
    $("wiz-base-url-input").value = cfg.baseUrl || p.base_url || "";
    $("wiz-custom-model-input").value = cfg.customModel || p.default_model || "";

    $("tour-api-key-input").placeholder = p.key_placeholder || "";
    $("tour-api-key-input").value = cfg.apiKey || "";
    $("tour-verify-status").textContent = isProviderReady(p.id)
      ? state.lang === "ar"
        ? `مفتاح ${p.name} مفعّل وجاهز حالياً.`
        : `${p.name} is active and ready.`
      : "";
    $("tour-verify-status").style.color = "var(--success)";
  }

  $("wizard-more-select").addEventListener("change", (e) => {
    if (e.target.value) {
      state.wizardProvider = e.target.value;
      renderCleanOnboarding();
      setOnboardingScreen(2);
    }
  });

  $("onboard-next-btn").addEventListener("click", () => setOnboardingScreen(2));
  $("onboard-back-btn").addEventListener("click", () => setOnboardingScreen(1));

  function openOnboardingWizard(provId = state.activeProvider, startScreen = 1) {
    state.wizardProvider = provId || state.activeProvider;
    renderCleanOnboarding();
    setOnboardingScreen(startScreen);
    tourModal.classList.remove("hidden");
  }

  $("open-tour-btn").addEventListener("click", () => openOnboardingWizard(state.activeProvider, 1));
  welcomeSetupBtn.addEventListener("click", () => openOnboardingWizard(state.activeProvider, 1));
  $("close-tour-btn").addEventListener("click", () => tourModal.classList.add("hidden"));

  $("tour-verify-btn").addEventListener("click", async () => {
    const ok = await verifyProviderCredentials(
      state.wizardProvider,
      $("tour-api-key-input").value.trim(),
      $("wiz-base-url-input").value.trim(),
      $("wiz-custom-model-input").value.trim(),
      $("tour-verify-status")
    );
    if (ok) renderCleanOnboarding();
  });

  $("finish-tour-btn").addEventListener("click", () => {
    const typedKey = $("tour-api-key-input").value.trim();
    if (typedKey) {
      const cfg = getProviderConfig(state.wizardProvider);
      cfg.apiKey = typedKey;
      state.activeProvider = state.wizardProvider;
      providerSelect.value = state.activeProvider;
    }
    localStorage.setItem("ephora_onboarded", "true");
    persistState();
    updateStatusUI();
    loadModels();
    tourModal.classList.add("hidden");
  });

  document.querySelectorAll(".cap-card").forEach((card) => {
    card.addEventListener("click", () => {
      if (card.dataset.action === "open-onboarding") return openOnboardingWizard(state.activeProvider, 1);
      if (card.dataset.action === "open-providers-hub") return switchView("providers");
      if (card.dataset.action === "open-images") return switchView("images");
      if (card.dataset.action === "open-ai-skill-creator") {
        switchView("skills");
        switchSkillsSubScreen("create");
        return;
      }
      const p = card.dataset.prompt || "";
      if (p) handleUserSubmit(p);
    });
  });

  // Settings Modal
  function switchSettingsTab(tabId) {
    document.querySelectorAll(".settings-tab").forEach((b) => b.classList.toggle("active", b.dataset.setTab === tabId));
    document.querySelectorAll(".settings-pane").forEach((p) => {
      const active = p.dataset.setPane === tabId;
      p.classList.toggle("hidden", !active);
      p.classList.toggle("active", active);
    });
  }

  document.querySelectorAll(".settings-tab").forEach((btn) => {
    btn.addEventListener("click", () => switchSettingsTab(btn.dataset.setTab));
  });

  function renderSettingsProviderEditor(provId) {
    const p = getProviderMeta(provId);
    const cfg = getProviderConfig(provId);
    $("settings-provider-select").value = provId;
    $("set-prov-title").textContent = p.name;
    $("set-prov-url-hint").textContent = cfg.baseUrl || p.base_url || "Custom Endpoint";

    const getKeyLink = $("set-prov-get-key");
    if (p.key_url) {
      getKeyLink.href = p.key_url;
      getKeyLink.classList.remove("hidden");
    } else {
      getKeyLink.classList.add("hidden");
    }

    const showUrlField = provId === "custom" || provId === "ollama";
    $("set-custom-fields").classList.toggle("hidden", !showUrlField);
    $("set-base-url-input").value = cfg.baseUrl || p.base_url || "";
    $("api-key-input").placeholder = p.key_placeholder || "";
    $("api-key-input").value = cfg.apiKey || "";
    $("custom-model-input").value = cfg.customModel || "";
    $("settings-verify-msg").textContent = "";

    const chipsContainer = $("provider-status-chips");
    chipsContainer.innerHTML = "";
    Object.values(DEFAULT_PROVIDERS).forEach((item) => {
      const ready = isProviderReady(item.id);
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = `prov-status-chip ${ready ? "ready" : ""}`;
      chip.innerHTML = `<span>${escapeHtml(item.name)}</span> ${ready ? svgIcon("check", "ico-xs") : ""}`;
      chip.addEventListener("click", () => renderSettingsProviderEditor(item.id));
      chipsContainer.appendChild(chip);
    });
  }

  $("settings-provider-select").addEventListener("change", (e) => renderSettingsProviderEditor(e.target.value));

  function openSettingsModal(initialTab = "providers") {
    populateProviderDropdowns();
    switchSettingsTab(initialTab);
    renderSettingsProviderEditor(state.activeProvider);
    $("storage-mode-select").value = state.storageMode;
    updateVaultSettingsCardUI();
    $("mgmt-key-input").value = state.mgmtKey;
    $("hf-key-input").value = state.hfKey;
    $("system-prompt-input").value = state.systemPrompt;
    $("temp-input").value = String(state.temperature);
    $("temp-val").textContent = String(state.temperature);
    settingsModal.classList.remove("hidden");
  }

  // Consolidated Topbar Options & Settings Dropdown
  const topbarMenuBtn = $("topbar-menu-btn");
  const topbarDropdown = $("topbar-dropdown");

  function closeTopbarDropdown() {
    topbarDropdown.classList.add("hidden");
    topbarMenuBtn.classList.remove("open");
    topbarMenuBtn.setAttribute("aria-expanded", "false");
  }

  topbarMenuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const willOpen = topbarDropdown.classList.contains("hidden");
    topbarDropdown.classList.toggle("hidden", !willOpen);
    topbarMenuBtn.classList.toggle("open", willOpen);
    topbarMenuBtn.setAttribute("aria-expanded", String(willOpen));
  });

  document.addEventListener("click", (e) => {
    if (!topbarDropdown.classList.contains("hidden") && !e.target.closest(".topbar-menu-wrap")) {
      closeTopbarDropdown();
    }
  });

  $("settings-btn").addEventListener("click", () => openSettingsModal("providers"));
  $("topbar-settings-btn").addEventListener("click", () => {
    closeTopbarDropdown();
    openSettingsModal("providers");
  });
  keyBadge.addEventListener("click", () => {
    closeTopbarDropdown();
    if (isProviderReady(state.activeProvider)) openSettingsModal("providers");
    else openOnboardingWizard(state.activeProvider, 1);
  });
  $("close-settings-btn").addEventListener("click", () => settingsModal.classList.add("hidden"));
  $("open-wizard-from-settings").addEventListener("click", () => {
    settingsModal.classList.add("hidden");
    openOnboardingWizard($("settings-provider-select").value, 2);
  });

  $("temp-input").addEventListener("input", (e) => ($("temp-val").textContent = e.target.value));

  $("verify-key-btn").addEventListener("click", async () => {
    const selProv = $("settings-provider-select").value;
    const ok = await verifyProviderCredentials(
      selProv,
      $("api-key-input").value.trim(),
      $("set-base-url-input").value.trim(),
      $("custom-model-input").value.trim(),
      $("settings-verify-msg")
    );
    if (ok) renderSettingsProviderEditor(selProv);
  });

  $("save-settings-btn").addEventListener("click", () => {
    const selProv = $("settings-provider-select").value;
    const cfg = getProviderConfig(selProv);
    cfg.apiKey = $("api-key-input").value.trim();
    if (selProv === "custom" || selProv === "ollama") cfg.baseUrl = $("set-base-url-input").value.trim();
    cfg.customModel = $("custom-model-input").value.trim();

    state.activeProvider = selProv;
    providerSelect.value = selProv;
    state.storageMode = $("storage-mode-select").value;
    state.mgmtKey = $("mgmt-key-input").value.trim();
    state.hfKey = $("hf-key-input").value.trim();
    state.systemPrompt = $("system-prompt-input").value;
    state.temperature = parseFloat($("temp-input").value);

    if (state.storageMode === "memory") {
      Object.keys(localStorage).forEach((k) => {
        if (k.startsWith("ephora_")) localStorage.removeItem(k);
      });
    }
    persistState(false, true);
    updateStatusUI();
    loadModels();
    settingsModal.classList.add("hidden");
  });

  $("vault-sync-now-btn").addEventListener("click", async () => {
    const btn = $("vault-sync-now-btn");
    btn.disabled = true;
    await syncStateToLocalVault(true);
    btn.disabled = false;
  });

  $("vault-reveal-btn").addEventListener("click", async () => {
    try {
      if (window.pywebview?.api?.reveal_vault) {
        await window.pywebview.api.reveal_vault();
      } else {
        await fetch("/api/desktop/reveal-vault", { method: "POST" });
      }
    } catch (_) {}
  });

  $("vault-copy-path-btn").addEventListener("click", () => {
    navigator.clipboard?.writeText(state.vaultPath || "~/.ephora/session_vault.json");
    const span = $("vault-copy-path-btn").querySelector("span");
    if (span) {
      const orig = span.textContent;
      span.textContent = state.lang === "ar" ? "تم النسخ" : "Copied";
      setTimeout(() => (span.textContent = orig), 1300);
    }
  });

  $("wipe-data-btn").addEventListener("click", wipeAllLocalData);
  $("modal-wipe-btn").addEventListener("click", wipeAllLocalData);

  $("backup-export-btn").addEventListener("click", () => {
    const payload = {
      app: "Ephora",
      version: "3.0.0",
      exportedAt: new Date().toISOString(),
      activeProvider: state.activeProvider,
      providerConfigs: state.providerConfigs,
      mgmtKey: state.mgmtKey,
      hfKey: state.hfKey,
      threads: state.threads,
      plugins: state.plugins,
      skills: state.skills,
      workflows: state.workflows,
      telemetry: state.telemetry,
      persona: state.persona,
      systemPrompt: state.systemPrompt,
    };
    downloadTextFile(`ephora-backup-${Date.now()}.json`, JSON.stringify(payload, null, 2));
  });

  $("backup-import-btn").addEventListener("click", () => $("backup-file-input").click());
  $("backup-file-input").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed.providerConfigs && typeof parsed.providerConfigs === "object") {
          state.providerConfigs = { ...state.providerConfigs, ...parsed.providerConfigs };
        }
        if (parsed.activeProvider && DEFAULT_PROVIDERS[parsed.activeProvider]) {
          state.activeProvider = parsed.activeProvider;
        }
        if (typeof parsed.mgmtKey === "string" && parsed.mgmtKey) state.mgmtKey = parsed.mgmtKey;
        if (typeof parsed.hfKey === "string" && parsed.hfKey) state.hfKey = parsed.hfKey;
        if (Array.isArray(parsed.threads)) state.threads = parsed.threads;
        if (Array.isArray(parsed.plugins)) state.plugins = hydrateBuiltInTools(parsed.plugins);
        if (Array.isArray(parsed.skills)) state.skills = parsed.skills;
        if (Array.isArray(parsed.workflows)) state.workflows = parsed.workflows;
        state.activeThreadId = state.threads[0]?.id || null;
        persistState();
        renderThreadList();
        renderActiveThread();
        applyThemeAndLanguage();
        settingsModal.classList.add("hidden");
      } catch (_) {
        window.alert(state.lang === "ar" ? "ملف النسخة الاحتياطية غير صالح." : "Invalid backup file.");
      }
    };
    reader.readAsText(file);
  });

  // Command Palette
  function getCommandItems() {
    const dict = I18N[state.lang] || I18N.en;
    const items = [
      { label: dict.newChat, hint: "⌘N", run: () => createNewThread() },
      { label: dict.workspaceFilesBtn, hint: "⌘⇧F", run: () => openWorkspaceFilesModal() },
      { label: dict.companionModeBtn, hint: "⌘.", run: () => setCompanionMode(!state.companionMode) },
      { label: dict.navChat, hint: "", run: () => switchView("chat") },
      { label: dict.navProviders, hint: "Guide", run: () => switchView("providers") },
      { label: dict.skillsTabCreate, hint: "AI", run: () => { switchView("skills"); switchSkillsSubScreen("create"); } },
      { label: dict.navSkills, hint: "", run: () => { switchView("skills"); switchSkillsSubScreen("list"); } },
      { label: dict.navWorkflows, hint: "", run: () => switchView("workflows") },
      { label: dict.navPlugins, hint: "", run: () => switchView("plugins") },
      { label: dict.navImages, hint: "", run: () => switchView("images") },
      { label: dict.navVideo, hint: "", run: () => switchView("video") },
      { label: dict.navActivity, hint: "", run: () => switchView("activity") },
      { label: dict.freeMemoryBtn, hint: "", run: () => freeUpMemoryAndSummarize(false) },
      { label: dict.interactiveGuide, hint: "", run: () => openOnboardingWizard(state.activeProvider, 1) },
      { label: dict.settings, hint: "", run: () => openSettingsModal("providers") },
    ];
    Object.values(DEFAULT_PROVIDERS).forEach((p) => {
      items.push({
        label: `${p.name}`,
        hint: isProviderReady(p.id) ? (state.lang === "ar" ? "متصل" : "Ready") : "",
        run: () => {
          state.activeProvider = p.id;
          providerSelect.value = p.id;
          persistState();
          updateStatusUI();
          loadModels();
        },
      });
    });
    return items;
  }

  function openCommandPalette() {
    cmdSearchInput.value = "";
    renderCommandResults("");
    cmdModal.classList.remove("hidden");
    cmdSearchInput.focus();
  }

  function renderCommandResults(q) {
    const term = q.trim().toLowerCase();
    const matches = getCommandItems().filter(
      (c) => !term || c.label.toLowerCase().includes(term) || c.hint.toLowerCase().includes(term)
    );
    cmdResults.innerHTML = "";
    matches.forEach((cmd) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cmd-item";
      btn.innerHTML = `<span>${escapeHtml(cmd.label)}</span><small>${escapeHtml(cmd.hint)}</small>`;
      btn.addEventListener("click", () => {
        cmdModal.classList.add("hidden");
        cmd.run();
      });
      cmdResults.appendChild(btn);
    });
  }

  cmdPaletteBtn.addEventListener("click", openCommandPalette);
  cmdSearchInput.addEventListener("input", () => renderCommandResults(cmdSearchInput.value));
  cmdModal.addEventListener("click", (e) => {
    if (e.target === cmdModal) cmdModal.classList.add("hidden");
  });

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openCommandPalette();
    } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "n") {
      e.preventDefault();
      createNewThread();
    } else if ((e.metaKey || e.ctrlKey) && e.key === ".") {
      e.preventDefault();
      setCompanionMode(!state.companionMode);
    } else if ((e.metaKey || e.ctrlKey) && e.key === ",") {
      e.preventDefault();
      openSettingsModal("privacy");
    } else if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === "f") {
      e.preventDefault();
      openWorkspaceFilesModal();
    } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "i") {
      e.preventDefault();
      setInspectorCollapsed(!sideInspector.classList.contains("collapsed"));
    } else if (e.key === "Escape") {
      cmdModal.classList.add("hidden");
      tourModal.classList.add("hidden");
      settingsModal.classList.add("hidden");
      wsModal.classList.add("hidden");
      slashMenu.classList.add("hidden");
      closeTopbarDropdown();
    }
  });

  function toggleTheme() {
    state.theme = state.theme === "dark" ? "light" : "dark";
    persistState();
    applyThemeAndLanguage();
  }

  function toggleLanguage() {
    state.lang = state.lang === "en" ? "ar" : "en";
    persistState();
    applyThemeAndLanguage();
    renderThreadList();
    renderActiveThread();
  }

  themeToggleBtn.addEventListener("click", toggleTheme);
  langToggleBtn.addEventListener("click", toggleLanguage);

  personaSelect.value = state.persona;
  personaSelect.addEventListener("change", () => {
    state.persona = personaSelect.value;
    persistState();
  });

  newChatBtn.addEventListener("click", () => createNewThread());
  threadSearch.addEventListener("input", renderThreadList);
  refreshModelsBtn.addEventListener("click", loadModels);

  chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = chatInput.value;
    chatInput.value = "";
    slashMenu.classList.add("hidden");
    handleUserSubmit(val);
  });

  chatInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      chatForm.requestSubmit();
    }
  });

  stopBtn.addEventListener("click", () => {
    if (abortController) abortController.abort();
  });

  // Boot Workspace: Always keep Memory & Preview side panel closed initially, and mobile drawer tucked on <= 960px
  sideInspector.classList.add("collapsed");
  toggleInspectorBtn.classList.remove("active-chip");
  if (isMobileDrawerViewport()) {
    sidebar.classList.add("collapsed");
  } else {
    sidebar.classList.remove("collapsed");
  }
  syncDrawerState();
  renderDraftWorkflowSteps();

  if (!state.threads.length) {
    createNewThread(false);
  } else {
    state.activeThreadId = state.threads[0].id;
  }

  populateProviderDropdowns();
  applyThemeAndLanguage();
  renderThreadList();
  renderActiveThread();
  updateLocalTelemetryUI();
  fetchProvidersCatalog().then(async () => {
    await hydrateFromLocalVaultOnBoot();
    loadModels();
    populateMediaProviderDropdowns(false);
    loadMediaModels("image");
    loadMediaModels("video");
    if (!isProviderReady(state.activeProvider) && !localStorage.getItem("ephora_onboarded")) {
      openOnboardingWizard("openrouter", 1);
    }
  });
})();
