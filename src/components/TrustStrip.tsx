import { ShieldCheck, Truck, RotateCcw, Printer } from "lucide-react";

const ITEMS = [
  { icon: ShieldCheck, title: "Stripe secured checkout", body: "PCI-compliant payments, 3-D Secure on every order." },
  { icon: Truck, title: "Free shipping over $75", body: "Worldwide tracked delivery on bigger orders." },
  { icon: RotateCcw, title: "7-day returns", body: "Custom tee not right? Send it back inside a week." },
  { icon: Printer, title: "DTF print-on-demand", body: "Each tee is DTF transferred when you order. No warehouse waste." },
];

export function TrustStrip() {
  return (
    <section className="bg-ink py-12 md:py-16">
      <div className="mx-auto max-w-[1280px] px-5 md:px-10">
        {/* Mobile: 2-col grid. Desktop: 4-col. */}
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {ITEMS.map((i) => {
            const Icon = i.icon;
            return (
              <li
                key={i.title}
                className="rounded-card border border-paper/10 bg-smoke p-5 md:p-6"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-pill bg-gold/15 text-gold">
                  <Icon size={16} aria-hidden />
                </span>
                <p className="mt-4 font-display text-sm uppercase tracking-wider text-paper">
                  {i.title}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-paper/60 md:text-sm">{i.body}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
