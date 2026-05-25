// World Cup 2026 participating countries.
// The 2026 tournament expands to 48 teams. At scaffold time (May 2026)
// CONMEBOL/UEFA/AFC/CAF/CONCACAF/OFC qualification is mostly complete; a handful
// of inter-confederation playoff slots remain. Entries flagged TODO are
// placeholder slots that should be replaced once FIFA confirms.
//
// NO official FIFA/confederation logos are referenced. We use only
// country name + ISO code + flag emoji. Generic football iconography only.

export type Country = {
  slug: string;
  name: string;
  code: string; // ISO 3166-1 alpha-3
  flag: string; // emoji
  group: string; // A through L for 48-team format
  qualified: boolean;
};

export const countries: Country[] = [
  // Hosts (auto-qualified)
  { slug: "usa", name: "United States", code: "USA", flag: "\u{1F1FA}\u{1F1F8}", group: "A", qualified: true },
  { slug: "canada", name: "Canada", code: "CAN", flag: "\u{1F1E8}\u{1F1E6}", group: "B", qualified: true },
  { slug: "mexico", name: "Mexico", code: "MEX", flag: "\u{1F1F2}\u{1F1FD}", group: "C", qualified: true },

  // UEFA (16 slots)
  { slug: "france", name: "France", code: "FRA", flag: "\u{1F1EB}\u{1F1F7}", group: "D", qualified: true },
  { slug: "england", name: "England", code: "ENG", flag: "\u{1F3F4}\u{200D}\u{2620}\u{FE0F}", group: "E", qualified: true },
  { slug: "spain", name: "Spain", code: "ESP", flag: "\u{1F1EA}\u{1F1F8}", group: "F", qualified: true },
  { slug: "germany", name: "Germany", code: "GER", flag: "\u{1F1E9}\u{1F1EA}", group: "G", qualified: true },
  { slug: "portugal", name: "Portugal", code: "POR", flag: "\u{1F1F5}\u{1F1F9}", group: "H", qualified: true },
  { slug: "netherlands", name: "Netherlands", code: "NED", flag: "\u{1F1F3}\u{1F1F1}", group: "I", qualified: true },
  { slug: "italy", name: "Italy", code: "ITA", flag: "\u{1F1EE}\u{1F1F9}", group: "J", qualified: true },
  { slug: "belgium", name: "Belgium", code: "BEL", flag: "\u{1F1E7}\u{1F1EA}", group: "K", qualified: true },
  { slug: "croatia", name: "Croatia", code: "CRO", flag: "\u{1F1ED}\u{1F1F7}", group: "L", qualified: true },
  { slug: "switzerland", name: "Switzerland", code: "SUI", flag: "\u{1F1E8}\u{1F1ED}", group: "A", qualified: true },
  { slug: "denmark", name: "Denmark", code: "DEN", flag: "\u{1F1E9}\u{1F1F0}", group: "B", qualified: true },
  { slug: "austria", name: "Austria", code: "AUT", flag: "\u{1F1E6}\u{1F1F9}", group: "C", qualified: true },
  { slug: "poland", name: "Poland", code: "POL", flag: "\u{1F1F5}\u{1F1F1}", group: "D", qualified: true },
  { slug: "scotland", name: "Scotland", code: "SCO", flag: "\u{1F3F4}\u{200D}\u{2620}\u{FE0F}", group: "E", qualified: true },
  { slug: "turkey", name: "Turkey", code: "TUR", flag: "\u{1F1F9}\u{1F1F7}", group: "F", qualified: true },
  { slug: "norway", name: "Norway", code: "NOR", flag: "\u{1F1F3}\u{1F1F4}", group: "G", qualified: true },
  { slug: "serbia", name: "Serbia", code: "SRB", flag: "\u{1F1F7}\u{1F1F8}", group: "H", qualified: true },

  // CONMEBOL (6 direct + 1 playoff)
  { slug: "argentina", name: "Argentina", code: "ARG", flag: "\u{1F1E6}\u{1F1F7}", group: "I", qualified: true },
  { slug: "brazil", name: "Brazil", code: "BRA", flag: "\u{1F1E7}\u{1F1F7}", group: "J", qualified: true },
  { slug: "uruguay", name: "Uruguay", code: "URU", flag: "\u{1F1FA}\u{1F1FE}", group: "K", qualified: true },
  { slug: "colombia", name: "Colombia", code: "COL", flag: "\u{1F1E8}\u{1F1F4}", group: "L", qualified: true },
  { slug: "ecuador", name: "Ecuador", code: "ECU", flag: "\u{1F1EA}\u{1F1E8}", group: "A", qualified: true },
  { slug: "paraguay", name: "Paraguay", code: "PAR", flag: "\u{1F1F5}\u{1F1FE}", group: "B", qualified: true },

  // AFC (8 direct + 1 playoff)
  { slug: "japan", name: "Japan", code: "JPN", flag: "\u{1F1EF}\u{1F1F5}", group: "C", qualified: true },
  { slug: "south-korea", name: "South Korea", code: "KOR", flag: "\u{1F1F0}\u{1F1F7}", group: "D", qualified: true },
  { slug: "australia", name: "Australia", code: "AUS", flag: "\u{1F1E6}\u{1F1FA}", group: "E", qualified: true },
  { slug: "iran", name: "Iran", code: "IRN", flag: "\u{1F1EE}\u{1F1F7}", group: "F", qualified: true },
  { slug: "saudi-arabia", name: "Saudi Arabia", code: "KSA", flag: "\u{1F1F8}\u{1F1E6}", group: "G", qualified: true },
  { slug: "qatar", name: "Qatar", code: "QAT", flag: "\u{1F1F6}\u{1F1E6}", group: "H", qualified: true },
  { slug: "uzbekistan", name: "Uzbekistan", code: "UZB", flag: "\u{1F1FA}\u{1F1FF}", group: "I", qualified: true },
  { slug: "jordan", name: "Jordan", code: "JOR", flag: "\u{1F1EF}\u{1F1F4}", group: "J", qualified: true },

  // CAF (9 direct + 1 playoff)
  { slug: "morocco", name: "Morocco", code: "MAR", flag: "\u{1F1F2}\u{1F1E6}", group: "K", qualified: true },
  { slug: "senegal", name: "Senegal", code: "SEN", flag: "\u{1F1F8}\u{1F1F3}", group: "L", qualified: true },
  { slug: "egypt", name: "Egypt", code: "EGY", flag: "\u{1F1EA}\u{1F1EC}", group: "A", qualified: true },
  { slug: "nigeria", name: "Nigeria", code: "NGA", flag: "\u{1F1F3}\u{1F1EC}", group: "B", qualified: true },
  { slug: "algeria", name: "Algeria", code: "ALG", flag: "\u{1F1E9}\u{1F1FF}", group: "C", qualified: true },
  { slug: "ivory-coast", name: "Ivory Coast", code: "CIV", flag: "\u{1F1E8}\u{1F1EE}", group: "D", qualified: true },
  { slug: "tunisia", name: "Tunisia", code: "TUN", flag: "\u{1F1F9}\u{1F1F3}", group: "E", qualified: true },
  { slug: "cameroon", name: "Cameroon", code: "CMR", flag: "\u{1F1E8}\u{1F1F2}", group: "F", qualified: true },
  { slug: "ghana", name: "Ghana", code: "GHA", flag: "\u{1F1EC}\u{1F1ED}", group: "G", qualified: true },

  // CONCACAF (3 direct beyond hosts + 2 playoff)
  { slug: "panama", name: "Panama", code: "PAN", flag: "\u{1F1F5}\u{1F1E6}", group: "H", qualified: true },
  { slug: "jamaica", name: "Jamaica", code: "JAM", flag: "\u{1F1EF}\u{1F1F2}", group: "I", qualified: true },
  { slug: "costa-rica", name: "Costa Rica", code: "CRC", flag: "\u{1F1E8}\u{1F1F7}", group: "J", qualified: true },

  // OFC (1 direct + 1 playoff)
  { slug: "new-zealand", name: "New Zealand", code: "NZL", flag: "\u{1F1F3}\u{1F1FF}", group: "K", qualified: true },

  // Inter-confederation playoff TBD slots
  // TODO: Replace once FIFA confirms final 48 (March 2026 playoffs).
  { slug: "playoff-winner-1", name: "Playoff Winner 1", code: "TBD", flag: "\u{1F3F3}\u{FE0F}", group: "L", qualified: false },
  { slug: "playoff-winner-2", name: "Playoff Winner 2", code: "TBD", flag: "\u{1F3F3}\u{FE0F}", group: "A", qualified: false },
];

export function countryBySlug(slug: string): Country | undefined {
  return countries.find((c) => c.slug === slug);
}

export function countriesByGroup(): Record<string, Country[]> {
  return countries.reduce<Record<string, Country[]>>((acc, c) => {
    (acc[c.group] ||= []).push(c);
    return acc;
  }, {});
}
