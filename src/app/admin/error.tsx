"use client";
import { btnPrimary, muted } from "@/lib/ui";

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-md py-20 text-center">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className={`mb-6 mt-2 ${muted}`}>This page could not load. Check your connection and try again.</p>
      <button onClick={reset} className={btnPrimary}>Try again</button>
    </div>
  );
}
