import { DEFAULT_BRAND_SETTINGS, DEFAULT_TOOLKIT } from "@/lib/site-defaults";
import type { Locale, SiteSettings } from "@/types";

export const siteConfig = {
  name: {
    en: "Omar Hesham",
    ar: "عمر هشام",
    ru: "Омар Хешам",
  } as Partial<Record<Locale, string>>,
  shortName: "OH",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  email: "oh3032013@gmail.com",
  location: "Cairo, Egypt",
  bookingUrl: "https://cal.com/youssefashraf/intro",
  cvUrl: "/cv/youssef-ashraf-cv.pdf",
  socials: {
    github: "https://github.com/youssefashraf",
    linkedin: "https://www.linkedin.com/in/youssefashraf",
    youtube: "https://www.youtube.com/@youssefashraf",
    x: "https://x.com/youssefashraf",
    whatsapp: "https://wa.me/201000000000",
  },
};

export const siteSettings: SiteSettings = {
  email: siteConfig.email,
  cvPdfUrl: siteConfig.cvUrl,
  bookingUrl: siteConfig.bookingUrl,
  socialLinks: siteConfig.socials,
  brand: DEFAULT_BRAND_SETTINGS,
  toolkit: DEFAULT_TOOLKIT,
  siteCopy: {},
  heroTranslations: {
    en: {
      eyebrow: "Independent maker — Cairo, Egypt",
      titleTop: "I build digital",
      titleMiddle: "things that",
      titleAccent: "actually work.",
      description:
        "Full-stack developer, game maker, and automation tinkerer. I turn messy ideas into fast, useful products across the web, AI, and interactive media.",
    },
    ar: {
      eyebrow: "صانع مستقل — القاهرة، مصر",
      titleTop: "أبني منتجات رقمية",
      titleMiddle: "تعمل",
      titleAccent: "بشكل فعلي.",
      description:
        "مطوّر فول ستاك، صانع ألعاب، ومهووس بالأتمتة. أحوّل الأفكار الفوضوية إلى منتجات سريعة ومفيدة على الويب والذكاء الاصطناعي والوسائط التفاعلية.",
    },
    fr: {
      eyebrow: "Créateur indépendant — Le Caire, Égypte",
      titleTop: "Je construis",
      titleMiddle: "des produits",
      titleAccent: "qui marchent.",
      description:
        "Développeur full-stack, créateur de jeux et bricoleur d'automatisation. Je transforme des idées floues en produits rapides et utiles, du web à l'IA en passant par les médias interactifs.",
    },
    es: {
      eyebrow: "Creador independiente — El Cairo, Egipto",
      titleTop: "Construyo",
      titleMiddle: "cosas digitales",
      titleAccent: "que funcionan.",
      description:
        "Desarrollador full-stack, creador de juegos y entusiasta de la automatización. Convierto ideas desordenadas en productos rápidos y útiles en la web, la IA y los medios interactivos.",
    },
    de: {
      eyebrow: "Unabhängiger Macher — Kairo, Ägypten",
      titleTop: "Ich baue",
      titleMiddle: "digitale Dinge,",
      titleAccent: "die funktionieren.",
      description:
        "Full-Stack-Entwickler, Game-Maker und Automatisierungs-Tüftler. Ich verwandle unklare Ideen in schnelle, nützliche Produkte — im Web, in der KI und in interaktiven Medien.",
    },
    ru: {
      eyebrow: "Независимый создатель — Каир, Египет",
      titleTop: "Создаю",
      titleMiddle: "цифровые вещи,",
      titleAccent: "которые работают.",
      description:
        "Full-stack разработчик, создатель игр и любитель автоматизации. Превращаю хаотичные идеи в быстрые и полезные продукты — в вебе, ИИ и интерактивных медиа.",
    },
    tr: {
      eyebrow: "Bağımsız üretici — Kahire, Mısır",
      titleTop: "Çalışan",
      titleMiddle: "dijital şeyler",
      titleAccent: "inşa ediyorum.",
      description:
        "Full-stack geliştirici, oyun yapımcısı ve otomasyon meraklısı. Dağınık fikirleri web, YZ ve etkileşimli medyada hızlı, faydalı ürünlere dönüştürüyorum.",
    },
    zh: {
      eyebrow: "独立创作者 — 埃及开罗",
      titleTop: "我打造",
      titleMiddle: "真正好用的",
      titleAccent: "数字产品。",
      description:
        "全栈开发者、游戏制作者和自动化爱好者。我把混乱的想法变成快速、有用的产品，覆盖 Web、AI 与互动媒体。",
    },
    ja: {
      eyebrow: "独立系メイカー — エジプト・カイロ",
      titleTop: "デジタルで",
      titleMiddle: "本当に動くものを",
      titleAccent: "つくる。",
      description:
        "フルスタック開発者、ゲーム制作者、自動化好き。混沌としたアイデアを、Web・AI・インタラクティブメディアの速くて役立つプロダクトに変えます。",
    },
    hi: {
      eyebrow: "स्वतंत्र निर्माता — काहिरा, मिस्र",
      titleTop: "मैं बनाता हूँ",
      titleMiddle: "ऐसी डिजिटल चीज़ें",
      titleAccent: "जो सच में काम करें।",
      description:
        "फुल-स्टैक डेवलपर, गेम मेकर और ऑटोमेशन का शौकीन। मैं बिखरे विचारों को वेब, AI और इंटरैक्टिव मीडिया में तेज़ और उपयोगी उत्पादों में बदलता हूँ।",
    },
  },
  aboutTranslations: {
    en: {
      kicker: "About",
      title: "A generalist with a builder's bias.",
      body: [
        "I've spent the last nine years moving between code, design, and story. That range is the point: I can take an idea from a blank page to a shipped product, then stay long enough to make it fast, accessible, and maintainable.",
        "My work usually starts with a messy constraint: a team drowning in manual steps, a game that needs to feel good in the first ten seconds, or a product that has to speak ten languages without sounding like a translation. I like the part where the ambiguity turns into a clear system.",
        "When I'm not building, I'm probably editing a video, prototyping a small game, or explaining why the fastest solution is rarely the most interesting one.",
      ],
      quote:
        "Good work is not a pile of features. It is a small number of decisions, made carefully, that keep paying off.",
    },
    ar: {
      kicker: "عنّي",
      title: "مطوّر عام بخبرة باني منتجات.",
      body: [
        "قضيت آخر تسع سنوات أتنقل بين الكود والتصميم والحكاية. هذا التنوع هو الفكرة: أقدر آخذ فكرة من صفحة بيضاء إلى منتج منشور، وأفضل معاه لحد ما يبقى سريع وسهل الوصول وصيانته منطقية.",
        "شغلي غالبًا يبدأ بقيد فوضوي: فريق غرقان في خطوات يدوية، لعبة لازم تحسّ حلوة في أول عشر ثواني، أو منتج لازم يتكلم عشر لغات من غير ما يبان مترجم. بحب اللحظة اللي الغموض فيها يتحول لنظام واضح.",
        "لما مش ببني، غالبًا بكون بمنتج فيديو، أو بعمل نموذج صغير للعبة، أو بشرح ليه أسرع حل مش دايمًا أكتر حل ممتع.",
      ],
      quote:
        "الشغل الحلو مش كومة خصائص. هو عدد صغير من القرارات، متاخدة بعناية، وبتفضل تدفع من غير ما تطلب.",
    },
    fr: {
      kicker: "À propos",
      title: "Un généraliste avec l'obsession du concret.",
      body: [
        "J'ai passé les neuf dernières années entre le code, le design et le récit. Cette étendue est le point : je peux mener une idée d'une page blanche à un produit livré, puis rester assez longtemps pour le rendre rapide, accessible et maintenable.",
        "Mon travail commence souvent par une contrainte floue : une équipe noyée sous les tâches manuelles, un jeu qui doit être bon dès les dix premières secondes, ou un produit qui doit parler dix langues sans avoir l'air traduit. J'aime le moment où l'ambiguïté devient un système clair.",
        "Quand je ne construis pas, je monte une vidéo, je prototype un petit jeu, ou j'explique pourquoi la solution la plus rapide est rarement la plus intéressante.",
      ],
      quote:
        "Le bon travail n'est pas une pile de fonctionnalités. C'est un petit nombre de décisions, prises avec soin, qui continuent de payer.",
    },
    es: {
      kicker: "Sobre mí",
      title: "Un generalista con obsesión por construir.",
      body: [
        "He pasado los últimos nueve años moviéndome entre el código, el diseño y la narrativa. Esa amplitud es el punto: puedo llevar una idea de una página en blanco a un producto publicado, y quedarme el tiempo suficiente para hacerlo rápido, accesible y mantenible.",
        "Mi trabajo suele empezar con una restricción desordenada: un equipo ahogado en pasos manuales, un juego que debe sentirse bien en los primeros diez segundos, o un producto que tiene que hablar diez idiomas sin sonar traducido. Me gusta el momento en que la ambigüedad se convierte en un sistema claro.",
        "Cuando no estoy construyendo, probablemente estoy editando un vídeo, prototipando un juego pequeño o explicando por qué la solución más rápida rara vez es la más interesante.",
      ],
      quote:
        "El buen trabajo no es un montón de funciones. Son unas pocas decisiones, tomadas con cuidado, que siguen dando frutos.",
    },
    de: {
      kicker: "Über mich",
      title: "Ein Generalist mit der Haltung eines Bauers.",
      body: [
        "Die letzten neun Jahre habe ich mich zwischen Code, Design und Erzählung bewegt. Diese Bandbreite ist der Punkt: Ich kann eine Idee von der leeren Seite bis zum veröffentlichten Produkt bringen — und dann bleiben, bis es schnell, zugänglich und wartbar ist.",
        "Meine Arbeit beginnt meist mit einer unordentlichen Einschränkung: einem Team, das in manuellen Schritten ertrinkt, einem Spiel, das in den ersten zehn Sekunden überzeugen muss, oder einem Produkt, das zehn Sprachen spricht, ohne wie eine Übersetzung zu klingen. Ich mag den Moment, in dem Unklarheit zu einem klaren System wird.",
        "Wenn ich nicht baue, schneide ich wahrscheinlich ein Video, prototypisiere ein kleines Spiel oder erkläre, warum die schnellste Lösung selten die interessanteste ist.",
      ],
      quote:
        "Gute Arbeit ist kein Haufen Features. Sie ist eine kleine Zahl von Entscheidungen, sorgfältig getroffen, die immer wieder zahlen.",
    },
    ru: {
      kicker: "Обо мне",
      title: "Универсал с мышлением создателя.",
      body: [
        "Последние девять лет я двигаюсь между кодом, дизайном и историей. В этой широте и смысл: могу провести идею от чистого листа до выпущенного продукта и остаться достаточно долго, чтобы сделать его быстрым, доступным и поддерживаемым.",
        "Работа обычно начинается с неудобного ограничения: команда тонет в ручных шагах, игра должна нравиться в первые десять секунд, или продукт обязан говорить на десяти языках без ощущения перевода. Мне нравится момент, когда неопределённость превращается в ясную систему.",
        "Когда я не строю, я, скорее всего, монтирую видео, прототипирую небольшую игру или объясняю, почему самое быстрое решение редко бывает самым интересным.",
      ],
      quote:
        "Хорошая работа — это не груда функций. Это несколько решений, принятых внимательно, которые продолжают приносить пользу.",
    },
    tr: {
      kicker: "Hakkımda",
      title: "İnşa etmeye takıntılı bir generalist.",
      body: [
        "Son dokuz yılımı kod, tasarım ve hikâye arasında geçirdim. Bu genişlik meselenin kendisi: bir fikri boş sayfadan yayınlanmış ürüne taşıyabilir, sonra onu hızlı, erişilebilir ve bakımı kolay hale getirmek için yeterince kalabilirim.",
        "İşim genelde dağınık bir kısıtla başlar: manuel adımlarda boğulan bir ekip, ilk on saniyede iyi hissettirmesi gereken bir oyun ya da çeviri gibi durmadan on dil konuşması gereken bir ürün. Belirsizliğin net bir sisteme dönüştüğü anı severim.",
        "İnşa etmiyorsam muhtemelen video kurguluyorum, küçük bir oyun prototipliyorum ya da en hızlı çözümün neden nadiren en ilginç çözüm olduğunu anlatıyorum.",
      ],
      quote:
        "İyi iş, özellik yığını değildir. Özenle alınmış az sayıda karardır ve karşılığını vermeye devam eder.",
    },
    zh: {
      kicker: "关于",
      title: "带着建造者执念的通用型选手。",
      body: [
        "过去九年，我在代码、设计和叙事之间来回切换。这种跨度正是关键：我能把一个想法从空白页带到上线产品，并留得够久，让它变得快速、易用、可维护。",
        "我的工作通常从一个混乱的限制开始：团队被手动步骤淹没，游戏必须在前十秒就有手感，或者产品要说十种语言却不能像翻译腔。我喜欢模糊逐渐变成清晰系统的那个瞬间。",
        "不写东西的时候，我大概在剪视频、做小游戏原型，或者解释为什么最快的方案往往不是最有趣的方案。",
      ],
      quote:
        "好作品不是一堆功能。它是少量被认真做出的决定，并且持续产生回报。",
    },
    ja: {
      kicker: "プロフィール",
      title: "つくる側の執念を持つジェネラリスト。",
      body: [
        "この9年間、コード、デザイン、物語の間を行き来してきました。その幅が要点です。アイデアを白紙から出荷できるプロダクトまで運び、その後も速く、使いやすく、保守できる状態に保てます。",
        "仕事はたいてい、乱雑な制約から始まります。手作業に埋もれたチーム、最初の10秒で気持ちよくないといけないゲーム、翻訳っぽさなく10言語を話す必要があるプロダクト。曖昧さが明確な仕組みに変わる瞬間が好きです。",
        "つくっていないときは、動画を編集し、小さなゲームを試作し、なぜ最速の解がたいてい一番面白いわけではないのかを説明しています。",
      ],
      quote:
        "良い仕事は機能の山ではない。丁寧に下された少数の判断が、ずっと効き続けることだ。",
    },
    hi: {
      kicker: "परिचय",
      title: "बनाने की ज़िद वाला जनरलिस्ट।",
      body: [
        "पिछले नौ साल मैं कोड, डिज़ाइन और कहानी के बीच घूमता रहा हूँ। यही दायरा मायने रखता है: मैं किसी विचार को खाली पन्ने से लॉन्च हुए उत्पाद तक ले जा सकता हूँ, और फिर उसे तेज़, सुलभ और टिकाऊ बनाने तक साथ रह सकता हूँ।",
        "मेरा काम अक्सर एक बिखरी शर्त से शुरू होता है: मैन्युअल कदमों में डूबी टीम, पहले दस सेकंड में अच्छा लगने वाला गेम, या ऐसा उत्पाद जो दस भाषाएँ बोले और अनुवाद जैसा न लगे। मुझे वह पल पसंद है जब धुंधलापन एक साफ़ सिस्टम बन जाता है।",
        "जब नहीं बना रहा होता, तो शायद वीडियो एडिट कर रहा हूँ, छोटा गेम प्रोटोटाइप कर रहा हूँ, या समझा रहा हूँ कि सबसे तेज़ हल ही सबसे दिलचस्प क्यों नहीं होता।",
      ],
      quote:
        "अच्छा काम फ़ीचरों का ढेर नहीं होता। वह कुछ चुनिंदा फैसले होते हैं, सोच-समझकर लिए गए, जो लगातार फ़ायदा देते रहते हैं।",
    },
  },
};

export function getSiteName(locale: Locale) {
  return siteConfig.name[locale] ?? siteConfig.name.en ?? "Omar Hesham";
}
