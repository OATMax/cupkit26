import type { Metadata } from "next";
import { Suspense } from "react";
import { Configurator } from "./Configurator";

export const metadata: Metadata = {
  title: "Design your tee",
  description:
    "Build a custom 2026 World Cup tee. Pick a country, pick a design style, add your name and number. Imagen 4 renders your chest-print graphic, we DTF-print it onto a premium blank cotton tee.",
};

export default function DesignPage() {
  return (
    <Suspense
      fallback={
        <section className="bg-ink py-16 md:py-24">
          <div className="mx-auto max-w-[1280px] px-5 md:px-10">
            <p className="text-paper/60">Loading designer...</p>
          </div>
        </section>
      }
    >
      <Configurator />
    </Suspense>
  );
}
