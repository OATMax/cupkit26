/**
 * POST /api/generate
 *
 * Generates a chest-print graphic design via Google's Imagen 4 model.
 * The output is a square, transparent/white-background graphic ready to be
 * DTF-transferred onto a blank cotton tee. The preview UI composites the
 * generated artwork onto a tee mockup client-side; this endpoint only
 * returns the artwork itself.
 *
 * Body shape:
 *   {
 *     country: string;           // country slug (e.g., "argentina")
 *     designStyle: string;       // "classic" | "modern" | "retro" | "bold"
 *     playerName?: string;       // optional, takes priority over customerName
 *     customerName?: string;     // optional, overlaid client-side on the tee
 *     jerseyNumber?: number;     // 1-99, optional
 *     addBackPrint?: boolean;    // scaffolded for Phase 2, ignored in v1
 *     teeColor?: "black" | "white"; // recorded for fulfillment, no prompt impact
 *   }
 *
 * Returns:
 *   { imageUrl, prompt, generationId, fallback? }
 *
 * Two prompt templates:
 *   PLAYER PATH      - player name baked into the chest-print artwork
 *   NAME-ONLY PATH   - country-only artwork, customer name overlaid client-side
 *
 * Rate limit: 10 generations per 15 minutes per IP (in-memory, resets on restart).
 *
 * Fallback: if Imagen rejects the PLAYER PATH (safety filter), we retry the
 * NAME-ONLY PATH. If both fail, the route returns a 422 with the error so the
 * UI can show a clear message. If the API key is missing, we return a
 * placeholder gradient as a data URL so the UI flow still works.
 */

import { NextRequest, NextResponse } from "next/server";
import { countryBySlug } from "@/data/countries";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const IMAGEN_MODEL = "imagen-4.0-generate-001";
const IMAGEN_URL = `https://generativelanguage.googleapis.com/v1beta/models/${IMAGEN_MODEL}:predict`;

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 10;

type RateRecord = { count: number; resetAt: number };
const rateBuckets = new Map<string, RateRecord>();

function clientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const real = req.headers.get("x-real-ip");
  if (real) return real.trim();
  return "anonymous";
}

function checkRateLimit(ip: string): { ok: true } | { ok: false; retryAfter: number } {
  const now = Date.now();
  const rec = rateBuckets.get(ip);
  if (!rec || rec.resetAt < now) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { ok: true };
  }
  if (rec.count >= RATE_LIMIT_MAX) {
    return { ok: false, retryAfter: Math.ceil((rec.resetAt - now) / 1000) };
  }
  rec.count += 1;
  return { ok: true };
}

type PromptInput = {
  countryName: string;
  designStyle: string;
  playerName?: string;
  jerseyNumber?: number;
};

function playerPrompt(p: PromptInput): string {
  const num = p.jerseyNumber ?? 10;
  return [
    `Bold chest-print graphic design for a fan t-shirt celebrating the ${p.countryName} national football team at the 2026 FIFA World Cup.`,
    `The design features a faceless player silhouette in ${p.countryName}'s flag colors, with the name "${p.playerName}" and number ${num} integrated into the artwork as a stylized lockup.`,
    `Include subtle ${p.countryName} flag motif and tournament year.`,
    `Square 1:1 aspect, vibrant flat illustration style, transparent or pure white background (no scene, no shirt, no model, just the artwork ready for DTF transfer printing).`,
    `${p.designStyle} design language.`,
    `Vector-art feel, bold typography, no photographic textures.`,
  ].join(" ");
}

function nameOnlyPrompt(p: PromptInput): string {
  return [
    `Bold chest-print graphic design for a fan t-shirt celebrating the ${p.countryName} national football team at the 2026 FIFA World Cup.`,
    `Features a ${p.countryName} flag emblem with stylized football iconography, tournament year, and country name typography.`,
    `Square 1:1 aspect, vibrant flat illustration style, transparent or pure white background (no scene, no shirt, no model, just the artwork ready for DTF transfer printing).`,
    `NO PLAYER NAMES, NO PERSONAL NAMES, NO PLAYER FIGURES.`,
    `${p.designStyle} design language.`,
    `Vector-art feel, bold typography, no photographic textures.`,
  ].join(" ");
}

function generationId(): string {
  return `gen_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Placeholder SVG gradient encoded as a data URL.
 * Used when the API key is missing OR when Imagen fails both prompt paths.
 */
function placeholderDataUrl(countryName: string): string {
  const safe = countryName.replace(/[<>&"']/g, "");
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 800'>
    <defs>
      <linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
        <stop offset='0' stop-color='#0a4d2a'/>
        <stop offset='1' stop-color='#063a1f'/>
      </linearGradient>
    </defs>
    <rect width='800' height='800' fill='url(#g)'/>
    <text x='50%' y='42%' font-family='Impact, sans-serif' font-size='60' fill='#d4af37' text-anchor='middle'>${safe}</text>
    <text x='50%' y='52%' font-family='Impact, sans-serif' font-size='30' fill='#f7f7f7' text-anchor='middle'>2026 TEE PREVIEW</text>
    <text x='50%' y='62%' font-family='Arial, sans-serif' font-size='18' fill='#f7f7f7' opacity='0.6' text-anchor='middle'>Imagen not configured</text>
  </svg>`;
  const b64 = Buffer.from(svg).toString("base64");
  return `data:image/svg+xml;base64,${b64}`;
}

type ImagenResponse = {
  predictions?: Array<{
    bytesBase64Encoded?: string;
    mimeType?: string;
  }>;
  error?: { message?: string; code?: number };
};

async function callImagen(prompt: string, apiKey: string): Promise<
  | { ok: true; dataUrl: string }
  | { ok: false; reason: string; safetyBlock: boolean }
> {
  const body = {
    instances: [{ prompt }],
    parameters: {
      sampleCount: 1,
      aspectRatio: "1:1",
      personGeneration: "dont_allow",
    },
  };

  let res: Response;
  try {
    res = await fetch(`${IMAGEN_URL}?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      // Reasonable timeout via AbortSignal
      signal: AbortSignal.timeout(60_000),
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "network error";
    return { ok: false, reason: `imagen fetch failed: ${msg}`, safetyBlock: false };
  }

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    const safetyBlock = /safety|filter|blocked|policy/i.test(text);
    return {
      ok: false,
      reason: `imagen ${res.status}: ${text.slice(0, 200)}`,
      safetyBlock,
    };
  }

  const json = (await res.json()) as ImagenResponse;
  const pred = json.predictions?.[0];
  if (!pred?.bytesBase64Encoded) {
    return {
      ok: false,
      reason: "imagen returned no image (possible safety block)",
      safetyBlock: true,
    };
  }
  const mime = pred.mimeType ?? "image/png";
  return { ok: true, dataUrl: `data:${mime};base64,${pred.bytesBase64Encoded}` };
}

type GenerateBody = {
  country?: string;
  designStyle?: string;
  playerName?: string;
  customerName?: string;
  jerseyNumber?: number;
  // Phase 2 scaffolding: back-print is recorded but never rendered in v1.
  addBackPrint?: boolean;
  // Recorded with the order so fulfillment knows which blank tee to pull.
  teeColor?: "black" | "white";
};

export async function POST(req: NextRequest) {
  const ip = clientIp(req);
  const rate = checkRateLimit(ip);
  if (!rate.ok) {
    return NextResponse.json(
      { error: "Rate limit reached. Try again in a few minutes.", retryAfter: rate.retryAfter },
      { status: 429, headers: { "Retry-After": String(rate.retryAfter) } },
    );
  }

  let body: GenerateBody;
  try {
    body = (await req.json()) as GenerateBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.country || !body.designStyle) {
    return NextResponse.json(
      { error: "country and designStyle are required" },
      { status: 400 },
    );
  }

  const country = countryBySlug(body.country);
  if (!country) {
    return NextResponse.json({ error: `Unknown country slug: ${body.country}` }, { status: 400 });
  }

  const playerName = body.playerName?.trim() || undefined;
  const jerseyNumber =
    typeof body.jerseyNumber === "number" && body.jerseyNumber >= 1 && body.jerseyNumber <= 99
      ? Math.floor(body.jerseyNumber)
      : undefined;
  const teeColor: "black" | "white" = body.teeColor === "white" ? "white" : "black";
  const addBackPrint = Boolean(body.addBackPrint);

  const promptInput: PromptInput = {
    countryName: country.name,
    designStyle: body.designStyle,
    playerName,
    jerseyNumber,
  };

  const apiKey = process.env.GOOGLE_AI_STUDIO_KEY;
  if (!apiKey) {
    const prompt = playerName ? playerPrompt(promptInput) : nameOnlyPrompt(promptInput);
    return NextResponse.json(
      {
        imageUrl: placeholderDataUrl(country.name),
        prompt,
        generationId: generationId(),
        teeColor,
        addBackPrint,
        fallback: "imagen-not-configured",
        warning: "GOOGLE_AI_STUDIO_KEY not set. Returning placeholder gradient.",
      },
      { status: 200 },
    );
  }

  // Player-path first if a player name was supplied; otherwise name-only.
  const usePlayerPath = Boolean(playerName);
  const primaryPrompt = usePlayerPath ? playerPrompt(promptInput) : nameOnlyPrompt(promptInput);

  const primary = await callImagen(primaryPrompt, apiKey);
  if (primary.ok) {
    return NextResponse.json({
      imageUrl: primary.dataUrl,
      prompt: primaryPrompt,
      generationId: generationId(),
      teeColor,
      addBackPrint,
    });
  }

  // If the player-path failed for safety reasons, retry with name-only.
  if (usePlayerPath && primary.safetyBlock) {
    const fallbackPrompt = nameOnlyPrompt(promptInput);
    const secondary = await callImagen(fallbackPrompt, apiKey);
    if (secondary.ok) {
      return NextResponse.json({
        imageUrl: secondary.dataUrl,
        prompt: fallbackPrompt,
        generationId: generationId(),
        teeColor,
        addBackPrint,
        fallback: "safety-filter-rejected-player-path",
      });
    }
    return NextResponse.json(
      { error: "Imagen rejected both prompt paths.", details: secondary.reason },
      { status: 422 },
    );
  }

  return NextResponse.json(
    { error: "Imagen generation failed.", details: primary.reason },
    { status: 502 },
  );
}

export async function GET() {
  return NextResponse.json({
    model: IMAGEN_MODEL,
    rateLimit: { windowMs: RATE_LIMIT_WINDOW_MS, max: RATE_LIMIT_MAX },
    configured: Boolean(process.env.GOOGLE_AI_STUDIO_KEY),
  });
}
