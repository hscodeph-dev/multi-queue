"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { addDays, daysInclusive, formatLong } from "@/lib/booking";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const pad = (n: number) => String(n).padStart(2, "0");

/** Pick a start date, then an end date (both inclusive). Weekdays and weekends are both selectable. */
export function RangePicker({ from, to, onChange, today, error }: { from: string; to: string; onChange: (from: string, to: string) => void; today: string; error?: string }) {
  const [ym, setYm] = useState({ y: Number(today.slice(0, 4)), m: Number(today.slice(5, 7)) - 1 });
  const last = addDays(today, 730);
  const key = (y: number, m: number) => y * 12 + m;
  const first = new Date(Date.UTC(ym.y, ym.m, 1)), lead = first.getUTCDay();
  const dim = new Date(Date.UTC(ym.y, ym.m + 1, 0)).getUTCDate(), rows = Math.ceil((lead + dim) / 7);
  const go = (n: number) => setYm((c) => { const d = new Date(Date.UTC(c.y, c.m + n, 1)); return { y: d.getUTCFullYear(), m: d.getUTCMonth() }; });
  const pick = (d: string) => (!from || to || d < from ? onChange(d, "") : onChange(from, d));
  const nav = "grid h-9 w-9 place-items-center rounded-lg border border-slate-200 bg-white shadow-sm disabled:opacity-40 dark:border-slate-600 dark:bg-slate-700";
  const n = from && to ? daysInclusive(from, to) : 0;
  const chip = (label: string, v: string) => <div className="rounded-xl bg-blue-50 px-3 py-2 dark:bg-slate-900/60"><p className="text-xs text-slate-500 dark:text-slate-400">{label}</p><p className="text-sm font-semibold">{v}</p></div>;

  return (
    <div>
      <div className="flex items-center justify-between">
        <h3 className="font-semibold" aria-live="polite">{first.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })}</h3>
        <div className="flex gap-2">
          <button type="button" className={nav} onClick={() => go(-1)} disabled={key(ym.y, ym.m) <= key(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1)} aria-label="Previous month"><ChevronLeft size={16} /></button>
          <button type="button" className={nav} onClick={() => go(1)} disabled={key(ym.y, ym.m) >= key(Number(last.slice(0, 4)), Number(last.slice(5, 7)) - 1)} aria-label="Next month"><ChevronRight size={16} /></button>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-7 text-center text-xs text-slate-500 dark:text-slate-400">{DAYS.map((d) => <div key={d} className="pb-1">{d}</div>)}</div>
      <div className="grid grid-cols-7 gap-y-1" role="grid" aria-label="Requested access period">
        {Array.from({ length: rows * 7 }, (_, i) => {
          const day = i - lead + 1, inMonth = day >= 1 && day <= dim;
          if (!inMonth) return <span key={i} />;
          const date = `${ym.y}-${pad(ym.m + 1)}-${pad(day)}`;
          const ok = date >= today && date <= last, edge = date === from || date === to, mid = !!from && !!to && date > from && date < to;
          return (
            <button key={i} type="button" role="gridcell" disabled={!ok} aria-selected={edge} aria-label={formatLong(date)} onClick={() => pick(date)}
              className={`h-10 text-sm transition ${edge ? "rounded-lg bg-[#1E6BF5] font-semibold text-white shadow" : mid ? "bg-blue-100 dark:bg-blue-950" : ok ? "rounded-lg hover:bg-blue-50 dark:hover:bg-slate-700" : "cursor-not-allowed text-slate-300 dark:text-slate-600"}`}>{day}</button>
          );
        })}
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        {chip("Date From", from ? formatLong(from) : "Select a start date")}{chip("Date To", to ? formatLong(to) : "Select an end date")}{chip("Requested duration", n ? `${n} Calendar Day${n === 1 ? "" : "s"}` : "-")}
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}
