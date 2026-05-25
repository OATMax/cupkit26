import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Your cart",
  description: "Review your custom 2026 World Cup kits before checkout.",
  robots: { index: false, follow: false },
};

export default function CartPage() {
  return (
    <section className="bg-ink py-16 md:py-24">
      <div className="mx-auto max-w-[720px] px-5 text-center md:px-10">
        <p className="font-display text-xs uppercase tracking-[0.3em] text-gold">Cart</p>
        <h1 className="mt-2 font-display text-display-lg">Your cart is empty</h1>
        <p className="mt-5 text-base text-paper/70 md:text-lg">
          Stripe checkout wires up in Phase 2. For now, head to the designer and
          mock up a kit.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/design"
            className="rounded-pill bg-kit-red px-6 py-3 text-sm font-extrabold uppercase tracking-wider text-white hover:bg-kit-deep"
          >
            Design a kit
          </Link>
          <Link
            href="/countries"
            className="rounded-pill border border-paper/30 px-6 py-3 text-sm font-bold uppercase tracking-wider hover:border-gold hover:text-gold"
          >
            Browse countries
          </Link>
        </div>
      </div>
    </section>
  );
}
