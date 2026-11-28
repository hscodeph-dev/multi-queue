"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Search } from "lucide-react";
import { humanize } from "@/lib/format";

export type Col = { key: string; label: string; badge?: boolean; href?: string };
export type Row = Record<string, string | number | null>;

const tone = (v: string) =>
  ["active", "approved", "completed", "serving"].includes(v) ? "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200"
  : ["pending", "pending_activation", "rescheduled", "waiting"].includes(v) ? "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-100"
  : ["expired", "rejected", "suspended", "cancelled"].includes(v) ? "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200"
  : "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200";

const PAGE = 10;

export function DataTable({ columns, rows, filterKey, empty }: { columns: Col[]; rows: Row[]; filterKey?: string; empty: string }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("");
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);
  const [page, setPage] = useState(0);

  const options = useMemo(() => (filterKey ? [...new Set(rows.map((r) => String(r[filterKey] ?? "")).filter(Boolean))] : []), [rows, filterKey]);
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let out = rows.filter((r) => (!filter || r[filterKey!] === filter) &&
      (!needle || Object.entries(r).some(([k, v]) => !k.startsWith("_sort_") && !k.startsWith("_href") && String(v ?? "").toLowerCase().includes(needle))));
    if (sort) out = [...out].sort((a, b) => {
      const x = a[`_sort_${sort.key}`] ?? a[sort.key] ?? "", y = b[`_sort_${sort.key}`] ?? b[sort.key] ?? "";
      return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y))) * sort.dir;
    });
    return out;
  }, [rows, q, filter, sort, filterKey]);

  const pages = Math.max(1, Math.ceil(shown.length / PAGE));
  const cur = Math.min(page, pages - 1);
  const view = shown.slice(cur * PAGE, cur * PAGE + PAGE);
  const ctl = "h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-600 dark:bg-slate-900";

  if (rows.length === 0) return <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-slate-600 dark:border-slate-600 dark:text-slate-300">{empty}</div>;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-52 flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-3 text-slate-400" aria-hidden />
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} aria-label="Search table" placeholder="Search..." className={`${ctl} w-full pl-9`} />
        </div>
        {filterKey && (
          <select value={filter} onChange={(e) => { setFilter(e.target.value); setPage(0); }} aria-label={`Filter by ${filterKey}`} className={ctl}>
            <option value="">All {filterKey}</option>
            {options.map((o) => <option key={o} value={o}>{humanize(o)}</option>)}
          </select>
        )}
      </div>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300">
            <tr>{columns.map((c) => {
              const s = sort?.key === c.key;
              return (
                <th key={c.key} scope="col" aria-sort={s ? (sort!.dir === 1 ? "ascending" : "descending") : "none"} className="whitespace-nowrap px-4 py-3 font-semibold">
                  <button onClick={() => setSort(s && sort!.dir === -1 ? null : { key: c.key, dir: s ? -1 : 1 })} className="inline-flex items-center gap-1">
                    {c.label}{s ? (sort!.dir === 1 ? <ArrowUp size={14} /> : <ArrowDown size={14} />) : <ArrowUpDown size={14} className="opacity-40" />}
                  </button>
                </th>
              );
            })}</tr>
          </thead>
          <tbody>
            {view.map((r, i) => (
              <tr key={i} className="border-b border-slate-100 last:border-0 dark:border-slate-700">
                {columns.map((c) => {
                  const v = r[c.key];
                  return <td key={c.key} className="whitespace-nowrap px-4 py-3">
                    {c.href ? <Link href={String(r[c.href])} className="font-medium text-primary hover:underline">{v}</Link> : c.badge && v ? <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${tone(String(v))}`}>{humanize(String(v))}</span> : (v ?? "-")}
                  </td>;
                })}
              </tr>
            ))}
            {view.length === 0 && <tr><td colSpan={columns.length} className="px-4 py-10 text-center text-slate-500">No results match your search.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-300">
        <span>{shown.length === 0 ? "0 results" : `Showing ${cur * PAGE + 1}-${Math.min(shown.length, cur * PAGE + PAGE)} of ${shown.length}`}</span>
        <div className="flex gap-2">
          <button className={`${ctl} disabled:opacity-40`} disabled={cur === 0} onClick={() => setPage(cur - 1)}>Previous</button>
          <button className={`${ctl} disabled:opacity-40`} disabled={cur >= pages - 1} onClick={() => setPage(cur + 1)}>Next</button>
        </div>
      </div>
    </div>
  );
}
