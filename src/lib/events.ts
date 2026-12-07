import type { EventRow } from "./types";

const HOUR = 3_600_000;
/** Without an end time, an event is treated as live for this long after it starts. */
const DEFAULT_LIVE_MS = 2 * HOUR;
/** An event still counts as "today" (and open for late registration) for 6 hours after it starts. */
const TODAY_WINDOW_MS = 6 * HOUR;

export type EventPhase = "upcoming" | "live" | "today" | "completed" | "cancelled" | "postponed";

type Timing = Pick<EventRow, "starts_at" | "ends_at" | "status">;

function windows(e: Timing) {
  const start = new Date(e.starts_at).getTime();
  const liveEnd = e.ends_at ? Math.max(new Date(e.ends_at).getTime(), start) : start + DEFAULT_LIVE_MS;
  const todayEnd = Math.max(liveEnd, start + TODAY_WINDOW_MS);
  return { start, liveEnd, todayEnd };
}

/**
 * Where an event is in its life, in Africa/Lagos terms (timestamps are absolute):
 * - upcoming: before it starts
 * - live: started and not yet over ("Happening now")
 * - today: finished, but within 6 hours of the start ("Today")
 * - completed: after that, or marked completed by an admin
 * - cancelled / postponed: set by an admin, always shown as a badge
 */
export function eventPhase(e: Timing, now = Date.now()): EventPhase {
  if (e.status === "cancelled") return "cancelled";
  if (e.status === "postponed") return "postponed";
  if (e.status === "completed") return "completed";
  const { start, liveEnd, todayEnd } = windows(e);
  if (now < start) return "upcoming";
  if (now < liveEnd) return "live";
  if (now < todayEnd) return "today";
  return "completed";
}

/** Upcoming list membership: anything not completed whose date window is still open (cancelled and postponed show with a badge). */
export function isUpcoming(e: Timing, now = Date.now()) {
  if (e.status === "completed") return false;
  return now < windows(e).todayEnd;
}

export const PHASE_LABEL: Record<EventPhase, string> = {
  upcoming: "Upcoming",
  live: "Happening now",
  today: "Today",
  completed: "Completed",
  cancelled: "Cancelled",
  postponed: "Postponed",
};

/** Registration shows only for scheduled, free events that are still open in time. */
export function registrationState(
  e: Timing & Pick<EventRow, "registration_open" | "is_paid">,
  spotsLeft: number | null,
  now = Date.now()
): { open: boolean; reason: string | null } {
  const phase = eventPhase(e, now);
  if (phase === "cancelled") return { open: false, reason: "This event has been cancelled." };
  if (phase === "postponed") return { open: false, reason: "This event has been postponed. A new date will be announced." };
  if (phase === "completed") return { open: false, reason: "This event has already taken place." };
  if (e.is_paid) return { open: false, reason: "This is a paid event. See the registration details." };
  if (!e.registration_open) return { open: false, reason: "Registration for this event is closed." };
  if (spotsLeft === 0) return { open: false, reason: "This event is fully booked." };
  return { open: true, reason: null };
}

export function schemaEventStatus(e: Timing) {
  if (e.status === "cancelled") return "https://schema.org/EventCancelled";
  if (e.status === "postponed") return "https://schema.org/EventPostponed";
  return "https://schema.org/EventScheduled";
}
