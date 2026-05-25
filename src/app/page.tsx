import Link from "next/link";
import { ArrowRight, PlayCircle } from "lucide-react";
import { Countdown } from "@/components/Countdown";
import { CountryStrip } from "@/components/CountryStrip";
import { FeaturedDesigns } from "@/components/FeaturedDesigns";
import { HowItWorks } from "@/components/HowItWorks";
import { MatchStrip } from "@/components/MatchStrip";
import { TrustStrip } from "@/components/TrustStrip";

export default function HomePage() {
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-paper/10 bg-pitch-deep">
        <div aria-hidden className="pitch-lines absolute inset-0 opacity-60" />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-b from-pitch-deep via-pitch-deep/90 to-ink"
        />

        <div className="relative mx-auto max-w-[1280px] px-5 pb-20 pt-16 md:px-10 md:pb-32 md:pt-24">
          <p className="font-display text-xs uppercase tracking-[0.3em] text-gold">
            Independent fan apparel &middot; Summer 2026
          </p>
          <h1 className="mt-5 max-w-[1100px] font-display text-display-xl">
            <span className="block">Custom football</span>
            <span className="block">tees for the</span>
            <span className="block text-gold">2026 World Cup</span>
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-paper/80 md:text-lg">
            Pick a country, pick a design, add your name and number.
            One-of-a-kind chest-print graphics rendered by Imagen 4, DTF transferred
            onto premium blank cotton tees, shipped worldwide.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/design"
              className="inline-flex items-center gap-2 rounded-pill bg-kit-red px-7 py-3.5 text-sm font-extrabold uppercase tracking-wider text-white hover:bg-kit-deep"
            >
              Design your tee <ArrowRight size={16} aria-hidden />
            </Link>
            <Link
              href="/matches"
              className="inline-flex items-center gap-2 rounded-pill border border-paper/30 px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-paper hover:border-gold hover:text-gold"
            >
              <PlayCircle size={16} aria-hidden /> View all 104 matches
            </Link>
          </div>

          <div className="mt-12 md:mt-16">
            <p className="font-display text-xs uppercase tracking-[0.25em] text-paper/55">
              Kickoff &middot; June 11, 2026 &middot; Mexico City
            </p>
            <div className="mt-4">
              <Countdown />
            </div>
          </div>
        </div>
      </section>

      <CountryStrip />
      <HowItWorks />
      <FeaturedDesigns />
      <MatchStrip />
      <TrustStrip />

      {/* CTA BANNER */}
      <section className="border-t border-paper/10 bg-kit-red py-16 text-white md:py-20">
        <div className="mx-auto max-w-[1280px] px-5 md:px-10">
          <p className="font-display text-xs uppercase tracking-[0.3em] text-white/80">
            Your tee, your match
          </p>
          <h2 className="mt-3 max-w-3xl font-display text-display-lg">
            Be the only fan in the stadium wearing it.
          </h2>
          <p className="mt-4 max-w-xl text-sm text-white/85 md:text-base">
            DTF-printed tees ship in 5 to 7 business days. Order before the group stage
            ends to wear yours into the knockouts.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/design"
              className="rounded-pill bg-white px-7 py-3.5 text-sm font-extrabold uppercase tracking-wider text-kit-red hover:bg-paper"
            >
              Start designing
            </Link>
            <Link
              href="/countries"
              className="rounded-pill border border-white/60 px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-white hover:border-white"
            >
              Browse countries
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
