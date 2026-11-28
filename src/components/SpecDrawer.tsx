"use client";

import React, { useEffect } from "react";
import type { HardwareItem } from "@/lib/data";
import { HardwareFootprintGlyph } from "./CadVisuals";

interface SpecDrawerProps {
  item: HardwareItem | null;
  onClose: () => void;
}

export function SpecDrawer({ item, onClose }: SpecDrawerProps) {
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

  if (!item) return null;

  const statusClasses =
    item.statusTone === "copper"
      ? "border-copper/50 bg-copper/10 text-copper"
      : item.statusTone === "litho"
        ? "border-litho/50 bg-litho/10 text-litho"
        : "border-hairline bg-obsidian text-ash";

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="spec-drawer-title"
    >
      {/* Crisp Dark Scrim (No Heavy Blur Bloat) */}
      <div
        className="fixed inset-0 bg-obsidian/80"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-hairline bg-carbon text-silkscreen">
        {/* Top Datasheet Bar */}
        <div className="flex items-center justify-between gap-3 border-b border-hairline bg-obsidian px-4 py-3.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tracking-[0.1em]">
            <span className="text-copper font-semibold">{item.partNumber}</span>
            <span className="text-ash/60">{"//"}</span>
            <span className="text-ash">{item.revision}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="border border-hairline bg-carbon px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-silkscreen transition-colors hover:border-copper hover:text-copper"
          >
            CLOSE [ESC]
          </button>
        </div>

        {/* Scrollable Datasheet Body */}
        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] tracking-[0.12em] text-ash uppercase">
              {item.category}
            </span>
            <span
              className={`border px-2 py-0.5 font-mono text-[10px] tracking-[0.1em] ${statusClasses}`}
            >
              {item.status}
            </span>
          </div>

          <div className="mt-2.5 flex items-center gap-3.5">
            <HardwareFootprintGlyph id={item.id} />
            <h3
              id="spec-drawer-title"
              className="font-display text-2xl font-bold tracking-[-0.03em] text-silkscreen sm:text-3xl"
            >
              {item.name}
            </h3>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-ash">{item.description}</p>

          {/* Highlighted Spec Strip */}
          <div className="mt-5 grid grid-cols-2 border border-hairline bg-obsidian">
            <div className="border-r border-hairline p-3.5">
              <span className="block font-mono text-[10px] tracking-[0.12em] text-ash">
                {item.keyMetricLabel}
              </span>
              <span className="mt-1 block font-mono text-sm font-semibold text-litho">
                {item.keyMetricValue}
              </span>
            </div>
            <div className="p-3.5">
              <span className="block font-mono text-[10px] tracking-[0.12em] text-ash">
                FORM FACTOR
              </span>
              <span className="mt-1 block font-mono text-sm font-semibold text-silkscreen">
                {item.formFactor}
              </span>
            </div>
          </div>

          {/* Electrical & Mechanical Parameters */}
          <div className="mt-6">
            <h4 className="font-mono text-[11px] font-semibold tracking-[0.14em] text-copper uppercase">
              01 // TECHNICAL PARAMETERS
            </h4>
            <dl className="mt-3 divide-y divide-hairline border border-hairline bg-obsidian">
              {item.parameters.map((param) => (
                <div
                  key={param.label}
                  className="grid grid-cols-1 gap-1 px-3.5 py-2.5 sm:grid-cols-12 sm:gap-3"
                >
                  <dt className="font-mono text-[11px] tracking-[0.06em] text-ash sm:col-span-5">
                    {param.label}
                  </dt>
                  <dd className="font-mono text-xs text-silkscreen sm:col-span-7">
                    {param.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Pinout / Pipeline Summary */}
          <div className="mt-6">
            <h4 className="font-mono text-[11px] font-semibold tracking-[0.14em] text-copper uppercase">
              02 // PINOUT &amp; INTERFACE MAP
            </h4>
            <div className="mt-3 divide-y divide-hairline border border-hairline bg-obsidian">
              {item.pinoutSummary.map((row) => (
                <div key={row.group} className="p-3.5">
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                    <span className="font-semibold text-silkscreen">{row.group}</span>
                    <span className="text-litho">{row.pins}</span>
                  </div>
                  <p className="mt-1 font-mono text-[11px] leading-relaxed text-ash">
                    {row.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Target Applications */}
          <div className="mt-6">
            <h4 className="font-mono text-[11px] font-semibold tracking-[0.14em] text-copper uppercase">
              03 // DEPLOYMENT PROFILES
            </h4>
            <ul className="mt-3 space-y-2 border border-hairline bg-obsidian p-4">
              {item.targetApplications.map((app) => (
                <li
                  key={app}
                  className="flex items-start gap-2.5 text-xs leading-relaxed text-silkscreen/90"
                >
                  <span
                    aria-hidden="true"
                    className="mt-1.5 inline-block h-1.5 w-1.5 shrink-0 bg-copper"
                  />
                  <span>{app}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Sticky Footer Action */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline bg-obsidian px-4 py-4 sm:px-6">
          <span className="font-mono text-[10px] tracking-[0.1em] text-ash">
            FULL NDA DATASHEET AVAILABLE ON REQUEST
          </span>
          <a
            href="#initiate"
            onClick={onClose}
            className="border border-copper bg-copper px-4 py-2 font-mono text-[11px] font-semibold tracking-[0.12em] text-white transition-all hover:brightness-110"
          >
            REQUEST ACCESS -&gt;
          </a>
        </div>
      </aside>
    </div>
  );
}
