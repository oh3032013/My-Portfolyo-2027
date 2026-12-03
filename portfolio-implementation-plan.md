# خطة تنفيذ البورتفوليو

## نظرة عامة
تحويل الوثيقتين الموجودتين في المشروع (`portfolio_plan.md` و `Portfolio_PRD_v1.docx`) إلى موقع بورتفوليو شخصي متعدد اللغات، قابل للتحديث ذاتياً من لوحة تحكم خاصة، ومنشور على Vercel.

الهدف: branding عام يخدم الفريلانس والوظائف والتعارف في نفس الوقت (حسب الـ PRD)، مع نصوص CTA قابلة للتعديل لاحقاً من `site_settings`.

## القرارات المثبتة
| البند | القرار |
|---|---|
| الهيرو | سطرين/تلاتة value proposition + قسم «عني» مفصّل تحت |
| الأعمال | 6 مجالات + فلتر + 3–4 مشاريع Featured في الأعلى |
| الشهادات/الإيفينتات | شهادات مختارة؛ الإيفينتات سطر واحد إلا للمتحدث/المنظم |
| الأدمن | لوحة تحكم واحدة محمية بـ Supabase Auth (حساب المالك فقط) |
| الباك إند | Supabase: PostgreSQL + Auth + Storage |
|الفيديو | Embed من يوتيوب/Vimeo باللينك (بدون رفع الملفات) |
| اللغات | ar, en, fr, es, de, ru, tr, zh, ja, hi — العربية RTL |
| الترجمة | زر «ترجم بالذكاء الاصطناعي» داخل الأدمن يحفظ النتيجة في Supabase |
| اختيار اللغة | كشف تلقائي من متصفح الزائر أول مرة + مبدّل ظاهر دايماً في الهيدر |
| التقنية/النشر | Next.js App Router + Tailwind + next-intl + Vercel |
| الشكل | نضيف/بسيط + وضع داكن (التفاصيل النهائية بعد نماذج بصرية) |
| التواصل | فورم محمي (Resend + Turnstile) + لينكات مباشرة + حجز مكالمة |
| الـ CV | زرار تحميل PDF كـ component مستقل (ممكن يتفعّل في أي وقت) |

## معمارية مقترحة
- `app/[locale]/...` لصفحات المستخدم + `app/api/...` للـ route handlers (الترجمة والفورم).
- `middleware.ts` لإعادة التوجيه حسب `Accept-Language` مع تثبيت اللغة في كوكي.
- `next-intl` للنصوص والـ routing، و `dir="rtl"` على `<html>` عند `ar`.
- خطوط `next/font`: خط عربي، Lines/Latin، Cyrillic، Noto Sans SC، Noto Sans JP، Noto Sans Devanagari (لتقليل layout shift).
- Supabase RLS: `SELECT` عام للقراءة، والكتابة (`INSERT/UPDATE/DELETE`) بس لـ `auth.uid()` الخاص بالمالك.
- ترجمة المحتوى في عمود `translations` من نوع `jsonb` مفتوح على شكل `{ locale: { title, summary, description } }`.

### جداول Supabase
- `projects`: id, slug, category, is_featured, display_order, thumbnail_url, video_url, live_url, repo_url, tech_stack text[], translations jsonb, created_at
- `certifications`: id, issuer, issue_date, credential_url, image_url, is_selected, translations jsonb
- `events`: id, event_date, role ('attendee'|'speaker'|'organizer'), link_url, translations jsonb
- `site_settings`: صف واحد (singleton): cv_pdf_url, booking_url, social_links jsonb, about_translations jsonb, hero_translations jsonb, email

## مراحل التنفيذ

### المرحلة 1 — تهيئة المشروع واللغات
1. إنشاء مشروع Next.js (App Router + TypeScript) وتثبيت Tailwind و next-intl.
2. إعداد 10 localesولوحات `messages/*.json` لكل لغة + مبدّل اللغة.
3. `middleware` للكشف التلقائي والـ cookie + دعم RTL كامل (اتجاه الأيقونات والهوامش).
4. تحميل الخطوط متعددة النصوص عبر `next/font`.
5. تهيئة وضع داكن (theme provider + تفضيل النظام مع زر تبديل).
**النتيجة:** هيكل قابل للتشغيل بـ `/ar`, `/en` إلخ، من غير محتوى حقيقي.

### المرحلة 2 — واجهة المستخدم بمحتوى تجريبي
1. Hero: الاسم، العنوان، الـ pitch، أزرار «شوف أعمالي» / «تواصل» / تحميل CV.
2. شبكة المشاريع المميزة (3–4) ثم كل الأعمال مع فلتر سريع بدون reload.
3. صفحة/مودال تفاصيل المشروع: الوصف، تقنيات، معرض صور، لينكات، فيديو مدمج.
4. أقسام عني / الشهادات / الإيفينتات (سطر للattended وبطاقة المتحدث/المنظم).
5. قسم التواصل والروابط المباشرة (بشكل UI فقط في هذه المرحلة).
6. تصميم متجاوب + hover/focus micro-interactions.
**النتيجة:** موقع كامل من الناحية البصرية بمock data، جاهز لاختيار الشكل النهائي.

### المرحلة 3 — Supabase
1. إنشاء الجداول الأربعة وRLS policies (قراءة عامة، كتابة للأدمن فقط).
2. تفعيل Auth بالبريد/كلمة المرور لحساب واحد.
3. إنشاء Storage buckets: صور المشاريع، صور الشهادات، ملف الـ CV.
4. استبدال الـ mock data بجلب بيانات من Supabase مع ISR/revalidate.

### المرحلة 4 — لوحة التحكم (CMS)
1. صفحة `/admin` محمية + redirect للـ login.
2. CRUD للمشاريع: العنوان/الوصف/الصور/الفئة/التقنيات/الروابط/Featured/الترتيب.
3. إدارة الشهادات والإيفينتات ونصوص عني والهيرو وإعدادات الموقع (روابط التواصل والـ CV).
4. رفع ملفات Supabase Storage وعرض معاينة مباشرة.

### المرحلة 5 — محرك الترجمة
1. Route handler على السيرفر (`/api/translate`) يستقبل النص واللغة المصدر.
2. استدعاء LLM (OpenAI/Gemini/Groq — يتحدد بعد توفير المفتاح) وإرجاع الترجمات للغات التسع الباقية بصيغة JSON متوافقة مع `translations`.
3. زر «ترجم» في محرر الأدمن يملأ الحقول للمراجعة قبل الحفظ، مع منع الكتابة فوق ترجمة موجودة إلا بتأكيد.

### المرحلة 6 — التواصل والحجز
1. فورم تواصل يرسل عبر Resend من route handler.
2. حماية بـ Cloudflare Turnstile على السيرفر.
3. لينكات GitHub/LinkedIn/YouTube/WhatsApp/Email + زرار/modulo لحجز مكالمة (Cal.com أو Calendly) من `site_settings`.

### المرحلة 7 — SEO والأداء والنشر
1. metadata لكل لغة + `alternates.languages` (hreflang) + OpenGraph.
2. sitemap.xml و robots.txt يشملان كل مسارات اللغات.
3. ضغط الصور، lazy loading، وتقليل JSClient لاستهداف 95+ في Lighthouse.
4. ربط Vercel بالـ repo، إعداد متغيرات البيئة، ونشر إنتاجي + smoke test لكل لغة.

## أسئلة مفتوحة (الافتراض المقترح للتسيير)
- نبدأ بالمرحلتين 1 و2 بمحتوى تجريبي؟ → نعم، لتأمين الشكل قبل ربط البيانات.
- الجمهور الأساسي؟ → branding عام (كما في الـ PRD) مع إبقاء نصوص CTA قابلة للتعديل.
- الشكل النهائي؟ → نضيف بسيط + داكن، ونراجع 2–3 نماذج بصرية قبل تثبيت الباليت والخطوط.

## معايير قبول مختصرة
- كل لغة تعمل كمسار مستقل مع RTL صحيح للعربية وتبديل محفوظ.
- الفلتر يشتغل بدون إعادة تحميل، وتفاصيل المشروع قابلة للفتح من كل لغة.
- الأدمن مغلق تماماً لغير المالك، والكتابة محمية بـ RLS.
- زر الترجمة يملأ 10 لغات ويحفظها بعد مراجعة الأدمن.
- الفورم يرسل فعلياً ويمنع الـ spam.
- الموقع منشور على Vercel مع sitemap و hreflang ونتائج Lighthouse مستهدفة 95+.
