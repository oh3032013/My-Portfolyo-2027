import type { Certification, PortfolioEvent } from "@/types";

export const certifications: Certification[] = [
  {
    id: "cert_meta",
    issuer: "Coursera · Meta",
    issueDate: "2023-08",
    credentialUrl: "https://coursera.org/verify/professional-cert/example",
    isSelected: true,
    translations: {
      en: { title: "Front-End Developer Professional Certificate" },
      ar: { title: "شهادة مطوّر الواجهات الأمامية الاحترافية" },
    },
  },
  {
    id: "cert_google",
    issuer: "Google",
    issueDate: "2024-02",
    credentialUrl: "https://coursera.org/verify/professional-cert/example",
    isSelected: true,
    translations: {
      en: { title: "Advanced Data Analytics Professional Certificate" },
      ar: { title: "شهادة تحليل البيانات المتقدم الاحترافية" },
    },
  },
  {
    id: "cert_aws",
    issuer: "Amazon Web Services",
    issueDate: "2024-06",
    credentialUrl: "https://aws.amazon.com/verification",
    isSelected: true,
    translations: {
      en: { title: "Certified Cloud Practitioner" },
      ar: { title: "شهادة ممارس الحوسبة السحابية المعتمد" },
    },
  },
  {
    id: "cert_unity",
    issuer: "Unity",
    issueDate: "2022-11",
    credentialUrl: "https://unity.com/certification",
    isSelected: true,
    translations: {
      en: { title: "Certified Associate: Game Developer" },
      ar: { title: "شهادة مطوّر ألعاب معتمد — مستوى مساعد" },
    },
  },
  {
    id: "cert_dl",
    issuer: "DeepLearning.AI",
    issueDate: "2023-04",
    credentialUrl: "https://coursera.org/verify/example",
    isSelected: false,
    translations: {
      en: { title: "TensorFlow Developer Professional Certificate" },
      ar: { title: "شهادة مطوّر TensorFlow الاحترافية" },
    },
  },
  {
    id: "cert_scrum",
    issuer: "Scrum.org",
    issueDate: "2021-09",
    credentialUrl: "https://scrum.org/certificates/example",
    isSelected: false,
    translations: {
      en: { title: "Professional Scrum Master I" },
      ar: { title: "سكرم ماستر محترف — المستوى الأول" },
    },
  },
];

export const events: PortfolioEvent[] = [
  {
    id: "evt_next",
    eventDate: "2025-11-08",
    role: "speaker",
    location: "Cairo, Egypt",
    linkUrl: "https://example.com/nextjs-cairo",
    translations: {
      en: {
        title: "Next.js Conf Extended — Cairo",
        description: "Shipping multilingual products without losing your mind.",
      },
      ar: {
        title: "Next.js Conf Extended — القاهرة",
        description: "إطلاق منتجات متعددة اللغات من غير ما تفقد عقلك.",
      },
    },
  },
  {
    id: "evt_game",
    eventDate: "2024-10-19",
    role: "organizer",
    location: "Cairo, Egypt",
    linkUrl: "https://example.com/indie-game-night",
    translations: {
      en: {
        title: "Cairo Indie Game Night",
        description: "A monthly showcase for small teams and solo makers.",
      },
      ar: {
        title: "ليلة الألعاب المستقلة — القاهرة",
        description: "عرض شهري للفرق الصغيرة وصنّاع الألعاب الفرديين.",
      },
    },
  },
  {
    id: "evt_devfest",
    eventDate: "2024-06-01",
    role: "attendee",
    location: "Cairo, Egypt",
    translations: {
      en: { title: "DevFest Cairo" },
      ar: { title: "DevFest القاهرة" },
    },
  },
  {
    id: "evt_pycon",
    eventDate: "2023-09-16",
    role: "attendee",
    location: "Accra, Ghana · Remote",
    translations: {
      en: { title: "PyCon Africa" },
      ar: { title: "PyCon أفريقيا" },
    },
  },
  {
    id: "evt_automation",
    eventDate: "2023-03-11",
    role: "speaker",
    location: "Online",
    linkUrl: "https://example.com/automation-talk",
    translations: {
      en: {
        title: "Automation for Small Teams",
        description: "A practical tour of self-hosted workflows that survive real work.",
      },
      ar: {
        title: "الأتمتة للفرق الصغيرة",
        description: "جولة عملية في أنظمة أتمتة مستضافة ذاتيًا تصمد في الشغل الحقيقي.",
      },
    },
  },
  {
    id: "evt_design",
    eventDate: "2022-12-03",
    role: "attendee",
    location: "Cairo, Egypt",
    translations: {
      en: { title: "Cairo Design Week" },
      ar: { title: "أسبوع القاهرة للتصميم" },
    },
  },
];

export const selectedCertifications = certifications.filter(
  (certification) => certification.isSelected,
);
