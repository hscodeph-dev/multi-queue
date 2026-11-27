export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col items-center justify-center gap-4 p-8 text-center">
      <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">Phase 1</span>
      <h1 className="text-4xl font-bold tracking-tight">Multi-Queue Management System</h1>
      <p className="text-slate-600 dark:text-slate-300">
        Project setup and database architecture are complete. The public website arrives in Phase 2.
      </p>
      <a href="/api/health" className="rounded-xl bg-primary px-5 py-2.5 font-medium text-white shadow-sm transition hover:opacity-90">
        Check Supabase connection
      </a>
    </main>
  );
}
