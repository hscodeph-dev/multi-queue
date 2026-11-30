"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, X } from "lucide-react";
import { LoginArt } from "@/components/site/art";
import { btnOutline, btnPrimary } from "@/lib/ui";

/**
 * Sign-in prompt. Rendered in a portal on <body> inside a fixed, full-viewport overlay, so it is always centered
 * in the browser window (horizontally and vertically) no matter where the page is scrolled or what card it was opened from.
 */
export function AuthenticationRequiredDialog({ open, onClose, onLeave, next = "/book-appointment" }: { open: boolean; onClose: () => void; onLeave?: () => void; next?: string }) {
  const [mounted, setMounted] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement as HTMLElement | null;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden"; // lock background scroll
    panel.current?.querySelector<HTMLElement>("a[href]")?.focus(); // main action first
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { onClose(); return; }
      if (e.key !== "Tab" || !panel.current) return;
      const f = [...panel.current.querySelectorAll<HTMLElement>("a[href],button:not([disabled])")];
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", key);
    return () => { document.body.style.overflow = prev; document.removeEventListener("keydown", key); opener.current?.focus?.(); };
  }, [open, onClose]);

  if (!mounted || !open) return null;
  const q = encodeURIComponent(next);
  return createPortal(
    <div className="fade-in fixed inset-0 z-[100] overflow-y-auto bg-slate-900/50 backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }} data-testid="auth-dialog-overlay">
      <div className="flex min-h-full items-center justify-center p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        <div ref={panel} role="dialog" aria-modal="true" aria-labelledby="auth-dialog-title" aria-describedby="auth-dialog-desc" data-testid="auth-dialog"
          className="modal-in relative max-h-[calc(100dvh-2rem)] w-full max-w-[460px] overflow-y-auto rounded-3xl bg-white p-6 text-center shadow-2xl ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700 sm:p-8">
          <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-700"><X size={20} /></button>
          <LoginArt />
          <h2 id="auth-dialog-title" className="mt-2 text-2xl font-bold tracking-tight">Sign in to Continue</h2>
          <p id="auth-dialog-desc" className="mt-2 text-slate-500 dark:text-slate-400">You need to be logged in to request an appointment. Please sign in to your account or create a new one.</p>
          <div className="mt-6 space-y-3">
            <Link href={`/account/login?next=${q}&notice=booking`} onClick={onLeave} className={`${btnPrimary} w-full !py-3`}>Login to My Account <ArrowRight size={18} aria-hidden /></Link>
            <Link href={`/account/register?next=${q}`} onClick={onLeave} className={`${btnOutline} w-full !py-3`}>Create an Account <ArrowRight size={18} aria-hidden /></Link>
          </div>
          <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">Already have Queue Dashboard access?{" "}
            <Link href="/login" onClick={onLeave} className="inline-flex items-center gap-1 font-medium text-primary hover:underline">Login to Queue Dashboard <ArrowRight size={14} aria-hidden /></Link></p>
        </div>
      </div>
    </div>,
    document.body,
  );
}
