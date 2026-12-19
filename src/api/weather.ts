"use client";
import { useQuery } from "@tanstack/react-query";
import type { City, CityMeta, Day, Hour } from "../data";
import { isNight } from "../data";
import type { Cond } from "../components/ui";

const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";

export type SearchResult = { id: number; name: string; country: string; latitude: number; longitude: number };

/** Map a WMO weather code to one of the app's visual conditions. */
function toCond(code: number, hour: number): Cond {
  const night = isNight(hour);
  const toNight = (c: Cond) => (night ? (c === "sunny" ? "clear-night" : c) : c);
  if (code === 0) return toNight("sunny");
  if (code <= 2) return toNight("partly");
  if (code === 3) return "cloudy";
  if (code === 45 || code === 48) return "fog";
  if (code >= 95) return "storm";
  if (code >= 61) return "rain"; // 61-80 rain / showers
  if (code >= 71) return "snow"; // 71-77 snow
  return "cloudy";
}

function toHour(raw: { time: string; t: number; rh: number; wind: number; prec: number; prec60: number; code: number }, i: number): Hour {
  const h = new Date(raw.time).getHours();
  return { h, t: raw.t, rain: Math.round(raw.prec60), wind: Math.round(raw.wind), cond: toCond(raw.code, h) };
}

/** Fetch + normalize current + hourly + daily data for a coordinate. */
export async function fetchWeather(meta: CityMeta): Promise<City> {
  const params = new URLSearchParams({
    latitude: String(meta.lat),
    longitude: String(meta.lon),
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,pressure_msl,visibility",
    hourly: "temperature_2m,relative_humidity_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max,sunrise,sunset",
    timezone: "auto",
    forecast_days: "7",
    wind_speed_unit: "kmh",
    visibility_unit: "km",
    precipitation_unit: "mm",
  });
  const res = await fetch(`${FORECAST_URL}?${params}`);
  if (!res.ok) throw new Error(`Open-Meteo forecast ${res.status}`);
  const d = await res.json();
  const cur = d.current;
  const days = (d.daily.time as string[]).map((time, i) => ({
    nameKey: "days." + ["today", "tue", "wed", "thu", "fri", "sat", "sun"][i % 7],
    cond: toCond(d.daily.weather_code[i], 12),
    rain: Math.round(d.daily.precipitation_probability_max[i] ?? 0),
    min: d.daily.temperature_2m_min[i],
    max: d.daily.temperature_2m_max[i],
  })) satisfies Day[];

  return {
    ...meta,
    updated: cur.time ? new Date(cur.time).getTime() : Date.now(),
    hour: new Date(cur.time).getHours(),
    cond: toCond(cur.weather_code, new Date(cur.time).getHours()),
    t: cur.temperature_2m,
    feels: cur.apparent_temperature,
    rain: Math.round(cur.precipitation ?? 0),
    wind: Math.round(cur.wind_speed_10m),
    hum: cur.relative_humidity_2m,
    uv: uvIndex(d.daily.uv_index_max ?? []),
    vis: Math.round(cur.visibility / 1000),
    press: cur.pressure_msl,
    aqi: await fetchAqi(meta.lat, meta.lon),
    sunrise: new Date(d.daily.sunrise?.[0] ?? cur.time ?? Date.now()).getTime(),
    sunset: new Date(d.daily.sunset?.[0] ?? cur.time ?? Date.now()).getTime(),
    hourly: d.hourly.temperature_2m.map((t: number, i: number) =>
      toHour(
        {
          time: d.hourly.time[i],
          t,
          rh: d.hourly.relative_humidity_2m[i],
          wind: d.hourly.wind_speed_10m[i],
          prec: d.hourly.precipitation[i],
          prec60: d.hourly.precipitation_probability[i],
          code: d.hourly.weather_code[i],
        },
        i,
      ),
    ),
    daily: days,
  };
}

/** Air quality via Open-Meteo's air-quality API; falls back to a rough default. */
async function fetchAqi(lat: number, lon: number): Promise<number> {
  try {
    const p = new URLSearchParams({
      latitude: String(lat),
      longitude: String(lon),
      current: "european_aqi",
      forecast_days: "1",
    });
    const res = await fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?${p}`);
    if (!res.ok) throw new Error(String(res.status));
    const d = await res.json();
    const v = d.current?.european_aqi;
    return typeof v === "number" && v >= 0 ? Math.round(v) : 28;
  } catch {
    return 28;
  }
}

function uvIndex(maxs: number[]): number {
  if (!maxs.length) return 0;
  const max = Math.max(...maxs);
  return Math.max(0, Math.min(11, Math.round(max)));
}

/* ---------------- React Query hooks ---------------- */

export const QK = {
  city: (id: string) => ["city", id],
  search: (q: string) => ["search", q],
};

export function useCity(meta: CityMeta | null | undefined) {
  return useQuery({
    queryKey: QK.city(meta?.id ?? "none"),
    queryFn: () => fetchWeather(meta!),
    enabled: !!meta,
    // Keep stale data on screen while refetching so the UI doesn't flash.
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
    refetchInterval: 1000 * 60 * 5,
  });
}

export function useCitySearch(q: string, enabled: boolean, language: string) {
  const trimmed = q.trim();
  return useQuery({
    queryKey: QK.search(`${trimmed.toLowerCase()}:${language}`),
    queryFn: () => searchCities(trimmed, language),
    enabled: enabled && trimmed.length >= 2,
    staleTime: 1000 * 60 * 10,
  });
}

async function searchCities(q: string, language: string): Promise<SearchResult[]> {
  const p = new URLSearchParams({
    name: q,
    count: "6",
    language: language === "fa" ? "fa" : "en",
    format: "json",
  });
  const res = await fetch(`${GEO_URL}?${p}`);
  if (!res.ok) throw new Error(`Open-Meteo geocoding ${res.status}`);
  const d = await res.json();
  return (d.results ?? []).map((r: Record<string, unknown>) => ({
    id: r.id as number,
    name: r.name as string,
    country: (r.country ?? (r.country_code as string)) as string,
    latitude: r.latitude as number,
    longitude: r.longitude as number,
  }));
}
