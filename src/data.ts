import type { Cond } from "./components/ui";
import type { Language } from "./i18n";
import { localDigits } from "./i18n";

export type City = {
  id: string;
  name: string;
  country: string;
  base: number;
  amp: number;
  cond: Cond;
  hour: number;
  rain: number;
  wind: number;
  hum: number;
  uv: number;
  vis: number;
  aqi: number;
  press: number;
};

export const CITIES: City[] = [
  {
    id: "nyc",
    name: "New York",
    country: "United States",
    base: 21,
    amp: 5,
    cond: "partly",
    hour: 14,
    rain: 15,
    wind: 14,
    hum: 56,
    uv: 6,
    vis: 16,
    aqi: 42,
    press: 1016,
  },
  {
    id: "lon",
    name: "London",
    country: "United Kingdom",
    base: 14,
    amp: 3,
    cond: "rain",
    hour: 16,
    rain: 70,
    wind: 19,
    hum: 78,
    uv: 2,
    vis: 9,
    aqi: 58,
    press: 1004,
  },
  {
    id: "tok",
    name: "Tokyo",
    country: "Japan",
    base: 18,
    amp: 4,
    cond: "clear-night",
    hour: 23,
    rain: 5,
    wind: 8,
    hum: 62,
    uv: 0,
    vis: 20,
    aqi: 71,
    press: 1019,
  },
  {
    id: "dxb",
    name: "Dubai",
    country: "United Arab Emirates",
    base: 36,
    amp: 6,
    cond: "sunny",
    hour: 13,
    rain: 0,
    wind: 12,
    hum: 38,
    uv: 10,
    vis: 12,
    aqi: 96,
    press: 1008,
  },
  {
    id: "par",
    name: "Paris",
    country: "France",
    base: 16,
    amp: 4,
    cond: "cloudy",
    hour: 11,
    rain: 30,
    wind: 11,
    hum: 68,
    uv: 3,
    vis: 14,
    aqi: 49,
    press: 1012,
  },
  {
    id: "thr",
    name: "Tehran",
    country: "Iran",
    base: 27,
    amp: 7,
    cond: "sunny",
    hour: 15,
    rain: 2,
    wind: 9,
    hum: 24,
    uv: 8,
    vis: 10,
    aqi: 128,
    press: 1010,
  },
  {
    id: "syd",
    name: "Sydney",
    country: "Australia",
    base: 22,
    amp: 4,
    cond: "partly",
    hour: 9,
    rain: 20,
    wind: 17,
    hum: 60,
    uv: 5,
    vis: 18,
    aqi: 28,
    press: 1018,
  },
  {
    id: "rey",
    name: "Reykjavik",
    country: "Iceland",
    base: 5,
    amp: 2,
    cond: "snow",
    hour: 12,
    rain: 55,
    wind: 26,
    hum: 80,
    uv: 1,
    vis: 7,
    aqi: 14,
    press: 998,
  },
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

export type Hour = { h: number; t: number; rain: number; wind: number; cond: Cond };
export function hourly(c: City, n = 48): Hour[] {
  return Array.from({ length: n }, (_, i) => {
    const h = (c.hour + i) % 24;
    const t = c.base + c.amp * Math.sin(((h - 9) / 24) * 2 * Math.PI) + Math.sin(i * 1.3) * 0.6;
    const rain = Math.max(0, Math.min(100, Math.round(c.rain + Math.sin(i / 3.2) * 18)));
    const night = isNight(h);
    let cond: Cond = c.cond === "clear-night" ? (night ? "clear-night" : "sunny") : c.cond;
    if (night && cond === "sunny") cond = "clear-night";
    if (night && cond === "partly") cond = "cloudy-night";
    if (!night && cond === "clear-night") cond = "sunny";
    if (rain > 60 && (cond === "sunny" || cond === "partly" || cond === "cloudy")) cond = "rain";
    return { h, t, rain, wind: Math.round(c.wind + Math.sin(i / 2.4) * 5), cond };
  });
}

/** Localized label for one 48-hour slot. index 0 renders as "Now", otherwise HH:00. */
export function hourLabel(h: Hour, i: number, lang: Language) {
  return i === 0 ? "hourly.now" : localDigits(`${String(h.h).padStart(2, "0")}:00`, lang);
}

export type Day = { nameKey: string; cond: Cond; rain: number; min: number; max: number };
export function daily(c: City): Day[] {
  const keys = [
    "days.today",
    "days.tue",
    "days.wed",
    "days.thu",
    "days.fri",
    "days.sat",
    "days.sun",
  ];
  const conds: Cond[] = [
    c.cond === "clear-night" ? "sunny" : c.cond,
    "partly",
    "sunny",
    "cloudy",
    "rain",
    "partly",
    "sunny",
  ];
  return keys.map((nameKey, i) => {
    const d = Math.sin(i * 1.7) * 2.5;
    return {
      nameKey,
      cond: conds[i],
      rain: Math.max(
        0,
        Math.min(
          95,
          Math.round(c.rain + Math.cos(i * 1.9) * 25 + (conds[i] === "rain" ? 30 : -10)),
        ),
      ),
      min: c.base - c.amp + d,
      max: c.base + c.amp + d * 0.6,
    };
  });
}

export const aqiLevel = (v: number) =>
  v <= 50
    ? { l: "aqi.good", c: "#22c55e" }
    : v <= 100
      ? { l: "aqi.moderate", c: "#eab308" }
      : v <= 150
        ? { l: "aqi.sensitive", c: "#f97316" }
        : { l: "aqi.unhealthy", c: "#ef4444" };
