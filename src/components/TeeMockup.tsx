/**
 * TeeMockup - composites a DTF chest-print graphic onto a blank tee silhouette.
 *
 * Pure SVG + CSS, no extra dependencies. The tee is a hand-coded SVG body
 * (~600x700 viewbox: collar curve, set-in sleeves, body taper). The
 * Imagen-generated artwork is absolute-positioned over the chest area at
 * ~40% of tee width, centered horizontally. An optional customer-name text
 * overlay renders BELOW the artwork on the chest.
 *
 * Two color variants:
 *   - black: matte black tee with subtle highlight (DTF default; richest print)
 *   - white: white tee with light gray stroke + soft shadow for separation
 *
 * Accessibility: alt text describes the design, not the tee chrome.
 * Responsiveness: container shrinks/grows with the parent's width; aspect-ratio
 * is locked to the SVG viewbox so the design overlay stays in place.
 */

"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type TeeColor = "black" | "white";

export type TeeMockupProps = {
  /** URL or data URL of the chest-print artwork (PNG/JPG/SVG/data:). */
  designSrc: string;
  /** "black" (default) or "white". */
  color?: TeeColor;
  /** Alt text for the artwork; describes the design, not the tee. */
  alt?: string;
  /** Optional customer name overlaid below the artwork on the chest. */
  overlayName?: string;
  /** Optional jersey number printed near the name. */
  overlayNumber?: string;
  /** Optional className for the outer wrapper. */
  className?: string;
  /** If true, render with subtle hover scale (for gallery cards). */
  hoverScale?: boolean;
};

/** SVG tee silhouette. ViewBox 600x700, generic crew-neck shape. */
function TeeSilhouette({ color }: { color: TeeColor }) {
  const fill = color === "black" ? "#111111" : "#fafafa";
  const stroke = color === "black" ? "#1a1a1a" : "#d4d4d4";
  const highlight = color === "black" ? "#1f1f1f" : "#ffffff";
  const shadow = color === "black" ? "#050505" : "#e5e5e5";

  return (
    <svg
      viewBox="0 0 600 700"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid meet"
      className="absolute inset-0 h-full w-full"
      aria-hidden
    >
      {/* Soft drop shadow under the hem */}
      <ellipse cx="300" cy="675" rx="220" ry="14" fill={shadow} opacity="0.35" />

      {/*
        Tee body path. Anchors:
        - shoulders at y=80, neckline dip to ~y=120
        - sleeve outer at ~y=150, hem at ~y=650
        - body taper inward at the waist
      */}
      <path
        d="
          M 195 85
          C 220 75, 380 75, 405 85
          L 460 110
          L 555 180
          L 510 250
          L 460 220
          L 460 640
          C 460 650, 455 660, 445 660
          L 155 660
          C 145 660, 140 650, 140 640
          L 140 220
          L 90 250
          L 45 180
          L 140 110
          Z
        "
        fill={fill}
        stroke={stroke}
        strokeWidth="2"
      />

      {/* Neckline (crew neck ribbed band) */}
      <path
        d="M 215 88 C 250 130, 350 130, 385 88"
        fill="none"
        stroke={stroke}
        strokeWidth="3"
      />
      <path
        d="M 222 92 C 255 124, 345 124, 378 92"
        fill="none"
        stroke={color === "black" ? "#2a2a2a" : "#e8e8e8"}
        strokeWidth="1.5"
      />

      {/* Sleeve cuff lines */}
      <path
        d="M 470 230 L 520 248"
        stroke={color === "black" ? "#1a1a1a" : "#e0e0e0"}
        strokeWidth="2"
      />
      <path
        d="M 130 230 L 80 248"
        stroke={color === "black" ? "#1a1a1a" : "#e0e0e0"}
        strokeWidth="2"
      />

      {/* Subtle vertical highlight down the body to add depth */}
      <rect
        x="295"
        y="140"
        width="10"
        height="500"
        fill={highlight}
        opacity={color === "black" ? "0.04" : "0.6"}
      />

      {/* Hem stitch */}
      <path
        d="M 150 645 L 450 645"
        stroke={color === "black" ? "#222" : "#dcdcdc"}
        strokeWidth="1"
        strokeDasharray="3 3"
      />
    </svg>
  );
}

export function TeeMockup({
  designSrc,
  color = "black",
  alt = "Chest-print design",
  overlayName,
  overlayNumber,
  className,
  hoverScale = false,
}: TeeMockupProps) {
  // Chest-print area as a fraction of the tee container.
  // Container is square; tee SVG viewbox is 600x700 (taller).
  // We position the design within the tee chest using % of container.
  // Container width = container height. Tee body fills horizontally with a
  // small inset. The chest area sits around 32-58% from container top.
  return (
    <div
      className={cn(
        "relative aspect-square w-full select-none",
        hoverScale && "transition group-hover:scale-[1.03]",
        className,
      )}
    >
      <TeeSilhouette color={color} />

      {/* Chest-print artwork. ~38% of container width, centered horizontally,
          top edge at ~30% of container height. */}
      <div
        className="absolute"
        style={{
          left: "31%",
          top: "30%",
          width: "38%",
          aspectRatio: "1 / 1",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={designSrc}
          alt={alt}
          className="h-full w-full object-contain"
          loading="lazy"
          draggable={false}
        />

        {/* Customer name overlay (NAME-ONLY path): renders just below the artwork */}
        {(overlayName || overlayNumber) && (
          <div
            className="pointer-events-none absolute left-1/2 flex -translate-x-1/2 flex-col items-center"
            style={{ top: "100%", width: "120%" }}
          >
            {overlayName && (
              <div
                className={cn(
                  "mt-1 font-display text-[10px] uppercase tracking-[0.18em] sm:text-xs md:text-sm lg:text-base",
                  color === "black" ? "text-white" : "text-ink",
                )}
                style={{
                  textShadow:
                    color === "black"
                      ? "0 1px 0 rgba(0,0,0,0.4)"
                      : "0 1px 0 rgba(255,255,255,0.6)",
                }}
              >
                {overlayName}
              </div>
            )}
            {overlayNumber && (
              <div
                className={cn(
                  "font-display text-base leading-none sm:text-lg md:text-xl lg:text-2xl",
                  color === "black" ? "text-white" : "text-ink",
                )}
                style={{
                  textShadow:
                    color === "black"
                      ? "0 1px 0 rgba(0,0,0,0.4)"
                      : "0 1px 0 rgba(255,255,255,0.6)",
                }}
              >
                {overlayNumber}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Tee color toggle. Two pill buttons, black + white. Controlled.
 */
export function TeeColorToggle({
  value,
  onChange,
  className,
}: {
  value: TeeColor;
  onChange: (c: TeeColor) => void;
  className?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Tee color"
      className={cn("inline-flex gap-2 rounded-pill border border-paper/15 bg-ink/60 p-1", className)}
    >
      {(["black", "white"] as const).map((c) => {
        const active = value === c;
        return (
          <button
            key={c}
            role="radio"
            aria-checked={active}
            type="button"
            onClick={() => onChange(c)}
            className={cn(
              "flex items-center gap-2 rounded-pill px-4 py-2 text-[11px] font-bold uppercase tracking-wider transition",
              active
                ? "bg-gold text-ink"
                : "text-paper/70 hover:text-paper",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "inline-block h-3.5 w-3.5 rounded-full border",
                c === "black" ? "border-paper/30 bg-black" : "border-paper/30 bg-white",
              )}
            />
            {c === "black" ? "Black tee" : "White tee"}
          </button>
        );
      })}
    </div>
  );
}
