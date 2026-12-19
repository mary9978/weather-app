import type { Cond } from "./components/ui";
import type { Language } from "./i18n";
import { localDigits } from "./i18n";

/** Searchable/seedable catalog entry: coordinates + names for fetching live data. */
export type CityMeta = {
  id: string;
  name: string;
  country: string;
  lat: number;
  lon: number;
};

/** Fully resolved city: live numeric fields plus the fetched hourly/daily series. */
export type City = CityMeta & {
  updated: number; // epoch ms of the last current observation
  hour: number; // current hour (0-23), drives night detection / background
  cond: Cond;
  t: number;
  feels: number;
  rain: number; // %
  wind: number; // km/h
  hum: number; // %
  uv: number;
  vis: number; // km
  press: number; // hPa
  aqi: number;
  sunrise: number; // epoch ms
  sunset: number; // epoch ms
  hourly: Hour[]; // 48 real points
  daily: Day[]; // 7 real days
};

export type Hour = { h: number; t: number; rain: number; wind: number; cond: Cond };
export type Day = { nameKey: string; cond: Cond; rain: number; min: number; max: number };

/** Seed catalog (a.k.a. the default saved cities, all with real coordinates). */
export const CITIES: CityMeta[] = [
  { id: "nyc", name: "New York", country: "United States", lat: 40.7128, lon: -74.006 },
  { id: "lon", name: "London", country: "United Kingdom", lat: 51.5072, lon: -0.1276 },
  { id: "tok", name: "Tokyo", country: "Japan", lat: 35.6762, lon: 139.6503 },
  { id: "dxb", name: "Dubai", country: "United Arab Emirates", lat: 25.2048, lon: 55.2708 },
  { id: "par", name: "Paris", country: "France", lat: 48.8566, lon: 2.3522 },
  { id: "thr", name: "Tehran", country: "Iran", lat: 35.6892, lon: 51.389 },
  { id: "syd", name: "Sydney", country: "Australia", lat: -33.8688, lon: 151.2093 },
  { id: "rey", name: "Reykjavik", country: "Iceland", lat: 64.1466, lon: -21.9426 },
];

export const isNight = (h: number) => h >= 20 || h < 6;
export const bgMode = (c: City) =>
  isNight(c.hour)
    ? "night"
    : c.cond === "rain" || c.cond === "storm" || c.cond === "snow"
      ? "rainy"
      : c.cond === "cloudy" || c.cond === "fog"
        ? "cloudy"
        : "sunny";

/** i18n key for a weather condition (see `conditions.*` in locale files). */
export const condKey = (cond: Cond) => `conditions.${cond}`;

/** Slice the fetched hourly series (index 0 = current "Now" slot). */
export function hourly(c: City, n = 48): Hour[] {
  return c.hourly.slice(0, n);
}

/** The fetched 7-day series. */
export function daily(c: City): Day[] {
  return c.daily;
}

/** Localized label for a 48-hour slot. index 0 renders translated "Now", otherwise HH:00. */
export function hourLabel(h: Hour, i: number, lang: Language) {
  return i === 0 ? "hourly.now" : localDigits(`${String(h.h).padStart(2, "0")}:00`, lang);
}

/** Localized weekday + date + clock from an epoch timestamp. */
export function fmtDateTime(ts: number, lang: Language) {
  const loc = lang === "fa" ? "fa-IR" : "en-US";
  const d = new Date(ts);
  return {
    date: new Intl.DateTimeFormat(loc, { weekday: "long", day: "numeric", month: "long" }).format(d),
    time: new Intl.DateTimeFormat(loc, { hour: "2-digit", minute: "2-digit" }).format(d),
  };
}

export const aqiLevel = (v: number) =>
  v <= 50
    ? { l: "aqi.good", c: "#22c55e" }
    : v <= 100
      ? { l: "aqi.moderate", c: "#eab308" }
      : v <= 150
        ? { l: "aqi.sensitive", c: "#f97316" }
        : { l: "aqi.unhealthy", c: "#ef4444" };
