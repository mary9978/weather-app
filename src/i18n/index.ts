import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./en";
import fa from "./fa";

export type Language = "en" | "fa";

export const SUPPORTED_LANGUAGES: Language[] = ["en", "fa"];
export const FALLBACK_LANGUAGE: Language = "en";

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

/** Renders digits with Persian numerals when the active language is fa. */
export function localDigits(n: number | string, lang: Language): string {
  const s = String(n);
  if (lang !== "fa") return s;
  return s.replace(/[0-9]/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

export const isRtl = (lang: Language) => lang === "fa";

/** Detect the browser language (fa for Persian, otherwise English). */
export function detectBrowserLang(): Language {
  if (typeof window === "undefined") return FALLBACK_LANGUAGE;
  const raw = window.navigator.languages?.[0] ?? window.navigator.language ?? "";
  return raw.toLowerCase().slice(0, 2) === "fa" ? "fa" : "en";
}

export function registerResources() {
  if (!i18n.isInitialized) {
    i18n.use(initReactI18next).init({
      resources: { en: { translation: en }, fa: { translation: fa } },
      lng: FALLBACK_LANGUAGE,
      fallbackLng: FALLBACK_LANGUAGE,
      interpolation: { escapeValue: false },
      react: { useSuspense: false },
    });
  }
}

export default i18n;
