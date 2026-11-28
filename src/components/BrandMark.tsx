import React from "react";

interface BrandMarkProps {
  size?: number;
  className?: string;
}

export function SiliconNodeIcon({ size = 28, className = "" }: BrandMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M14 50V14L25 25"
        stroke="currentColor"
        strokeWidth="5.5"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      <path
        d="M50 14V50L39 39"
        stroke="currentColor"
        strokeWidth="5.5"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      <circle cx="32" cy="32" r="5" fill="currentColor" />
    </svg>
  );
}

export function BrandLogo({ size = 28 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <SiliconNodeIcon size={size} className="text-silkscreen shrink-0" />
      <span className="font-display text-sm sm:text-[15px] leading-none uppercase">
        <span className="font-bold tracking-[0.14em] text-silkscreen">NODUS</span>{" "}
        <span className="font-light tracking-[0.14em] text-ash">LABS</span>
      </span>
    </span>
  );
}

export function CornerMarkers({ className = "" }: { className?: string }) {
  return (
    <>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-[7px] -left-[5px] font-mono text-[11px] leading-none text-ash/55 select-none ${className}`}
      >
        +
      </span>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-[7px] -right-[5px] font-mono text-[11px] leading-none text-ash/55 select-none ${className}`}
      >
        +
      </span>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-[7px] -left-[5px] font-mono text-[11px] leading-none text-ash/55 select-none ${className}`}
      >
        +
      </span>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-[7px] -right-[5px] font-mono text-[11px] leading-none text-ash/55 select-none ${className}`}
      >
        +
      </span>
    </>
  );
}
