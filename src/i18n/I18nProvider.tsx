"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { registerResources, type Language, isRtl } from "./index";
import i18n from "./index";

const STORAGE_KEY = "weather-app-lang";

type I18nContextValue = {
  lang: Language;
  switchLang: (l: Language) => void;
};

const I18nContext = createContext<I18nContextValue | null>(null);

function resolveInitialLang(): Language {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY) as Language | null;
    if (saved === "en" || saved === "fa") return saved;
  } catch {
    /* localStorage unavailable */
  }
  const sys =
    window.navigator.languages?.[0] ?? window.navigator.language ?? "";
  return sys.toLowerCase().slice(0, 2) === "fa" ? "fa" : "en";
}

/** Client i18n provider: holds the active language, syncs i18next + <html dir/lang>, persists choice. */
export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Language>(() =>
    typeof window === "undefined" ? "en" : resolveInitialLang(),
  );

  registerResources();

  // Keep i18next in lockstep with context state so useTranslation() re-renders.
  useEffect(() => {
    void i18n.changeLanguage(lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl(lang) ? "rtl" : "ltr";
  }, [lang]);

  const switchLang = useCallback((l: Language) => {
    setLang(l);
    try {
      window.localStorage.setItem(STORAGE_KEY, l);
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo(() => ({ lang, switchLang }), [lang, switchLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
