"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ARCHITECTURE_WORKLOADS, type HardwareItem } from "@/lib/data";
import { HardwareFootprintGlyph } from "./CadVisuals";

interface SpecDrawerProps {
  item: HardwareItem | null;
  onClose: () => void;
}

export function SpecDrawer({ item, onClose }: SpecDrawerProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!item) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [item, onClose]);

  if (!item || !mounted) return null;

  const statusClasses =
    item.statusTone === "copper"
      ? "bg-copper/12 text-copper"
      : item.statusTone === "litho"
        ? "bg-litho/12 text-litho"
        : "bg-subtle text-ash";

  const pdfInlineUrl = `/datasheet/${item.partNumber.toLowerCase()}.pdf`;
  const pdfDownloadUrl = `${pdfInlineUrl}?download=1`;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="spec-drawer-title"
    >
      {/* Clean Scrim (no full-screen backdrop-blur over WebGL/3D layers) */}
      <div
        className="fixed inset-0 bg-black/60"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Spacious, Readable Datasheet Sheet */}
      <aside className="relative z-10 flex h-dvh w-full max-w-3xl flex-col border-l border-hairline bg-obsidian text-silkscreen shadow-2xl">
        {/* Sticky Top Document Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-hairline bg-carbon px-4 py-3.5 sm:px-7 sm:py-4">
          <div className="flex min-w-0 items-center gap-2 font-mono text-xs sm:text-[13px]">
            <span className="rounded-md bg-copper/12 px-2 py-0.5 font-semibold text-copper">
              {item.partNumber}
            </span>
            <span className="truncate text-ash">{item.revision}</span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={pdfInlineUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-copper px-3.5 py-2 text-xs font-semibold text-white transition-all hover:brightness-110 sm:px-4"
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M4 2.5H9.5L13 6V13.5H4V2.5Z"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
                <path
                  d="M9.5 2.5V6H13"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Open PDF ↗</span>
            </a>

            <a
              href={pdfDownloadUrl}
              download
              aria-label="Download PDF datasheet"
              title="Download PDF"
              className="hidden items-center gap-1.5 rounded-full border border-hairline bg-subtle px-3.5 py-2 text-xs font-medium text-silkscreen transition-colors hover:border-copper/60 hover:text-copper sm:inline-flex"
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M8 2.5V10.5M8 10.5L5 7.5M8 10.5L11 7.5M3 13H13"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Download</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close datasheet"
              className="inline-flex min-h-[34px] items-center justify-center rounded-full border border-hairline bg-carbon px-3.5 py-1.5 text-xs font-medium text-silkscreen transition-colors hover:border-copper hover:text-copper"
            >
              <span className="sm:hidden">✕</span>
              <span className="hidden sm:inline">Close</span>
            </button>
          </div>
        </div>

        {/* Scrollable Datasheet Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-6 sm:px-8 sm:py-8">
          <div className="mx-auto max-w-2xl space-y-8">
            {/* Document Header Block */}
            <header className="border-b border-hairline pb-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-medium tracking-[0.08em] text-copper uppercase">
                  {item.category}
                </span>
                <span
                  className={`rounded-full px-3 py-1 font-mono text-[11px] font-medium ${statusClasses}`}
                >
                  {item.status}
                </span>
              </div>

              <div className="mt-4 flex items-center gap-4">
                <HardwareFootprintGlyph id={item.id} />
                <div>
                  <h3
                    id="spec-drawer-title"
                    className="font-display text-2xl font-semibold tracking-[-0.025em] text-silkscreen sm:text-3xl"
                  >
                    {item.name}{" "}
                    <span className="font-mono text-xl font-medium text-ash sm:text-2xl">
                      ({item.partNumber})
                    </span>
                  </h3>
                  <p className="mt-0.5 font-mono text-xs text-ash">
                    Technical Specification Sheet · {item.formFactor}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-[15px] leading-[1.7] text-ash">
                {item.description}
              </p>

              {/* 4-Card Core Highlights */}
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-hairline bg-subtle/60 p-3.5">
                  <span className="block font-mono text-[10px] tracking-wider text-ash uppercase">
                    {item.keyMetricLabel}
                  </span>
                  <span className="mt-1 block font-display text-lg font-semibold text-litho">
                    {item.keyMetricValue}
                  </span>
                </div>
                <div className="rounded-xl border border-hairline bg-subtle/60 p-3.5">
                  <span className="block font-mono text-[10px] tracking-wider text-ash uppercase">
                    Latency
                  </span>
                  <span className="mt-1 block font-display text-lg font-semibold text-copper">
                    &lt; 1.0 ms
                  </span>
                </div>
                <div className="rounded-xl border border-hairline bg-subtle/60 p-3.5">
                  <span className="block font-mono text-[10px] tracking-wider text-ash uppercase">
                    Power Budget
                  </span>
                  <span className="mt-1 block font-display text-lg font-semibold text-silkscreen">
                    0.8–2.5 W
                  </span>
                </div>
                <div className="rounded-xl border border-hairline bg-subtle/60 p-3.5">
                  <span className="block font-mono text-[10px] tracking-wider text-ash uppercase">
                    Package
                  </span>
                  <span className="mt-1 block font-display text-lg font-semibold text-silkscreen">
                    QFN-64
                  </span>
                </div>
              </div>
            </header>

            {/* 01 // Electrical & Architectural Parameters */}
            <section>
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-mono text-xs font-semibold tracking-[0.08em] text-copper uppercase">
                  01 / Electrical &amp; Architectural Parameters
                </h4>
                <span className="font-mono text-[11px] text-ash">
                  {item.parameters.length} specs
                </span>
              </div>

              <dl className="mt-3.5 divide-y divide-hairline overflow-hidden rounded-2xl border border-hairline bg-carbon">
                {item.parameters.map((param, idx) => (
                  <div
                    key={param.label}
                    className={`grid grid-cols-1 gap-1.5 px-4 py-3.5 sm:grid-cols-12 sm:items-baseline sm:gap-4 sm:px-5 ${
                      idx % 2 === 1 ? "bg-subtle/40" : ""
                    }`}
                  >
                    <dt className="text-[13px] font-medium text-ash sm:col-span-5">
                      {param.label}
                    </dt>
                    <dd className="font-mono text-[13px] font-medium leading-relaxed text-silkscreen sm:col-span-7">
                      {param.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            {/* 02 // Pinout & Interface Map */}
            <section>
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-mono text-xs font-semibold tracking-[0.08em] text-copper uppercase">
                  02 / QFN-64 Pinout &amp; Interface Map
                </h4>
                <span className="font-mono text-[11px] text-ash">
                  0.5 mm pitch
                </span>
              </div>

              <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {item.pinoutSummary.map((row, idx) => (
                  <div
                    key={row.group}
                    className="rounded-2xl border border-hairline bg-carbon p-4 sm:p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-silkscreen">
                        {row.group}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium ${
                          idx % 2 === 0
                            ? "bg-copper/12 text-copper"
                            : "bg-litho/12 text-litho"
                        }`}
                      >
                        Pins {row.pins}
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-ash">
                      {row.detail}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* 03 // Reference Workload Benchmarks */}
            <section>
              <h4 className="font-mono text-xs font-semibold tracking-[0.08em] text-copper uppercase">
                03 / Reference Workload Benchmarks
              </h4>

              <div className="mt-3.5 divide-y divide-hairline overflow-hidden rounded-2xl border border-hairline bg-carbon">
                {ARCHITECTURE_WORKLOADS.map((wl) => (
                  <div key={wl.id} className="p-4 sm:p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold text-silkscreen">
                        {wl.title}
                      </span>
                      <span className="font-mono text-xs font-medium text-litho">
                        {wl.bsl01.computeEnergyPct}% direct compute
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <div className="rounded-xl border border-hairline bg-subtle/50 px-3.5 py-2.5">
                        <span className="block font-mono text-[10px] text-ash uppercase">
                          Legacy Edge GPU
                        </span>
                        <span className="mt-1 block font-mono text-xs font-medium text-thermal">
                          {wl.legacy.latency} · {wl.legacy.power}
                        </span>
                        <span className="mt-0.5 block font-mono text-[11px] text-ash">
                          {wl.legacy.vram}
                        </span>
                      </div>
                      <div className="rounded-xl border border-copper/30 bg-copper/6 px-3.5 py-2.5">
                        <span className="block font-mono text-[10px] text-copper uppercase">
                          Basaltium (BSL-01)
                        </span>
                        <span className="mt-1 block font-mono text-xs font-semibold text-litho">
                          {wl.bsl01.latency} · {wl.bsl01.power}
                        </span>
                        <span className="mt-0.5 block font-mono text-[11px] text-silkscreen">
                          {wl.bsl01.vram}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 04 // Target Deployment Profiles */}
            <section>
              <h4 className="font-mono text-xs font-semibold tracking-[0.08em] text-copper uppercase">
                04 / Target Deployment Profiles
              </h4>
              <ul className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {item.targetApplications.map((app) => (
                  <li
                    key={app}
                    className="flex items-start gap-3 rounded-xl border border-hairline bg-carbon px-4 py-3.5 text-sm leading-relaxed text-silkscreen"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-copper"
                    />
                    <span>{app}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        {/* Sticky Footer Action Bar */}
        <div className="flex flex-col gap-3 border-t border-hairline bg-carbon px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-4">
          <span className="text-xs text-ash">
            Full NDA characterization package &amp; FPGA kit available on request.
          </span>
          <div className="flex items-center gap-2.5">
            <a
              href={pdfDownloadUrl}
              download
              className="flex-1 rounded-full border border-hairline bg-subtle px-4 py-2.5 text-center text-xs font-medium text-silkscreen transition-colors hover:border-copper hover:text-copper sm:hidden"
            >
              Download PDF
            </a>
            <a
              href="#initiate"
              onClick={onClose}
              className="flex-1 rounded-full bg-copper px-5 py-2.5 text-center text-xs font-semibold text-white transition-all hover:brightness-110 sm:flex-none"
            >
              Request Evaluation Kit →
            </a>
          </div>
        </div>
      </aside>
    </div>,
    document.body
  );
}
