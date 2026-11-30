/** Small dependency-free SVG charts (server-rendered). */
export function LineChart({ data }: { data: { label: string; value: number }[] }) {
  const W = 640, H = 220, L = 36, R = 12, T = 12, B = 30;
  const max = Math.max(10, ...data.map((d) => d.value)), top = Math.ceil(max / 5) * 5;
  const x = (i: number) => L + (i * (W - L - R)) / Math.max(1, data.length - 1), y = (v: number) => T + (1 - v / top) * (H - T - B);
  const pts = data.map((d, i) => `${x(i)},${y(d.value)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-56 w-full" role="img" aria-label={`Tickets per day: ${data.map((d) => `${d.label} ${d.value}`).join(", ")}`}>
      {[0, 0.5, 1].map((f) => <g key={f}><line x1={L} x2={W - R} y1={y(top * f)} y2={y(top * f)} className="stroke-slate-200 dark:stroke-slate-700" /><text x={L - 8} y={y(top * f) + 4} textAnchor="end" className="fill-slate-500 text-[11px]">{Math.round(top * f)}</text></g>)}
      <polyline points={pts} fill="none" stroke="#2563EB" strokeWidth="2.500" strokeLinejoin="round" />
      {data.map((d, i) => <g key={d.label}><circle cx={x(i)} cy={y(d.value)} r="4" fill="#2563EB" /><text x={x(i)} y={H - 8} textAnchor="middle" className="fill-slate-500 text-[11px]">{d.label}</text></g>)}
    </svg>
  );
}

export function DonutChart({ segments, total }: { segments: { label: string; value: number; color: string }[]; total: number }) {
  const R = 70, C = 2 * Math.PI * R;
  let acc = 0;
  return (
    <svg viewBox="0 0 200 200" className="h-44 w-44 shrink-0" role="img" aria-label={`${total} businesses: ${segments.map((s) => `${s.label} ${s.value}`).join(", ")}`}>
      <circle cx="100" cy="100" r={R} fill="none" strokeWidth="26" className="stroke-slate-100 dark:stroke-slate-700" />
      {total > 0 && segments.filter((s) => s.value > 0).map((s) => {
        const len = (s.value / total) * C, el = <circle key={s.label} cx="100" cy="100" r={R} fill="none" stroke={s.color} strokeWidth="26" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-acc} transform="rotate(-90 100 100)" />;
        acc += len; return el;
      })}
      <text x="100" y="104" textAnchor="middle" className="fill-slate-900 text-[34px] font-bold dark:fill-slate-100">{total}</text>
      <text x="100" y="126" textAnchor="middle" className="fill-slate-500 text-[13px]">Total</text>
    </svg>
  );
}
