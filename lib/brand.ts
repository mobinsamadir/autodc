// Brand configuration for AutoDC
export const brand = {
  name: "AutoDC",
  tagline: {
    en: "Automate your social replies with AI.",
    fa: "پاسخ‌های شبکه‌های اجتماعی را با هوش مصنوعی خودکار کنید.",
  },
  colors: {
    primary: "#4F46E5", // Indigo 600
    accent: "#8B5CF6", // Violet 500
  },
  fonts: {
    fa: "Vazirmatn",
    en: "Inter",
  },
  defaultLocale: "fa" as const,
  locales: ["fa", "en"] as const,
};

export type Locale = (typeof brand.locales)[number];