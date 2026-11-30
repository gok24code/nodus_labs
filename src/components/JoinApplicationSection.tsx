"use client";

import React, { useRef, useState } from "react";
import {
  COLLABORATION_TYPES,
  OPEN_ROLES,
  type CollaborationType,
} from "@/lib/careers";

interface ApplicationReceipt {
  applicationId: string;
  timestamp: string;
  name: string;
  role: string;
  collaborationType: string;
  email: string;
  phone?: string;
  profileUrl?: string;
  note: string;
}

export function JoinApplicationSection() {
  const [selectedRole, setSelectedRole] = useState<string>(OPEN_ROLES[0].title);
  const [collaborationType, setCollaborationType] = useState<CollaborationType>(
    COLLABORATION_TYPES[0]
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [profileUrl, setProfileUrl] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [receipt, setReceipt] = useState<ApplicationReceipt | null>(null);

  const formRef = useRef<HTMLDivElement | null>(null);

  const handleChooseRole = (roleTitle: string) => {
    setSelectedRole(roleTitle);
    setReceipt(null);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: Record<string, string> = {};
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    const cleanProfile = profileUrl.trim();
    const cleanNote = note.trim();

    if (cleanName.length < 2) {
      nextErrors.name = "Please enter your name (at least 2 characters).";
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (cleanPhone) {
      const digits = cleanPhone.replace(/\D/g, "");
      if (digits.length < 7 || digits.length > 16) {
        nextErrors.phone =
          "Please enter a valid phone or WhatsApp number (include country code).";
      }
    }
    if (cleanNote.length < 20) {
      nextErrors.note =
        "Share a brief note on what you have built or want to collaborate on (min 20 chars).";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          role: selectedRole,
          collaborationType,
          email: cleanEmail,
          phone: cleanPhone || undefined,
          profileUrl: cleanProfile || undefined,
          note: cleanNote,
        }),
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        setErrors(
          payload.errors ?? {
            form: payload.error ?? "Unable to submit right now. Please try again.",
          }
        );
        return;
      }

      setReceipt(payload as ApplicationReceipt);
    } catch {
      setErrors({
        form: "Network error while sending your application. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setReceipt(null);
    setName("");
    setEmail("");
    setPhone("");
    setProfileUrl("");
    setNote("");
    setErrors({});
  };

  return (
    <>
      {/* OPEN ROLES & COLLABORATION AREAS */}
      <section className="border-t border-hairline py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-xs tracking-[0.08em] text-ash uppercase">
                Open Tracks
              </p>
              <h2 className="mt-3 font-display text-[28px] font-semibold tracking-[-0.03em] text-silkscreen sm:text-[36px]">
                Roles and research collaborations.
              </h2>
            </div>
            <p className="max-w-sm text-sm text-ash">
              Select a track below to pre-fill the application form, or submit an
              open note if your work spans multiple layers.
            </p>
          </div>

          <div className="mt-10 divide-y divide-hairline border-y border-hairline sm:mt-12">
            {OPEN_ROLES.map((role) => {
              const isSelected = selectedRole === role.title;
              return (
                <div
                  key={role.id}
                  className="grid grid-cols-1 gap-6 py-8 lg:grid-cols-12 lg:items-start"
                >
                  <div className="lg:col-span-5">
                    <div className="flex items-center gap-3 font-mono text-xs text-ash">
                      <span>{role.index}</span>
                      <span>/</span>
                      <span>{role.area}</span>
                    </div>
                    <h3 className="mt-2.5 font-display text-xl font-semibold tracking-[-0.02em] text-silkscreen">
                      {role.title}
                    </h3>
                    <p className="mt-1.5 text-xs font-medium text-copper">
                      {role.engagement}
                    </p>
                  </div>

                  <div className="lg:col-span-5">
                    <p className="text-sm leading-relaxed text-ash">
                      {role.summary}
                    </p>
                    <ul className="mt-3.5 space-y-1.5 text-xs text-silkscreen/90">
                      {role.focus.map((point) => (
                        <li key={point} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-ash" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex lg:col-span-2 lg:justify-end">
                    <button
                      type="button"
                      onClick={() => handleChooseRole(role.title)}
                      className={`rounded-full border px-4 py-2 text-xs font-medium transition-colors ${
                        isSelected
                          ? "border-copper bg-copper text-white"
                          : "border-hairline bg-carbon text-silkscreen hover:border-copper/60 hover:text-copper"
                      }`}
                    >
                      {isSelected ? "Selected ↓" : "Apply →"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* DIRECT BUILDER APPLICATION FORM */}
      <section
        id="apply"
        ref={formRef}
        className="scroll-mt-24 border-t border-hairline bg-subtle/45 py-16 sm:py-24 lg:py-28"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
            {/* Left Intro */}
            <div className="lg:col-span-5">
              <p className="font-mono text-xs tracking-[0.08em] text-ash uppercase">
                Apply or Collaborate
              </p>
              <h2 className="mt-3 font-display text-[28px] font-semibold leading-[1.12] tracking-[-0.03em] text-silkscreen sm:text-[36px]">
                Show us what you have built.
              </h2>
              <p className="mt-4 text-sm leading-[1.65] text-ash sm:text-base">
                We care much more about real hardware, RTL, firmware, PCBs, or
                papers you have shipped than polished resumes. Send a link and a
                short note directly to the founders.
              </p>

              <dl className="mt-8 divide-y divide-hairline border-y border-hairline text-sm sm:mt-9">
                <div className="flex items-center justify-between gap-3 py-3.5">
                  <dt className="text-ash">Review process</dt>
                  <dd className="text-right font-medium text-silkscreen">Direct founder review</dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-3.5">
                  <dt className="text-ash">Collaboration style</dt>
                  <dd className="text-right font-medium text-silkscreen">Remote / Hybrid lab</dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-3.5">
                  <dt className="text-ash">Response time</dt>
                  <dd className="text-right font-medium text-silkscreen">Under 48 hours</dd>
                </div>
              </dl>
            </div>

            {/* Right Form Card */}
            <div className="soft-card rounded-2xl p-5 sm:p-8 lg:col-span-7">
              <div className="mb-6 border-b border-hairline pb-4">
                <h3 className="font-display text-lg font-semibold tracking-[-0.015em] text-silkscreen">
                  Submit an application
                </h3>
              </div>

              {receipt ? (
                <div className="rounded-xl border border-hairline bg-subtle/60 p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-4">
                    <span className="text-sm font-semibold text-litho">
                      Application received
                    </span>
                    <span className="font-mono text-xs text-ash">
                      {receipt.applicationId}
                    </span>
                  </div>

                  <dl className="mt-4 space-y-2.5 text-sm">
                    <div className="flex flex-wrap justify-between gap-2">
                      <dt className="text-ash">Applicant</dt>
                      <dd className="font-medium text-silkscreen">{receipt.name}</dd>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2">
                      <dt className="text-ash">Track</dt>
                      <dd className="font-medium text-silkscreen">{receipt.role}</dd>
                    </div>
                    <div className="flex flex-wrap justify-between gap-2">
                      <dt className="text-ash">Engagement</dt>
                      <dd className="font-medium text-silkscreen">
                        {receipt.collaborationType}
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
                    <div className="flex flex-wrap justify-between gap-2">
                      <dt className="text-ash">Email</dt>
                      <dd className="font-medium text-silkscreen">{receipt.email}</dd>
                    </div>
                  </dl>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4">
                    <span className="text-xs text-ash">
                      Thanks for reaching out. We will follow up directly.
                    </span>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="rounded-full border border-hairline bg-carbon px-4 py-2 text-xs font-medium text-silkscreen transition-colors hover:border-copper hover:text-copper"
                    >
                      Submit another note
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {errors.form && (
                    <div
                      role="alert"
                      className="rounded-lg border border-thermal/30 bg-thermal/10 px-4 py-3 text-sm text-thermal"
                    >
                      {errors.form}
                    </div>
                  )}

                  {/* Name & Role */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="join-name"
                        className="block text-xs font-medium text-silkscreen"
                      >
                        Full name <span className="text-copper">*</span>
                      </label>
                      <input
                        id="join-name"
                        name="name"
                        type="text"
                        required
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Deniz Kaya"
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
                        htmlFor="join-role"
                        className="block text-xs font-medium text-silkscreen"
                      >
                        Role / Track <span className="text-copper">*</span>
                      </label>
                      <select
                        id="join-role"
                        name="role"
                        value={selectedRole}
                        onChange={(e) => setSelectedRole(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-hairline bg-obsidian px-3.5 py-2.5 text-base text-silkscreen transition-colors focus:border-copper focus:outline-none sm:text-sm"
                      >
                        {OPEN_ROLES.map((role) => (
                          <option key={role.id} value={role.title}>
                            {role.title}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Collaboration Type */}
                  <fieldset>
                    <legend className="text-xs font-medium text-silkscreen">
                      How would you like to work together?{" "}
                      <span className="text-copper">*</span>
                    </legend>
                    <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      {COLLABORATION_TYPES.map((type) => {
                        const selected = collaborationType === type;
                        return (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setCollaborationType(type)}
                            aria-pressed={selected}
                            className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                              selected
                                ? "border-copper bg-copper/6 text-silkscreen"
                                : "border-hairline bg-obsidian text-ash hover:border-ash/40 hover:text-silkscreen"
                            }`}
                          >
                            {type}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  {/* Email & Phone / WhatsApp (Fast Response) */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="join-email"
                        className="block text-xs font-medium text-silkscreen"
                      >
                        Email <span className="text-copper">*</span>
                      </label>
                      <input
                        id="join-email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="deniz@domain.com"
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
                          htmlFor="join-phone"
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
                        id="join-phone"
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
                          Add your WhatsApp number for faster direct feedback.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* GitHub / LinkedIn / Portfolio */}
                  <div>
                    <label
                      htmlFor="join-profile"
                      className="block text-xs font-medium text-silkscreen"
                    >
                      GitHub, LinkedIn, or portfolio{" "}
                      <span className="font-normal text-ash">(optional)</span>
                    </label>
                    <input
                      id="join-profile"
                      name="profileUrl"
                      type="url"
                      value={profileUrl}
                      onChange={(e) => setProfileUrl(e.target.value)}
                      placeholder="https://github.com/username"
                      aria-invalid={Boolean(errors.profileUrl)}
                      className="mt-1.5 w-full rounded-lg border border-hairline bg-obsidian px-3.5 py-2.5 text-base text-silkscreen placeholder:text-ash/55 transition-colors focus:border-copper focus:outline-none sm:text-sm"
                    />
                    {errors.profileUrl && (
                      <p role="alert" className="mt-1.5 text-xs text-thermal">
                        {errors.profileUrl}
                      </p>
                    )}
                  </div>

                  {/* What have you built? */}
                  <div>
                    <label
                      htmlFor="join-note"
                      className="block text-xs font-medium text-silkscreen"
                    >
                      What have you built, or how would you like to contribute?{" "}
                      <span className="text-copper">*</span>
                    </label>
                    <textarea
                      id="join-note"
                      name="note"
                      required
                      rows={4}
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Share a concrete project (FPGA/ASIC design, PCB layout, compiler pass, embedded firmware, or ML paper)..."
                      aria-invalid={Boolean(errors.note)}
                      className="mt-1.5 w-full rounded-lg border border-hairline bg-obsidian px-3.5 py-2.5 text-base leading-relaxed text-silkscreen placeholder:text-ash/55 transition-colors focus:border-copper focus:outline-none sm:text-sm"
                    />
                    {errors.note && (
                      <p role="alert" className="mt-1.5 text-xs text-thermal">
                        {errors.note}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col justify-between gap-3 pt-1 sm:flex-row sm:items-center">
                    <span className="text-xs text-ash">
                      Read directly by Nodus Labs founders. No automated screening.
                    </span>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full rounded-full bg-copper px-6 py-3 text-sm font-medium text-white transition-all hover:brightness-110 disabled:opacity-60 sm:w-auto sm:py-2.5"
                    >
                      {submitting ? "Sending..." : "Send application"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
