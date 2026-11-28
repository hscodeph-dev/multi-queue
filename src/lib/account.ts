import type { SupabaseClient } from "@supabase/supabase-js";
import { daysLeft, fmtDate, fmtLastDay } from "@/lib/format";
import type { Session } from "@/lib/auth";

export type QueueState = "none" | "pending_approval" | "pending_activation" | "active" | "expired" | "suspended";
export type QueueAccess = {
  state: QueueState; businessName: string | null; activation: string | null; lastDay: string | null; remaining: number | null;
  requested: { from: string; to: string } | null;
};
export const queueLabel: Record<QueueState, string> = {
  none: "Not requested", pending_approval: "Pending approval", pending_activation: "Pending activation", active: "Active", expired: "Expired", suspended: "Suspended",
};

const order = ["active", "pending_activation", "suspended", "expired"];

/** Derives the Queue Dashboard access state from the owner's businesses, access periods and open requests. */
export async function getQueueAccess(sb: SupabaseClient, s: Session): Promise<QueueAccess> {
  const own = s.memberships.filter((m) => ["business_owner", "business_manager"].includes(m.role) && m.businesses);
  const empty: QueueAccess = { state: "none", businessName: s.businessName, activation: null, lastDay: null, remaining: null, requested: null };
  if (own.length) {
    const m = [...own].sort((a, b) => order.indexOf(a.businesses!.status) - order.indexOf(b.businesses!.status))[0];
    const status = m.businesses!.status as QueueState;
    const { data } = await sb.from("business_access_periods").select("starts_at, expires_at").eq("business_id", m.business_id).order("starts_at");
    const now = Date.now(), ps = data ?? [];
    const cur = ps.find((p) => Date.parse(p.starts_at) <= now && now < Date.parse(p.expires_at)) ?? ps.find((p) => Date.parse(p.starts_at) > now) ?? ps[ps.length - 1];
    return {
      ...empty, state: status, businessName: m.businesses!.name, activation: cur ? fmtDate(cur.starts_at) : null, lastDay: cur ? fmtLastDay(cur.expires_at) : null,
      remaining: status === "active" && cur ? daysLeft(cur.expires_at) : null,
    };
  }
  const { data: open } = await sb.from("business_appointments").select("business_name, requested_start_date, requested_end_date")
    .in("status", ["pending", "rescheduled"]).order("created_at", { ascending: false }).limit(1);
  if (open?.[0]) {
    const o = open[0];
    return { ...empty, state: "pending_approval", businessName: o.business_name, requested: o.requested_start_date && o.requested_end_date ? { from: o.requested_start_date, to: o.requested_end_date } : null };
  }
  return empty;
}
