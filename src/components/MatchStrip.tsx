import Link from "next/link";
import { upcomingMatches } from "@/data/matches";
import { countryBySlug } from "@/data/countries";
import { formatDate } from "@/lib/utils";

export function MatchStrip() {
  const list = upcomingMatches(5);

  return (
    <section className="border-y border-paper/10 bg-smoke py-16 md:py-20">
      <div className="mx-auto max-w-[1280px] px-5 md:px-10">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="font-display text-xs uppercase tracking-[0.3em] text-gold">On deck</p>
            <h2 className="mt-2 font-display text-display-md">Next 5 matches</h2>
          </div>
          <Link
            href="/matches"
            className="hidden text-sm font-bold uppercase tracking-wider text-paper/70 hover:text-gold md:block"
          >
            Full schedule &rarr;
          </Link>
        </div>

        {list.length === 0 ? (
          <div className="mt-8 rounded-card border border-dashed border-paper/15 bg-ink/40 p-8 text-center">
            <p className="font-display text-xl uppercase tracking-tight text-paper/70">
              Schedule lands soon
            </p>
            <p className="mt-3 text-sm text-paper/55">
              FIFA confirms the 2026 fixture list after the playoffs.
              Match-by-match SEO pages drop the day the schedule goes live.
            </p>
            <Link
              href="/countries"
              className="mt-6 inline-flex rounded-pill bg-kit-red px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-kit-deep"
            >
              Browse by country instead
            </Link>
          </div>
        ) : (
          <ul className="mt-8 grid gap-3 md:gap-4">
            {list.map((m) => {
              const a = countryBySlug(m.teamA);
              const b = countryBySlug(m.teamB);
              return (
                <li key={m.id}>
                  <Link
                    href={`/matches/${m.id}`}
                    className="grid grid-cols-[auto_1fr_auto] items-center gap-4 rounded-card border border-paper/10 bg-ink px-5 py-4 transition hover:border-gold md:gap-6 md:px-6 md:py-5"
                  >
                    <span className="font-display text-xs uppercase tracking-wider text-paper/55 md:text-sm">
                      {formatDate(m.date)}
                    </span>
                    <span className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider md:text-base">
                      <span aria-hidden>{a?.flag}</span>
                      <span>{a?.name ?? m.teamA}</span>
                      <span className="text-paper/40">vs</span>
                      <span aria-hidden>{b?.flag}</span>
                      <span>{b?.name ?? m.teamB}</span>
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-gold">
                      {m.city}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
