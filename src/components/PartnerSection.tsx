"use client";

import React, { useState } from "react";
import { CornerMarkers } from "./BrandMark";

type InquiryTrack =
  | "Custom PCB / Embedded"
  | "Klast-E1 Early Access"
  | "Investment / Strategic";

const TRACKS: { id: InquiryTrack; code: string; desc: string }[] = [
  {
    id: "Custom PCB / Embedded",
    code: "TRK-01",
    desc: "Multi-layer boards, SoM, bare-metal systems",
  },
  {
    id: "Klast-E1 Early Access",
    code: "TRK-02",
    desc: "FPGA prototype eval & model-to-silicon",
  },
  {
    id: "Investment / Strategic",
    code: "TRK-03",
    desc: "Institutional capital & foundry alliances",
  },
];

interface SubmittedPacket {
  dispatchId: string;
  timestamp: string;
  name: string;
  organization: string;
  track: InquiryTrack;
  message: string;
}

export function PartnerSection() {
  const [name, setName] = useState("");
  const [organization, setOrganization] = useState("");
  const [track, setTrack] = useState<InquiryTrack>("Klast-E1 Early Access");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<{
    name?: string;
    organization?: string;
    message?: string;
  }>({});
  const [submitted, setSubmitted] = useState<SubmittedPacket | null>(null);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: {
      name?: string;
      organization?: string;
      message?: string;
    } = {};

    const cleanName = name.trim();
    const cleanOrg = organization.trim();
    const cleanMsg = message.trim();

    if (cleanName.length < 2) {
      nextErrors.name = "ERR_NAME: Enter a valid contact name (min 2 chars).";
    }
    if (cleanOrg.length < 2) {
      nextErrors.organization =
        "ERR_ORG: Enter your company, lab, or fund name.";
    }
    if (cleanMsg.length < 12) {
      nextErrors.message =
        "ERR_BRIEF: Provide technical scope or target requirements (min 12 chars).";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const codeSuffix = Math.floor(1000 + Math.random() * 9000);
    setSubmitted({
      dispatchId: `NL-TX-${codeSuffix}`,
      timestamp: new Date().toISOString().replace("T", " ").slice(0, 19) + " UTC",
      name: cleanName,
      organization: cleanOrg,
      track,
      message: cleanMsg,
    });
  };

  const resetForm = () => {
    setSubmitted(null);
    setName("");
    setOrganization("");
    setMessage("");
    setErrors({});
  };

  return (
    <section
      id="initiate"
      className="scroll-mt-16 border-t border-hairline/75 bg-obsidian/45 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Engineering Manifesto */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="font-mono text-xs tracking-[0.16em] text-copper uppercase">
                04 // INITIATE
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-silkscreen sm:text-4xl">
                Engineering Manifesto.
              </h2>

              <div className="mt-6 space-y-4 border-l-2 border-copper pl-5 text-sm leading-relaxed text-silkscreen/90 sm:text-base">
                <p>
                  General-purpose cloud silicon was never engineered for the thermal,
                  power, and deterministic latency physics of the physical edge.
                </p>
                <p>
                  At Nodus Labs, we collapse the boundary between trained neural
                  weights and physical silicon gates—owning every layer from
                  matte-black HDI boards to hardwired ASICs.
                </p>
                <p className="text-ash">
                  Zero external VRAM tax, zero cloud dependency, and zero abstractions
                  between mathematics and copper.
                </p>
              </div>
            </div>

            {/* Direct Engineering Telemetry Metadata */}
            <div className="mt-8 border border-hairline bg-carbon p-4 font-mono text-[11px]">
              <div className="flex items-center justify-between border-b border-hairline pb-2.5 text-ash">
                <span>DIRECT ENGAGEMENT CHANNELS</span>
                <span className="text-litho">NDA READY</span>
              </div>
              <dl className="mt-3 space-y-2">
                <div className="flex justify-between gap-4">
                  <dt className="text-ash">SILICON EVAL</dt>
                  <dd className="text-silkscreen">KLAST-E1 FPGA KIT</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-ash">TURNKEY HARDWARE</dt>
                  <dd className="text-silkscreen">PCB / SOM / EMBEDDED</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-ash">RESPONSE SLA</dt>
                  <dd className="text-copper">&lt; 24H ENGINEERING REVIEW</dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Right Column: B2B / Engineering Partner Form */}
          <div className="relative border border-hairline bg-carbon lg:col-span-7">
            <CornerMarkers />

            <div className="flex items-center justify-between border-b border-hairline bg-obsidian/80 px-5 py-3">
              <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-silkscreen">
                PARTNER INQUIRY // TECHNICAL BRIEF
              </span>
              <span className="font-mono text-[10px] tracking-[0.1em] text-ash">
                PROTOCOL: DIRECT_B2B
              </span>
            </div>

            {submitted ? (
              <div className="p-5 sm:p-7">
                <div className="border border-litho/40 bg-obsidian p-5 font-mono text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
                    <span className="font-semibold text-litho">
                      ● TX_OK // BRIEF LOGGED FOR ENGINEERING REVIEW
                    </span>
                    <span className="text-ash">{submitted.dispatchId}</span>
                  </div>

                  <div className="mt-4 space-y-2 text-[11px] leading-relaxed">
                    <div>
                      <span className="text-ash">TIMESTAMP : </span>
                      <span className="text-silkscreen">{submitted.timestamp}</span>
                    </div>
                    <div>
                      <span className="text-ash">CONTACT   : </span>
                      <span className="text-silkscreen">
                        {submitted.name} ({submitted.organization})
                      </span>
                    </div>
                    <div>
                      <span className="text-ash">TRACK     : </span>
                      <span className="text-copper">{submitted.track}</span>
                    </div>
                    <div className="pt-2 border-t border-hairline">
                      <span className="block text-ash">PAYLOAD   :</span>
                      <p className="mt-1 whitespace-pre-wrap text-silkscreen/90">
                        {submitted.message}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4">
                    <span className="text-[10px] text-ash">
                      NEXT STEP: PRINCIPAL ENGINEER ASSIGNMENT
                    </span>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="border border-hairline bg-carbon px-3.5 py-2 text-[11px] tracking-[0.1em] text-silkscreen transition-colors hover:border-copper hover:text-copper"
                    >
                      TRANSMIT NEW BRIEF
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5 p-5 sm:p-7">
                {/* Name & Organization */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="partner-name"
                      className="block font-mono text-[10px] tracking-[0.14em] text-ash uppercase"
                    >
                      NAME <span className="text-copper">*</span>
                    </label>
                    <input
                      id="partner-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Dr. Elena Vance"
                      aria-invalid={Boolean(errors.name)}
                      className="mt-1.5 w-full rounded-none border border-hairline bg-obsidian px-3.5 py-2.5 text-sm text-silkscreen placeholder:text-ash/45 focus:border-copper focus:outline-none"
                    />
                    {errors.name && (
                      <p
                        role="alert"
                        className="mt-1.5 font-mono text-[10px] text-thermal"
                      >
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="partner-org"
                      className="block font-mono text-[10px] tracking-[0.14em] text-ash uppercase"
                    >
                      ORGANIZATION <span className="text-copper">*</span>
                    </label>
                    <input
                      id="partner-org"
                      name="organization"
                      type="text"
                      autoComplete="organization"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="Aegis Robotics Corp."
                      aria-invalid={Boolean(errors.organization)}
                      className="mt-1.5 w-full rounded-none border border-hairline bg-obsidian px-3.5 py-2.5 text-sm text-silkscreen placeholder:text-ash/45 focus:border-copper focus:outline-none"
                    />
                    {errors.organization && (
                      <p
                        role="alert"
                        className="mt-1.5 font-mono text-[10px] text-thermal"
                      >
                        {errors.organization}
                      </p>
                    )}
                  </div>
                </div>

                {/* Track Selector */}
                <fieldset>
                  <legend className="font-mono text-[10px] tracking-[0.14em] text-ash uppercase">
                    ENGAGEMENT TRACK <span className="text-copper">*</span>
                  </legend>
                  <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {TRACKS.map((option) => {
                      const selected = track === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setTrack(option.id)}
                          aria-pressed={selected}
                          className={`border p-3 text-left transition-colors ${
                            selected
                              ? "border-copper bg-copper/10 text-silkscreen"
                              : "border-hairline bg-obsidian text-ash hover:border-ash/60 hover:text-silkscreen"
                          }`}
                        >
                          <div className="flex items-center justify-between font-mono text-[9px] tracking-[0.12em]">
                            <span className={selected ? "text-copper" : "text-ash/70"}>
                              {option.code}
                            </span>
                            {selected && (
                              <span className="inline-block h-1.5 w-1.5 bg-copper" />
                            )}
                          </div>
                          <div className="mt-1.5 font-mono text-[11px] font-semibold text-silkscreen">
                            {option.id}
                          </div>
                          <div className="mt-1 text-[11px] leading-snug text-ash">
                            {option.desc}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Message */}
                <div>
                  <label
                    htmlFor="partner-message"
                    className="block font-mono text-[10px] tracking-[0.14em] text-ash uppercase"
                  >
                    TECHNICAL SCOPE / MESSAGE <span className="text-copper">*</span>
                  </label>
                  <textarea
                    id="partner-message"
                    name="message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Specify model topology, latency budget, power envelope, or target PCB/SOM milestones..."
                    aria-invalid={Boolean(errors.message)}
                    className="mt-1.5 w-full rounded-none border border-hairline bg-obsidian px-3.5 py-2.5 text-sm leading-relaxed text-silkscreen placeholder:text-ash/45 focus:border-copper focus:outline-none"
                  />
                  {errors.message && (
                    <p
                      role="alert"
                      className="mt-1.5 font-mono text-[10px] text-thermal"
                    >
                      {errors.message}
                    </p>
                  )}
                </div>

                {/* Submit Row */}
                <div className="flex flex-col justify-between gap-3 border-t border-hairline pt-4 sm:flex-row sm:items-center">
                  <span className="font-mono text-[10px] tracking-[0.08em] text-ash">
                    NO SALES PIPELINE. ROUTED DIRECTLY TO HARDWARE LEADERSHIP.
                  </span>
                  <button
                    type="submit"
                    className="border border-copper bg-copper px-5 py-3 font-mono text-xs font-semibold tracking-[0.12em] text-white transition-all hover:brightness-110"
                  >
                    TRANSMIT BRIEF -&gt;
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
