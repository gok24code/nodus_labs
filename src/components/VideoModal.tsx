"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { INTRO_VIDEO_META, getIntroVideo } from "@/lib/video";

interface VideoModalProps {
  open: boolean;
  onClose: () => void;
}

export function VideoModal({ open, onClose }: VideoModalProps) {
  const [mounted, setMounted] = useState(false);
  const video = getIntroVideo();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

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
  }, [open, onClose]);

  if (!open || !mounted) return null;

  const isVertical = video?.aspect === "9:16";

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={INTRO_VIDEO_META.title}
    >
      {/* Calm Cinema Backdrop */}
      <div
        className="fixed inset-0 bg-black/82"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Adaptive Frame: 9:16 Vertical Reel or 16:9 Widescreen */}
      <div
        className={`relative z-10 w-full overflow-hidden rounded-2xl border border-white/15 bg-[#0A0A0B] shadow-2xl ${
          isVertical ? "max-w-[360px]" : "max-w-5xl"
        }`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <span className="truncate text-sm font-medium text-[#F5F5F7]">
              {INTRO_VIDEO_META.title}
            </span>
            <span className="font-mono text-xs text-[#98989D]">
              {video?.durationLabel ? `BSL-01 · ${video.durationLabel}` : "BSL-01"}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#F5F5F7] transition-colors hover:border-white/35 hover:bg-white/10"
          >
            Close
          </button>
        </div>

        <div
          className={`relative w-full bg-black ${
            isVertical ? "aspect-[9/16] max-h-[75dvh]" : "aspect-video"
          }`}
        >
          {video?.provider === "local" ? (
            <video
              src={video.src}
              controls
              autoPlay
              playsInline
              preload="metadata"
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : video ? (
            <iframe
              src={video.src}
              title={video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="absolute inset-0 h-full w-full border-0"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center">
              <p className="font-display text-base font-medium text-[#F5F5F7]">
                Film link not configured yet
              </p>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
