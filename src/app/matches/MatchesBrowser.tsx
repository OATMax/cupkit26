"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { matches, teamLabel, teamFlag, allMatchDates, type Match } from "@/data/matches";
import { cn } from "@/lib/utils";

function fmtDayShort(yyyyMmDd: string): string {
  const d = new Date(`${yyyyMmDd}T12:00:00Z`);
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
}

function fmtDayLong(yyyyMmDd: string): string {
  const d = new Date(`${yyyyMmDd}T12:00:00Z`);
  return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });
}

function fmtKickoff(iso: string): string {
  const d = new Date(iso);
  // Show in ET to match common North American framing.
  return d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/New_York",
  }) + " ET";
}

function stageLabel(stage: Match["stage"], group?: string): string {
  switch (stage) {
    case "group":
      return `Group ${group ?? ""}`;
    case "round-of-32":
      return "Round of 32";
    case "round-of-16":
      return "Round of 16";
    case "quarter-final":
      return "Quarterfinal";
    case "semi-final":
      return "Semifinal";
    case "third-place":
      return "Third-Place Playoff";
    case "final":
      return "Final";
  }
}

export function MatchesBrowser() {
  const router = useRouter();
  const params = useSearchParams();
  const dayParam = params.get("day");

  const allDates = React.useMemo(() => allMatchDates(), []);

  const filtered = React.useMemo(() => {
    if (!dayParam) return matches;
    return matches.filter((m) => m.date.startsWith(dayParam));
  }, [dayParam]);

  // Group filtered matches by day for display.
  const byDay = React.useMemo(() => {
    const map = new Map<string, Match[]>();
    for (const m of filtered) {
      const day = m.date.slice(0, 10);
      const arr = map.get(day) ?? [];
      arr.push(m);
      map.set(day, arr);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([day, list]) => ({
        day,
        list: list.sort((a, b) => a.date.localeCompare(b.date)),
      }));
  }, [filtered]);

  function setDay(d: string | null) {
    const next = new URLSearchParams(params.toString());
    if (d) next.set("day", d);
    else next.delete("day");
    router.replace(`/matches${next.toString() ? `?${next.toString()}` : ""}`, { scroll: false });
  }

  return (
    <section className="bg-ink pb-20">
      {/* Hero */}
      <div className="border-b border-paper/10 bg-pitch-deep">
        <div className="mx-auto max-w-[1280px] px-5 py-12 md:px-10 md:py-20">
          <p className="font-display text-xs uppercase tracking-[0.3em] text-gold">Fixtures</p>
          <h1 className="mt-2 font-display text-display-lg">
            2026 World Cup: Every Match, Every Prediction
          </h1>
          <p className="mt-4 max-w-2xl text-sm text-paper/75 md:text-base">
            All {matches.length} fixtures across 16 host cities in the US, Canada,
            and Mexico. From the June 11 opener at Estadio Azteca to the July 19
            final at MetLife Stadium.
          </p>
        </div>
      </div>

      {/* Sticky date filter */}
      <div className="sticky top-[57px] z-40 border-b border-paper/10 bg-ink/95 backdrop-blur">
        <div className="mx-auto max-w-[1280px] px-5 py-3 md:px-10">
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 scrollbar-none">
            <button
              type="button"
              onClick={() => setDay(null)}
              className={cn(
                "flex-none rounded-pill border px-4 py-2 text-[11px] font-bold uppercase tracking-wider transition",
                !dayParam
                  ? "border-gold bg-gold text-ink"
                  : "border-paper/20 text-paper/70 hover:border-gold hover:text-gold",
              )}
            >
              All days
            </button>
            {allDates.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDay(d)}
                className={cn(
                  "flex-none rounded-pill border px-4 py-2 text-[11px] font-bold uppercase tracking-wider transition",
                  dayParam === d
                    ? "border-gold bg-gold text-ink"
                    : "border-paper/20 text-paper/70 hover:border-gold hover:text-gold",
                )}
              >
                {fmtDayShort(d)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Match list grouped by day */}
      <div className="mx-auto max-w-[1280px] px-5 py-10 md:px-10 md:py-14">
        {byDay.length === 0 ? (
          <p className="text-paper/60">No matches found for that day.</p>
        ) : (
          <div className="space-y-10 md:space-y-14">
            {byDay.map(({ day, list }) => (
              <DayBlock key={day} day={day} list={list} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function DayBlock({ day, list }: { day: string; list: Match[] }) {
  // Mobile-first: collapsible. Default open on desktop, collapsed on mobile via <details>.
  return (
    <details open className="group rounded-card border border-paper/10 bg-smoke/40">
      <summary className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4 md:px-7 md:py-5">
        <div>
          <p className="font-display text-xs uppercase tracking-[0.25em] text-gold">
            {fmtDayLong(day)}
          </p>
          <p className="mt-1 text-xs text-paper/55 md:text-sm">
            {list.length} {list.length === 1 ? "match" : "matches"}
          </p>
        </div>
        <span className="font-display text-2xl text-gold/60 transition group-open:rotate-45">
          +
        </span>
      </summary>
      <ul className="border-t border-paper/10 px-3 py-3 md:px-5 md:py-4">
        {list.map((m) => (
          <li key={m.id}>
            <Link
              href={`/matches/${m.id}`}
              className="group/match grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-card px-3 py-3 transition hover:bg-paper/5 md:gap-6 md:px-4 md:py-4"
            >
              <span className="font-display text-xs uppercase tracking-wider text-gold md:text-sm">
                {fmtKickoff(m.date)}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold uppercase tracking-wider md:text-base">
                  <span aria-hidden>{teamFlag(m.teamA)}</span> {teamLabel(m.teamA)}{" "}
                  <span className="text-paper/40">vs</span>{" "}
                  <span aria-hidden>{teamFlag(m.teamB)}</span> {teamLabel(m.teamB)}
                </span>
                <span className="mt-1 block text-[11px] text-paper/55 md:text-xs">
                  {stageLabel(m.stage, m.group)} &middot; {m.venue}, {m.city}
                </span>
                <span className="mt-1 block text-[11px] text-paper/45 md:text-xs">
                  {m.prediction}
                </span>
              </span>
              <span className="hidden text-[11px] font-bold uppercase tracking-wider text-paper/55 group-hover/match:text-gold md:block">
                View &rarr;
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
