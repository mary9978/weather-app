/**
 * Central site configuration.
 *
 * The app name and description are the single source of truth here, in both
 * supported languages. Everything that needs them — the i18n resources, the
 * browser `<title>`/`<meta>` (layout metadata), and any page that renders the
 * brand name — reads from this file only.
 */
import type { Language } from "./src/i18n";

type LocalizedString = Record<Language, string>;

export const site = {
  /** Brand name shown in the header and used as the "appName" i18n key. */
  name: "weather app" satisfies string,
  /** Short description, used for <meta name="description"> and empty/dashboard copy. */
  description:
    "A bilingual weather dashboard with live conditions, hourly and 7-day forecasts." satisfies string,

  /** Per-language app names + descriptions for the i18n resources. */
  localized: {
    name: {
      en: "weather app",
      fa: "اپلیکیشن آب و هوا",
    } satisfies LocalizedString,
    description: {
      en: "A bilingual weather dashboard with live conditions, hourly and 7-day forecasts.",
      fa: "داشبورد آب‌وهوای دو زبانه با شرایط لحظه‌ای، پیش‌بینی ساعتی و ۷ روزه.",
    } satisfies LocalizedString,
  },
} as const;

/** App name for a given language (fallback: English). */
export function appName(lang: Language = "en"): string {
  return site.localized.name[lang] ?? site.localized.name.en;
}

/** Description for a given language (fallback: English). */
export function appDescription(lang: Language = "en"): string {
  return site.localized.description[lang] ?? site.localized.description.en;
}
