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
      ? "bg-copper/12 text-copper"
      : item.statusTone === "litho"
        ? "bg-litho/12 text-litho"
        : "bg-subtle text-ash";

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="spec-drawer-title"
    >
      {/* Soft Backdrop Scrim */}
      <div
        className="fixed inset-0 bg-silkscreen/35 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-hairline bg-carbon text-silkscreen shadow-2xl">
        {/* Top Datasheet Bar */}
        <div className="flex items-center justify-between gap-3 border-b border-hairline bg-subtle/70 px-5 py-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="font-semibold text-copper">{item.partNumber}</span>
            <span className="text-ash/60">·</span>
            <span className="text-ash">{item.revision}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-hairline bg-carbon px-3.5 py-1.5 text-xs font-medium text-silkscreen transition-colors hover:border-copper hover:text-copper"
          >
            Close [Esc]
          </button>
        </div>

        {/* Scrollable Datasheet Body */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-ash">{item.category}</span>
            <span className={`rounded-full px-3 py-0.5 font-mono text-[11px] font-medium ${statusClasses}`}>
              {item.status}
            </span>
          </div>

          <div className="mt-3 flex items-center gap-3.5">
            <HardwareFootprintGlyph id={item.id} />
            <h3
              id="spec-drawer-title"
              className="font-display text-2xl font-bold tracking-tight text-silkscreen sm:text-3xl"
            >
              {item.name} ({item.partNumber})
            </h3>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-ash">{item.description}</p>

          {/* Highlighted Spec Strip */}
          <div className="mt-5 grid grid-cols-2 overflow-hidden rounded-2xl border border-hairline bg-subtle/60">
            <div className="border-r border-hairline p-4">
              <span className="block text-xs text-ash">{item.keyMetricLabel}</span>
              <span className="mt-1 block font-mono text-sm font-semibold text-litho">
                {item.keyMetricValue}
              </span>
            </div>
            <div className="p-4">
              <span className="block text-xs text-ash">Form Factor</span>
              <span className="mt-1 block font-mono text-sm font-semibold text-silkscreen">
                {item.formFactor}
              </span>
            </div>
          </div>

          {/* Electrical & Mechanical Parameters */}
          <div className="mt-6">
            <h4 className="font-mono text-xs font-semibold tracking-wider text-copper uppercase">
              01 // Technical Parameters
            </h4>
            <dl className="mt-3 divide-y divide-hairline overflow-hidden rounded-2xl border border-hairline bg-subtle/40">
              {item.parameters.map((param) => (
                <div
                  key={param.label}
                  className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-12 sm:gap-3"
                >
                  <dt className="text-xs text-ash sm:col-span-5">{param.label}</dt>
                  <dd className="font-mono text-xs font-medium text-silkscreen sm:col-span-7">
                    {param.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Pinout / Pipeline Summary */}
          <div className="mt-6">
            <h4 className="font-mono text-xs font-semibold tracking-wider text-copper uppercase">
              02 // Pinout &amp; Interface Map
            </h4>
            <div className="mt-3 divide-y divide-hairline overflow-hidden rounded-2xl border border-hairline bg-subtle/40">
              {item.pinoutSummary.map((row) => (
                <div key={row.group} className="p-4">
                  <div className="flex items-center justify-between gap-2 font-mono text-xs">
                    <span className="font-semibold text-silkscreen">{row.group}</span>
                    <span className="text-litho">{row.pins}</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-ash">{row.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Target Applications */}
          <div className="mt-6">
            <h4 className="font-mono text-xs font-semibold tracking-wider text-copper uppercase">
              03 // Deployment Profiles
            </h4>
            <ul className="mt-3 space-y-2.5 rounded-2xl border border-hairline bg-subtle/40 p-4">
              {item.targetApplications.map((app) => (
                <li
                  key={app}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-silkscreen"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-copper"
                  />
                  <span>{app}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Sticky Footer Action */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline bg-subtle/70 px-5 py-4 sm:px-6">
          <span className="text-xs text-ash">
            Full NDA datasheet available on request
          </span>
          <a
            href="#initiate"
            onClick={onClose}
            className="rounded-full bg-copper px-5 py-2.5 text-xs font-semibold text-white transition-all hover:brightness-110"
          >
            Request Access →
          </a>
        </div>
      </aside>
    </div>
  );
}
