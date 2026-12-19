"use client";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import {
  Sun,
  Moon,
  Cloud,
  CloudRain,
  CloudSun,
  CloudMoon,
  CloudLightning,
  CloudSnow,
  CloudFog,
} from "lucide-react";

export type Cond =
  | "sunny"
  | "partly"
  | "cloudy"
  | "rain"
  | "storm"
  | "snow"
  | "fog"
  | "clear-night"
  | "cloudy-night";

const cx = (...a: (string | false | undefined)[]) => a.filter(Boolean).join(" ");

/* ---------- Weather Icon (variants: condition, size) ---------- */
const iconMap = {
  sunny: [Sun, "text-accent"],
  partly: [CloudSun, "text-accent"],
  cloudy: [Cloud, "text-slate-400"],
  rain: [CloudRain, "text-primary"],
  storm: [CloudLightning, "text-violet-500"],
  snow: [CloudSnow, "text-sky-300"],
  fog: [CloudFog, "text-slate-400"],
  "clear-night": [Moon, "text-indigo-300"],
  "cloudy-night": [CloudMoon, "text-indigo-300"],
} as const;
export function WeatherIcon({
  cond,
  size = 24,
  className,
}: {
  cond: Cond;
  size?: number;
  className?: string;
}) {
  const [I, c] = iconMap[cond];
  return <I size={size} strokeWidth={1.75} className={cx(c, className)} aria-hidden />;
}

/* ---------- Button (variants: primary, soft, ghost, outline; sizes: sm, md, icon) ---------- */
type BV = "primary" | "soft" | "ghost" | "outline";
export function Button({
  variant = "soft",
  size = "md",
  className,
  ...p
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BV; size?: "sm" | "md" | "icon" }) {
  const v: Record<BV, string> = {
    primary: "bg-primary text-white shadow-sm hover:bg-blue-600 active:bg-blue-700",
    soft: "bg-soft text-primary hover:bg-primary/20 active:bg-primary/30",
    ghost: "text-muted hover:bg-soft hover:text-ink active:bg-primary/20",
    outline: "border border-line text-ink hover:bg-soft active:bg-primary/20",
  };
  const s = { sm: "h-8 px-3 text-xs", md: "h-10 px-4 text-sm", icon: "size-10" };
  return (
    <button
      {...p}
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition active:scale-[.97] focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50 cursor-pointer",
        v[variant],
        s[size],
        className,
      )}
    />
  );
}

/* ---------- Card (variants: default, flat, hero) ---------- */
export function Card({
  title,
  icon,
  action,
  variant = "default",
  className,
  children,
}: {
  title?: string;
  icon?: ReactNode;
  action?: ReactNode;
  variant?: "default" | "flat" | "hero";
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={cx(
        "rounded-[20px] border border-line p-5 backdrop-blur-xl",
        variant === "flat" ? "bg-soft" : "bg-card shadow-card",
        variant === "hero" && "p-6 md:p-8",
        className,
      )}
    >
      {title && (
        <header className="mb-4 flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
            {icon}
            {title}
          </h3>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

/* ---------- Input (variants: default, search) ---------- */
export function Input({
  icon,
  className,
  ...p
}: InputHTMLAttributes<HTMLInputElement> & { icon?: ReactNode }) {
  return (
    <label
      className={cx(
        "flex h-11 items-center gap-2 rounded-xl border border-line bg-card px-3 text-muted transition hover:border-primary/40 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15",
        className,
      )}
    >
      {icon}
      <input
        {...p}
        className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted"
      />
    </label>
  );
}

/* ---------- Tabs ---------- */
export function Tabs<T extends string>({
  items,
  value,
  onChange,
}: {
  items: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div role="tablist" className="inline-flex rounded-xl bg-soft p-1">
      {items.map((i) => (
        <button
          key={i.id}
          role="tab"
          aria-selected={value === i.id}
          onClick={() => onChange(i.id)}
          className={cx(
            "cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-primary",
            value === i.id ? "bg-card text-primary shadow-sm" : "text-muted hover:text-ink",
          )}
        >
          {i.label}
        </button>
      ))}
    </div>
  );
}

/* ---------- Toggle (segmented 2-option or icon switch) ---------- */
export function Toggle({
  options,
  value,
  onChange,
  label,
}: {
  options: { id: string; node: ReactNode }[];
  value: string;
  onChange: (v: string) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-xl bg-soft p-1">
      {options.map((o) => (
        <button
          key={o.id}
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          aria-label={o.id}
          className={cx(
            "flex h-8 min-w-9 cursor-pointer items-center justify-center rounded-lg px-2 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-primary",
            value === o.id ? "bg-primary text-white shadow-sm" : "text-muted hover:text-ink",
          )}
        >
          {o.node}
        </button>
      ))}
    </div>
  );
}

export const Skeleton = ({ className }: { className?: string }) => (
  <div className={cx("skeleton", className)} />
);
export { cx };
