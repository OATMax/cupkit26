# Cup Kit 2026

Independent custom football apparel store for the 2026 FIFA World Cup, scaffolded by OAT's website-builder agent. Site name `Cup Kit 2026` is a placeholder; captain may rename before launch.

## Stack

- Next.js 15.5.18 (App Router, React 19)
- TypeScript 5.7.3 (strict)
- Tailwind 3.4.17
- shadcn-style primitives, hand-written (Button, Card, Dialog)
- lucide-react icons
- Anton (display) + Inter (body) via `next/font/google`

## Phase plan

This scaffold is **Phase 1 base only**. Three phases on the roadmap:

1. **Phase 1 (current)** - base shell, homepage, country directory, configurator + match-page route stubs, SEO surface for all 48 countries.
2. **Phase 2** - Stripe checkout + per-match SEO pages (104 fixtures, preview / prediction / two custom kits per match) once FIFA confirms the draw.
3. **Phase 3** - Printful (or equivalent) print-on-demand fulfillment hookup. Real product variants, real inventory, real shipping calc.

## Folder layout

```
world-cup-store/
  src/
    app/                 Next.js App Router (routes + layout + metadata)
    components/          Shared UI (Header, Footer, hero strips)
    components/ui/       shadcn-style primitives (Button, Card, Dialog)
    data/                Static data (countries, matches)
    lib/                 utils (cn, site constants, formatters)
  public/                static assets (favicons later)
  next.config.mjs        Security headers + image formats
  tailwind.config.ts     World Cup palette + display type scale
  vercel.json            Framework hint (do not auto-deploy from scaffold)
```

## Brand

- **Primary:** pitch green `#0a4d2a`
- **Secondary:** kit red `#c8102e`
- **Accent:** gold `#d4af37` (trophy / winner feel)
- **BG:** charcoal `#0a0a0a`
- **Display type:** Anton (Impact-class condensed sans, sports-tabloid energy)

Original palette - NOT FIFA. No FIFA, UEFA, CONMEBOL, CONCACAF, or AFC trademarks anywhere in the codebase.

## FIFA disclaimer (mandatory)

Every footer must carry:

> Not affiliated with or endorsed by FIFA. All trademarks belong to their respective owners.

Already wired into `src/components/Footer.tsx`. Keep it. Add the same line to any future legal page (`/disclaimer`).

## Hard constraints

1. **No FIFA / UEFA / CONMEBOL / CONCACAF / AFC official logos or trademarks** anywhere.
2. **No real player names** until captain decides IP path. Configurator's name field stays optional and user-entered only.
3. **No em-dashes** in any source file. Pre-deploy check: `grep -rE '—|–' src/ && echo FAIL || echo OK` must print `OK`.
4. **Mobile-first.** Per OAT memory `feedback_website_mobile_density`, vertical desktop stacks become carousels / accordions / load-more on mobile (already wired in `CountryStrip`, `TrustStrip`).
5. **No FAQ on the homepage.** Per OAT memory `feedback_website_homepage_no_faq`, FAQ lives on `/faq` or per-page accordions, never the index.

## Local dev

```bash
cd /home/oat/oat-os/services/website-builder/builds/world-cup-store
npm install
npm run dev
# http://localhost:3000
```

## Build

```bash
npm run build
npm run start   # production server on :3000
```

## Deploy

Vercel-ready via `vercel.json`. The captain promotes manually; this scaffold does NOT auto-deploy. When ready:

```bash
vercel link
vercel --prod   # captain only
```

## Next-up work (Phase 1B)

- Country detail page `/countries/[slug]` with kit-palette preview.
- Real configurator at `/design` (template gallery, number printer, mannequin render).
- Imagen-generated hero / country-page imagery (replace flag-emoji placeholders).
- Header logo asset (replace inline `26` token).
- Newsletter capture (probably Klaviyo or Resend).
