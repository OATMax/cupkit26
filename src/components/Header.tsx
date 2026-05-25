"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, ShoppingBag, X } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/design", label: "Design" },
  { href: "/matches", label: "Matches" },
  { href: "/countries", label: "Countries" },
];

export function Header() {
  const [scrolled, setScrolled] = React.useState(false);
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-colors",
        scrolled
          ? "border-paper/10 bg-ink/90 backdrop-blur"
          : "border-transparent bg-ink/60 backdrop-blur-sm"
      )}
    >
      <div className="mx-auto flex max-w-[1280px] items-center justify-between px-5 py-3.5 md:px-10">
        <Link href="/" aria-label="Cup Kit 2026 home" className="flex items-center gap-2">
          <span aria-hidden className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-gold text-ink">
            <span className="font-display text-sm">26</span>
          </span>
          <span className="font-display text-[24px] uppercase tracking-tight md:text-[28px]">
            Cup<span className="text-gold">Kit</span>
            <span className="ml-1 align-top text-xs text-paper/60">2026</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-bold uppercase tracking-wider md:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="hover:text-gold">
              {item.label}
            </Link>
          ))}
          <Link
            href="/cart"
            aria-label="Cart"
            className="inline-flex items-center gap-2 rounded-pill border border-paper/25 px-4 py-2 hover:border-gold hover:text-gold"
          >
            <ShoppingBag size={16} aria-hidden />
            Cart
          </Link>
          <Link
            href="/design"
            className="rounded-pill bg-kit-red px-5 py-2 text-white hover:bg-kit-deep"
          >
            Design your tee
          </Link>
        </nav>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-pill border border-paper/25 p-2 md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-paper/10 bg-ink/95 backdrop-blur md:hidden">
          <nav className="mx-auto flex max-w-[1280px] flex-col gap-1 px-5 py-4 text-sm font-bold uppercase tracking-wider">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-chip px-3 py-3 hover:bg-paper/5 hover:text-gold"
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/cart"
              className="rounded-chip px-3 py-3 hover:bg-paper/5 hover:text-gold"
              onClick={() => setOpen(false)}
            >
              Cart
            </Link>
            <Link
              href="/design"
              className="mt-2 rounded-pill bg-kit-red px-5 py-3 text-center text-white hover:bg-kit-deep"
              onClick={() => setOpen(false)}
            >
              Design your tee
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
