import { Flag, Palette, Eye } from "lucide-react";

const STEPS = [
  {
    n: "01",
    icon: Flag,
    title: "Pick a country",
    body: "Choose from all 48 nations playing the 2026 World Cup. Each one ships with a base palette pulled from its flag.",
  },
  {
    n: "02",
    icon: Palette,
    title: "Pick a design + number",
    body: "Modern, retro, classic, bold. Add your own number, plus your name or a player name. Imagen 4 bakes it into the chest-print artwork.",
  },
  {
    n: "03",
    icon: Eye,
    title: "Preview on a real tee",
    body: "See your design composited on a black or white blank cotton tee. Approve it, we DTF-print it, it ships in 5 to 7 days.",
  },
];

export function HowItWorks() {
  return (
    <section className="bg-ink py-16 md:py-24">
      <div className="mx-auto max-w-[1280px] px-5 md:px-10">
        <div className="max-w-2xl">
          <p className="font-display text-xs uppercase tracking-[0.3em] text-gold">How it works</p>
          <h2 className="mt-2 font-display text-display-md">
            Three steps to your tee
          </h2>
          <p className="mt-4 text-sm text-paper/70 md:text-base">
            No login, no signup wall. Design first, checkout second.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:mt-14 md:grid-cols-3 md:gap-6">
          {STEPS.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.n}
                className="relative rounded-card border border-paper/10 bg-smoke p-6 md:p-7"
              >
                <div className="flex items-start justify-between">
                  <span className="font-display text-5xl text-gold/30">{s.n}</span>
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-pill bg-pitch/30 text-gold">
                    <Icon size={18} aria-hidden />
                  </span>
                </div>
                <h3 className="mt-6 font-display text-2xl uppercase tracking-tight">{s.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-paper/70">{s.body}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
