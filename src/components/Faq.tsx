import { ChevronDown } from "lucide-react";
import { faqs } from "@/lib/site";

export function Faq({ limit }: { limit?: number }) {
  return (
    <div className="space-y-3">
      {faqs.slice(0, limit).map((f) => (
        <details key={f.q} className="group rounded-xl border border-slate-200 bg-white shadow-sm open:shadow-md dark:border-slate-700 dark:bg-slate-800">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
            {f.q}<ChevronDown size={18} className="shrink-0 text-slate-400 transition group-open:rotate-180" aria-hidden />
          </summary>
          <p className="px-5 pb-5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
