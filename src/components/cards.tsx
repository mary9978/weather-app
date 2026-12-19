"use client";
import { useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Droplets,
  Wind,
  Sun,
  Eye,
  Gauge,
  Sunrise,
  Sunset,
  ArrowUp,
  Thermometer,
  Leaf,
  CloudOff,
  SearchX,
  MapPin,
  RefreshCw,
  Search,
  Clock,
} from "lucide-react";
import { Card, Skeleton, Tabs, WeatherIcon, Button, cx } from "./ui";
import {
  aqiLevel,
  condKey,
  daily,
  fmtDateTime,
  hourLabel,
  hourly,
  type City,
} from "../data";
import { localDigits, type Language } from "../i18n";

type Fmt = (c: number) => number;
const Deg = ({ v }: { v: number }) => <>{Math.round(v)}°</>;

/** "05:42" style clock from an epoch, matching the ui's src of hourLabel. */
const fmtTime = (ts: number, lang: Language) =>
  new Intl.DateTimeFormat(lang === "fa" ? "fa-IR" : "en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(ts));

/** Percent of daylight that has elapsed (0 before sunrise, 100 after sunset). */
function sunProgress(sunrise: number, sunset: number): number {
  const now = Date.now();
  if (now <= sunrise) return 0;
  if (now >= sunset) return 100;
  return Math.round(((now - sunrise) / (sunset - sunrise)) * 100);
}

export function Hero({
  city,
  f,
  sel,
}: {
  city: City;
  f: Fmt;
  /** Optional selected hour (index into the 24-h series) to preview in place of "now". */
  sel?: number;
}) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as Language;
  const hrs = hourly(city, 24);
  const cur = hrs[Math.min(sel ?? 0, hrs.length - 1)];
  const hi = Math.max(...hrs.map((h) => h.t)),
    lo = Math.min(...hrs.map((h) => h.t));
  const night = cur.cond.includes("night");
  const { date, time } = fmtDateTime(city.updated, lang);
  return (
    <Card variant="hero" className="relative overflow-hidden lg:col-span-2">
      <div
        className="pointer-events-none absolute -right-10 -top-10 size-72 rounded-full opacity-60 blur-3xl"
        style={{ background: night ? "#6366f1" : "#f59e0b", opacity: 0.22 }}
      />
      <div className="relative flex flex-wrap items-start justify-between gap-6">
        <div>
          <div className="flex items-center gap-1.5 text-sm text-muted">
            <MapPin size={14} />
            {city.country}
          </div>
          <h1 className="mt-1 text-[28px] font-semibold tracking-tight">{city.name}</h1>
          <p className="mt-1 text-sm text-muted">
            {date} · {time} {t("hero.local")}
          </p>
        </div>
        <WeatherIcon cond={cur.cond} size={104} className="drop-shadow-lg max-md:size-20" />
      </div>
      <div className="relative mt-4 flex flex-wrap items-end gap-x-8 gap-y-4">
        <div className="text-[88px] font-light leading-none tracking-tighter max-md:text-[72px]">
          <span className="text-accent">
            <Deg v={f(cur.t)} />
          </span>
        </div>
        <div className="pb-2">
          <p className="text-lg font-medium">{t(condKey(cur.cond))}</p>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
            <Thermometer size={14} className="text-accent" />
            {sel !== undefined ? (
              <>
                {hourLabel(cur, sel, lang)}
                <span className="size-1 rounded-full bg-muted" />
                <Clock size={13} />
              </>
            ) : (
              <>
                {t("hero.feelsLike")} <Deg v={f(city.feels)} />
              </>
            )}
          </p>
          <p className="mt-1 text-sm text-muted">
            {t("hero.highLabel")}: <Deg v={f(hi)} /> &nbsp; {t("hero.lowLabel")}: <Deg v={f(lo)} />
          </p>
        </div>
      </div>
    </Card>
  );
}

function Stat({
  icon,
  label,
  value,
  sub,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  children?: React.ReactNode;
}) {
  return (
    <Card title={label} icon={icon} className="p-4">
      <div className="flex items-end justify-between">
        <div>
          <div className="text-2xl font-semibold tracking-tight">{value}</div>
          {sub && <div className="mt-1 text-xs text-muted">{sub}</div>}
        </div>
        {children}
      </div>
    </Card>
  );
}

export function Stats({ city }: { city: City }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as Language;
  const num = (n: number) => localDigits(n, lang);
  const kmh = t("unitKmh");
  const km = t("unitKm");
  const uvL =
    city.uv <= 2
      ? t("stats.uvLow")
      : city.uv <= 5
        ? t("stats.uvModerate")
        : city.uv <= 7
          ? t("stats.uvHigh")
          : t("stats.uvVeryHigh");
  return (
    <>
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4 lg:col-span-3">
        <Stat
          icon={<Droplets size={14} />}
          label={t("stats.humidity")}
          value={`${num(city.hum)}%`}
          sub={city.hum > 70 ? t("stats.humid") : t("stats.comfortable")}
        />
        <Stat
          icon={<Wind size={14} />}
          label={t("stats.wind")}
          value={`${num(city.wind)} ${kmh}`}
          sub={t("stats.northEast")}
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-soft text-primary">
            <ArrowUp size={20} style={{ transform: "rotate(45deg)" }} />
          </span>
        </Stat>
        <Stat icon={<Sun size={14} />} label={t("stats.uvIndex")} value={num(city.uv)} sub={uvL}>
          <div className="mb-1 h-1.5 w-12 overflow-hidden rounded-full bg-soft">
            <div
              className="h-full rounded-full bg-accent"
              style={{ width: `${Math.min(100, city.uv * 9)}%` }}
            />
          </div>
        </Stat>
        <Stat
          icon={<Eye size={14} />}
          label={t("stats.visibility")}
          value={`${num(city.vis)} ${km}`}
          sub={city.vis > 10 ? t("stats.clearView") : t("stats.reduced")}
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-3">
        <Stat
          icon={<Gauge size={14} />}
          label={t("stats.pressure")}
          value={`${num(city.press)} hPa`}
          sub={city.press > 1013 ? t("stats.steadyHigh") : t("stats.fallingLow")}
        />
        <Card title={t("stats.sunriseSunset")} icon={<Sunrise size={14} />} className="p-4">
          <div className="flex items-center justify-between text-sm font-semibold">
            <span className="flex items-center gap-2">
              <Sunrise size={18} className="text-accent" />
              {localDigits(fmtTime(city.sunrise, lang), lang)}
            </span>
            <div className="mx-4 h-1.5 flex-1 rounded-full bg-soft">
              <div
                className="h-full rounded-full bg-gradient-to-r from-accent to-primary"
                style={{ width: `${sunProgress(city.sunrise, city.sunset)}%` }}
              />
            </div>
            <span className="flex items-center gap-2">
              <Sunset size={18} className="text-accent" />
              {localDigits(fmtTime(city.sunset, lang), lang)}
            </span>
          </div>
        </Card>
      </div>
    </>
  );
}

export function Hourly({
  city,
  f,
  sel,
  onSelect,
}: {
  city: City;
  f: Fmt;
  /** Index into the 24-h series currently previewed in the Hero. */
  sel: number;
  onSelect: (i: number) => void;
}) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as Language;
  const hrs = hourly(city, 24);
  return (
    <Card title={t("hourly.title")} className="lg:col-span-3">
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {hrs.map((h, i) => (
          <button
            key={i}
            onClick={() => onSelect(i)}
            aria-pressed={i === sel}
            className={cx(
              "flex w-[68px] shrink-0 cursor-pointer flex-col items-center gap-2 rounded-2xl border px-2 py-3 transition hover:-translate-y-0.5 hover:bg-soft focus-visible:outline-2 focus-visible:outline-primary active:scale-95",
              i === sel ? "border-primary bg-soft" : "border-transparent",
            )}
          >
            <span className="text-xs text-muted">{hourLabel(h, i, lang)}</span>
            <WeatherIcon cond={h.cond} size={24} />
            <span className="text-sm font-semibold">
              <Deg v={f(h.t)} />
            </span>
          </button>
        ))}
      </div>
    </Card>
  );
}

type Tab = "temp" | "rain" | "wind";
export function Chart({ city, f }: { city: City; f: Fmt }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as Language;
  const [tab, setTab] = useState<Tab>("temp");
  const [hover, setHover] = useState<number | null>(null);
  const ref = useRef<SVGSVGElement>(null);
  const hrs = useMemo(() => hourly(city, 48), [city]);
  const vals = hrs.map((h) => (tab === "temp" ? f(h.t) : tab === "rain" ? h.rain : h.wind));
  const unit = tab === "temp" ? "°" : tab === "rain" ? "%" : ` ${t("unitKmh")}`;
  const W = 800,
    H = 240,
    P = { l: 36, r: 12, t: 16, b: 28 };
  const min = tab === "temp" ? Math.min(...vals) - 2 : 0,
    max = tab === "temp" ? Math.max(...vals) + 2 : tab === "rain" ? 100 : Math.max(...vals) + 5;
  const x = (i: number) => P.l + (i / (vals.length - 1)) * (W - P.l - P.r);
  const y = (v: number) => P.t + (1 - (v - min) / (max - min)) * (H - P.t - P.b);
  let d = `M${x(0)},${y(vals[0])}`;
  for (let i = 0; i < vals.length - 1; i++) {
    const mx = (x(i) + x(i + 1)) / 2;
    d += ` C${mx},${y(vals[i])} ${mx},${y(vals[i + 1])} ${x(i + 1)},${y(vals[i + 1])}`;
  }
  const area = `${d} L${x(vals.length - 1)},${H - P.b} L${x(0)},${H - P.b} Z`;
  const color = tab === "temp" ? "#f59e0b" : "#3b82f6";
  const onMove = (e: React.MouseEvent | React.TouchEvent) => {
    const r = ref.current!.getBoundingClientRect();
    const cx0 = "touches" in e ? e.touches[0].clientX : e.clientX;
    const px = ((cx0 - r.left) / r.width) * W;
    setHover(
      Math.max(
        0,
        Math.min(vals.length - 1, Math.round(((px - P.l) / (W - P.l - P.r)) * (vals.length - 1))),
      ),
    );
  };
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((p) => min + (max - min) * p);
  return (
    <Card
      title={t("chart.title")}
      className="lg:col-span-2"
      action={
        <Tabs<Tab>
          value={tab}
          onChange={setTab}
          items={[
            { id: "temp", label: t("chart.temp") },
            { id: "rain", label: t("chart.rain") },
            { id: "wind", label: t("chart.wind") },
          ]}
        />
      }
    >
      <div className="relative">
        <svg
          ref={ref}
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full touch-pan-y"
          onMouseMove={onMove}
          onTouchMove={onMove}
          onMouseLeave={() => setHover(null)}
          role="img"
          aria-label={t("chart.aria")}
        >
          <defs>
            <linearGradient id="g" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={color} stopOpacity=".35" />
              <stop offset="1" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>
          {ticks.map((tck, i) => (
            <g key={i}>
              <line
                x1={P.l}
                x2={W - P.r}
                y1={y(tck)}
                y2={y(tck)}
                stroke="currentColor"
                className="text-line"
                strokeDasharray="3 5"
              />
              <text x={P.l - 8} y={y(tck) + 4} textAnchor="end" className="fill-muted" fontSize="11">
                {localDigits(Math.round(tck), lang)}
              </text>
            </g>
          ))}
          {hrs.map(
            (h, i) =>
              i % 6 === 0 && (
                <text
                  key={i}
                  x={x(i)}
                  y={H - 6}
                  textAnchor="middle"
                  className="fill-muted"
                  fontSize="11"
                >
                  {hourLabel(h, i, lang)}
                </text>
              ),
          )}
          <path d={area} fill="url(#g)" />
          <path d={d} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
          {hover !== null && (
            <g>
              <line
                x1={x(hover)}
                x2={x(hover)}
                y1={P.t}
                y2={H - P.b}
                stroke={color}
                strokeOpacity=".4"
              />
              <circle
                cx={x(hover)}
                cy={y(vals[hover])}
                r="6"
                fill={color}
                stroke="white"
                strokeWidth="3"
              />
            </g>
          )}
        </svg>
        {hover !== null && (
          <div
            className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-xl border border-line bg-[var(--c-card-solid)] px-3 py-1.5 text-xs shadow-card"
            style={{ left: `${(x(hover) / W) * 100}%` }}
          >
            <div className="text-muted">{hourLabel(hrs[hover], hover, lang)}</div>
            <div className="font-semibold">
              {localDigits(Math.round(vals[hover]), lang)}
              {unit}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

export function Week({ city, f }: { city: City; f: Fmt }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as Language;
  const days = daily(city);
  const lo = Math.min(...days.map((d) => d.min)),
    hi = Math.max(...days.map((d) => d.max));
  return (
    <Card title={t("week.title")} className="lg:row-span-2">
      <ul className="flex flex-col">
        {days.map((d, i) => (
          <li
            key={d.nameKey}
            className="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-2.5 transition hover:bg-soft active:bg-primary/15"
          >
            <span className={cx("w-11 text-sm", i === 0 ? "font-semibold" : "text-muted")}>
              {t(d.nameKey)}
            </span>
            <WeatherIcon cond={d.cond} size={22} />
            <span className="flex w-10 items-center gap-0.5 text-xs text-primary">
              <Droplets size={11} />
              {localDigits(d.rain, lang)}%
            </span>
            <span className="w-7 text-right text-xs text-muted">
              <Deg v={f(d.min)} />
            </span>
            <div className="relative h-1.5 flex-1 rounded-full bg-soft">
              <div
                className="absolute h-full rounded-full bg-gradient-to-r from-primary to-accent"
                style={{
                  left: `${((d.min - lo) / (hi - lo)) * 100}%`,
                  right: `${100 - ((d.max - lo) / (hi - lo)) * 100}%`,
                }}
              />
            </div>
            <span className="w-7 text-sm font-medium">
              <Deg v={f(d.max)} />
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function AirQuality({ city }: { city: City }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as Language;
  const a = aqiLevel(city.aqi);
  const R = 70,
    C = Math.PI * R,
    pct = Math.min(1, city.aqi / 200);
  return (
    <Card title={t("air.title")} icon={<Leaf size={14} />}>
      <div className="relative mx-auto w-[180px]">
        <svg viewBox="0 0 180 100" className="w-full">
          <path
            d="M20,90 A70,70 0 0 1 160,90"
            fill="none"
            stroke="currentColor"
            className="text-soft"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M20,90 A70,70 0 0 1 160,90"
            fill="none"
            stroke={a.c}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={`${C * pct} ${C}`}
            style={{ transition: "stroke-dasharray .6s" }}
          />
        </svg>
        <div className="absolute inset-x-0 bottom-0 text-center">
          <div className="text-3xl font-semibold leading-none">{localDigits(city.aqi, lang)}</div>
          <div className="text-xs text-muted">{t("air.aqi")}</div>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-center gap-2 text-sm font-medium">
        <span className="size-2.5 rounded-full" style={{ background: a.c }} />
        {t(a.l)}
      </div>
    </Card>
  );
}

export function DashboardSkeleton() {
  const { t } = useTranslation();
  return (
    <div className="grid gap-4 lg:grid-cols-3" aria-busy aria-label={t("status.loading")}>
      <Card variant="hero" className="lg:col-span-2">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="mt-3 h-4 w-56" />
        <Skeleton className="mt-8 h-20 w-48" />
        <Skeleton className="mt-4 h-4 w-40" />
      </Card>
      <div className="hidden lg:block" />
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4 lg:col-span-3">
        {[0, 1, 2, 3].map((i) => (
          <Card key={i} className="p-4">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="mt-4 h-7 w-20" />
          </Card>
        ))}
      </div>
      <Card className="lg:col-span-3">
        <div className="flex gap-2 overflow-hidden">
          {Array.from({ length: 12 }, (_, i) => (
            <Skeleton key={i} className="h-24 w-[68px] shrink-0" />
          ))}
        </div>
      </Card>
      <Card className="lg:col-span-2">
        <Skeleton className="h-60 w-full" />
      </Card>
      <Card>
        <div className="space-y-3">
          {Array.from({ length: 7 }, (_, i) => (
            <Skeleton key={i} className="h-8 w-full" />
          ))}
        </div>
      </Card>
    </div>
  );
}

export function ErrorState({
  kind,
  onRetry,
}: {
  kind: "notfound" | "network";
  onRetry: () => void;
}) {
  const { t } = useTranslation();
  const nf = kind === "notfound";
  return (
    <Card className="mx-auto mt-10 flex max-w-md flex-col items-center py-12 text-center">
      <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-red-500/10 text-red-500">
        {nf ? <SearchX size={28} /> : <CloudOff size={28} />}
      </div>
      <h2 className="text-lg font-semibold">
        {nf ? t("error.notFoundTitle") : t("error.networkTitle")}
      </h2>
      <p className="mt-1 max-w-xs text-sm text-muted">
        {nf ? t("error.notFoundBody") : t("error.networkBody")}
      </p>
      <Button variant="primary" className="mt-6" onClick={onRetry}>
        <RefreshCw size={16} />
        {t("error.retry")}
      </Button>
    </Card>
  );
}

export function EmptyState({ onSearch }: { onSearch: () => void }) {
  const { t } = useTranslation();
  return (
    <Card className="mx-auto mt-10 flex max-w-md flex-col items-center py-12 text-center">
      <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-soft text-primary">
        <MapPin size={28} />
      </div>
      <h2 className="text-lg font-semibold">{t("empty.title")}</h2>
      <p className="mt-1 max-w-xs text-sm text-muted">{t("empty.body")}</p>
      <Button variant="primary" className="mt-6" onClick={onSearch}>
        <Search size={16} />
        {t("empty.searchCities")}
      </Button>
    </Card>
  );
}
