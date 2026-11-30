"use client";

import React, { useState } from "react";
import { VideoModal } from "./VideoModal";

export function WatchFilmButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group inline-flex w-full items-center justify-center gap-2 rounded-full border border-hairline bg-carbon px-5 py-3 text-sm font-medium text-silkscreen transition-colors hover:border-copper/60 hover:text-copper sm:w-auto"
      >
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-subtle text-silkscreen transition-colors group-hover:bg-copper group-hover:text-white">
          <svg
            width="9"
            height="9"
            viewBox="0 0 10 10"
            fill="currentColor"
            aria-hidden="true"
            className="ml-0.5"
          >
            <path d="M2 1.5L8.5 5L2 8.5V1.5Z" />
          </svg>
        </span>
        <span>Watch film</span>
      </button>

      <VideoModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
