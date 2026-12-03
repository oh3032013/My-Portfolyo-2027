import type { Project } from "@/types";

export const projects: Project[] = [
  {
    id: "prj_sanad",
    slug: "sanad-ai",
    category: "ai",
    featured: true,
    order: 1,
    year: 2026,
    techStack: ["Next.js", "TypeScript", "pgvector", "Supabase", "OpenAI"],
    videoUrl: null,
    liveUrl: "https://example.com/sanad",
    repoUrl: null,
    art: { theme: "clay", pattern: "orbit", glyph: "س" },
    translations: {
      en: {
        title: "Sanad",
        summary:
          "An Arabic-first research assistant that turns scattered notes into cited answers.",
        role: "Product design & full-stack development",
        client: "Independent product",
        description: [
          "Sanad started with a simple frustration: the best answers were buried in PDFs, voice notes, and half-finished Notion pages. It is an Arabic-first research assistant that ingests a personal library and answers questions with citations you can actually check.",
          "The product pairs a Next.js interface with a retrieval pipeline built on pgvector. I designed the ingestion flow, the citation UI, and the evaluation harness that keeps answers grounded. It now handles thousands of documents without losing the thread.",
        ],
      },
      ar: {
        title: "سند",
        summary:
          "مساعد بحث عربي أولًا يحوّل ملاحظاتك المتناثرة إلى إجابات موثّقة بمصادر.",
        role: "تصميم المنتج والتطوير الكامل",
        client: "منتج مستقل",
        description: [
          "بدأ «سند» من إحباط بسيط: أفضل الإجابات كانت مدفونة في ملفات PDF وتسجيلات صوتية وصفحات Notion غير مكتملة. هو مساعد بحث عربي أولًا يقرأ مكتبتك الشخصية ويجيب على أسئلتك مع مصادر تقدر تتحقق منها فعليًا.",
          "يجمع المنتج واجهة Next.js مع خط استرجاع مبني على pgvector. صممت تدفق إدخال المستندات، وواجهة الاقتباسات، ونظام التقييم الذي يحافظ على ارتباط الإجابات بالمصادر. يتعامل الآن مع آلاف المستندات دون أن يفقد السياق.",
        ],
      },
    },
  },
  {
    id: "prj_rift",
    slug: "rift-runner",
    category: "games",
    featured: true,
    order: 2,
    year: 2025,
    techStack: ["Unity", "C#", "FMOD", "Blender"],
    videoUrl: null,
    liveUrl: "https://example.com/rift-runner",
    repoUrl: null,
    art: { theme: "ink", pattern: "stripes", glyph: "↯" },
    translations: {
      en: {
        title: "Rift Runner",
        summary:
          "A fast, replayable parkour game built around the perfect forty-second run.",
        role: "Game design, programming, art direction",
        client: "Independent game",
        description: [
          "Rift Runner is a compact parkour game about momentum, risk, and the perfect restart. The whole loop is built around a 40-second run: learn the route, shave a second, immediately go again.",
          "I built the movement controller, level tools, and the ghost-replay system in Unity. The visual language uses flat colour blocks and a single accent so players can read the route at speed. A playtest build has been downloaded more than 12,000 times.",
        ],
      },
      ar: {
        title: "ريفت رانر",
        summary:
          "لعبة باركور سريعة قابلة لإعادة اللعب، مبنية حول جولة الأربعين ثانية المثالية.",
        role: "تصميم اللعبة، البرمجة، والإخراج الفني",
        client: "لعبة مستقلة",
        description: [
          "«ريفت رانر» لعبة باركور مكثفة عن الاندفاع والمخاطرة وإعادة المحاولة المثالية. الحلقة كلها مبنية حول جولة مدتها 40 ثانية: تعلّم المسار، اقتل ثانية، وابدأ فورًا من جديد.",
          "بنيت متحكم الحركة، وأدوات بناء المراحل، ونظام إعادة الشبح في Unity. تعتمد اللغة البصرية على كتل لونية مسطحة ولون مميز واحد حتى يقرأ اللاعب المسار بسرعة. تم تنزيل نسخة الاختبار أكثر من 12,000 مرة.",
        ],
      },
    },
  },
  {
    id: "prj_mizan",
    slug: "mizan",
    category: "apps",
    featured: true,
    order: 3,
    year: 2025,
    techStack: ["React Native", "Expo", "Supabase", "Reanimated"],
    videoUrl: null,
    liveUrl: "https://example.com/mizan",
    repoUrl: null,
    art: { theme: "sky", pattern: "blocks", glyph: "M" },
    translations: {
      en: {
        title: "Mizan",
        summary:
          "A calm budgeting app for freelancers with deliberately irregular income.",
        role: "Product design & mobile development",
        client: "Mizan Labs",
        description: [
          "Freelance income is lumpy. Mizan is a budgeting app that plans around irregular months instead of pretending every month looks the same. You tell it what is coming, and it shows the number you can safely spend this week.",
          "Built with React Native and Expo, Mizan syncs through Supabase and works offline-first. I handled the product design, the data model, and the App Store release. The beta retained 41% of weekly users after three months.",
        ],
      },
      ar: {
        title: "ميزان",
        summary:
          "تطبيق ميزانية هادئ للمستقلين اللي دخلهم بيجي بشكل غير منتظم.",
        role: "تصميم المنتج وتطوير الموبايل",
        client: "Mizan Labs",
        description: [
          "دخل المستقلين متقلب. «ميزان» تطبيق ميزانية يخطط حول الشهور غير المنتظمة بدل ما يتظاهر إن كل شهر شبه اللي قبله. تقوله إيه اللي جاي، وهو يوريك الرقم اللي تقدر تصرفه بأمان الأسبوع ده.",
          "مبني بـ React Native وExpo، وبيزامن عبر Supabase وبيشتغل أوفلاين أولًا. توليت تصميم المنتج، ونموذج البيانات، وإطلاق التطبيق على App Store. حافظت النسخة التجريبية على 41% من المستخدمين الأسبوعيين بعد ثلاثة شهور.",
        ],
      },
    },
  },
  {
    id: "prj_atlas",
    slug: "atlas-studios",
    category: "web",
    featured: true,
    order: 4,
    year: 2024,
    techStack: ["Next.js", "Postgres", "Mapbox", "Tailwind CSS"],
    videoUrl: null,
    liveUrl: "https://example.com/atlas",
    repoUrl: null,
    art: { theme: "moss", pattern: "grid", glyph: "◎" },
    translations: {
      en: {
        title: "Atlas",
        summary:
          "A multilingual directory and map for independent design studios.",
        role: "Design & full-stack development",
        client: "Atlas Collective",
        description: [
          "Atlas is a multilingual directory for independent design studios. It began as a spreadsheet shared between friends and became a searchable map with editorial profiles, availability signals, and a submissions flow.",
          "The site runs on Next.js with Postgres and Mapbox. I built the locale-aware search, the moderation tools, and the performance budget: every page ships under 90KB of JavaScript and renders in under a second on a mid-range phone.",
        ],
      },
      ar: {
        title: "أطلس",
        summary:
          "دليل وخريطة متعددة اللغات لاستوديوهات التصميم المستقلة.",
        role: "التصميم والتطوير الكامل",
        client: "Atlas Collective",
        description: [
          "«أطلس» دليل متعدد اللغات لاستوديوهات التصميم المستقلة. بدأ كجدول بيانات يتشاركه الأصدقاء، وتحوّل لخريطة قابلة للبحث مع ملفات تحريرية وإشارات توفر ونموذج لتقديم الاستوديوهات.",
          "الموقع يعمل على Next.js مع Postgres وMapbox. بنيت البحث الواعي باللغات، وأدوات الإشراف، وميزانية الأداء: كل صفحة تشحن أقل من 90 كيلوبايت جافاسكريبت وتُعرض في أقل من ثانية على هاتف متوسط.",
        ],
      },
    },
  },
  {
    id: "prj_relay",
    slug: "relay-ops",
    category: "automation",
    featured: false,
    order: 5,
    year: 2024,
    techStack: ["n8n", "TypeScript", "Airtable", "Postgres"],
    videoUrl: null,
    liveUrl: null,
    repoUrl: null,
    art: { theme: "sun", pattern: "wave", glyph: "⇄" },
    translations: {
      en: {
        title: "Relay",
        summary:
          "An ops layer that connects enquiries, CRM, and invoicing without per-task fees.",
        role: "Automation architecture",
        client: "Northline Studio",
        description: [
          "Relay is the plumbing behind a small agency's operations. Enquiries arrive from five places, get scored, enriched, and routed to the right person before anyone opens their inbox.",
          "Instead of paying per-task fees, the team runs a self-hosted n8n instance with typed TypeScript steps and a small admin panel. The system saves roughly 18 hours of admin work every month and has not dropped an enquiry yet.",
        ],
      },
      ar: {
        title: "ريلاي",
        summary:
          "طبقة تشغيل تربط الاستفسارات وإدارة العملاء والفواتير من غير رسوم لكل مهمة.",
        role: "هندسة الأتمتة",
        client: "Northline Studio",
        description: [
          "«ريلاي» هو السباكة اللي تشغّل عمليات وكالة صغيرة. الاستفسارات بتوصل من خمس أماكن، بتتقيّم وبتتغنى وبتتوجه للشخص المناسب قبل ما حد يفتح بريده أصلًا.",
          "بدل ما يدفعوا رسوم لكل مهمة، الفريق بيشغّل نسخة n8n مستضافة ذاتيًا مع خطوات TypeScript مصنّفة ولوحة إدارة صغيرة. النظام بيوفر حوالي 18 ساعة عمل إداري كل شهر، ومن غير ما يضيع استفسار واحد.",
        ],
      },
    },
  },
  {
    id: "prj_cutroom",
    slug: "cutroom",
    category: "video",
    featured: false,
    order: 6,
    year: 2023,
    techStack: ["After Effects", "Premiere Pro", "Figma"],
    videoUrl: null,
    liveUrl: "https://example.com/cutroom",
    repoUrl: null,
    art: { theme: "rose", pattern: "type", glyph: "▶" },
    translations: {
      en: {
        title: "Cutroom",
        summary:
          "A modular motion system that lets a weekly tech show ship in an afternoon.",
        role: "Motion design & edit pipeline",
        client: "Signal Weekly",
        description: [
          "Cutroom is a motion and editing system for a weekly technology show. The show needed a recognisable visual voice without a two-day edit for every episode.",
          "I designed a modular title package, lower-third system, and reusable After Effects templates, then documented the handoff so the team could ship an episode in a single afternoon. The package has run for more than 60 episodes.",
        ],
      },
      ar: {
        title: "كتروم",
        summary:
          "نظام موشن معياري يخلّي برنامج تقني أسبوعي يخلص حلقة في عصر واحد.",
        role: "تصميم الموشن وخط الإنتاج",
        client: "Signal Weekly",
        description: [
          "«كتروم» نظام موشن ومونتاج لبرنامج تقني أسبوعي. البرنامج كان محتاج صوت بصري مميز من غير يومين مونتاج لكل حلقة.",
          "صممت حزمة افتتاحية معيارية، ونظام الأسماء السفلية، وقوالب After Effects قابلة لإعادة الاستخدام، وبعدها وثّقت التسليم عشان الفريق يطلع حلقة في عصر واحد. الحزمة اشتغلت لأكتر من 60 حلقة.",
        ],
      },
    },
  },
  {
    id: "prj_nomad",
    slug: "nomad-os",
    category: "web",
    featured: false,
    order: 7,
    year: 2024,
    techStack: ["React", "tRPC", "Postgres", "Tailwind CSS"],
    videoUrl: null,
    liveUrl: null,
    repoUrl: null,
    art: { theme: "ink", pattern: "grid", glyph: "N" },
    translations: {
      en: {
        title: "Nomad OS",
        summary:
          "A quiet dashboard that turns a messy freelance pipeline into one clear week.",
        role: "Product design & engineering",
        client: "Internal tool",
        description: [
          "Nomad OS is a quiet dashboard for freelancers who manage too many small threads. It pulls proposals, invoices, and deadlines into one weekly view, then hides everything that can wait.",
          "The front end is React with a tRPC API over Postgres. I focused on keyboard-first navigation and a strict information hierarchy: one primary action per screen, no notification badges, no fake urgency.",
        ],
      },
      ar: {
        title: "نوماد أو إس",
        summary:
          "لوحة هادئة تحوّل خط أعمال الفريلانس الفوضوي إلى أسبوع واحد واضح.",
        role: "تصميم المنتج والهندسة",
        client: "أداة داخلية",
        description: [
          "«نوماد أو إس» لوحة هادئة للمستقلين اللي بيديروا خيوط كتير صغيرة. بتجمع العروض والفواتير والمواعيد النهائية في عرض أسبوعي واحد، وبعدها بتخفي كل حاجة تقدر تستنى.",
          "الواجهة مبنية بـ React مع واجهة tRPC فوق Postgres. ركزت على التنقل بالكيبورد أولًا، وتسلسل معلومات صارم: إجراء أساسي واحد لكل شاشة، من غير شارات إشعارات أو إلحاح مزيف.",
        ],
      },
    },
  },
  {
    id: "prj_frame",
    slug: "frame-friends",
    category: "apps",
    featured: false,
    order: 8,
    year: 2023,
    techStack: ["Tauri", "Rust", "React", "SQLite"],
    videoUrl: null,
    liveUrl: "https://example.com/frame-friends",
    repoUrl: null,
    art: { theme: "clay", pattern: "blocks", glyph: "□" },
    translations: {
      en: {
        title: "Frame Friends",
        summary:
          "A tiny desktop app for asynchronous design critique, under 12MB.",
        role: "Desktop engineering",
        client: "Frame Friends",
        description: [
          "Frame Friends is a tiny desktop app for asynchronous design critique. Drop in a screenshot, leave pinned comments, and send a link that opens in the browser; no account required for reviewers.",
          "Built with Tauri and React, the app stays under 12MB and launches instantly. The interesting problem was sync: comments have to survive offline edits, image uploads, and a reviewer who closes the tab halfway through.",
        ],
      },
      ar: {
        title: "فريم فريندز",
        summary:
          "تطبيق سطح مكتب صغير لنقد التصميم غير المتزامن، بحجم أقل من 12 ميجا.",
        role: "هندسة تطبيقات سطح المكتب",
        client: "Frame Friends",
        description: [
          "«فريم فريندز» تطبيق سطح مكتب صغير لنقد التصميم غير المتزامن. حط لقطة شاشة، وسيب تعليقات مثبتة، وابعت لينك يفتح في المتصفح؛ المراجع مش محتاج حساب.",
          "مبني بـ Tauri وReact، والتطبيق بيفضل تحت 12 ميجا ويفتح فورًا. المشكلة الممتعة كانت المزامنة: التعليقات لازم تنجو من التعديلات الأوفلاين، ورفع الصور، والمراجع اللي يقفل التاب في النص.",
        ],
      },
    },
  },
  {
    id: "prj_signal",
    slug: "signal-triage",
    category: "ai",
    featured: false,
    order: 9,
    year: 2026,
    techStack: ["Python", "FastAPI", "scikit-learn", "PostgreSQL"],
    videoUrl: null,
    liveUrl: null,
    repoUrl: null,
    art: { theme: "sky", pattern: "orbit", glyph: "≈" },
    translations: {
      en: {
        title: "Signal",
        summary:
          "An email triage model that routes support requests before a human opens the queue.",
        role: "ML engineering",
        client: "Support team, confidential",
        description: [
          "Signal is an email triage model for a support team that was drowning in shared inboxes. It reads incoming messages, predicts a topic and urgency, and routes them before a human opens the queue.",
          "I built the data pipeline, the evaluation set, and a FastAPI service that runs alongside the team's existing helpdesk. The classifier reaches 94% top-two accuracy and cut first-response time by 37%.",
        ],
      },
      ar: {
        title: "سيجنال",
        summary:
          "نموذج فرز إيميلات بيوجّه طلبات الدعم قبل ما حد يفتح صندوق الوارد.",
        role: "هندسة تعلم الآلة",
        client: "فريق دعم، اسم محجوب",
        description: [
          "«سيجنال» نموذج فرز إيميلات لفريق دعم كان غرقان في صناديق مشتركة. بيقرأ الرسائل الواردة، ويتوقع الموضوع والأولوية، ويوجّهها قبل ما إنسان يفتح الطابور.",
          "بنيت خط البيانات، ومجموعة التقييم، وخدمة FastAPI بتشتغل جنب نظام الدعم الموجود. النموذج وصل لدقة 94% في أفضل نتيجتين، وقلّل وقت أول رد بنسبة 37%.",
        ],
      },
    },
  },
];

export function getProjectBySlug(slug: string) {
  return projects.find((project) => project.slug === slug);
}

export function getFeaturedProjects() {
  return projects
    .filter((project) => project.featured)
    .toSorted((a, b) => a.order - b.order);
}

export function getNextProject(project: Project) {
  const index = projects.findIndex((item) => item.id === project.id);
  return projects[(index + 1) % projects.length];
}
