import type { Cond } from "./components/ui";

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

export const condLabel: Record<Cond, string> = {
  sunny: "Sunny",
  partly: "Partly cloudy",
  cloudy: "Overcast",
  rain: "Light rain",
  storm: "Thunderstorm",
  snow: "Light snow",
  fog: "Foggy",
  "clear-night": "Clear night",
  "cloudy-night": "Cloudy night",
};

export type Hour = { label: string; h: number; t: number; rain: number; wind: number; cond: Cond };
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
    return {
      label: i === 0 ? "Now" : `${String(h).padStart(2, "0")}:00`,
      h,
      t,
      rain,
      wind: Math.round(c.wind + Math.sin(i / 2.4) * 5),
      cond,
    };
  });
}

export type Day = { name: string; cond: Cond; rain: number; min: number; max: number };
export function daily(c: City): Day[] {
  const names = ["Today", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const conds: Cond[] = [
    c.cond === "clear-night" ? "sunny" : c.cond,
    "partly",
    "sunny",
    "cloudy",
    "rain",
    "partly",
    "sunny",
  ];
  return names.map((name, i) => {
    const d = Math.sin(i * 1.7) * 2.5;
    return {
      name,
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
    ? { l: "Good", c: "#22c55e" }
    : v <= 100
      ? { l: "Moderate", c: "#eab308" }
      : v <= 150
        ? { l: "Unhealthy for sensitive groups", c: "#f97316" }
        : { l: "Unhealthy", c: "#ef4444" };
