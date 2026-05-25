import type { Metadata } from "next";
import { Anton, Inter } from "next/font/google";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SITE_NAME, SITE_URL } from "@/lib/utils";
import "./globals.css";

const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--font-anton", display: "swap" });
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} · Custom Football Tees for the 2026 World Cup`,
    template: `%s · ${SITE_NAME}`,
  },
  description:
    "Design a custom football tee for the 2026 World Cup. AI-rendered chest-print designs, DTF transferred onto blank cotton tees. All 48 countries. Independent fan apparel, not affiliated with FIFA.",
  openGraph: {
    title: `${SITE_NAME} · Custom Football Tees for the 2026 World Cup`,
    description:
      "Design a custom football tee for the 2026 World Cup. AI-rendered chest-print designs on premium cotton, all 48 countries, your name on the chest.",
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: "Custom football tees for the 2026 World Cup.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    description:
      "Independent custom football tee store for the 2026 World Cup. AI-rendered chest-print designs, DTF transferred onto blank cotton tees. Not affiliated with FIFA.",
    sameAs: [],
    disclaimer:
      "Not affiliated with or endorsed by FIFA. All trademarks belong to their respective owners.",
  };

  return (
    <html lang="en" className={`${anton.variable} ${inter.variable}`}>
      <body className="font-body antialiased min-h-screen bg-ink text-paper">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
