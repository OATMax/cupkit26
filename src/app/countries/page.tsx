import type { Metadata } from "next";
import Link from "next/link";
import { countries, countriesByGroup } from "@/data/countries";
import { getMatchesByCountry } from "@/data/matches";
import { SITE_URL } from "@/lib/utils";

export const metadata: Metadata = {
  title: "All 48 countries at the 2026 World Cup",
  description:
    "Every nation playing the 2026 World Cup, grouped A through L. Tap a country to see all its matches and design a custom kit in its colors.",
  alternates: { canonical: `${SITE_URL}/countries` },
};

export default function CountriesPage() {
  const byGroup = countriesByGroup();
  const groupOrder = Object.keys(byGroup).sort();
  const qualifiedCount = countries.filter((c) => c.qualified).length;

  return (
    <section className="bg-ink pb-20">
      <div className="border-b border-paper/10 bg-pitch-deep">
        <div className="mx-auto max-w-[1280px] px-5 py-12 md:px-10 md:py-20">
          <p className="font-display text-xs uppercase tracking-[0.3em] text-gold">Teams</p>
          <h1 className="mt-2 font-display text-display-lg">All 48 countries</h1>
          <p className="mt-5 max-w-2xl text-sm text-paper/75 md:text-base">
            {qualifiedCount} confirmed, {countries.length - qualifiedCount} pending
            inter-confederation playoffs. Pick a country to design a kit in its
            colors and see every fixture they play.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1280px] px-5 py-12 md:px-10 md:py-16">
        <div className="space-y-10">
          {groupOrder.map((g) => (
            <div key={g}>
              <h2 className="font-display text-3xl uppercase tracking-tight text-gold">
                Group {g}
              </h2>
              <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 md:gap-4">
                {byGroup[g].map((c) => {
                  const matchCount = getMatchesByCountry(c.slug).length;
                  return (
                    <li key={c.slug}>
                      <Link
                        href={`/countries/${c.slug}`}
                        className="flex flex-col gap-3 rounded-card border border-paper/10 bg-smoke px-4 py-4 transition hover:border-gold hover:bg-pitch/20"
                      >
                        <div className="flex items-center gap-3">
                          <span aria-hidden className="text-2xl">{c.flag}</span>
                          <span className="text-sm font-bold uppercase tracking-wider">
                            {c.name}
                          </span>
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-paper/55">
                          {matchCount > 0
                            ? `${matchCount} match${matchCount === 1 ? "" : "es"} scheduled`
                            : "Playoff pending"}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
