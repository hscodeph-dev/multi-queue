"use client";
import { btnPrimary, muted } from "@/lib/ui";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-3xl font-bold tracking-tight">Something went wrong</h1>
      <p className={`mb-8 mt-3 ${muted}`}>We could not load this page. Check your connection and try again.</p>
      <button onClick={reset} className={btnPrimary}>Try again</button>
    </section>
  );
}
