"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { countries, countryBySlug } from "@/data/countries";
import { cn } from "@/lib/utils";
import { TeeMockup, TeeColorToggle, type TeeColor } from "@/components/TeeMockup";

type DesignStyle = "classic" | "modern" | "retro" | "bold";

const DESIGN_STYLES: Array<{
  id: DesignStyle;
  label: string;
  description: string;
  swatch: string; // tailwind gradient
}> = [
  {
    id: "classic",
    label: "Classic",
    description: "Bold flag-color emblem on the chest. Timeless, stadium-ready.",
    swatch: "from-pitch via-pitch-deep to-ink",
  },
  {
    id: "modern",
    label: "Modern",
    description: "Geometric flag motif with abstract football iconography.",
    swatch: "from-kit-red via-kit-deep to-ink",
  },
  {
    id: "retro",
    label: "Retro",
    description: "Vintage badge style, faded ink feel, '70s tournament vibe.",
    swatch: "from-gold via-gold-deep to-ink",
  },
  {
    id: "bold",
    label: "Bold",
    description: "High-contrast graphic, oversized typography, statement print.",
    swatch: "from-pitch-light via-pitch to-pitch-deep",
  },
];

const STYLE_IDS = new Set<DesignStyle>(["classic", "modern", "retro", "bold"]);

type Step = 1 | 2 | 3;

type GenerateResult = {
  imageUrl: string;
  prompt: string;
  generationId: string;
  fallback?: string;
  warning?: string;
  teeColor?: TeeColor;
  addBackPrint?: boolean;
};

export function Configurator() {
  const router = useRouter();
  const params = useSearchParams();

  const countryParam = params.get("country") ?? "";
  const styleParam = (params.get("style") ?? "") as DesignStyle | "";
  const stepParam = Number(params.get("step") ?? "1");

  const country = React.useMemo(
    () => (countryParam ? countryBySlug(countryParam) : undefined),
    [countryParam],
  );
  const style: DesignStyle | undefined = STYLE_IDS.has(styleParam as DesignStyle)
    ? (styleParam as DesignStyle)
    : undefined;

  // Step is computed from URL but bounded by what's actually filled in.
  const computedStep: Step = (() => {
    if (!country) return 1;
    if (!style) return 2;
    return Math.max(1, Math.min(3, stepParam || 3)) as Step;
  })();

  // Personalization (kept in component state, not URL, to keep PII out of links)
  const [playerName, setPlayerName] = React.useState("");
  const [customerName, setCustomerName] = React.useState("");
  const [jerseyNumber, setJerseyNumber] = React.useState<string>("10");
  // Tee color: BLACK default per DTF best-practice (richer print on dark fabric).
  const [teeColor, setTeeColor] = React.useState<TeeColor>("black");

  // Generation state
  const [generating, setGenerating] = React.useState(false);
  const [result, setResult] = React.useState<GenerateResult | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  function updateParam(updates: Record<string, string | undefined>) {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (v === undefined || v === "") next.delete(k);
      else next.set(k, v);
    }
    router.replace(`/design?${next.toString()}`, { scroll: false });
  }

  function chooseCountry(slug: string) {
    updateParam({ country: slug, step: "2" });
  }

  function chooseStyle(s: DesignStyle) {
    updateParam({ style: s, step: "3" });
  }

  function goToStep(s: Step) {
    if (s === 1) updateParam({ step: "1" });
    if (s === 2 && country) updateParam({ step: "2" });
    if (s === 3 && country && style) updateParam({ step: "3" });
  }

  async function generate() {
    if (!country || !style) return;
    setGenerating(true);
    setError(null);
    setResult(null);
    try {
      const numParsed = Number(jerseyNumber);
      const jerseyNum =
        Number.isFinite(numParsed) && numParsed >= 1 && numParsed <= 99 ? numParsed : undefined;
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          country: country.slug,
          designStyle: style,
          playerName: playerName.trim() || undefined,
          customerName: customerName.trim() || undefined,
          jerseyNumber: jerseyNum,
          teeColor,
          // Phase 2 scaffold. The UI for this lands later; payload field is in place.
          addBackPrint: false,
        }),
      });
      const json = (await res.json()) as GenerateResult & { error?: string };
      if (!res.ok) {
        setError(json.error ?? `Generation failed (${res.status})`);
      } else {
        setResult(json);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed");
    } finally {
      setGenerating(false);
    }
  }

  function resetGeneration() {
    setResult(null);
    setError(null);
  }

  // Whether the user's name should be overlaid client-side on the rendered tee
  // (NAME-ONLY path: customer name printed below the chest graphic on the tee).
  const showNameOverlay = Boolean(
    result &&
      !playerName.trim() &&
      customerName.trim(),
  );
  const overlayNumber = jerseyNumber && /^\d+$/.test(jerseyNumber) ? jerseyNumber : "";

  return (
    <section className="bg-ink py-12 md:py-20">
      <div className="mx-auto max-w-[1280px] px-5 md:px-10">
        <header className="mb-8 md:mb-12">
          <p className="font-display text-xs uppercase tracking-[0.3em] text-gold">Configurator</p>
          <h1 className="mt-2 font-display text-display-lg">Design your tee</h1>
          <p className="mt-4 max-w-2xl text-sm text-paper/70 md:text-base">
            Three steps. Pick a country, pick a design language, add the personal touch.
            Imagen 4 renders your one-of-one chest-print graphic in about 10 seconds.
            We print it on a premium blank cotton tee and ship it.
          </p>
        </header>

        <ProgressBar step={computedStep} country={country?.name} style={style} onStep={goToStep} />

        <div className="mt-8 md:mt-12">
          {computedStep === 1 && <StepCountry onPick={chooseCountry} selected={country?.slug} />}
          {computedStep === 2 && (
            <StepStyle
              countryName={country?.name ?? ""}
              onPick={chooseStyle}
              selected={style}
            />
          )}
          {computedStep === 3 && country && style && (
            <StepPersonalize
              countryName={country.name}
              style={style}
              playerName={playerName}
              setPlayerName={setPlayerName}
              customerName={customerName}
              setCustomerName={setCustomerName}
              jerseyNumber={jerseyNumber}
              setJerseyNumber={setJerseyNumber}
              teeColor={teeColor}
              setTeeColor={setTeeColor}
              generating={generating}
              error={error}
              result={result}
              onGenerate={generate}
              onReset={resetGeneration}
              showNameOverlay={showNameOverlay}
              overlayName={customerName.trim()}
              overlayNumber={overlayNumber}
            />
          )}
        </div>

        <TrustRow />
      </div>
    </section>
  );
}

/* ---------- Sub-components ---------- */

function ProgressBar({
  step,
  country,
  style,
  onStep,
}: {
  step: Step;
  country?: string;
  style?: DesignStyle;
  onStep: (s: Step) => void;
}) {
  const items: Array<{ n: Step; label: string; value?: string }> = [
    { n: 1, label: "Country", value: country },
    { n: 2, label: "Design", value: style ? style.toUpperCase() : undefined },
    { n: 3, label: "Personalize" },
  ];
  return (
    <ol className="grid grid-cols-3 gap-2 md:gap-4">
      {items.map((it) => {
        const isCurrent = it.n === step;
        const isDone = it.n < step;
        const canClick = it.n < step;
        return (
          <li key={it.n}>
            <button
              type="button"
              disabled={!canClick && !isCurrent}
              onClick={() => canClick && onStep(it.n)}
              className={cn(
                "flex w-full items-center gap-3 rounded-card border px-4 py-3 text-left md:px-5 md:py-4",
                isCurrent
                  ? "border-gold bg-gold/10"
                  : isDone
                    ? "border-paper/20 bg-smoke hover:border-gold/50"
                    : "border-paper/10 bg-smoke/50 opacity-60",
              )}
            >
              <span
                className={cn(
                  "inline-flex h-7 w-7 flex-none items-center justify-center rounded-pill font-display text-sm",
                  isCurrent
                    ? "bg-gold text-ink"
                    : isDone
                      ? "bg-pitch text-paper"
                      : "bg-paper/10 text-paper/60",
                )}
              >
                {it.n}
              </span>
              <span className="min-w-0">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-paper/60 md:text-xs">
                  Step {it.n} of 3
                </span>
                <span className="block truncate text-sm font-bold uppercase tracking-wider md:text-base">
                  {it.value ? `${it.label}: ${it.value}` : it.label}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function StepCountry({
  onPick,
  selected,
}: {
  onPick: (slug: string) => void;
  selected?: string;
}) {
  return (
    <div>
      <h2 className="font-display text-2xl uppercase tracking-tight md:text-3xl">
        Pick your country
      </h2>
      <p className="mt-2 max-w-2xl text-sm text-paper/65 md:text-base">
        All 48 nations playing the 2026 World Cup. Hosts in the top row. TBD slots
        unlock after the inter-confederation playoffs.
      </p>

      <ul className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-4 md:mt-8 md:grid-cols-6 md:gap-3">
        {countries.map((c) => {
          const isSelected = selected === c.slug;
          const disabled = !c.qualified;
          return (
            <li key={c.slug}>
              <button
                type="button"
                onClick={() => !disabled && onPick(c.slug)}
                disabled={disabled}
                title={disabled ? "Playoff slot - locks after qualification" : undefined}
                className={cn(
                  "group flex w-full flex-col items-center gap-2 rounded-card border bg-smoke px-3 py-4 text-center transition",
                  isSelected
                    ? "border-gold bg-pitch/20 shadow-kit"
                    : "border-paper/10 hover:border-gold hover:bg-pitch/15",
                  disabled && "cursor-not-allowed opacity-40 hover:border-paper/10 hover:bg-smoke",
                )}
              >
                <span aria-hidden className="text-2xl md:text-3xl">
                  {c.flag}
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider md:text-xs">
                  {c.name}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-gold/80">
                  Group {c.group}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function StepStyle({
  countryName,
  onPick,
  selected,
}: {
  countryName: string;
  onPick: (s: DesignStyle) => void;
  selected?: DesignStyle;
}) {
  return (
    <div>
      <h2 className="font-display text-2xl uppercase tracking-tight md:text-3xl">
        Pick a design language
      </h2>
      <p className="mt-2 max-w-2xl text-sm text-paper/65 md:text-base">
        Each style nudges the Imagen render in a different direction for{" "}
        <span className="text-gold">{countryName}</span>. You can re-generate as many
        times as you like.
      </p>

      <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 md:mt-8 md:gap-4">
        {DESIGN_STYLES.map((s) => {
          const isSelected = selected === s.id;
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => onPick(s.id)}
                className={cn(
                  "group flex w-full items-center gap-4 rounded-card border bg-smoke p-3 text-left transition md:p-4",
                  isSelected
                    ? "border-gold shadow-kit"
                    : "border-paper/10 hover:border-gold",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "h-20 w-20 flex-none rounded-card bg-gradient-to-br md:h-24 md:w-24",
                    s.swatch,
                  )}
                />
                <span className="min-w-0">
                  <span className="block font-display text-xl uppercase tracking-tight md:text-2xl">
                    {s.label}
                  </span>
                  <span className="mt-1 block text-xs text-paper/65 md:text-sm">
                    {s.description}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

type PersonalizeProps = {
  countryName: string;
  style: DesignStyle;
  playerName: string;
  setPlayerName: (s: string) => void;
  customerName: string;
  setCustomerName: (s: string) => void;
  jerseyNumber: string;
  setJerseyNumber: (s: string) => void;
  teeColor: TeeColor;
  setTeeColor: (c: TeeColor) => void;
  generating: boolean;
  error: string | null;
  result: GenerateResult | null;
  onGenerate: () => void;
  onReset: () => void;
  showNameOverlay: boolean;
  overlayName: string;
  overlayNumber: string;
};

function StepPersonalize(props: PersonalizeProps) {
  const {
    countryName,
    style,
    playerName,
    setPlayerName,
    customerName,
    setCustomerName,
    jerseyNumber,
    setJerseyNumber,
    teeColor,
    setTeeColor,
    generating,
    error,
    result,
    onGenerate,
    onReset,
    showNameOverlay,
    overlayName,
    overlayNumber,
  } = props;

  const playerActive = playerName.trim().length > 0;

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_1fr] md:gap-12">
      <div>
        <h2 className="font-display text-2xl uppercase tracking-tight md:text-3xl">
          Make it yours
        </h2>
        <p className="mt-2 text-sm text-paper/65 md:text-base">
          {countryName} tee, <span className="text-gold">{style}</span> language.
          Add one personal touch and we'll DTF-print it on a premium blank cotton tee.
        </p>

        <div className="mt-6 space-y-5 md:mt-8">
          <Field
            label="Favorite player name (optional)"
            hint="If filled, the artwork is inspired by this player and their name is baked into the chest-print graphic. Player path is mutually exclusive with the name-only path below."
            disabled={false}
          >
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value.slice(0, 40))}
              placeholder="e.g. Messi"
              className="w-full rounded-chip border border-paper/15 bg-ink px-4 py-3 text-sm text-paper outline-none transition focus:border-gold"
            />
          </Field>

          <Field
            label="Your name (optional)"
            hint="If filled instead, the artwork stays neutral and your name prints below it on the chest. Capped at 16 characters."
            disabled={playerActive}
          >
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value.slice(0, 16))}
              placeholder="e.g. MAX"
              disabled={playerActive}
              className={cn(
                "w-full rounded-chip border border-paper/15 bg-ink px-4 py-3 text-sm text-paper outline-none transition focus:border-gold",
                playerActive && "cursor-not-allowed opacity-40",
              )}
            />
          </Field>

          <Field
            label="Jersey number"
            hint="1 to 99."
            disabled={false}
          >
            <input
              type="number"
              min={1}
              max={99}
              value={jerseyNumber}
              onChange={(e) => setJerseyNumber(e.target.value)}
              className="w-32 rounded-chip border border-paper/15 bg-ink px-4 py-3 text-sm text-paper outline-none transition focus:border-gold"
            />
          </Field>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={generating}
            onClick={onGenerate}
            className={cn(
              "rounded-pill bg-kit-red px-7 py-3.5 text-sm font-extrabold uppercase tracking-wider text-white transition",
              generating ? "opacity-70" : "hover:bg-kit-deep",
            )}
          >
            {generating ? "Imagen is rendering your design..." : "Generate my tee"}
          </button>
          {result && (
            <button
              type="button"
              onClick={onReset}
              className="rounded-pill border border-paper/30 px-5 py-3 text-xs font-bold uppercase tracking-wider hover:border-gold hover:text-gold"
            >
              Try another
            </button>
          )}
        </div>

        <p className="mt-4 text-[11px] uppercase tracking-wider text-paper/45">
          Imagen 4 powered. DTF printed on demand. Free shipping over $75.
        </p>

        {error && (
          <div className="mt-4 rounded-card border border-kit-red/40 bg-kit-red/10 px-4 py-3 text-xs text-paper/85">
            {error}
          </div>
        )}
      </div>

      <PreviewPane
        countryName={countryName}
        generating={generating}
        result={result}
        teeColor={teeColor}
        setTeeColor={setTeeColor}
        showNameOverlay={showNameOverlay}
        overlayName={overlayName}
        overlayNumber={overlayNumber}
      />
    </div>
  );
}

function Field({
  label,
  hint,
  children,
  disabled,
}: {
  label: string;
  hint: string;
  children: React.ReactNode;
  disabled: boolean;
}) {
  return (
    <label className={cn("block", disabled && "opacity-50")}>
      <span className="block text-xs font-bold uppercase tracking-wider text-paper/75">
        {label}
      </span>
      <span className="mt-1 block text-[11px] text-paper/50">{hint}</span>
      <span className="mt-2 block">{children}</span>
    </label>
  );
}

function PreviewPane({
  countryName,
  generating,
  result,
  teeColor,
  setTeeColor,
  showNameOverlay,
  overlayName,
  overlayNumber,
}: {
  countryName: string;
  generating: boolean;
  result: GenerateResult | null;
  teeColor: TeeColor;
  setTeeColor: (c: TeeColor) => void;
  showNameOverlay: boolean;
  overlayName: string;
  overlayNumber: string;
}) {
  return (
    <div className="relative">
      <div
        className={cn(
          "aspect-square w-full overflow-hidden rounded-card border border-paper/10",
          teeColor === "black" ? "bg-smoke" : "bg-paper/85",
        )}
      >
        {generating ? (
          <LoadingState />
        ) : result ? (
          <div className="relative h-full w-full">
            <TeeMockup
              designSrc={result.imageUrl}
              color={teeColor}
              alt={`${countryName} chest-print design, on a ${teeColor} tee`}
              overlayName={showNameOverlay ? overlayName : undefined}
              overlayNumber={showNameOverlay ? overlayNumber : undefined}
            />
            {result.warning && (
              <div className="absolute left-3 top-3 max-w-[80%] rounded-chip bg-black/70 px-3 py-1.5 text-[10px] uppercase tracking-wider text-gold">
                {result.warning}
              </div>
            )}
          </div>
        ) : (
          <EmptyState countryName={countryName} teeColor={teeColor} />
        )}
      </div>

      {/* Tee color toggle: always visible so users see what color they're ordering. */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <TeeColorToggle value={teeColor} onChange={setTeeColor} />
        <p className="text-[10px] uppercase tracking-wider text-paper/45">
          Premium 100% cotton blank tee
        </p>
      </div>

      {result && !generating && (
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/cart"
            className="rounded-pill bg-gold px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-ink hover:bg-gold-deep"
          >
            Add to cart
          </Link>
          <button
            type="button"
            onClick={() => window.open(result.imageUrl, "_blank")}
            className="rounded-pill border border-paper/25 px-5 py-3 text-xs font-bold uppercase tracking-wider hover:border-gold hover:text-gold"
          >
            View full size
          </button>
        </div>
      )}
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-5 p-6 text-center">
      <div className="relative h-16 w-16">
        <div className="absolute inset-0 animate-ping rounded-full bg-gold/30" />
        <div className="absolute inset-2 rounded-full bg-gold/70" />
      </div>
      <p className="font-display text-lg uppercase tracking-tight text-paper">
        Imagen is rendering your design
      </p>
      <p className="max-w-[260px] text-xs text-paper/55">
        Roughly 10 seconds. Each render is a one-of-one. We never reuse the same artwork twice.
      </p>
    </div>
  );
}

function EmptyState({ countryName, teeColor }: { countryName: string; teeColor: TeeColor }) {
  const textColor = teeColor === "black" ? "text-paper" : "text-ink";
  const subtleColor = teeColor === "black" ? "text-paper/55" : "text-ink/60";
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-8 text-center">
      <span className="font-display text-xs uppercase tracking-[0.3em] text-gold">Preview</span>
      <p className={cn("font-display text-2xl uppercase tracking-tight md:text-3xl", textColor)}>
        {countryName}
      </p>
      <p className={cn("max-w-xs text-xs md:text-sm", subtleColor)}>
        Fill in the panel on the left and hit Generate. Your tee mockup appears here in
        about 10 seconds.
      </p>
    </div>
  );
}

function TrustRow() {
  return (
    <div className="mt-12 grid grid-cols-3 gap-3 border-t border-paper/10 pt-8 text-center md:gap-6">
      <Stat n="10,000+" label="Designs created" />
      <Stat n="Imagen 4" label="Render engine" />
      <Stat n="Over $75" label="Free shipping" />
    </div>
  );
}

function Stat({ n, label }: { n: string; label: string }) {
  return (
    <div>
      <p className="font-display text-2xl uppercase tracking-tight text-gold md:text-3xl">{n}</p>
      <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-paper/60 md:text-xs">
        {label}
      </p>
    </div>
  );
}
