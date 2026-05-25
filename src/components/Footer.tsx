import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-paper/10 bg-ink text-paper/80">
      <div className="mx-auto max-w-[1280px] px-5 py-14 md:px-10 md:py-20">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-2">
              <span aria-hidden className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gold text-ink">
                <span className="font-display text-base">26</span>
              </span>
              <span className="font-display text-3xl uppercase">
                Cup<span className="text-gold">Kit</span>
              </span>
            </Link>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-paper/60">
              Custom football tees for the 2026 World Cup. One-of-a-kind chest-print
              designs, DTF transferred onto premium blank cotton tees, your name on the chest.
            </p>
            <p className="mt-4 max-w-md text-[11px] leading-relaxed text-paper/45">
              Not affiliated with or endorsed by FIFA. All trademarks belong to their
              respective owners. Country names and flags are used for editorial and
              customization reference only.
            </p>
          </div>

          <div>
            <p className="font-display text-xs uppercase tracking-[0.25em] text-gold">Shop</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link href="/design" className="hover:text-gold">Design your tee</Link></li>
              <li><Link href="/countries" className="hover:text-gold">By country</Link></li>
              <li><Link href="/matches" className="hover:text-gold">By match</Link></li>
              <li><Link href="/cart" className="hover:text-gold">Cart</Link></li>
            </ul>
          </div>

          <div>
            <p className="font-display text-xs uppercase tracking-[0.25em] text-gold">Help</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link href="/shipping" className="hover:text-gold">Shipping</Link></li>
              <li><Link href="/returns" className="hover:text-gold">Returns</Link></li>
              <li><Link href="/contact" className="hover:text-gold">Contact</Link></li>
              <li><Link href="/faq" className="hover:text-gold">FAQ</Link></li>
            </ul>
          </div>

          <div>
            <p className="font-display text-xs uppercase tracking-[0.25em] text-gold">Legal</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link href="/terms" className="hover:text-gold">Terms</Link></li>
              <li><Link href="/privacy" className="hover:text-gold">Privacy</Link></li>
              <li><Link href="/disclaimer" className="hover:text-gold">Disclaimer</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-paper/10 pt-6 text-xs uppercase tracking-wider text-paper/45 md:flex-row md:items-center">
          <p>&copy; 2026 Cup Kit 2026 &middot; Independent fan apparel</p>
          <div className="flex gap-5">
            <Link href="/contact" className="hover:text-paper">Contact</Link>
            <Link href="/returns" className="hover:text-paper">Returns</Link>
            <Link href="/terms" className="hover:text-paper">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
