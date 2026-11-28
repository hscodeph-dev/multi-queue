import Link from "next/link";

export function WelcomeBanner() {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-sky-100 via-blue-100 to-indigo-100 p-6 dark:from-slate-800 dark:via-slate-800 dark:to-indigo-950 sm:p-10">
      <div className="relative z-10 max-w-lg">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#0B1B4D] dark:text-white sm:text-4xl">Your Business Journey Starts Here</h1>
        <p className="mt-3 text-slate-700 dark:text-slate-300">Book an appointment, track your requests, and get access to your Queue Management Dashboard.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/account/book" className="inline-flex rounded-xl bg-gradient-to-r from-[#2196F3] to-[#7C3AED] px-5 py-2.5 font-semibold text-white shadow-lg shadow-blue-500/25">Book an Appointment</Link>
          <Link href="/how-it-works" className="inline-flex rounded-xl border border-slate-300 bg-white/70 px-5 py-2.5 font-medium dark:border-slate-600 dark:bg-slate-900/40">Learn How It Works</Link>
        </div>
      </div>
      <svg className="pointer-events-none absolute -bottom-2 right-4 hidden h-52 w-72 md:block" viewBox="0 0 288 208" aria-hidden>
        <rect x="150" y="40" width="110" height="150" rx="10" fill="#fff" stroke="#93c5fd" strokeWidth="3" />
        {[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={166 + c * 32} y={58 + r * 32} width="18" height="18" rx="3" fill={(r + c) % 2 ? "#bfdbfe" : "#60a5fa"} />))}
        <rect x="30" y="90" width="100" height="100" rx="10" fill="#fff" stroke="#a5b4fc" strokeWidth="3" />
        <rect x="46" y="108" width="68" height="12" rx="6" fill="#6366f1" />
        <rect x="46" y="130" width="50" height="8" rx="4" fill="#c7d2fe" /><rect x="46" y="146" width="60" height="8" rx="4" fill="#c7d2fe" />
        <circle cx="236" cy="28" r="18" fill="#2196F3" /><path d="M228 28l6 6 11-12" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="0" y="190" width="288" height="6" rx="3" fill="#93c5fd" />
      </svg>
    </section>
  );
}
