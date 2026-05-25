import type { MetadataRoute } from "next";
import { countries } from "@/data/countries";
import { matches } from "@/data/matches";
import { SITE_URL } from "@/lib/utils";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const base: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${SITE_URL}/design`, lastModified: now, changeFrequency: "weekly", priority: 0.95 },
    { url: `${SITE_URL}/matches`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/countries`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${SITE_URL}/cart`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];

  const countryPages = countries.map((c) => ({
    url: `${SITE_URL}/countries/${c.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const matchPages = matches.map((m) => ({
    url: `${SITE_URL}/matches/${m.id}`,
    lastModified: new Date(m.date),
    changeFrequency: "weekly" as const,
    priority: 0.75,
  }));

  return [...base, ...countryPages, ...matchPages];
}
