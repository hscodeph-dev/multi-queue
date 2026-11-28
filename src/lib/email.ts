import { esc } from "@/lib/admin-utils";

export type EmailResult = { ok: boolean; skipped?: boolean; error?: string };

/** Sends through Resend's HTTP API. Returns a result instead of throwing so callers can decide what a failure means. */
export async function sendEmail(m: { to: string; subject: string; html: string; text: string }): Promise<EmailResult> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { ok: false, skipped: true };
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM ?? "Multi-Queue <onboarding@resend.dev>", ...m }),
    });
    return r.ok ? { ok: true } : { ok: false, error: `Email provider responded with ${r.status}` };
  } catch (e) { return { ok: false, error: (e as Error).message }; }
}

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

type Approval = { ownerName: string; businessName: string; username: string; email: string; activation: string; lastDay: string; status: string; setupLink: string | null };
export function approvalEmail(a: Approval) {
  const rows: [string, string][] = [["Business", a.businessName], ["Username", a.username], ["Email", a.email], ["Activation Date", a.activation], ["Expiration Date (last day of access)", a.lastDay], ["Account Status", a.status], ["Login URL", `${siteUrl()}/login`]];
  const tail = a.setupLink ? "Please create your password using the secure link below. It can be used once and expires." : "You already have an account with us, so please log in with your existing password.";
  return {
    subject: "Your Queue Management Account Has Been Approved",
    text: `Hello ${a.ownerName},\n\nYour Queue Management account has been approved.\n\n${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n${a.setupLink ? `Password Setup: ${a.setupLink}\n` : ""}\n${tail}\n`,
    html: `<p>Hello ${esc(a.ownerName)},</p><p>Your Queue Management account has been approved.</p><table cellpadding="4">${rows.map(([k, v]) => `<tr><td><strong>${esc(k)}</strong></td><td>${esc(v)}</td></tr>`).join("")}${a.setupLink ? `<tr><td><strong>Password Setup</strong></td><td><a href="${esc(a.setupLink)}">Create your password</a></td></tr>` : ""}</table><p>${tail}</p>`,
  };
}

export function rescheduleEmail(o: { ownerName: string; when: string }) {
  return {
    subject: "Your appointment has been rescheduled",
    text: `Hello ${o.ownerName},\n\nYour appointment request has been moved to ${o.when}.\nIf this time does not work, please reply or contact us.\n`,
    html: `<p>Hello ${esc(o.ownerName)},</p><p>Your appointment request has been moved to <strong>${esc(o.when)}</strong>.</p><p>If this time does not work, please reply or contact us.</p>`,
  };
}
