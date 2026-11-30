import { Check, Lock, User } from "lucide-react";

/** Deterministic QR-style pattern (decorative only; not a real QR code). */
export function QrMock({ className = "h-24 w-24" }: { className?: string }) {
  const N = 11, finder = (r: number, c: number) => (r < 3 || r >= N - 3) && (c < 3 || c >= N - 3) && !(r >= N - 3 && c >= N - 3);
  const edge = (r: number, c: number) => { const rr = r % (N - 3) , cc = c % (N - 3); return rr === 0 || rr === 2 || cc === 0 || cc === 2 || (rr === 1 && cc === 1) ? true : false; };
  return (
    <div className={`grid ${className} rounded-md bg-white p-1.5`} style={{ gridTemplateColumns: `repeat(${N}, 1fr)` }} aria-hidden>
      {Array.from({ length: N * N }, (_, i) => { const r = Math.floor(i / N), c = i % N; const on = finder(r, c) ? edge(r, c) : (r * 7 + c * 13 + r * c) % 3 === 0; return <span key={i} className={on ? "bg-slate-900" : "bg-white"} />; })}
    </div>
  );
}

/** Friendly decorative vector figure (original artwork, not a photo). */
export function PersonArt({ className = "h-72 w-60" }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 300" className={className} role="img" aria-label="Friendly assistant illustration">
      <path d="M40 300c0-62 36-92 80-92s80 30 80 92z" fill="#1E40AF" />
      <path d="M96 208l24 44 24-44-24-14z" fill="#fff" /><path d="M96 208l24 44-34-6z" fill="#E2E8F0" /><path d="M144 208l-24 44 34-6z" fill="#E2E8F0" />
      <rect x="104" y="170" width="32" height="34" rx="14" fill="#F2C6A0" />
      <ellipse cx="120" cy="120" rx="48" ry="54" fill="#2B1D1A" />
      <ellipse cx="120" cy="130" rx="38" ry="44" fill="#F5CFAE" />
      <path d="M80 118c6-34 46-44 78-20 6 6 4 14 2 18-14-16-50-18-70 6-4 2-10 2-10-4z" fill="#2B1D1A" />
      <circle cx="105" cy="132" r="3.500" fill="#2B1D1A" /><circle cx="135" cy="132" r="3.500" fill="#2B1D1A" />
      <path d="M106 152c8 8 20 8 28 0" stroke="#B4533C" strokeWidth="3.500" fill="none" strokeLinecap="round" />
      <circle cx="96" cy="146" r="6" fill="#F4A9A0" opacity=".5" /><circle cx="144" cy="146" r="6" fill="#F4A9A0" opacity=".5" />
    </svg>
  );
}

export function DemoChip() {
  return <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-200">Demo data</span>;
}

/** Product preview with clearly labeled demonstration data. */
export function DashboardPreview() {
  const stat = (label: string, v: string, c: string) => <div className="rounded-xl border border-slate-100 bg-white p-2.5 shadow-sm"><p className="text-[10px] text-slate-500">{label}</p><p className={`text-2xl font-bold ${c}`}>{v}</p></div>;
  return (
    <div className="relative mx-auto w-full max-w-xl pb-10 pr-6 sm:pr-14">
      <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl shadow-blue-900/10">
        <div className="flex gap-3">
          <aside className="hidden w-24 shrink-0 rounded-xl bg-slate-900 p-2.5 text-[10px] text-slate-300 sm:block" aria-hidden>
            <p className="mb-3 font-semibold text-white">Multi-Queue</p>
            {["Dashboard", "Live Queue", "Customers", "Counters", "Services", "Reports"].map((t, i) => <p key={t} className={`mb-1 rounded-md px-1.5 py-1 ${i === 0 ? "bg-primary text-white" : ""}`}>{t}</p>)}
          </aside>
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex items-start justify-between"><div><p className="text-[11px] text-slate-500">Good morning,</p><p className="font-bold text-slate-900">Demo Clinic</p></div><DemoChip /></div>
            <div className="grid grid-cols-4 gap-1.5">{stat("Waiting", "12", "text-blue-600")}{stat("Serving", "3", "text-emerald-500")}{stat("Completed", "28", "text-violet-600")}{stat("Cancelled", "2", "text-rose-500")}</div>
            <div className="mt-2 grid grid-cols-5 gap-2">
              <div className="col-span-3 rounded-xl border border-slate-100 p-3"><p className="text-[10px] text-slate-500">Now serving</p><p className="text-4xl font-extrabold tracking-tight text-slate-900">T-015</p><span className="mt-1 inline-block rounded-md bg-primary px-2 py-0.5 text-[10px] font-medium text-white">Counter 2</span></div>
              <div className="col-span-2 rounded-xl border border-slate-100 p-2"><p className="mb-1 text-[10px] text-slate-500">Next in line</p>{["T-016", "T-017", "T-018"].map((t, i) => <p key={t} className="flex justify-between text-[11px] text-slate-700"><span>{t}</span><span className="text-slate-400">C{i + 1}</span></p>)}</div>
            </div>
          </div>
        </div>
      </div>
      <div className="float-y absolute -bottom-2 right-0 w-36 rounded-3xl border-4 border-slate-900 bg-white p-3 shadow-2xl sm:w-40" aria-hidden>
        <p className="text-center text-[10px] text-slate-500">Your queue number</p><p className="text-center text-3xl font-extrabold text-slate-900">T-015</p>
        <div className="my-1 flex justify-center"><QrMock className="h-20 w-20" /></div><p className="text-center text-[10px] text-slate-500">General consultation</p>
        <p className="mx-auto mt-1 w-fit rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-medium text-emerald-700">Waiting</p>
      </div>
    </div>
  );
}

export function CalendarArt() {
  return (
    <svg viewBox="0 0 260 200" className="h-44 w-60" role="img" aria-label="Calendar illustration">
      <ellipse cx="130" cy="182" rx="100" ry="10" fill="#DBEAFE" />
      <rect x="40" y="36" width="170" height="140" rx="14" fill="#fff" stroke="#BFDBFE" strokeWidth="3" />
      <path d="M40 50a14 14 0 0114-14h142a14 14 0 0114 14v22H40z" fill="#2563EB" />
      {[70, 100, 130, 160].map((x) => <rect key={x} x={x} y="26" width="8" height="22" rx="4" fill="#93C5FD" />)}
      {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={58 + c * 36} y={88 + r * 26} width="24" height="16" rx="4" fill={r === 1 && c === 2 ? "#2563EB" : "#E0EAFF"} />))}
      <path d="M143 120l5 5 9-10" stroke="#fff" strokeWidth="3.500" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M215 176c0-26 8-40 20-52 4 18 2 36-6 52z" fill="#22C55E" /><path d="M224 176c-4-18-14-28-26-34 0 18 8 30 22 34z" fill="#16A34A" />
    </svg>
  );
}

export function LoginArt() {
  return (
    <div className="relative mx-auto h-36 w-48" aria-hidden>
      <div className="absolute inset-x-2 top-4 h-28 rounded-[40px] bg-blue-100/70" />
      <div className="absolute left-6 top-8 h-24 w-32 rounded-xl border border-slate-200 bg-white shadow-lg">
        <div className="flex gap-1 p-2"><span className="h-1.5 w-1.5 rounded-full bg-primary" /><span className="h-1.5 w-1.5 rounded-full bg-primary/60" /><span className="h-1.5 w-1.5 rounded-full bg-primary/30" /></div>
        <div className="mx-auto grid h-9 w-9 place-items-center rounded-full bg-blue-100 text-primary"><User size={20} /></div>
        <div className="mx-auto mt-2 h-1.5 w-16 rounded bg-slate-200" />
      </div>
      <span className="absolute bottom-3 right-5 grid h-12 w-12 place-items-center rounded-full bg-primary text-white shadow-lg ring-4 ring-white"><Lock size={22} /></span>
    </div>
  );
}

export function CheckBullet() {
  return <span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-500 text-white"><Check size={14} aria-hidden /></span>;
}
