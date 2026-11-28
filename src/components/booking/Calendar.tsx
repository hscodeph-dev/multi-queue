"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { addDays, bookingConfig, isBookableDate, nowInTz } from "@/lib/booking";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const pad = (n: number) => String(n).padStart(2, "0");

export function Calendar({ value, onChange, now }: { value: string; onChange: (d: string) => void; now: Date }) {
  const today = nowInTz(now).date;
  const last = addDays(today, bookingConfig.advanceDays);
  const [ym, setYm] = useState({ y: Number(today.slice(0, 4)), m: Number(today.slice(5, 7)) - 1 });
  const first = new Date(Date.UTC(ym.y, ym.m, 1));
  const lead = first.getUTCDay();
  const dim = new Date(Date.UTC(ym.y, ym.m + 1, 0)).getUTCDate();
  const rows = Math.ceil((lead + dim) / 7);
  const key = (y: number, m: number) => y * 12 + m;
  const canPrev = key(ym.y, ym.m) > key(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1);
  const canNext = key(ym.y, ym.m) < key(Number(last.slice(0, 4)), Number(last.slice(5, 7)) - 1);
  const go = (n: number) => setYm((c) => { const d = new Date(Date.UTC(c.y, c.m + n, 1)); return { y: d.getUTCFullYear(), m: d.getUTCMonth() }; });
  const nav = "grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-40 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-100";

  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold" aria-live="polite">{first.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })}</h2>
        <div className="flex gap-2">
          <button type="button" className={nav} onClick={() => go(-1)} disabled={!canPrev} aria-label="Previous month"><ChevronLeft size={18} /></button>
          <button type="button" className={nav} onClick={() => go(1)} disabled={!canNext} aria-label="Next month"><ChevronRight size={18} /></button>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-7 text-center text-sm text-slate-500 dark:text-slate-400">
        {DAYS.map((d) => <div key={d} className="pb-2">{d}</div>)}
      </div>
      <div className="grid grid-cols-7 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700" role="grid" aria-label="Appointment dates">
        {Array.from({ length: rows * 7 }, (_, i) => {
          const day = i - lead + 1;
          const d = new Date(Date.UTC(ym.y, ym.m, day));
          const inMonth = day >= 1 && day <= dim;
          const date = `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
          const ok = inMonth && isBookableDate(date, now);
          const sel = ok && value === date;
          return (
            <button key={i} type="button" role="gridcell" disabled={!ok} aria-selected={sel} aria-label={ok ? `${date}, available` : undefined}
              onClick={() => onChange(date)}
              className={`relative grid h-12 place-items-center border-b border-r border-slate-100 text-sm transition dark:border-slate-700 sm:h-[62px] sm:text-base
                ${sel ? "z-10 rounded-lg bg-[#1E6BF5] font-semibold text-white shadow-lg shadow-blue-500/30"
                  : ok ? "hover:bg-blue-50 dark:hover:bg-slate-700"
                  : inMonth ? "cursor-not-allowed text-slate-400 dark:text-slate-600" : "cursor-default text-slate-300 dark:text-slate-700"}`}>
              {d.getUTCDate()}
              {ok && <span className={`absolute bottom-2 h-1 w-1 rounded-full ${sel ? "bg-white" : "bg-blue-600"}`} aria-hidden />}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Dots mark days on the default schedule (Mon to Fri). Live availability arrives in Phase 5.</p>
    </div>
  );
}
