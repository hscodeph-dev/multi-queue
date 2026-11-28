import { faqs } from "@/lib/site";
import { card } from "@/lib/ui";

export function Faq({ limit }: { limit?: number }) {
  return (
    <div className="space-y-3">
      {faqs.slice(0, limit).map((f) => (
        <details key={f.q} className={`${card} group !p-0`}>
          <summary className="cursor-pointer list-none px-6 py-4 font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">{f.q}</summary>
          <p className="px-6 pb-5 text-slate-600 dark:text-slate-300">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
