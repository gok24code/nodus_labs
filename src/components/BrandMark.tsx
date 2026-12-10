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
        d="M14 50V14L24 24"
        stroke="currentColor"
        strokeWidth="5.5"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      <path
        d="M50 14V50L40 40"
        stroke="currentColor"
        strokeWidth="5.5"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      {/* Pointer dereference asterisk (*) — linked-list node & C pointer nod */}
      <path
        d="M32 24.8V39.2M25.76 28.4L38.24 35.6M25.76 35.6L38.24 28.4"
        stroke="currentColor"
        strokeWidth="3.1"
        strokeLinecap="butt"
      />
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

export function GitHubIcon({
  size = 16,
  className = "",
}: BrandMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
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
