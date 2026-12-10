"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { InquiryReceipt, InquiryTrack } from "@/lib/webhooks";
import { useLanguage } from "./LanguageProvider";

interface PartnerSectionProps {
  variant?: "executive" | "technical";
  id?: string;
}

export function PartnerSection({
  variant = "executive",
  id = "contact",
}: PartnerSectionProps) {
  const { t } = useLanguage();
  const p = t.partner;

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
      nextErrors.name = p.validation.name;
    }
    if (cleanOrg.length < 2) {
      nextErrors.organization = p.validation.org;
    }
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      nextErrors.email = p.validation.email;
    }
    if (cleanPhone) {
      const digits = cleanPhone.replace(/\D/g, "");
      if (digits.length < 7 || digits.length > 16) {
        nextErrors.phone = p.validation.phone;
      }
    }
    if (cleanMsg.length < 12) {
      nextErrors.message = p.validation.message;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    const nativeEvent = event.nativeEvent as SubmitEvent & {
      agentInvoked?: boolean;
    };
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
            form: payload.error ?? p.validation.generic,
          }
        );
        return;
      }

      setReceipt(payload as InquiryReceipt);
    } catch {
      setErrors({
        form: p.validation.network,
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

  const webMcpFormAttrs = {
    toolname: "submit_nodus_partner_inquiry",
    tooldescription:
      "Send a partnership, investment, or research collaboration inquiry directly to Nodus Labs leadership.",
  } as Record<string, string>;

  return (
    <section
      id={id}
      className="scroll-mt-20 border-t border-hairline py-16 sm:py-24 lg:py-32"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          {/* Left Column */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <p className="font-mono text-xs tracking-[0.08em] text-ash uppercase">
                {p.eyebrow}
              </p>
              <h2 className="mt-3 font-display text-[28px] font-semibold leading-[1.12] tracking-[-0.03em] text-silkscreen sm:mt-4 sm:text-[38px]">
                {p.title}
              </h2>
              <p className="mt-4 text-sm leading-[1.65] text-ash sm:text-base">
                {p.description}
              </p>

              <dl className="mt-8 divide-y divide-hairline border-y border-hairline text-sm sm:mt-10">
                {p.rows.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-3 py-3.5"
                  >
                    <dt className="text-ash">{row.label}</dt>
                    <dd className="text-right font-mono text-xs font-medium text-silkscreen">
                      {row.value}
                    </dd>
                  </div>
                ))}
                <div className="flex items-center justify-between gap-3 py-3.5">
                  <dt className="text-ash">{t.academicSupport.badge}</dt>
                  <dd className="text-right font-mono text-xs font-medium text-copper">
                    {t.academicSupport.shortInstitution}
                  </dd>
                </div>
              </dl>
            </div>

            {isExecutive && (
              <div className="mt-8 space-y-2 text-sm text-ash">
                <div>
                  {p.exploreCompilerText}{" "}
                  <Link
                    href="/compiler"
                    className="font-medium text-copper transition-opacity hover:opacity-80"
                  >
                    {p.exploreCompilerLink}
                  </Link>
                </div>
                <div>
                  {p.wantBuildText}{" "}
                  <Link
                    href="/join"
                    className="font-medium text-silkscreen underline decoration-hairline underline-offset-4 transition-colors hover:text-copper"
                  >
                    {p.wantBuildLink}
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Inquiry Panel */}
          <div className="soft-card rounded-2xl p-5 sm:p-8 lg:col-span-7">
            <div className="mb-6 border-b border-hairline pb-4">
              <h3 className="font-display text-lg font-semibold tracking-[-0.015em] text-silkscreen">
                {p.formTitle}
              </h3>
            </div>

            {receipt ? (
              <div className="rounded-xl border border-hairline bg-subtle/60 p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-4">
                  <span className="text-sm font-semibold text-litho">
                    {p.receiptTitle}
                  </span>
                  <span className="font-mono text-xs text-ash">
                    {receipt.dispatchId}
                  </span>
                </div>

                <dl className="mt-4 space-y-2.5 text-sm">
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-ash">{p.receiptContact}</dt>
                    <dd className="font-medium text-silkscreen">
                      {receipt.name} ({receipt.organization})
                    </dd>
                  </div>
                  {receipt.phone && (
                    <div className="flex flex-wrap justify-between gap-2">
                      <dt className="text-ash">{p.phoneLabel}</dt>
                      <dd className="font-mono text-xs font-medium text-litho">
                        {receipt.phone} ({p.fastResponseTag})
                      </dd>
                    </div>
                  )}
                  {receipt.email && (
                    <div className="flex flex-wrap justify-between gap-2">
                      <dt className="text-ash">{p.emailLabel}</dt>
                      <dd className="font-medium text-silkscreen">
                        {receipt.email}
                      </dd>
                    </div>
                  )}
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-ash">{p.receiptTopic}</dt>
                    <dd className="font-medium text-silkscreen">
                      {p.tracks.find((item) => item.id === receipt.track)
                        ?.label ?? receipt.track}
                    </dd>
                  </div>
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-ash">{p.receiptStatus}</dt>
                    <dd className="font-medium text-litho">
                      {p.receiptStatusValue}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 border-t border-hairline pt-4">
                  <p className="text-xs font-medium text-ash">
                    {p.receiptMessage}
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-silkscreen">
                    {receipt.message}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4">
                  <span className="text-xs text-ash">{p.receiptFooter}</span>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-full border border-hairline bg-carbon px-4 py-2 text-xs font-medium text-silkscreen transition-colors hover:border-copper hover:text-copper"
                  >
                    {p.sendAnother}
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
                      {p.nameLabel} <span className="text-copper">*</span>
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
                      {p.orgLabel} <span className="text-copper">*</span>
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
                      {p.emailLabel}{" "}
                      <span className="font-normal text-ash">
                        {p.optionalTag}
                      </span>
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
                        {p.phoneLabel}{" "}
                        <span className="font-normal text-ash">
                          {p.optionalTag}
                        </span>
                      </label>
                      <span className="rounded-full bg-litho/12 px-2 py-0.5 text-[10px] font-medium text-litho">
                        {p.fastResponseTag}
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
                      className="mt-1.5 w-full rounded-lg border border-hairline bg-obsidian px-3.5 py-2.5 text-base text-silkscreen placeholder:text-ash/55 transition-colors focus:border-copper focus:outline-none sm:text-sm"
                    />
                    {errors.phone ? (
                      <p role="alert" className="mt-1.5 text-xs text-thermal">
                        {errors.phone}
                      </p>
                    ) : (
                      <p className="mt-1.5 text-[11px] text-ash">
                        {p.phoneHint}
                      </p>
                    )}
                  </div>
                </div>

                <fieldset>
                  <legend className="text-xs font-medium text-silkscreen">
                    {p.topicLabel} <span className="text-copper">*</span>
                  </legend>
                  <input type="hidden" name="track" value={track} />
                  <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {p.tracks.map((option) => {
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
                    {p.messageLabel} <span className="text-copper">*</span>
                  </label>
                  <textarea
                    id={`${id}-message`}
                    name="message"
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={p.messagePlaceholder}
                    aria-invalid={Boolean(errors.message)}
                    className="mt-1.5 w-full rounded-lg border border-hairline bg-obsidian px-3.5 py-2.5 text-base leading-relaxed text-silkscreen placeholder:text-ash/55 transition-colors focus:border-copper focus:outline-none sm:text-sm"
                  />
                  {errors.message && (
                    <p role="alert" className="mt-1.5 text-xs text-thermal">
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-col justify-between gap-3 pt-1 sm:flex-row sm:items-center">
                  <span className="text-xs text-ash">{p.footerNote}</span>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-full bg-copper px-6 py-3 text-sm font-medium text-white transition-all hover:brightness-110 disabled:opacity-60 sm:w-auto sm:py-2.5"
                  >
                    {submitting ? p.submittingButton : p.submitButton}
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
