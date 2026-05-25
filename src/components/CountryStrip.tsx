import Link from "next/link";
import { countries } from "@/data/countries";

const FEATURED = ["argentina", "france", "brazil", "england", "usa", "mexico", "germany"];

export function CountryStrip() {
  const featured = FEATURED
    .map((slug) => countries.find((c) => c.slug === slug))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  return (
    <section className="border-y border-paper/10 bg-smoke">
      <div className="mx-auto max-w-[1280px] px-5 py-10 md:px-10 md:py-14">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="font-display text-xs uppercase tracking-[0.3em] text-gold">Featured</p>
            <h2 className="mt-2 font-display text-display-md">Pick your country</h2>
          </div>
          <Link
            href="/countries"
            className="hidden text-sm font-bold uppercase tracking-wider text-paper/70 hover:text-gold md:block"
          >
            All 48 teams &rarr;
          </Link>
        </div>

        {/* Mobile: horizontal scroller. Desktop: grid. */}
        <div className="mt-8 -mx-5 flex gap-3 overflow-x-auto px-5 scrollbar-none md:mx-0 md:grid md:grid-cols-7 md:gap-4 md:px-0">
          {featured.map((c) => (
            <Link
              key={c.slug}
              href={`/countries/${c.slug}`}
              className="group flex w-[120px] flex-none flex-col items-center gap-3 rounded-card border border-paper/10 bg-ink px-4 py-5 transition hover:border-gold hover:bg-pitch/30 md:w-auto"
            >
              <span aria-hidden className="text-3xl md:text-4xl">{c.flag}</span>
              <span className="text-center text-xs font-bold uppercase tracking-wider text-paper/85 group-hover:text-gold">
                {c.name}
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-6 md:hidden">
          <Link
            href="/countries"
            className="inline-flex text-xs font-bold uppercase tracking-wider text-paper/70 hover:text-gold"
          >
            All 48 teams &rarr;
          </Link>
        </div>
      </div>
    </section>
  );
}
