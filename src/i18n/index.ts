import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./en";
import fa from "./fa";

export type Language = "en" | "fa";

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

/** Renders a number with Persian digits when the active language is fa. */
export function localDigits(n: number | string, lang: Language): string {
  const s = String(n);
  if (lang !== "fa") return s;
  return s.replace(/[0-9]/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

export const isRtl = (lang: Language) => lang === "fa";

const BROWSER_LANG = (): Language =>
  (window.navigator.languages?.[0] ?? window.navigator.language ?? "").toLowerCase().slice(0, 2) ===
  "fa"
    ? "fa"
    : "en";

export function initI18n(initial?: Language): {
  lang: Language;
  changeLang: (l: Language) => void;
} {
  const lang: Language = initial ?? (typeof window !== "undefined" ? BROWSER_LANG() : "en");

  i18n.use(initReactI18next).init({
    resources: { en: { translation: en }, fa: { translation: fa } },
    lng: lang,
    fallbackLng: "en",
    interpolation: { escapeValue: false },
  });

  const changeLang = (l: Language) => i18n.changeLanguage(l);
  return { lang, changeLang };
}

export default i18n;
