"use client";

import React, { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

export function ContactForm() {
  const [name, setName] = useState("");
  const [phoneOrEmail, setPhoneOrEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSent(false);
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phoneOrEmail, message }),
      });
      const payload = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !payload.ok) {
        setError(payload.error ?? "Unable to send message right now.");
        return;
      }
      setSent(true);
      setName("");
      setPhoneOrEmail("");
      setMessage("");
    } catch {
      setError("Network error while sending your message.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-[#EDE5D8] bg-white p-6 sm:p-8 space-y-4"
    >
      <h2 className="font-serif-display text-3xl font-semibold text-[#4D3423]">
        Send us a quick note
      </h2>
      <p className="text-sm text-[#786557]">
        Catering inquiries, group orders, or feedback. We read every message.
      </p>

      <label className="block space-y-1.5 text-sm">
        <span className="font-medium text-[#4D3423]">Name *</span>
        <input
          type="text"
          required
          minLength={2}
          maxLength={120}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#4D3423] focus:border-[#5C1E2B] focus:outline-none"
        />
      </label>

      <label className="block space-y-1.5 text-sm">
        <span className="font-medium text-[#4D3423]">Phone / WhatsApp or Email *</span>
        <input
          type="text"
          required
          minLength={5}
          maxLength={160}
          value={phoneOrEmail}
          onChange={(e) => setPhoneOrEmail(e.target.value)}
          placeholder="How should we reach you back?"
          className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#4D3423] focus:border-[#5C1E2B] focus:outline-none"
        />
      </label>

      <label className="block space-y-1.5 text-sm">
        <span className="font-medium text-[#4D3423]">Message *</span>
        <textarea
          required
          rows={4}
          minLength={5}
          maxLength={2000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us what you need..."
          className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#4D3423] focus:border-[#5C1E2B] focus:outline-none"
        />
      </label>

      {error && (
        <p className="rounded-xl bg-[#FCE8EA] p-3 text-xs text-[#8E2430]">{error}</p>
      )}
      {sent && (
        <div className="flex items-center gap-2 rounded-xl bg-[#E9F3EC] p-3 text-xs text-[#235C36]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Thank you! Your message has been received.</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 rounded-full bg-[#5C1E2B] px-6 py-3 text-sm font-semibold text-white hover:bg-[#43131e] disabled:opacity-60 transition"
      >
        <Send className="h-4 w-4" />
        <span>{submitting ? "Sending..." : "Send Message"}</span>
      </button>
    </form>
  );
}
