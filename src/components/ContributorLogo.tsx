"use client";

import React, { useState } from "react";
import type { LogoVariant } from "@/lib/contributors";

interface ContributorLogoProps {
  name: string;
  logoUrl?: string;
  monogram: string;
  accent: string;
  variant: LogoVariant;
  size?: number;
}

function GeometricEmblem({
  variant,
  accent,
  monogram,
}: {
  variant: LogoVariant;
  accent: string;
  monogram: string;
}) {
  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
      className="h-full w-full"
    >
      <rect
        x="1"
        y="1"
        width="42"
        height="42"
        rx="11"
        fill={accent}
        fillOpacity="0.09"
        stroke={accent}
        strokeOpacity="0.28"
        strokeWidth="1.2"
      />

      {variant === "hex" && (
        <path
          d="M22 6.5L35 14V30L22 37.5L9 30V14L22 6.5Z"
          stroke={accent}
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
      )}

      {variant === "circuit" && (
        <g stroke={accent} strokeOpacity="0.45" strokeWidth="1.2" strokeLinecap="round">
          <path d="M8 14H14L17 11" />
          <path d="M36 30H30L27 33" />
          <path d="M8 30H12" />
          <path d="M32 14H36" />
          <circle cx="17.5" cy="10.5" r="1.5" fill={accent} fillOpacity="0.65" />
          <circle cx="26.5" cy="33.5" r="1.5" fill={accent} fillOpacity="0.65" />
        </g>
      )}

      {variant === "wafer" && (
        <g stroke={accent} strokeOpacity="0.42" strokeWidth="1.15">
          <circle cx="22" cy="22" r="14.5" />
          <line x1="9" y1="22" x2="35" y2="22" strokeOpacity="0.22" />
          <line x1="22" y1="9" x2="22" y2="35" strokeOpacity="0.22" />
        </g>
      )}

      {variant === "orbit" && (
        <g stroke={accent} strokeOpacity="0.45" strokeWidth="1.2">
          <ellipse cx="22" cy="22" rx="15" ry="8.5" transform="rotate(-24 22 22)" />
          <circle cx="34" cy="15.5" r="2" fill={accent} fillOpacity="0.75" stroke="none" />
        </g>
      )}

      {variant === "prism" && (
        <path
          d="M22 7.5L35.5 31.5H8.5L22 7.5Z"
          stroke={accent}
          strokeOpacity="0.44"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      )}

      {variant === "grid" && (
        <g stroke={accent} strokeOpacity="0.34" strokeWidth="1">
          <rect x="9" y="9" width="26" height="26" rx="4" />
          <line x1="17.5" y1="9" x2="17.5" y2="35" />
          <line x1="26.5" y1="9" x2="26.5" y2="35" />
          <line x1="9" y1="17.5" x2="35" y2="17.5" />
          <line x1="9" y1="26.5" x2="35" y2="26.5" />
        </g>
      )}

      <text
        x="22"
        y="25.5"
        textAnchor="middle"
        fill={accent}
        fontSize="12"
        fontWeight="600"
        fontFamily="var(--font-mono), ui-monospace, monospace"
        letterSpacing="0.04em"
      >
        {monogram.slice(0, 2).toUpperCase()}
      </text>
    </svg>
  );
}

export function ContributorLogo({
  name,
  logoUrl,
  monogram,
  accent,
  variant,
  size = 44,
}: ContributorLogoProps) {
  const [imageError, setImageError] = useState(false);

  if (logoUrl && !imageError) {
    return (
      <div
        style={{ width: size, height: size }}
        className="relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-hairline bg-subtle p-1.5"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoUrl}
          alt={`${name} logo`}
          className="h-full w-full object-contain"
          onError={() => setImageError(true)}
        />
      </div>
    );
  }

  return (
    <div
      style={{ width: size, height: size }}
      className="relative shrink-0"
      aria-hidden="true"
    >
      <GeometricEmblem variant={variant} accent={accent} monogram={monogram} />
    </div>
  );
}
