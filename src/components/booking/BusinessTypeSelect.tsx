"use client";
import { useState } from "react";
import { Check, ChevronDown, Search, Tag } from "lucide-react";
import { businessTypes } from "@/lib/booking";

export function BusinessTypeSelect({ value, onChange, invalid }: { value: string; onChange: (v: string) => void; invalid?: boolean }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const list = businessTypes.filter((t) => t.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="relative" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <button type="button" aria-haspopup="listbox" aria-expanded={open} onClick={() => { setOpen(!open); setQ(""); }}
        className={`flex h-12 w-full items-center gap-3 rounded-xl border bg-white px-3 text-left transition focus-visible:border-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500/40 dark:bg-slate-900 ${invalid ? "border-red-500" : "border-slate-300 dark:border-slate-600"}`}>
        <Tag size={18} className="text-slate-500" aria-hidden />
        <span className={`flex-1 ${value ? "" : "text-slate-400"}`}>{value || "Select business type"}</span>
        <ChevronDown size={18} className={`transition ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
      {open && (
        <div className="absolute z-30 mt-2 w-full rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-600 dark:bg-slate-800">
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-2 dark:border-slate-600">
            <Search size={16} className="text-slate-400" aria-hidden />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search business types" aria-label="Search business types" className="h-9 w-full bg-transparent outline-none" />
          </div>
          <ul role="listbox" className="mt-2 max-h-56 overflow-auto">
            {list.map((t) => (
              <li key={t} role="option" aria-selected={t === value}>
                <button type="button" onClick={() => { onChange(t); setOpen(false); }} className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left hover:bg-blue-50 dark:hover:bg-slate-700">
                  {t}{t === value && <Check size={16} className="text-blue-600" aria-hidden />}
                </button>
              </li>
            ))}
            {list.length === 0 && <li className="px-3 py-2 text-sm text-slate-500">No match. Choose Other to enter your own.</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
