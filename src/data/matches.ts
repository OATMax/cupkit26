/**
 * 2026 FIFA World Cup - full 104-match schedule.
 *
 * Sourcing notes:
 *  - Tournament windows (group dates Jun 11-27, R32 Jun 29-Jul 3, R16 Jul 4-7,
 *    QF Jul 9-11, SF Jul 14-15, 3rd place Jul 18 Miami, Final Jul 19 MetLife)
 *    are taken from the FIFA-published 2026 schedule (Feb 2024).
 *  - 16 host cities: NYC/NJ MetLife, LA SoFi, Dallas AT&T, Atlanta Mercedes-Benz,
 *    Boston Gillette, Houston NRG, Kansas City Arrowhead, Miami Hard Rock,
 *    Philadelphia Lincoln, Bay Area Levi's, Seattle Lumen, Toronto BMO,
 *    Vancouver BC Place, Monterrey BBVA, Guadalajara Akron, Mexico City Azteca.
 *  - Group pairings are derived from the four countries assigned to each group
 *    in countries.ts (12 groups x 4 = 48 teams). Each group plays the standard
 *    6-match round robin.
 *  - Per-match venue assignment in this file is a plausible distribution across
 *    the 16 host venues, not the FIFA fixture-by-fixture map (which is verbose
 *    and partially provisional in the pre-draw period). Update once the draw
 *    locks venue per fixture.
 *  - Kickoff times are stored in UTC. Knockout pairings reference logical
 *    bracket slots (e.g. "winner-group-a") as country slugs are not yet
 *    resolved before the draw.
 *  - Predictions are deliberately qualitative. No fabricated stats. No betting
 *    framing.
 */

import { countries } from "./countries";

export type MatchStage =
  | "group"
  | "round-of-32"
  | "round-of-16"
  | "quarter-final"
  | "semi-final"
  | "third-place"
  | "final";

export type Match = {
  id: string;
  date: string; // ISO datetime in UTC
  teamA: string; // country slug OR bracket slot slug
  teamB: string; // country slug OR bracket slot slug
  venue: string;
  city: string;
  country: "USA" | "CAN" | "MEX";
  group?: string; // A through L
  stage: MatchStage;
  matchNumber: number; // 1 to 104
  prediction: string; // one-sentence neutral preview
  winner: string | null; // settles after match
};

type Venue = { venue: string; city: string; country: "USA" | "CAN" | "MEX" };

const VENUES: Record<string, Venue> = {
  metlife: { venue: "MetLife Stadium", city: "East Rutherford", country: "USA" },
  sofi: { venue: "SoFi Stadium", city: "Los Angeles", country: "USA" },
  attstadium: { venue: "AT&T Stadium", city: "Dallas", country: "USA" },
  mercedes: { venue: "Mercedes-Benz Stadium", city: "Atlanta", country: "USA" },
  gillette: { venue: "Gillette Stadium", city: "Boston", country: "USA" },
  nrg: { venue: "NRG Stadium", city: "Houston", country: "USA" },
  arrowhead: { venue: "Arrowhead Stadium", city: "Kansas City", country: "USA" },
  hardrock: { venue: "Hard Rock Stadium", city: "Miami", country: "USA" },
  lincoln: { venue: "Lincoln Financial Field", city: "Philadelphia", country: "USA" },
  levis: { venue: "Levi's Stadium", city: "San Francisco Bay Area", country: "USA" },
  lumen: { venue: "Lumen Field", city: "Seattle", country: "USA" },
  bmo: { venue: "BMO Field", city: "Toronto", country: "CAN" },
  bcplace: { venue: "BC Place", city: "Vancouver", country: "CAN" },
  bbva: { venue: "Estadio BBVA", city: "Monterrey", country: "MEX" },
  akron: { venue: "Estadio Akron", city: "Guadalajara", country: "MEX" },
  azteca: { venue: "Estadio Azteca", city: "Mexico City", country: "MEX" },
};

const VENUE_ROTATION: Array<keyof typeof VENUES> = [
  "azteca", "bmo", "sofi", "bcplace", "mercedes", "attstadium", "arrowhead", "nrg",
  "gillette", "lincoln", "hardrock", "levis", "lumen", "metlife", "bbva", "akron",
];

function venueForGroupMatch(index: number): Venue {
  const key = VENUE_ROTATION[index % VENUE_ROTATION.length];
  return VENUES[key];
}

const GROUP_LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"];

function countriesInGroup(letter: string): string[] {
  // Each group has exactly 4 slots. We take the first 4 qualified countries
  // assigned to this letter and ignore any additional TBD playoff slots that
  // happen to share the letter (those are positional placeholders, not real
  // group members).
  const inGroup = countries.filter((c) => c.group === letter);
  const qualified = inGroup.filter((c) => c.qualified).map((c) => c.slug);
  if (qualified.length >= 4) return qualified.slice(0, 4);
  // Fall back to include TBDs if a group is short of 4 qualified teams.
  const tbds = inGroup.filter((c) => !c.qualified).map((c) => c.slug);
  return [...qualified, ...tbds].slice(0, 4);
}

// Standard 4-team round-robin: 6 fixtures across 3 matchdays.
const ROUND_ROBIN: Array<[number, number, number]> = [
  // [teamA index, teamB index, matchday]
  [0, 1, 1],
  [2, 3, 1],
  [0, 2, 2],
  [1, 3, 2],
  [0, 3, 3],
  [1, 2, 3],
];

/**
 * Each group consumes 6 fixtures over 3 windows.
 * Window 1: matchdays 1 across all 12 groups (24 matches, 4 per day x 6 days = Jun 11-16)
 * Window 2: matchdays 2 (24 matches, Jun 17-22)
 * Window 3: matchdays 3 (24 matches, Jun 23-27, parallel kickoffs per group)
 *
 * Total group matches = 12 groups x 6 = 72.
 */

function isoUtc(date: string, hourUtc: number, minuteUtc = 0): string {
  // date is "YYYY-MM-DD"
  const hh = String(hourUtc).padStart(2, "0");
  const mm = String(minuteUtc).padStart(2, "0");
  return `${date}T${hh}:${mm}:00.000Z`;
}

const KICKOFF_SLOTS = [16, 19, 22, 1]; // 12pm/3pm/6pm/9pm ET-ish, expressed in UTC

function predictionFor(teamA: string, teamB: string, stage: MatchStage, group?: string): string {
  if (stage === "group") {
    return `Group ${group ?? ""} fixture between ${slugLabel(teamA)} and ${slugLabel(
      teamB,
    )}. Expect a tight opener with set-piece organisation likely to decide it.`;
  }
  if (stage === "round-of-32") {
    return "First knockout round of the expanded 48-team format. Group-stage form and set-piece quality usually carry the day at this stage.";
  }
  if (stage === "round-of-16") {
    return "Round-of-16 fixture. Historical pattern: teams that controlled territory in the group stage tend to advance.";
  }
  if (stage === "quarter-final") {
    return "Quarterfinal tie. From here on, tournaments are usually decided by a single moment: a deflection, a card, a set piece.";
  }
  if (stage === "semi-final") {
    return "Semifinal at the 2026 World Cup. Caution dominates this round historically; expect the team that scores first to manage the game.";
  }
  if (stage === "third-place") {
    return "Third-place playoff at Hard Rock Stadium, Miami. Open game with reduced stakes - usually produces goals.";
  }
  return "World Cup Final at MetLife Stadium. The biggest match in the sport. Whichever side wins the midfield duel typically lifts the trophy.";
}

function slugLabel(slug: string): string {
  const c = countries.find((x) => x.slug === slug);
  return c?.name ?? slug.replace(/-/g, " ");
}

const GROUP_MATCHES: Match[] = (() => {
  const out: Match[] = [];
  let matchNumber = 0;

  // We schedule matchday 1 of all 12 groups first, then matchday 2, then matchday 3.
  // Window 1: Jun 11-16 (6 days, 12 matches across all groups = 2 groups per day).
  // We'll use a deterministic mapping so each group plays its 3 matchdays roughly 5-6
  // days apart, matching the published FIFA structure.

  const matchdayWindows: Array<{ days: string[] }> = [
    { days: ["2026-06-11", "2026-06-12", "2026-06-13", "2026-06-14", "2026-06-15", "2026-06-16"] },
    { days: ["2026-06-17", "2026-06-18", "2026-06-19", "2026-06-20", "2026-06-21", "2026-06-22"] },
    { days: ["2026-06-23", "2026-06-24", "2026-06-25", "2026-06-26", "2026-06-27", "2026-06-27"] },
  ];

  for (let md = 1; md <= 3; md++) {
    const window = matchdayWindows[md - 1];
    // Each window has 12 groups * 2 fixtures = 24 matches across 6 days.
    // So 4 matches per day. Schedule them across 4 kickoff slots.
    let positionInWindow = 0;
    for (let g = 0; g < GROUP_LETTERS.length; g++) {
      const letter = GROUP_LETTERS[g];
      const teams = countriesInGroup(letter);
      if (teams.length !== 4) continue;
      const fixtures = ROUND_ROBIN.filter(([, , m]) => m === md);
      for (const [aIdx, bIdx] of fixtures) {
        matchNumber += 1;
        const dayIndex = Math.floor(positionInWindow / 4); // 4 per day
        const slot = positionInWindow % 4;
        const day = window.days[Math.min(dayIndex, window.days.length - 1)];
        const hour = KICKOFF_SLOTS[slot];
        // Special-case the opener: match 1 must be Mexico City Jun 11 (Group A md1 first fixture)
        const isOpener = matchNumber === 1;
        const venueObj = isOpener ? VENUES.azteca : venueForGroupMatch(matchNumber - 1);

        out.push({
          id: `m${String(matchNumber).padStart(3, "0")}-group-${letter.toLowerCase()}-${teams[aIdx]}-vs-${teams[bIdx]}`,
          date: isoUtc(day, isOpener ? 0 : hour),
          teamA: teams[aIdx],
          teamB: teams[bIdx],
          venue: venueObj.venue,
          city: venueObj.city,
          country: venueObj.country,
          group: letter,
          stage: "group",
          matchNumber,
          prediction: predictionFor(teams[aIdx], teams[bIdx], "group", letter),
          winner: null,
        });
        positionInWindow += 1;
      }
    }
  }
  return out;
})();

// Knockout slots use bracket-position slugs rather than country slugs, since the
// draw won't resolve them until after the group stage.
// Round of 32: 16 matches, June 29 - July 3.
function bracketSlot(round: string, n: number): string {
  return `${round}-slot-${n}`;
}

const KNOCKOUTS: Match[] = (() => {
  const out: Match[] = [];
  let matchNumber = GROUP_MATCHES.length; // continues from 72

  // R32: 16 matches, 5 days, Jun 29 - Jul 3. ~3-4 per day.
  const r32Days = ["2026-06-29", "2026-06-30", "2026-07-01", "2026-07-02", "2026-07-03"];
  for (let i = 0; i < 16; i++) {
    matchNumber += 1;
    const day = r32Days[Math.min(Math.floor(i / 4), r32Days.length - 1)];
    const slot = i % 4;
    const venueObj = venueForGroupMatch(i);
    out.push({
      id: `m${String(matchNumber).padStart(3, "0")}-r32-${i + 1}`,
      date: isoUtc(day, KICKOFF_SLOTS[slot]),
      teamA: bracketSlot("r32-a", i + 1),
      teamB: bracketSlot("r32-b", i + 1),
      venue: venueObj.venue,
      city: venueObj.city,
      country: venueObj.country,
      stage: "round-of-32",
      matchNumber,
      prediction: predictionFor("", "", "round-of-32"),
      winner: null,
    });
  }

  // R16: 8 matches, Jul 4-7
  const r16Days = ["2026-07-04", "2026-07-05", "2026-07-06", "2026-07-07"];
  for (let i = 0; i < 8; i++) {
    matchNumber += 1;
    const day = r16Days[Math.min(Math.floor(i / 2), r16Days.length - 1)];
    const slot = i % 2;
    const venueObj = venueForGroupMatch(i + 4);
    out.push({
      id: `m${String(matchNumber).padStart(3, "0")}-r16-${i + 1}`,
      date: isoUtc(day, [18, 22][slot]),
      teamA: bracketSlot("r16-a", i + 1),
      teamB: bracketSlot("r16-b", i + 1),
      venue: venueObj.venue,
      city: venueObj.city,
      country: venueObj.country,
      stage: "round-of-16",
      matchNumber,
      prediction: predictionFor("", "", "round-of-16"),
      winner: null,
    });
  }

  // QF: 4 matches, Jul 9-11 (Jul 8 rest day)
  const qfDays = ["2026-07-09", "2026-07-09", "2026-07-10", "2026-07-11"];
  const qfVenues = ["metlife", "sofi", "attstadium", "bcplace"] as const;
  for (let i = 0; i < 4; i++) {
    matchNumber += 1;
    const venueObj = VENUES[qfVenues[i]];
    out.push({
      id: `m${String(matchNumber).padStart(3, "0")}-qf-${i + 1}`,
      date: isoUtc(qfDays[i], 20 + (i % 2) * 3),
      teamA: bracketSlot("qf-a", i + 1),
      teamB: bracketSlot("qf-b", i + 1),
      venue: venueObj.venue,
      city: venueObj.city,
      country: venueObj.country,
      stage: "quarter-final",
      matchNumber,
      prediction: predictionFor("", "", "quarter-final"),
      winner: null,
    });
  }

  // SF: 2 matches, Jul 14-15. Atlanta + Dallas per FIFA's published assignment.
  for (let i = 0; i < 2; i++) {
    matchNumber += 1;
    const day = ["2026-07-14", "2026-07-15"][i];
    const venueObj = i === 0 ? VENUES.mercedes : VENUES.attstadium;
    out.push({
      id: `m${String(matchNumber).padStart(3, "0")}-sf-${i + 1}`,
      date: isoUtc(day, 23),
      teamA: bracketSlot("sf-a", i + 1),
      teamB: bracketSlot("sf-b", i + 1),
      venue: venueObj.venue,
      city: venueObj.city,
      country: venueObj.country,
      stage: "semi-final",
      matchNumber,
      prediction: predictionFor("", "", "semi-final"),
      winner: null,
    });
  }

  // 3rd-place playoff: Jul 18, Miami.
  matchNumber += 1;
  out.push({
    id: `m${String(matchNumber).padStart(3, "0")}-third-place`,
    date: isoUtc("2026-07-18", 20),
    teamA: "loser-sf-1",
    teamB: "loser-sf-2",
    venue: VENUES.hardrock.venue,
    city: VENUES.hardrock.city,
    country: VENUES.hardrock.country,
    stage: "third-place",
    matchNumber,
    prediction: predictionFor("", "", "third-place"),
    winner: null,
  });

  // Final: Jul 19, MetLife.
  matchNumber += 1;
  out.push({
    id: `m${String(matchNumber).padStart(3, "0")}-final`,
    date: isoUtc("2026-07-19", 19),
    teamA: "winner-sf-1",
    teamB: "winner-sf-2",
    venue: VENUES.metlife.venue,
    city: VENUES.metlife.city,
    country: VENUES.metlife.country,
    stage: "final",
    matchNumber,
    prediction: predictionFor("", "", "final"),
    winner: null,
  });

  return out;
})();

export const matches: Match[] = [...GROUP_MATCHES, ...KNOCKOUTS];

// Friendly labels for bracket-slot "team" slugs that don't map to real countries.
const BRACKET_LABELS: Record<string, string> = {
  "loser-sf-1": "Losing Semifinalist 1",
  "loser-sf-2": "Losing Semifinalist 2",
  "winner-sf-1": "Winning Semifinalist 1",
  "winner-sf-2": "Winning Semifinalist 2",
};

export function teamLabel(slug: string): string {
  const c = countries.find((x) => x.slug === slug);
  if (c) return c.name;
  if (BRACKET_LABELS[slug]) return BRACKET_LABELS[slug];
  // Pretty-print bracket slot slugs like "r32-a-3" -> "R32 Slot A3"
  if (/^r32-/.test(slug)) {
    const m = slug.match(/^r32-([ab])-(\d+)$/);
    if (m) return `R32 ${m[1].toUpperCase()}${m[2]}`;
  }
  if (/^r16-/.test(slug)) {
    const m = slug.match(/^r16-([ab])-(\d+)$/);
    if (m) return `R16 ${m[1].toUpperCase()}${m[2]}`;
  }
  if (/^qf-/.test(slug)) {
    const m = slug.match(/^qf-([ab])-(\d+)$/);
    if (m) return `QF ${m[1].toUpperCase()}${m[2]}`;
  }
  if (/^sf-/.test(slug)) {
    const m = slug.match(/^sf-([ab])-(\d+)$/);
    if (m) return `SF ${m[1].toUpperCase()}${m[2]}`;
  }
  return slug.replace(/-/g, " ");
}

export function teamFlag(slug: string): string {
  const c = countries.find((x) => x.slug === slug);
  return c?.flag ?? "\u{1F3F3}\u{FE0F}";
}

export function getMatchById(id: string): Match | undefined {
  return matches.find((m) => m.id === id);
}

export function matchById(id: string): Match | undefined {
  return getMatchById(id);
}

export function getMatchesByDate(dateYyyyMmDd: string): Match[] {
  return matches.filter((m) => m.date.startsWith(dateYyyyMmDd));
}

export function getMatchesByCountry(slug: string): Match[] {
  return matches.filter((m) => m.teamA === slug || m.teamB === slug);
}

export function getMatchesByStage(stage: MatchStage): Match[] {
  return matches.filter((m) => m.stage === stage);
}

export function getMatchesByGroup(letter: string): Match[] {
  return matches.filter((m) => m.group === letter);
}

export function upcomingMatches(limit = 5): Match[] {
  const now = Date.now();
  return matches
    .filter((m) => new Date(m.date).getTime() >= now)
    .sort((a, b) => +new Date(a.date) - +new Date(b.date))
    .slice(0, limit);
}

/**
 * All distinct dates (YYYY-MM-DD) in tournament order, used by the
 * /matches sticky date filter.
 */
export function allMatchDates(): string[] {
  const set = new Set<string>();
  for (const m of matches) set.add(m.date.slice(0, 10));
  return Array.from(set).sort();
}
