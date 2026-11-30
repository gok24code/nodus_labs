"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { INTRO_VIDEO_META, getIntroVideo } from "@/lib/video";

const FILM_HIGHLIGHTS = [
  {
    label: "Architecture",
    detail: "Quantized weights etched directly into BSL-01 on-chip logic.",
  },
  {
    label: "Thermal & Power",
    detail: "0.8 to 2.5 W passive operation inside sealed edge enclosures.",
  },
  {
    label: "Deployment",
    detail: "Sub-millisecond inference with zero external RAM or cloud link.",
  },
];

export function ProductFilmSection() {
  const [started, setStarted] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const video = getIntroVideo();

  if (!video) return null;

  const handleStartLocalVideo = () => {
    setStarted(true);
    const el = videoRef.current;
    if (el) {
      el.currentTime = 0;
      el.play().catch(() => {
        // Fallback if browser blocks programmatic play; native controls remain active
      });
    }
  };

  if (video.aspect === "9:16") {
    return (
      <section
        id="film"
        className="scroll-mt-20 border-b border-hairline bg-transparent py-16 sm:py-24 lg:py-28"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
            {/* Left Column: Clean Editorial Story & Highlights */}
            <div className="lg:col-span-7">
              <p className="font-mono text-xs tracking-[0.08em] text-ash uppercase">
                Product Film
              </p>
              <h2 className="mt-3 font-display text-[28px] font-semibold leading-[1.12] tracking-[-0.03em] text-silkscreen sm:mt-4 sm:text-[40px]">
                Basaltium BSL-01, in brief.
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-[1.65] text-ash sm:text-base">
                A quick walkthrough of why external memory holds back edge AI,
                and how Nodus Labs solves it by building trained models directly
                into dedicated silicon.
              </p>

              <dl className="mt-7 divide-y divide-hairline border-y border-hairline sm:mt-9">
                {FILM_HIGHLIGHTS.map((item) => (
                  <div
                    key={item.label}
                    className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-12 sm:gap-4 sm:py-4"
                  >
                    <dt className="font-mono text-xs text-ash sm:col-span-4">
                      {item.label}
                    </dt>
                    <dd className="text-sm text-silkscreen sm:col-span-8">
                      {item.detail}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-6 flex flex-wrap items-center gap-5 text-sm sm:mt-7">
                <Link
                  href="/technical"
                  className="inline-flex items-center gap-1.5 font-medium text-copper transition-opacity hover:opacity-80"
                >
                  <span>Explore technical specifications</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>

            {/* Right Column: Sculpted 9:16 Native HTML5 Video Frame */}
            <div className="flex justify-center lg:col-span-5 lg:justify-end">
              <div className="soft-card w-full max-w-[270px] overflow-hidden rounded-2xl bg-subtle/60 p-2 sm:max-w-[330px] sm:p-2.5">
                <div className="relative aspect-[9/16] w-full overflow-hidden rounded-xl bg-[#0A0A0B]">
                  {video.provider === "local" ? (
                    <>
                      <video
                        ref={videoRef}
                        src={`${video.src}#t=0.1`}
                        controls={started}
                        playsInline
                        preload="metadata"
                        onEnded={() => setStarted(false)}
                        className="absolute inset-0 h-full w-full object-cover"
                      />

                      {!started && (
                        <button
                          type="button"
                          onClick={handleStartLocalVideo}
                          aria-label={`Play ${INTRO_VIDEO_META.title}`}
                          className="group absolute inset-0 z-10 flex cursor-pointer items-center justify-center bg-gradient-to-t from-black/55 via-black/15 to-transparent transition-colors hover:bg-black/30 focus-visible:outline-2 focus-visible:outline-copper"
                        >
                          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/30 bg-white/15 text-white backdrop-blur-md transition-all duration-300 group-hover:scale-105 group-hover:border-white/60 group-hover:bg-white group-hover:text-[#1D1D1F]">
                            <svg
                              width="20"
                              height="20"
                              viewBox="0 0 22 22"
                              fill="currentColor"
                              aria-hidden="true"
                              className="ml-0.5"
                            >
                              <path d="M6.5 4.5L17.5 11L6.5 17.5V4.5Z" />
                            </svg>
                          </span>
                        </button>
                      )}
                    </>
                  ) : (
                    <iframe
                      src={video.src}
                      title={video.title}
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      className="absolute inset-0 h-full w-full border-0"
                    />
                  )}
                </div>

                <div className="mt-2.5 flex items-center justify-between px-1 font-mono text-[11px] text-ash">
                  <span>Basaltium Film</span>
                  <span>
                    {video.durationLabel ? `BSL-01 · ${video.durationLabel}` : "BSL-01"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="film"
      className="scroll-mt-20 border-b border-hairline bg-transparent py-24 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="font-mono text-xs tracking-[0.08em] text-ash uppercase">
              Product Film
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-silkscreen sm:text-[38px]">
              Basaltium BSL-01, in brief.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-ash">
            A short look at how Nodus Labs takes trained models from software
            into fixed, fanless edge silicon.
          </p>
        </div>

        <div className="mt-10 overflow-hidden rounded-2xl border border-hairline bg-[#0A0A0B]">
          <div className="relative aspect-video w-full">
            <iframe
              src={video.src}
              title={video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
