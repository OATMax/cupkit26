"use client";

import * as React from "react";
import { TOURNAMENT_KICKOFF_ISO } from "@/lib/utils";

type Bits = { days: number; hours: number; minutes: number; seconds: number };

function diff(target: number): Bits {
  const ms = Math.max(0, target - Date.now());
  const days = Math.floor(ms / 86_400_000);
  const hours = Math.floor((ms % 86_400_000) / 3_600_000);
  const minutes = Math.floor((ms % 3_600_000) / 60_000);
  const seconds = Math.floor((ms % 60_000) / 1000);
  return { days, hours, minutes, seconds };
}

export function Countdown() {
  const target = React.useMemo(() => new Date(TOURNAMENT_KICKOFF_ISO).getTime(), []);
  const [bits, setBits] = React.useState<Bits | null>(null);

  React.useEffect(() => {
    setBits(diff(target));
    const id = window.setInterval(() => setBits(diff(target)), 1000);
    return () => window.clearInterval(id);
  }, [target]);

  // SSR-safe placeholder until first client tick
  const display = bits ?? { days: 0, hours: 0, minutes: 0, seconds: 0 };

  const cells: Array<[number, string]> = [
    [display.days, "Days"],
    [display.hours, "Hours"],
    [display.minutes, "Min"],
    [display.seconds, "Sec"],
  ];

  return (
    <div
      aria-label="Countdown to kickoff, June 11 2026"
      className="inline-grid grid-cols-4 gap-2 sm:gap-3"
    >
      {cells.map(([n, label]) => (
        <div
          key={label}
          className="min-w-[64px] rounded-card border border-gold/40 bg-ink/70 px-3 py-3 text-center backdrop-blur sm:min-w-[80px] sm:px-4 sm:py-4"
        >
          <div className="font-display text-3xl text-gold sm:text-5xl">
            {String(n).padStart(2, "0")}
          </div>
          <div className="mt-1 text-[10px] font-bold uppercase tracking-wider text-paper/70 sm:text-xs">
            {label}
          </div>
        </div>
      ))}
    </div>
  );
}
