"use client";

import { useEffect, useState } from "react";
import { eventPhase, PHASE_LABEL, type EventPhase } from "@/lib/events";
import type { EventStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

function diff(target: number) {
  const ms = Math.max(0, target - Date.now());
  return {
    days: Math.floor(ms / 86_400_000),
    hours: Math.floor((ms / 3_600_000) % 24),
    mins: Math.floor((ms / 60_000) % 60),
    secs: Math.floor((ms / 1000) % 60),
  };
}

/**
 * Live countdown to an event. Never shows negative numbers:
 * before the start it counts down, then shows "Happening now", then "Today"
 * (until 6 hours after the start), then "Completed". Cancelled and postponed
 * events show a badge instead.
 */
export function Countdown({
  to,
  endsAt = null,
  status = "scheduled",
  className,
  compact = false,
}: {
  to: string;
  endsAt?: string | null;
  status?: EventStatus;
  className?: string;
  compact?: boolean;
}) {
  const target = new Date(to).getTime();
  const [state, setState] = useState<{ phase: EventPhase; t: ReturnType<typeof diff> } | null>(null);

  useEffect(() => {
    const tick = () => setState({ phase: eventPhase({ starts_at: to, ends_at: endsAt, status }), t: diff(target) });
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target, to, endsAt, status]);

  const phase = state?.phase ?? (status === "scheduled" ? "upcoming" : eventPhase({ starts_at: to, ends_at: endsAt, status }, target - 1));

  if (phase !== "upcoming") {
    return (
      <p className={className} role="status">
        <PhaseBadge phase={phase} />
      </p>
    );
  }

  const t = state?.t;
  const cells: [string, number | undefined][] = [
    ["Days", t?.days],
    ["Hrs", t?.hours],
    ["Min", t?.mins],
    ["Sec", t?.secs],
  ];

  return (
    <div className={className} role="timer" aria-label="Time until the event starts">
      <div className="grid grid-cols-4 border hairline">
        {cells.map(([label, v], i) => (
          <div key={label} className={cn(i ? "border-l hairline" : "", compact ? "px-2 py-2 text-center" : "px-3 py-3 text-center")}>
            <div className={cn("display tabular-nums", compact ? "text-2xl" : "text-3xl md:text-4xl")}>{v === undefined ? "--" : String(v).padStart(2, "0")}</div>
            <div className="eyebrow mt-1 text-[0.58rem] text-ink/50">{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PhaseBadge({ phase, className }: { phase: EventPhase; className?: string }) {
  const tone =
    phase === "live" || phase === "today"
      ? "bg-primary text-on-primary"
      : phase === "cancelled" || phase === "postponed"
        ? "bg-accent text-on-primary"
        : phase === "completed"
          ? "border hairline text-ink/70"
          : "bg-ink/10 text-ink";
  return (
    <span className={cn("inline-flex items-center gap-2 px-2.5 py-1 eyebrow text-[0.62rem]", tone, className)}>
      {phase === "live" && (
        <span className="relative flex size-1.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-on-primary opacity-75" />
          <span className="relative inline-flex size-1.5 rounded-full bg-on-primary" />
        </span>
      )}
      {PHASE_LABEL[phase]}
    </span>
  );
}
