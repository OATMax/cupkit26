import Link from "next/link";
import { promises as fs } from "node:fs";
import path from "node:path";
import { TeeMockup } from "@/components/TeeMockup";

type FeaturedItem = {
  file: string;
  country: string;
  style: string;
};

async function loadFeatured(): Promise<FeaturedItem[]> {
  const dir = path.join(process.cwd(), "public", "featured");
  try {
    const entries = await fs.readdir(dir);
    const images = entries.filter((f) => /\.(png|jpe?g|webp|avif)$/i.test(f));
    return images.slice(0, 4).map((file) => {
      // filename pattern: country__style.png (e.g. argentina__classic.png)
      const base = file.replace(/\.[^.]+$/, "");
      const [country = "tee", style = "designer"] = base.split("__");
      return {
        file,
        country: country.replace(/-/g, " "),
        style: style.replace(/-/g, " "),
      };
    });
  } catch {
    return [];
  }
}

export async function FeaturedDesigns() {
  const items = await loadFeatured();
  if (items.length === 0) return null;

  return (
    <section className="border-y border-paper/10 bg-smoke py-16 md:py-20">
      <div className="mx-auto max-w-[1280px] px-5 md:px-10">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="font-display text-xs uppercase tracking-[0.3em] text-gold">
              Featured designs
            </p>
            <h2 className="mt-2 font-display text-display-md">
              One-of-one designs, rendered by Imagen 4
            </h2>
            <p className="mt-3 max-w-xl text-sm text-paper/65">
              Chest-print graphics, DTF transferred onto premium blank cotton tees.
              Every design is a unique render.
            </p>
          </div>
          <Link
            href="/design"
            className="hidden text-sm font-bold uppercase tracking-wider text-paper/70 hover:text-gold md:block"
          >
            Make yours &rarr;
          </Link>
        </div>

        <ul className="mt-8 grid grid-cols-2 gap-3 md:mt-10 md:grid-cols-4 md:gap-4">
          {items.map((it) => (
            <li key={it.file}>
              <Link
                href="/design"
                className="group block overflow-hidden rounded-card border border-paper/10 bg-ink transition hover:border-gold"
              >
                <div className="bg-smoke p-3">
                  <TeeMockup
                    designSrc={`/featured/${it.file}`}
                    color="black"
                    alt={`${it.country} chest-print design, ${it.style} style, on a black tee`}
                    hoverScale
                  />
                </div>
                <div className="border-t border-paper/10 px-4 py-3">
                  <p className="font-display text-sm uppercase tracking-tight text-paper md:text-base">
                    {it.country}
                  </p>
                  <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-paper/55 md:text-xs">
                    {it.style} design
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
