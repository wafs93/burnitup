"use client";

import { useEffect, useState } from "react";

function diff(target: number) {
  const ms = Math.max(0, target - Date.now());
  return {
    days: Math.floor(ms / 86_400_000),
    hours: Math.floor((ms / 3_600_000) % 24),
    mins: Math.floor((ms / 60_000) % 60),
    secs: Math.floor((ms / 1000) % 60),
    done: ms === 0,
  };
}

export function Countdown({ to, className }: { to: string; className?: string }) {
  const target = new Date(to).getTime();
  const [t, setT] = useState<ReturnType<typeof diff> | null>(null);

  useEffect(() => {
    setT(diff(target));
    const id = setInterval(() => setT(diff(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  if (t?.done) return <p className={className}><span className="eyebrow text-fire">Happening now</span></p>;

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
          <div key={label} className={i ? "border-l hairline px-3 py-3 text-center" : "px-3 py-3 text-center"}>
            <div className="display text-3xl tabular-nums md:text-4xl">{v === undefined ? "--" : String(v).padStart(2, "0")}</div>
            <div className="eyebrow mt-1 text-[0.58rem] text-bone/45">{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
