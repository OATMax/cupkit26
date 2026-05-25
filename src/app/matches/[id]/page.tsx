import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  matches,
  getMatchById,
  getMatchesByGroup,
  teamLabel,
  teamFlag,
  type Match,
} from "@/data/matches";
import { countryBySlug } from "@/data/countries";
import { SITE_URL } from "@/lib/utils";

export const dynamicParams = false;

export function generateStaticParams() {
  return matches.map((m) => ({ id: m.id }));
}

function stageHuman(m: Match): string {
  switch (m.stage) {
    case "group":
      return `Group Stage - Group ${m.group ?? ""}`;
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
      return "World Cup Final";
  }
}

function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function fmtTime(iso: string): string {
  return (
    new Date(iso).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      timeZone: "America/New_York",
    }) + " ET"
  );
}

type PageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const m = getMatchById(id);
  if (!m) return { title: "Match not found" };
  const title = `${teamLabel(m.teamA)} vs ${teamLabel(m.teamB)} - 2026 World Cup ${stageHuman(m)} - ${fmtDate(m.date)} - ${m.venue}`;
  return {
    title,
    description: `Preview, prediction, and custom tee designs for ${teamLabel(m.teamA)} vs ${teamLabel(m.teamB)} at the 2026 World Cup. ${fmtDate(m.date)}, ${fmtTime(m.date)} at ${m.venue}, ${m.city}.`,
    alternates: { canonical: `${SITE_URL}/matches/${m.id}` },
    openGraph: {
      title,
      description: m.prediction,
      type: "article",
    },
  };
}

function predictionParagraphs(m: Match): string[] {
  const aName = teamLabel(m.teamA);
  const bName = teamLabel(m.teamB);
  const aCountry = countryBySlug(m.teamA);
  const bCountry = countryBySlug(m.teamB);

  const paras: string[] = [m.prediction];

  if (m.stage === "group" && aCountry && bCountry) {
    paras.push(
      `${aName} and ${bName} are both in Group ${m.group}. The group's table after three matchdays decides who advances. The expanded 48-team format means second place is enough to keep playing, and even some third-placed teams progress to the Round of 32.`,
    );
    paras.push(
      `Set-piece quality, midfield press, and goalkeeping nerves tend to settle early-round World Cup matches more than open-play creativity. Both squads will have prepared the same dossier on each other, which usually flattens the gap on paper.`,
    );
    paras.push(
      `Watch the substitutions window. With kickoff at ${fmtTime(m.date)} at ${m.venue}, conditions at this venue in mid-June can favour the bench-deeper side late in the second half.`,
    );
  } else if (m.stage === "round-of-32") {
    paras.push(
      `The Round of 32 is new to the World Cup with the expanded 48-team format. Teams that topped their group will face one of the better third-placed sides, which historically has been a trickier draw than it sounds.`,
    );
    paras.push(
      `One subtle thing about a first knockout round: teams that played extra effort in matchday three to secure top spot can show fatigue here. Conversely, sides that rested key players have an edge.`,
    );
  } else if (m.stage === "round-of-16") {
    paras.push(
      `Last-16 ties are where managerial nerves start to show. Pragmatism replaces ambition. Goals are scarcer, set pieces matter more, and extra time is roughly a one-in-four outcome historically.`,
    );
    paras.push(
      `Both squads will have used at least two knockout-cycle rest days by kickoff. Depth at full-back and central midfield often quietly decides this round.`,
    );
  } else if (m.stage === "quarter-final") {
    paras.push(
      `Quarterfinals have produced some of the most-watched matches in tournament history. The team that gets to half-time without conceding usually wins; comebacks from a goal down are statistically rare at this stage.`,
    );
    paras.push(
      `Bookings carry forward. A second yellow before the semifinal means a key player misses out, which managers will be quietly factoring into substitution choices.`,
    );
  } else if (m.stage === "semi-final") {
    paras.push(
      `Semifinals usually swing on a single set piece or a moment of individual brilliance. Cagey first halves are the norm. Both managers will set up to avoid losing rather than to win in 90.`,
    );
    paras.push(
      `Whoever wins here at ${m.venue} earns a five-day rest before the final at MetLife. Energy management for the rest of the squad matters as much as the result.`,
    );
  } else if (m.stage === "third-place") {
    paras.push(
      `The third-place playoff at Hard Rock Stadium typically produces more goals than the semifinals. Stakes are lower, both managers tend to rotate, and games open up.`,
    );
    paras.push(
      `Players use this match to fight for a starting spot in the next cycle and to leave the tournament with a medal. It's often emotionally heavier than it looks on paper.`,
    );
  } else if (m.stage === "final") {
    paras.push(
      `The 2026 World Cup Final at MetLife Stadium in East Rutherford. Whichever side controls the midfield duel typically lifts the trophy. Underdogs win finals roughly once a generation.`,
    );
    paras.push(
      `Penalties are a one-in-three outcome historically at finals across all major tournaments. Both keepers will have done extensive penalty research on the opposing squad.`,
    );
  }

  return paras;
}

export default async function MatchPage({ params }: PageProps) {
  const { id } = await params;
  const m = getMatchById(id);
  if (!m) return notFound();

  const aCountry = countryBySlug(m.teamA);
  const bCountry = countryBySlug(m.teamB);
  const groupMatches = m.group ? getMatchesByGroup(m.group).filter((x) => x.id !== m.id) : [];

  // Schema.org SportsEvent JSON-LD
  const sportsEventLd = {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: `${teamLabel(m.teamA)} vs ${teamLabel(m.teamB)}`,
    description: m.prediction,
    startDate: m.date,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    sport: "Soccer",
    homeTeam: {
      "@type": "SportsTeam",
      name: teamLabel(m.teamA),
    },
    awayTeam: {
      "@type": "SportsTeam",
      name: teamLabel(m.teamB),
    },
    location: {
      "@type": "Place",
      name: m.venue,
      address: {
        "@type": "PostalAddress",
        addressLocality: m.city,
        addressCountry:
          m.country === "USA" ? "US" : m.country === "CAN" ? "CA" : "MX",
      },
    },
    organizer: { "@type": "Organization", name: "FIFA" },
    superEvent: {
      "@type": "SportsEvent",
      name: "2026 FIFA World Cup",
      startDate: "2026-06-11",
      endDate: "2026-07-19",
    },
  };

  const paragraphs = predictionParagraphs(m);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(sportsEventLd) }}
      />
      <section className="bg-ink pb-20">
        {/* Hero */}
        <div className="border-b border-paper/10 bg-pitch-deep">
          <div className="mx-auto max-w-[1280px] px-5 py-12 md:px-10 md:py-20">
            <p className="font-display text-xs uppercase tracking-[0.3em] text-gold">
              {stageHuman(m)} &middot; Match {m.matchNumber}
            </p>
            <h1 className="mt-3 max-w-4xl font-display text-display-lg">
              <span className="block">
                <span aria-hidden className="mr-3">{teamFlag(m.teamA)}</span>
                {teamLabel(m.teamA)}
              </span>
              <span className="block text-gold">vs</span>
              <span className="block">
                <span aria-hidden className="mr-3">{teamFlag(m.teamB)}</span>
                {teamLabel(m.teamB)}
              </span>
            </h1>
            <dl className="mt-8 grid gap-4 md:grid-cols-3 md:gap-8">
              <Fact label="Date" value={fmtDate(m.date)} />
              <Fact label="Kickoff" value={fmtTime(m.date)} />
              <Fact label="Venue" value={`${m.venue}, ${m.city}`} />
            </dl>
          </div>
        </div>

        {/* Body */}
        <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-12 md:grid-cols-[1fr_320px] md:gap-14 md:px-10 md:py-16">
          <article className="prose-paper">
            <h2 className="font-display text-3xl uppercase tracking-tight md:text-4xl">
              Match preview
            </h2>
            <div className="mt-6 space-y-5 text-sm leading-relaxed text-paper/80 md:text-base">
              {paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            {/* Tee CTAs */}
            <div className="mt-10 grid gap-3 md:grid-cols-2 md:gap-4">
              {aCountry && (
                <TeeCta
                  countryName={teamLabel(m.teamA)}
                  slug={m.teamA}
                  flag={teamFlag(m.teamA)}
                />
              )}
              {bCountry && (
                <TeeCta
                  countryName={teamLabel(m.teamB)}
                  slug={m.teamB}
                  flag={teamFlag(m.teamB)}
                />
              )}
              {!aCountry && !bCountry && (
                <div className="rounded-card border border-paper/10 bg-smoke p-5 text-sm text-paper/65 md:col-span-2">
                  Country pairings for this knockout fixture resolve after the group
                  stage. Browse the{" "}
                  <Link href="/countries" className="text-gold hover:underline">
                    full country list
                  </Link>{" "}
                  to start a design now.
                </div>
              )}
            </div>
          </article>

          <aside className="space-y-8">
            {m.group && (
              <div>
                <p className="font-display text-xs uppercase tracking-[0.25em] text-gold">
                  Group {m.group}
                </p>
                <h3 className="mt-2 font-display text-2xl uppercase tracking-tight">
                  Other matches
                </h3>
                <ul className="mt-4 space-y-2">
                  {groupMatches.slice(0, 6).map((gm) => (
                    <li key={gm.id}>
                      <Link
                        href={`/matches/${gm.id}`}
                        className="block rounded-chip border border-paper/10 bg-smoke px-3 py-2 text-xs text-paper/80 transition hover:border-gold hover:text-gold"
                      >
                        <span aria-hidden>{teamFlag(gm.teamA)}</span>{" "}
                        {teamLabel(gm.teamA)} v {teamLabel(gm.teamB)}{" "}
                        <span aria-hidden>{teamFlag(gm.teamB)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="rounded-card border border-gold/30 bg-pitch/10 p-5">
              <p className="font-display text-xs uppercase tracking-[0.25em] text-gold">
                Designer
              </p>
              <p className="mt-2 text-sm text-paper/80">
                Pick a country, hit generate. Imagen 4 renders a one-of-one chest-print
                graphic on a blank tee in about ten seconds.
              </p>
              <Link
                href="/design"
                className="mt-4 inline-flex rounded-pill bg-kit-red px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-kit-deep"
              >
                Open designer
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="font-display text-[11px] uppercase tracking-[0.25em] text-gold">{label}</dt>
      <dd className="mt-1 text-sm font-bold uppercase tracking-wider text-paper md:text-base">
        {value}
      </dd>
    </div>
  );
}

function TeeCta({ countryName, slug, flag }: { countryName: string; slug: string; flag: string }) {
  return (
    <Link
      href={`/design?country=${slug}&step=2`}
      className="group flex items-center justify-between gap-4 rounded-card border border-paper/15 bg-smoke p-5 transition hover:border-gold"
    >
      <span className="flex items-center gap-3">
        <span aria-hidden className="text-2xl">{flag}</span>
        <span className="font-display text-xl uppercase tracking-tight">
          Buy a tee for {countryName}
        </span>
      </span>
      <span className="text-xs font-bold uppercase tracking-wider text-gold group-hover:text-gold">
        Design &rarr;
      </span>
    </Link>
  );
}
