import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { countries, countryBySlug } from "@/data/countries";
import { getMatchesByCountry, teamLabel, teamFlag } from "@/data/matches";
import { SITE_URL } from "@/lib/utils";

export const dynamicParams = false;

export function generateStaticParams() {
  return countries.map((c) => ({ slug: c.slug }));
}

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const c = countryBySlug(slug);
  if (!c) return { title: "Country not found" };
  return {
    title: `${c.name} at the 2026 World Cup - tee designer + all matches`,
    description: `Design a custom ${c.name} tee for the 2026 World Cup. See every Group ${c.group} fixture, kickoff time, and venue.`,
    alternates: { canonical: `${SITE_URL}/countries/${c.slug}` },
  };
}

// Plausible national palette anchored to flag colours, not invented brand specs.
const COUNTRY_TEE_COLOURS: Record<string, string> = {
  usa: "Navy blue, white, red",
  canada: "Red, white",
  mexico: "Green, white, red",
  france: "Blue, white, red",
  england: "White, navy",
  spain: "Red, gold",
  germany: "White, black",
  portugal: "Dark red, green",
  netherlands: "Orange, white",
  italy: "Azure blue, white",
  belgium: "Red, black, yellow",
  croatia: "Red and white checkerboard",
  switzerland: "Red, white",
  denmark: "Red, white",
  austria: "Red, white",
  poland: "White, red",
  scotland: "Dark navy, white",
  turkey: "Red, white",
  norway: "Red, navy, white",
  serbia: "Red, white, blue",
  argentina: "Light blue and white stripes",
  brazil: "Yellow, green, blue",
  uruguay: "Sky blue, white",
  colombia: "Yellow, blue, red",
  ecuador: "Yellow, blue, red",
  paraguay: "Red, white, blue",
  japan: "Blue, white",
  "south-korea": "Red, blue, white",
  australia: "Yellow, green",
  iran: "White, red, green",
  "saudi-arabia": "Green, white",
  qatar: "Maroon, white",
  uzbekistan: "Blue, white, green",
  jordan: "Black, white, red, green",
  morocco: "Red, green",
  senegal: "Green, yellow, red",
  egypt: "Red, white, black",
  nigeria: "Green, white",
  algeria: "Green, white, red",
  "ivory-coast": "Orange, white, green",
  tunisia: "Red, white",
  cameroon: "Green, red, yellow",
  ghana: "White, red, yellow, green",
  panama: "Red, white, blue",
  jamaica: "Yellow, green, black",
  "costa-rica": "Red, white, blue",
  "new-zealand": "White, black",
  "playoff-winner-1": "Colours pending qualification",
  "playoff-winner-2": "Colours pending qualification",
};

function stageLabel(stage: string, group?: string): string {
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
      return "Third Place";
    case "final":
      return "Final";
    default:
      return stage;
  }
}

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function fmtTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/New_York",
  }) + " ET";
}

export default async function CountryPage({ params }: PageProps) {
  const { slug } = await params;
  const c = countryBySlug(slug);
  if (!c) return notFound();

  const countryMatches = getMatchesByCountry(c.slug).sort(
    (a, b) => a.date.localeCompare(b.date),
  );
  const groupMates = countries.filter((x) => x.group === c.group && x.slug !== c.slug);

  const teeColours = COUNTRY_TEE_COLOURS[c.slug] ?? "Flag-based palette";
  const isHost = c.slug === "usa" || c.slug === "canada" || c.slug === "mexico";

  const orgLd = {
    "@context": "https://schema.org",
    "@type": "SportsOrganization",
    name: `${c.name} national football team`,
    sport: "Soccer",
    nationality: { "@type": "Country", name: c.name },
  };

  const placeLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `${c.name} at the 2026 FIFA World Cup`,
    about: { "@type": "SportsOrganization", name: c.name },
    url: `${SITE_URL}/countries/${c.slug}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(placeLd) }}
      />
      <section className="bg-ink pb-20">
        <div className="border-b border-paper/10 bg-pitch-deep">
          <div className="mx-auto max-w-[1280px] px-5 py-12 md:px-10 md:py-20">
            <p className="font-display text-xs uppercase tracking-[0.3em] text-gold">
              Group {c.group}
              {isHost ? " - Host nation" : ""}
            </p>
            <h1 className="mt-3 max-w-3xl font-display text-display-lg">
              <span aria-hidden className="mr-4">{c.flag}</span>
              {c.name}
            </h1>
            <p className="mt-5 max-w-2xl text-sm text-paper/75 md:text-base">
              {countryMatches.length > 0
                ? `${countryMatches.length} fixture${countryMatches.length === 1 ? "" : "s"} scheduled for ${c.name} at the 2026 World Cup. Drawn into Group ${c.group} alongside ${groupMates.map((g) => g.name).join(", ")}.`
                : `${c.name}'s pathway to the 2026 World Cup hinges on the inter-confederation playoffs. Group ${c.group} schedule slot is held.`}
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href={`/design?country=${c.slug}&step=2`}
                className="rounded-pill bg-kit-red px-6 py-3.5 text-sm font-extrabold uppercase tracking-wider text-white hover:bg-kit-deep"
              >
                Design your {c.name} tee
              </Link>
              <Link
                href="/countries"
                className="rounded-pill border border-paper/30 px-6 py-3.5 text-sm font-bold uppercase tracking-wider hover:border-gold hover:text-gold"
              >
                All countries
              </Link>
            </div>
          </div>
        </div>

        <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-12 md:grid-cols-[1fr_320px] md:gap-14 md:px-10 md:py-16">
          <div>
            <h2 className="font-display text-2xl uppercase tracking-tight md:text-3xl">
              Tournament schedule
            </h2>
            {countryMatches.length === 0 ? (
              <p className="mt-4 text-sm text-paper/65">
                Fixtures appear here as soon as the draw resolves this slot.
              </p>
            ) : (
              <ul className="mt-6 space-y-3">
                {countryMatches.map((m) => {
                  const isHome = m.teamA === c.slug;
                  const opp = isHome ? m.teamB : m.teamA;
                  return (
                    <li key={m.id}>
                      <Link
                        href={`/matches/${m.id}`}
                        className="grid grid-cols-[auto_1fr_auto] items-center gap-4 rounded-card border border-paper/10 bg-smoke px-4 py-4 transition hover:border-gold md:gap-6 md:px-5"
                      >
                        <span>
                          <span className="block font-display text-xs uppercase tracking-wider text-gold md:text-sm">
                            {fmtDate(m.date)}
                          </span>
                          <span className="block text-[10px] text-paper/55 md:text-xs">
                            {fmtTime(m.date)}
                          </span>
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-bold uppercase tracking-wider md:text-base">
                            vs <span aria-hidden>{teamFlag(opp)}</span> {teamLabel(opp)}
                          </span>
                          <span className="mt-1 block text-[11px] text-paper/55 md:text-xs">
                            {stageLabel(m.stage, m.group)} &middot; {m.venue}, {m.city}
                          </span>
                        </span>
                        <span className="hidden text-[11px] font-bold uppercase tracking-wider text-paper/55 md:block">
                          View &rarr;
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <aside className="space-y-8">
            <Block label="Tee palette" value={teeColours} />
            <Block label="Group" value={`Group ${c.group}`} />
            <Block
              label="Qualified via"
              value={
                isHost ? "Host nation, automatic" : c.qualified ? "Confederation qualifier" : "Inter-confederation playoff"
              }
            />
            <div>
              <p className="font-display text-xs uppercase tracking-[0.25em] text-gold">
                Group {c.group} rivals
              </p>
              <ul className="mt-3 space-y-2">
                {groupMates.map((g) => (
                  <li key={g.slug}>
                    <Link
                      href={`/countries/${g.slug}`}
                      className="flex items-center gap-3 rounded-chip border border-paper/10 bg-smoke px-3 py-2 text-xs text-paper/80 transition hover:border-gold hover:text-gold"
                    >
                      <span aria-hidden>{g.flag}</span>
                      <span className="font-bold uppercase tracking-wider">{g.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-card border border-gold/30 bg-pitch/10 p-5">
              <p className="font-display text-xs uppercase tracking-[0.25em] text-gold">
                Tee designer
              </p>
              <p className="mt-2 text-sm text-paper/80">
                Open the configurator pre-loaded with {c.name}. Pick a style, add your
                name and number, hit generate. We DTF-print it on a premium blank tee.
              </p>
              <Link
                href={`/design?country=${c.slug}&step=2`}
                className="mt-4 inline-flex rounded-pill bg-kit-red px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-kit-deep"
              >
                Design now
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

function Block({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-display text-xs uppercase tracking-[0.25em] text-gold">{label}</p>
      <p className="mt-1 text-sm font-bold uppercase tracking-wider text-paper">{value}</p>
    </div>
  );
}
