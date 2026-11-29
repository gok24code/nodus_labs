import React from "react";

/**
 * Smooth, minimalist Apple-inspired 3D hardware sculptures for the Bento grid.
 * Soft rounded geometry, satin metallic shading, and diffused shadows.
 */
export function BentoHardwareSculpture({ pillarId }: { pillarId: string }) {
  switch (pillarId) {
    case "pcb":
      return (
        <svg viewBox="0 0 220 96" className="h-24 w-full" aria-hidden="true">
          <defs>
            <linearGradient id="b-pcb-surface" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#32343C" />
              <stop offset="55%" stopColor="#1E2026" />
              <stop offset="100%" stopColor="#121317" />
            </linearGradient>
            <linearGradient id="b-champagne" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#E6D5BE" />
              <stop offset="100%" stopColor="#A89276" />
            </linearGradient>
          </defs>
          <ellipse cx="110" cy="80" rx="68" ry="8" fill="rgba(0,0,0,0.12)" />
          {/* Soft Rounded Stacked Board Layers */}
          <rect x="44" y="34" width="132" height="40" rx="14" fill="#131418" />
          <rect x="44" y="29" width="132" height="40" rx="14" fill="url(#b-champagne)" opacity="0.65" />
          <rect
            x="44"
            y="24"
            width="132"
            height="42"
            rx="14"
            fill="url(#b-pcb-surface)"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth="1"
          />
          {/* Minimalist Curved Gold & Blue Signal Traces */}
          <path
            d="M 62 45 H 92 Q 100 45 106 39 L 114 35 H 156"
            fill="none"
            stroke="url(#b-champagne)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M 62 53 H 104 Q 112 53 118 47 H 156"
            fill="none"
            stroke="#2997FF"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.9"
          />
          <circle cx="156" cy="35" r="2.6" fill="#E6D5BE" />
          <circle cx="156" cy="47" r="2.6" fill="#2997FF" />
        </svg>
      );

    case "modules":
      return (
        <svg viewBox="0 0 220 96" className="h-24 w-full" aria-hidden="true">
          <defs>
            <linearGradient id="b-som-silver" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F2F3F6" />
              <stop offset="52%" stopColor="#CFD3DC" />
              <stop offset="100%" stopColor="#9FA5B2" />
            </linearGradient>
          </defs>
          <ellipse cx="110" cy="80" rx="62" ry="8" fill="rgba(0,0,0,0.12)" />
          {/* Lower Dark Carrier Base */}
          <rect x="52" y="42" width="116" height="32" rx="12" fill="#1A1B20" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
          {/* Floating Satin-Aluminum SoM Module */}
          <rect x="64" y="24" width="92" height="38" rx="13" fill="#8E94A2" />
          <rect
            x="64"
            y="20"
            width="92"
            height="38"
            rx="13"
            fill="url(#b-som-silver)"
            stroke="rgba(255,255,255,0.8)"
            strokeWidth="1"
          />
          <rect x="98" y="30" width="24" height="18" rx="5" fill="#1D1D1F" />
          <circle cx="110" cy="39" r="3" fill="#0071E3" />
        </svg>
      );

    case "silicon":
      return (
        <svg viewBox="0 0 220 96" className="h-24 w-full" aria-hidden="true">
          <defs>
            <linearGradient id="b-ti-chip" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3B3D46" />
              <stop offset="50%" stopColor="#21232A" />
              <stop offset="100%" stopColor="#121318" />
            </linearGradient>
          </defs>
          <ellipse cx="110" cy="81" rx="50" ry="7" fill="rgba(0,113,227,0.15)" />
          {/* Smooth Stacked Pebble-Rounded BSL-01 Monolith */}
          <rect x="74" y="23" width="72" height="54" rx="18" fill="#141519" />
          <rect x="74" y="19" width="72" height="54" rx="18" fill="#2A2C34" />
          <rect
            x="74"
            y="15"
            width="72"
            height="54"
            rx="18"
            fill="url(#b-ti-chip)"
            stroke="rgba(255,255,255,0.24)"
            strokeWidth="1"
          />
          <rect
            x="82"
            y="23"
            width="56"
            height="38"
            rx="11"
            fill="none"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="0.9"
          />
          <text
            x="110"
            y="45.5"
            textAnchor="middle"
            fill="#F5F5F7"
            fontFamily="var(--font-ibm-plex-mono), monospace"
            fontSize="9.5"
            fontWeight="600"
            letterSpacing="1.2"
          >
            BSL-01
          </text>
        </svg>
      );

    case "sdk":
      return (
        <svg viewBox="0 0 220 96" className="h-24 w-full" aria-hidden="true">
          <defs>
            <linearGradient id="b-sdk-flow" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0071E3" />
              <stop offset="100%" stopColor="#0D8A6A" />
            </linearGradient>
          </defs>
          <line x1="60" y1="48" x2="160" y2="48" stroke="url(#b-sdk-flow)" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="20" y="30" width="52" height="36" rx="12" fill="var(--cad-panel)" stroke="var(--cad-stroke-strong)" strokeWidth="1" />
          <rect x="82" y="24" width="56" height="48" rx="14" fill="#1D1D1F" stroke="rgba(41,151,255,0.45)" strokeWidth="1" />
          <rect x="148" y="30" width="52" height="36" rx="12" fill="var(--cad-panel)" stroke="var(--cad-stroke-strong)" strokeWidth="1" />
          <text x="46" y="51" textAnchor="middle" fill="var(--cad-ink)" fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="8" fontWeight="600">
            ONNX
          </text>
          <text x="110" y="46" textAnchor="middle" fill="#F5F5F7" fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="7.5" fontWeight="600">
            NODUS
          </text>
          <text x="110" y="57" textAnchor="middle" fill="#2997FF" fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="6.8">
            COMPILER
          </text>
          <text x="174" y="51" textAnchor="middle" fill="var(--cad-ink)" fontFamily="var(--font-ibm-plex-mono), monospace" fontSize="8" fontWeight="600">
            BSL-01
          </text>
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 220 96" className="h-24 w-full" aria-hidden="true">
          <defs>
            <linearGradient id="b-unibody" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F1F2F5" />
              <stop offset="55%" stopColor="#CFD3DC" />
              <stop offset="100%" stopColor="#A6ACB8" />
            </linearGradient>
          </defs>
          <ellipse cx="110" cy="79" rx="68" ry="8" fill="rgba(0,0,0,0.12)" />
          {/* Mac-Studio-Inspired Smooth CNC Unibody Aluminum Block */}
          <rect x="46" y="26" width="128" height="46" rx="16" fill="#8E94A0" />
          <rect
            x="46"
            y="22"
            width="128"
            height="46"
            rx="16"
            fill="url(#b-unibody)"
            stroke="rgba(255,255,255,0.85)"
            strokeWidth="1"
          />
          {/* Subtle Precision Milled Thermal Vents */}
          {[70, 86, 102, 118, 134, 150].map((x) => (
            <rect key={`v-${x}`} x={x} y="34" width="4" height="22" rx="2" fill="rgba(29,29,31,0.18)" />
          ))}
          <circle cx="58" cy="45" r="2.4" fill="#0D8A6A" />
        </svg>
      );
  }
}
