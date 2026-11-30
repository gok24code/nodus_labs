"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { InquiryReceipt, InquiryTrack } from "@/lib/webhooks";

const TRACKS: { id: InquiryTrack; label: string; desc: string }[] = [
  {
    id: "BSL-01 Early Access",
    label: "BSL-01 Early Access",
    desc: "FPGA evaluation kit and model compilation",
  },
  {
    id: "Investment & Strategic",
    label: "Investment & Strategic",
    desc: "Institutional investors and foundry partners",
  },
  {
    id: "Custom Hardware & PCB",
    label: "Custom Hardware & PCB",
    desc: "Boards, SoMs, firmware, and sealed edge units",
  },
];

interface PartnerSectionProps {
  variant?: "executive" | "technical";
  id?: string;
}

export function PartnerSection({
  variant = "executive",
  id = "contact",
}: PartnerSectionProps) {
  const [name, setName] = useState("");
  const [organization, setOrganization] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [track, setTrack] = useState<InquiryTrack>("BSL-01 Early Access");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<{
    name?: string;
    organization?: string;
    email?: string;
    phone?: string;
    message?: string;
    form?: string;
  }>({});
  const [receipt, setReceipt] = useState<InquiryReceipt | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: typeof errors = {};
    const cleanName = name.trim();
    const cleanOrg = organization.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    const cleanMsg = message.trim();

    if (cleanName.length < 2) {
      nextErrors.name = "Please enter your name (at least 2 characters).";
    }
    if (cleanOrg.length < 2) {
      nextErrors.organization = "Please enter your company, lab, or fund name.";
    }
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      nextErrors.email = "Please enter a valid work email address.";
    }
    if (cleanPhone) {
      const digits = cleanPhone.replace(/\D/g, "");
      if (digits.length < 7 || digits.length > 16) {
        nextErrors.phone =
          "Please enter a valid phone or WhatsApp number (include country code).";
      }
    }
    if (cleanMsg.length < 12) {
      nextErrors.message =
        "Please include a short summary of your project or inquiry (min 12 chars).";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    const nativeEvent = event.nativeEvent as SubmitEvent & { agentInvoked?: boolean };
    const source = nativeEvent?.agentInvoked ? "webmcp" : "web_form";

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          organization: cleanOrg,
          email: cleanEmail || undefined,
          phone: cleanPhone || undefined,
          track,
          message: cleanMsg,
          source,
        }),
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        setErrors(
          payload.errors ?? {
            form: payload.error ?? "Unable to send your inquiry right now. Please try again.",
          }
        );
        return;
      }

      setReceipt(payload as InquiryReceipt);
    } catch {
      setErrors({
        form: "Network error while sending your inquiry. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setReceipt(null);
    setName("");
    setOrganization("");
    setEmail("");
    setPhone("");
    setMessage("");
    setErrors({});
  };

  const isExecutive = variant === "executive";

  // Silent declarative WebMCP attributes for browser AI agents
  const webMcpFormAttrs = {
    toolname: "submit_nodus_partner_inquiry",
    tooldescription:
      "Send a partnership, investment, or BSL-01 early access inquiry directly to Nodus Labs leadership.",
  } as Record<string, string>;

  return (
    <section
      id={id}
      className="scroll-mt-20 border-t border-hairline py-16 sm:py-24 lg:py-32"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          {/* Left Column: Direct, Grounded Founder Copy */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="font-mono text-xs tracking-[0.08em] text-ash uppercase">
                {isExecutive ? "Contact" : "04 / Engineering Brief"}
              </p>
              <h2 className="mt-3 font-display text-[28px] font-semibold leading-[1.12] tracking-[-0.03em] text-silkscreen sm:mt-4 sm:text-[38px]">
                {isExecutive
                  ? "Talk directly with our engineering team."
                  : "Start a technical review."}
              </h2>
              <p className="mt-4 text-sm leading-[1.65] text-ash sm:text-base">
                {isExecutive
                  ? "If you are evaluating Basaltium (BSL-01) for a product, exploring an investment, or commissioning custom edge hardware, your note goes straight to our founders and lead engineers."
                  : "Share your target model topology, latency budget, or PCB and SoM requirements. Every brief is reviewed directly by our hardware leads."}
              </p>

              <dl className="mt-8 divide-y divide-hairline border-y border-hairline text-sm sm:mt-10">
                <div className="flex items-center justify-between gap-3 py-3.5">
                  <dt className="text-ash">Silicon evaluation</dt>
                  <dd className="text-right font-mono text-xs font-medium text-silkscreen">
                    BSL-01 FPGA Kit
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-3.5">
                  <dt className="text-ash">Hardware services</dt>
                  <dd className="text-right font-medium text-silkscreen">
                    PCB, SoM, Firmware
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-3.5">
                  <dt className="text-ash">Typical response</dt>
                  <dd className="text-right font-medium text-silkscreen">Under 24 hours</dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-3.5">
                  <dt className="text-ash">Confidentiality</dt>
                  <dd className="text-right font-medium text-silkscreen">Mutual NDA ready</dd>
                </div>
              </dl>
            </div>

            {isExecutive && (
              <div className="mt-8 space-y-2 text-sm text-ash">
                <div>
                  Need electrical parameters or pinouts first?{" "}
                  <Link
                    href="/technical"
                    className="font-medium text-copper transition-opacity hover:opacity-80"
                  >
                    Open technical details →
                  </Link>
                </div>
                <div>
                  Want to build BSL-01 with us?{" "}
                  <Link
                    href="/join"
                    className="font-medium text-silkscreen underline decoration-hairline underline-offset-4 transition-colors hover:text-copper"
                  >
                    Join or collaborate →
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Restrained Hairline Inquiry Panel */}
          <div className="soft-card rounded-2xl p-5 sm:p-8 lg:col-span-7">
            <div className="mb-6 border-b border-hairline pb-4">
              <h3 className="font-display text-lg font-semibold tracking-[-0.015em] text-silkscreen">
                Send an inquiry
              </h3>
            </div>

            {receipt ? (
              <div className="rounded-xl border border-hairline bg-subtle/60 p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-4">
                  <span className="text-sm font-semibold text-litho">
                    Inquiry received
                  </span>
                  <span className="font-mono text-xs text-ash">{receipt.dispatchId}</span>
                </div>

                <dl className="mt-4 space-y-2.5 text-sm">
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-ash">Contact</dt>
                    <dd className="font-medium text-silkscreen">
                      {receipt.name} ({receipt.organization})
                    </dd>
                  </div>
                  {receipt.phone && (
                    <div className="flex flex-wrap justify-between gap-2">
                      <dt className="text-ash">Phone / WhatsApp</dt>
                      <dd className="font-mono text-xs font-medium text-litho">
                        {receipt.phone} (Fast response)
                      </dd>
                    </div>
                  )}
                  {receipt.email && (
                    <div className="flex flex-wrap justify-between gap-2">
                      <dt className="text-ash">Email</dt>
                      <dd className="font-medium text-silkscreen">{receipt.email}</dd>
                    </div>
                  )}
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-ash">Topic</dt>
                    <dd className="font-medium text-silkscreen">{receipt.track}</dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-ash">Status</dt>
                    <dd className="font-medium text-litho">
                      Queued for engineering review
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 border-t border-hairline pt-4">
                  <p className="text-xs font-medium text-ash">Message</p>
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-silkscreen">
                    {receipt.message}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4">
                  <span className="text-xs text-ash">
                    We will reply directly within 24 hours.
                  </span>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-full border border-hairline bg-carbon px-4 py-2 text-xs font-medium text-silkscreen transition-colors hover:border-copper hover:text-copper"
                  >
                    Send another message
                  </button>
                </div>
              </div>
            ) : (
              <form
                action="/api/inquiries"
                method="post"
                onSubmit={handleSubmit}
                noValidate
                className="space-y-5"
                {...webMcpFormAttrs}
              >
                {errors.form && (
                  <div
                    role="alert"
                    className="rounded-lg border border-thermal/30 bg-thermal/10 px-4 py-3 text-sm text-thermal"
                  >
                    {errors.form}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor={`${id}-name`}
                      className="block text-xs font-medium text-silkscreen"
                    >
                      Name <span className="text-copper">*</span>
                    </label>
                    <input
                      id={`${id}-name`}
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Morgan"
                      aria-invalid={Boolean(errors.name)}
                      {...({ "tool-param-description": "Full name of the person reaching out" } as Record<string, string>)}
                      className="mt-1.5 w-full rounded-lg border border-hairline bg-obsidian px-3.5 py-2.5 text-base text-silkscreen placeholder:text-ash/55 transition-colors focus:border-copper focus:outline-none sm:text-sm"
                    />
                    {errors.name && (
                      <p role="alert" className="mt-1.5 text-xs text-thermal">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor={`${id}-org`}
                      className="block text-xs font-medium text-silkscreen"
                    >
                      Organization <span className="text-copper">*</span>
                    </label>
                    <input
                      id={`${id}-org`}
                      name="organization"
                      type="text"
                      required
                      autoComplete="organization"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="Horizon Robotics"
                      aria-invalid={Boolean(errors.organization)}
                      {...({ "tool-param-description": "Company, research lab, or investment fund name" } as Record<string, string>)}
                      className="mt-1.5 w-full rounded-lg border border-hairline bg-obsidian px-3.5 py-2.5 text-base text-silkscreen placeholder:text-ash/55 transition-colors focus:border-copper focus:outline-none sm:text-sm"
                    />
                    {errors.organization && (
                      <p role="alert" className="mt-1.5 text-xs text-thermal">
                        {errors.organization}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor={`${id}-email`}
                      className="block text-xs font-medium text-silkscreen"
                    >
                      Work email <span className="font-normal text-ash">(optional)</span>
                    </label>
                    <input
                      id={`${id}-email`}
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex@horizonrobotics.com"
                      aria-invalid={Boolean(errors.email)}
                      {...({ "tool-param-description": "Optional work email address for follow-up" } as Record<string, string>)}
                      className="mt-1.5 w-full rounded-lg border border-hairline bg-obsidian px-3.5 py-2.5 text-base text-silkscreen placeholder:text-ash/55 transition-colors focus:border-copper focus:outline-none sm:text-sm"
                    />
                    {errors.email && (
                      <p role="alert" className="mt-1.5 text-xs text-thermal">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <label
                        htmlFor={`${id}-phone`}
                        className="block text-xs font-medium text-silkscreen"
                      >
                        Phone / WhatsApp{" "}
                        <span className="font-normal text-ash">(optional)</span>
                      </label>
                      <span className="rounded-full bg-litho/12 px-2 py-0.5 text-[10px] font-medium text-litho">
                        Fast response
                      </span>
                    </div>
                    <input
                      id={`${id}-phone`}
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+90 5XX XXX XX XX"
                      aria-invalid={Boolean(errors.phone)}
                      {...({ "tool-param-description": "Optional phone or WhatsApp number for faster direct feedback" } as Record<string, string>)}
                      className="mt-1.5 w-full rounded-lg border border-hairline bg-obsidian px-3.5 py-2.5 text-base text-silkscreen placeholder:text-ash/55 transition-colors focus:border-copper focus:outline-none sm:text-sm"
                    />
                    {errors.phone ? (
                      <p role="alert" className="mt-1.5 text-xs text-thermal">
                        {errors.phone}
                      </p>
                    ) : (
                      <p className="mt-1.5 text-[11px] text-ash">
                        Add your WhatsApp number for faster direct feedback.
                      </p>
                    )}
                  </div>
                </div>

                <fieldset>
                  <legend className="text-xs font-medium text-silkscreen">
                    Topic <span className="text-copper">*</span>
                  </legend>
                  <input type="hidden" name="track" value={track} />
                  <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {TRACKS.map((option) => {
                      const selected = track === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setTrack(option.id)}
                          aria-pressed={selected}
                          className={`rounded-xl border p-3.5 text-left transition-colors ${
                            selected
                              ? "border-copper bg-copper/6 text-silkscreen"
                              : "border-hairline bg-obsidian text-ash hover:border-ash/40 hover:text-silkscreen"
                          }`}
                        >
                          <div className="text-xs font-semibold text-silkscreen">
                            {option.label}
                          </div>
                          <p className="mt-1 text-xs leading-snug text-ash">
                            {option.desc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <div>
                  <label
                    htmlFor={`${id}-message`}
                    className="block text-xs font-medium text-silkscreen"
                  >
                    Project details <span className="text-copper">*</span>
                  </label>
                  <textarea
                    id={`${id}-message`}
                    name="message"
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your use case, target timeline, or questions about BSL-01..."
                    aria-invalid={Boolean(errors.message)}
                    {...({ "tool-param-description": "Details about the partnership, investment, or technical scope" } as Record<string, string>)}
                    className="mt-1.5 w-full rounded-lg border border-hairline bg-obsidian px-3.5 py-2.5 text-base leading-relaxed text-silkscreen placeholder:text-ash/55 transition-colors focus:border-copper focus:outline-none sm:text-sm"
                  />
                  {errors.message && (
                    <p role="alert" className="mt-1.5 text-xs text-thermal">
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-col justify-between gap-3 pt-1 sm:flex-row sm:items-center">
                  <span className="text-xs text-ash">
                    Sent directly to Nodus Labs founders and hardware leads.
                  </span>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-full bg-copper px-6 py-3 text-sm font-medium text-white transition-all hover:brightness-110 disabled:opacity-60 sm:w-auto sm:py-2.5"
                  >
                    {submitting ? "Sending..." : "Send inquiry"}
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
