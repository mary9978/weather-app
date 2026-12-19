"use client";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  CloudSun,
  Search,
  Plus,
  Moon,
  Sun,
  PanelLeftClose,
  PanelLeftOpen,
  Clock,
  MapPin,
  X,
  List,
} from "lucide-react";
import { Button, Input, Toggle, WeatherIcon, cx } from "../components/ui";
import {
  AirQuality,
  Chart,
  DashboardSkeleton,
  EmptyState,
  ErrorState,
  Hero,
  Hourly,
  Stats,
  Week,
} from "../components/cards";
import { bgMode, type CityMeta } from "../data";
import { localDigits, SUPPORTED_LANGUAGES, isRtl, type Language } from "../i18n";
import { useI18n } from "../i18n/I18nProvider";
import { type SearchResult, useCity, useCitySearch } from "../api/weather";
import { useCities } from "../store/cities";

const bgGrad: Record<string, string> = {
  sunny: "linear-gradient(160deg, var(--wx-tint) 0%, transparent 45%)",
  cloudy: "linear-gradient(160deg, var(--wx-tint) 0%, transparent 55%)",
  rainy: "linear-gradient(170deg, var(--wx-tint) 0%, var(--wx-tint2) 40%, transparent 75%)",
  night: "linear-gradient(170deg, var(--wx-tint2) 0%, var(--wx-tint) 35%, transparent 80%)",
};

/** Convert a geocoding result into a stable selectable city entry. */
function toMeta(r: SearchResult): CityMeta {
  return {
    id: `geo-${r.id}`,
    name: r.name,
    country: r.country,
    lat: r.latitude,
    lon: r.longitude,
  };
}

export default function Page() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as Language;
  const num = (n: number | string) => localDigits(n, lang);
  const { switchLang } = useI18n();
  const [dark, setDark] = useState(false);
  const [unit, setUnit] = useState("C");
  const [errKind, setErrKind] = useState<"notfound" | "network">("network");
  const [collapsed, setCollapsed] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [mSearch, setMSearch] = useState(false);

  // City list + selection live in the Zustand store (defaults to Tehran).
  const saved = useCities((s) => s.saved);
  const curId = useCities((s) => s.curId);
  const recents = useCities((s) => s.recents);
  const setCurrent = useCities((s) => s.setCurrent);
  const addCity = useCities((s) => s.addCity);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const curMeta = saved.find((c) => c.id === curId) ?? null;
  // Selected hourly slot (index) previewed in the Hero; resets when city changes.
  const [sel, setSel] = useState(0);
  useEffect(() => setSel(0), [curId]);

  // Live data via React Query for the selected city.
  const cityQ = useCity(curMeta);
  const city = cityQ.data ?? null;

  // Geocoding search (enabled only while the dropdown is open with a query).
  const searchQ = useCitySearch(q, open, lang);

  // Map status: no selection → empty; first load → loading; error → error; else live.
  const status: "live" | "loading" | "error" | "empty" = useMemo(() => {
    if (!curMeta) return "empty";
    if (cityQ.isError) return "error";
    if (cityQ.isPending && !cityQ.data) return "loading";
    return "live";
  }, [curMeta, cityQ]);

  const f = (c: number) => (unit === "F" ? (c * 9) / 5 + 32 : c);

  const choose = (m: CityMeta) => {
    addCity(m);
    setQ("");
    setOpen(false);
    setMSearch(false);
    setSheet(false);
  };

  const load = (id: string) => {
    const m = saved.find((c) => c.id === id);
    setCurrent(id);
    setMSearch(false);
    setOpen(false);
    if (!m) setErrKind("notfound");
  };

  const submit = () => {
    const r = searchQ.data?.[0];
    if (r) return choose(toMeta(r));
    if (q.trim()) {
      // No geocoding match — reflect it as a soft error in the dropdown instead.
      setOpen(true);
    }
  };

  const focusSearch = () => {
    setSheet(false);
    setMSearch(true);
    setOpen(true);
    setTimeout(
      () =>
        (
          Array.from(
            document.querySelectorAll<HTMLInputElement>(`input[aria-label="${t("nav.searchAria")}"]`),
          ).find((i) => i.offsetParent) ?? null
        )?.focus(),
      50,
    );
  };

  // Status is derived from React Query.
  const mode = city && status !== "empty" ? bgMode(city) : "cloudy";

  const searchBox = (
    <div className="relative w-full">
      <Input
        icon={<Search size={16} />}
        placeholder={t("nav.searchPlaceholder")}
        value={q}
        aria-label={t("nav.searchAria")}
        dir={isRtl(lang) ? "rtl" : "ltr"}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter") submit();
          if (e.key === "Escape") {
            setOpen(false);
            setMSearch(false);
          }
        }}
      />
      {open && (
        <>
          <div
            className="fixed inset-0 z-30"
            onClick={() => {
              setOpen(false);
              setMSearch(false);
            }}
          />
          <div
            className="absolute inset-x-0 top-12 z-40 rounded-2xl border border-line bg-[var(--c-card-solid)] p-2 shadow-card"
            style={{ animation: "pop .15s" }}
            role="listbox"
          >
            {!q ? (
              <>
                <p className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wider text-muted">
                  {t("nav.recentSearches")}
                </p>
                {recents.map((r) => (
                  <button
                    key={r}
                    onClick={() => {
                      const m = saved.find((x) => x.name === r);
                      if (m) return load(m.id);
                      // Not in saved — run a fresh geo search for that name.
                      setQ(r);
                      setOpen(true);
                    }}
                    className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-start text-sm hover:bg-soft focus-visible:bg-soft active:bg-primary/20"
                  >
                    <Clock size={15} className="text-muted" />
                    {r}
                  </button>
                ))}
              </>
            ) : searchQ.isFetching ? (
              <p className="px-3 py-4 text-center text-sm text-muted">…</p>
            ) : searchQ.data && searchQ.data.length ? (
              searchQ.data.map((r) => {
                const m = toMeta(r);
                return (
                  <button
                    key={m.id}
                    role="option"
                    onClick={() => choose(m)}
                    className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-start hover:bg-soft focus-visible:bg-soft active:bg-primary/20"
                  >
                    <MapPin size={15} className="text-primary" />
                    <span className="flex-1 text-sm">
                      <b className="font-medium">{r.name}</b>
                      <span className="text-muted">, {r.country}</span>
                    </span>
                  </button>
                );
              })
            ) : (
              <p className="px-3 py-4 text-center text-sm text-muted">{t("nav.noMatch", { q })}</p>
            )}
          </div>
        </>
      )}
    </div>
  );

  const list = (
    <ul className="flex flex-col gap-1">
      {saved.map((m) => (
        <li key={m.id}>
          <button
            onClick={() => load(m.id)}
            title={m.name}
            className={cx(
              "flex w-full cursor-pointer items-center gap-3 rounded-xl p-2.5 text-start transition active:scale-[.98] hover:bg-soft",
              m.id === curId && "bg-soft ring-1 ring-primary/40",
              collapsed && "lg:justify-center lg:px-0",
            )}
          >
            <MapPin size={16} className="text-muted" />
            <span className={cx("min-w-0 flex-1", collapsed && "lg:hidden")}>
              <span className="block truncate text-sm font-medium">{m.name}</span>
              <span className="block text-xs text-muted">{m.country}</span>
            </span>
            {m.id === curId && city && (
              <span className={cx("text-sm font-semibold", collapsed && "lg:hidden")}>
                {num(Math.round(f(city.t)))}°
              </span>
            )}
          </button>
        </li>
      ))}
    </ul>
  );

  const sidebarBody = (
    <>
      <div className="mb-3 flex items-center justify-between px-1">
        <span
          className={cx(
            "text-xs font-semibold uppercase tracking-wider text-muted",
            collapsed && "lg:hidden",
          )}
        >
          {t("nav.savedCities")}
        </span>
        <Button
          variant="ghost"
          size="icon"
          className="max-lg:hidden !size-8"
          onClick={() => setCollapsed(!collapsed)}
          aria-label={t("nav.toggleSidebar")}
        >
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </Button>
      </div>
      <div className="flex-1 overflow-y-auto">{list}</div>
      <Button variant="soft" className="mt-3 w-full" onClick={focusSearch}>
        <Plus size={16} />
        <span className={cx(collapsed && "lg:hidden")}>{t("nav.addCity")}</span>
      </Button>
    </>
  );

  return (
    <div
      data-weather={mode}
      className="min-h-screen bg-bg text-ink transition-colors duration-500"
      style={{ backgroundImage: bgGrad[mode], backgroundAttachment: "fixed" }}
    >
      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-card px-4 backdrop-blur-xl md:px-6">
        {mSearch ? (
          <div className="flex w-full items-center gap-2 md:hidden">
            {searchBox}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setMSearch(false);
                setOpen(false);
              }}
              aria-label={t("nav.closeSearch")}
            >
              <X size={18} />
            </Button>
          </div>
        ) : null}
        <div className={cx("flex items-center gap-2.5", mSearch && "max-md:hidden")}>
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
            <CloudSun size={20} />
          </span>
          <span className="text-base font-semibold tracking-tight max-sm:hidden">
            {t("appName")}
          </span>
        </div>
        <div className="mx-auto hidden w-full max-w-md md:block">{searchBox}</div>
        <div className={cx("ms-auto flex items-center gap-2 md:ms-0", mSearch && "max-md:hidden")}>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label={t("nav.searchAriaMobile")}
            onClick={focusSearch}
          >
            <Search size={20} />
          </Button>
          <Toggle
            label={t("languageAria")}
            value={lang}
            onChange={(v) => switchLang(v as Language)}
            options={SUPPORTED_LANGUAGES.map((l) => ({
              id: l,
              node: l.toUpperCase(),
            }))}
          />
          <Toggle
            label={t("unit")}
            value={unit}
            onChange={setUnit}
            options={[
              { id: "C", node: "°C" },
              { id: "F", node: "°F" },
            ]}
          />
          <Toggle
            label={t("theme")}
            value={dark ? "dark" : "light"}
            onChange={(v) => setDark(v === "dark")}
            options={[
              { id: "light", node: <Sun size={15} /> },
              { id: "dark", node: <Moon size={15} /> },
            ]}
          />
        </div>
      </header>

      <div className="flex">
        <aside
          className={cx(
            "sticky top-16 hidden h-[calc(100vh-64px)] shrink-0 flex-col border-e border-line bg-card/60 p-4 backdrop-blur-xl transition-[width] duration-300 lg:flex",
            collapsed ? "w-[88px]" : "w-72",
          )}
        >
          {sidebarBody}
        </aside>

        <main className="min-w-0 flex-1 p-4 pb-24 md:p-6 lg:pb-8 xl:p-8">
          <div
            className="mx-auto max-w-[1100px]"
            style={{ animation: "rise .4s" }}
            key={`${curId}-${status}`}
          >
            {status === "loading" && <DashboardSkeleton />}
            {status === "error" && <ErrorState kind={errKind} onRetry={() => cityQ.refetch()} />}
            {status === "empty" && <EmptyState onSearch={focusSearch} />}
            {status === "live" && city && (
              <div className="grid gap-4 lg:grid-cols-3">
                <Hero city={city} f={f} sel={sel} />
                <AirQuality city={city} />
                <Stats city={city} />
                <Hourly city={city} f={f} sel={sel} onSelect={setSel} />
                <Chart city={city} f={f} />
                <Week city={city} f={f} />
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Mobile / tablet bottom sheet */}
      <div className="fixed inset-x-0 bottom-0 z-40 lg:hidden">
        {sheet && <div className="fixed inset-0 bg-black/40" onClick={() => setSheet(false)} />}
        <div
          className={cx(
            "relative flex max-h-[75vh] flex-col rounded-t-[24px] border border-line bg-[var(--c-card-solid)] p-4 shadow-card transition-transform duration-300",
            sheet ? "translate-y-0" : "translate-y-[calc(100%-64px)]",
          )}
        >
          <button
            onClick={() => setSheet(!sheet)}
            className="mx-auto mb-3 flex h-8 w-full cursor-pointer flex-col items-center justify-center gap-1 focus-visible:outline-2 focus-visible:outline-primary"
            aria-label={t("nav.savedCities")}
          >
            <span className="h-1 w-10 rounded-full bg-muted/40" />
            <span className="flex items-center gap-1.5 text-xs font-medium text-muted">
              <List size={13} />
              {t("nav.savedCitiesCount", { count: num(saved.length) })}
            </span>
          </button>
          <div className="flex min-h-0 flex-1 flex-col">{sidebarBody}</div>
        </div>
      </div>
    </div>
  );
}
