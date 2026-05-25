/**
 * scripts/seed-featured.ts
 *
 * Generates 4 sample Imagen 4 chest-print designs and writes them to
 * public/featured/ as PNG files. Idempotent: if a target file already exists,
 * the script skips that slot. Pass --force to regenerate everything.
 *
 * Usage:
 *   GOOGLE_AI_STUDIO_KEY=... npx tsx scripts/seed-featured.ts
 *   GOOGLE_AI_STUDIO_KEY=... npx tsx scripts/seed-featured.ts --force
 *
 * The script reuses the same NAME-ONLY prompt template that the production
 * /api/generate endpoint uses, so previews stay consistent with what users
 * see in the configurator. The artwork is a square chest-print graphic on
 * transparent/white background; the homepage composites it onto a tee mockup.
 */

import { promises as fs } from "node:fs";
import path from "node:path";
import process from "node:process";

const IMAGEN_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/imagen-4.0-generate-001:predict";

const FEATURED: Array<{ country: string; countryName: string; style: string }> = [
  { country: "argentina", countryName: "Argentina", style: "classic" },
  { country: "france", countryName: "France", style: "modern" },
  { country: "brazil", countryName: "Brazil", style: "bold" },
  { country: "japan", countryName: "Japan", style: "retro" },
];

function nameOnlyPrompt(countryName: string, style: string): string {
  return [
    `Bold chest-print graphic design for a fan t-shirt celebrating the ${countryName} national football team at the 2026 FIFA World Cup.`,
    `Features a ${countryName} flag emblem with stylized football iconography, tournament year, and country name typography.`,
    `Square 1:1 aspect, vibrant flat illustration style, transparent or pure white background (no scene, no shirt, no model, just the artwork ready for DTF transfer printing).`,
    `NO PLAYER NAMES, NO PERSONAL NAMES, NO PLAYER FIGURES.`,
    `${style} design language.`,
    `Vector-art feel, bold typography, no photographic textures.`,
  ].join(" ");
}

async function generate(prompt: string, apiKey: string): Promise<Buffer> {
  const res = await fetch(`${IMAGEN_URL}?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      instances: [{ prompt }],
      parameters: {
        sampleCount: 1,
        aspectRatio: "1:1",
        personGeneration: "dont_allow",
      },
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Imagen ${res.status}: ${text.slice(0, 300)}`);
  }
  const json = (await res.json()) as {
    predictions?: Array<{ bytesBase64Encoded?: string }>;
  };
  const b64 = json.predictions?.[0]?.bytesBase64Encoded;
  if (!b64) throw new Error("Imagen returned no image (possible safety block)");
  return Buffer.from(b64, "base64");
}

async function loadEnvLocal(): Promise<void> {
  // Minimal .env.local loader so the script picks up GOOGLE_AI_STUDIO_KEY
  // without needing dotenv as a dep.
  if (process.env.GOOGLE_AI_STUDIO_KEY) return;
  const root = process.cwd();
  for (const name of [".env.local", ".env"]) {
    try {
      const raw = await fs.readFile(path.join(root, name), "utf8");
      for (const line of raw.split(/\r?\n/)) {
        const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
        if (!m) continue;
        const key = m[1];
        let value = m[2];
        if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
        if (!process.env[key]) process.env[key] = value;
      }
    } catch {
      // file missing, fine
    }
  }
}

async function main() {
  await loadEnvLocal();
  const apiKey = process.env.GOOGLE_AI_STUDIO_KEY;
  const force = process.argv.includes("--force");
  const outDir = path.join(process.cwd(), "public", "featured");
  await fs.mkdir(outDir, { recursive: true });

  if (!apiKey) {
    console.error(
      "[seed-featured] GOOGLE_AI_STUDIO_KEY not set. Skipping. Featured section will be hidden.",
    );
    return;
  }

  let generated = 0;
  let skipped = 0;
  let failed = 0;

  for (const item of FEATURED) {
    const filename = `${item.country}__${item.style}.png`;
    const target = path.join(outDir, filename);
    if (!force) {
      try {
        await fs.stat(target);
        console.log(`[seed-featured] skip ${filename} (exists)`);
        skipped += 1;
        continue;
      } catch {
        // does not exist, proceed
      }
    }

    const prompt = nameOnlyPrompt(item.countryName, item.style);
    console.log(`[seed-featured] generating ${filename}...`);
    try {
      const buf = await generate(prompt, apiKey);
      await fs.writeFile(target, buf);
      console.log(`[seed-featured] wrote ${target} (${buf.length} bytes)`);
      generated += 1;
    } catch (err) {
      console.error(`[seed-featured] failed ${filename}:`, err instanceof Error ? err.message : err);
      failed += 1;
    }
  }

  console.log(`[seed-featured] done. generated=${generated} skipped=${skipped} failed=${failed}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
