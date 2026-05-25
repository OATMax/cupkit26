import type { Metadata } from "next";
import { Suspense } from "react";
import { matches } from "@/data/matches";
import { SITE_URL, SITE_NAME } from "@/lib/utils";
import { MatchesBrowser } from "./MatchesBrowser";

export const metadata: Metadata = {
  title: "2026 World Cup: Every Match, Every Prediction",
  description:
    "All 104 matches of the 2026 World Cup. Dates, kickoff times, venues, predictions. From the June 11 opener at Estadio Azteca to the July 19 final at MetLife Stadium.",
  alternates: { canonical: `${SITE_URL}/matches` },
};

export default function MatchesPage() {
  const tournamentJsonLd = {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: "2026 FIFA World Cup",
    startDate: "2026-06-11",
    endDate: "2026-07-19",
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: [
      { "@type": "Place", name: "United States" },
      { "@type": "Place", name: "Canada" },
      { "@type": "Place", name: "Mexico" },
    ],
    organizer: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    description: `Complete fixture list for the 2026 FIFA World Cup: ${matches.length} matches across 16 host cities.`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(tournamentJsonLd) }}
      />
      <Suspense
        fallback={
          <section className="bg-ink py-16">
            <div className="mx-auto max-w-[1280px] px-5 md:px-10">
              <p className="text-paper/60">Loading fixtures...</p>
            </div>
          </section>
        }
      >
        <MatchesBrowser />
      </Suspense>
    </>
  );
}
