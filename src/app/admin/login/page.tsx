"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { CoastLogo } from "@/components/CoastLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Invalid credentials.");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="coast-container py-16">
      <div className="mx-auto max-w-md rounded-3xl border border-[#DFD3C0] bg-white p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <CoastLogo compact />
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5C1E2B]">
            Staff Portal
          </p>
          <h1 className="font-serif-display text-3xl font-semibold text-[#4D3423]">
            Sign in to COAST Admin
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block space-y-1.5 text-sm">
            <span className="font-medium text-[#4D3423]">Staff Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@coast.local"
              className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#4D3423] focus:border-[#5C1E2B] focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5 text-sm">
            <span className="font-medium text-[#4D3423]">Password</span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full rounded-xl border border-[#DFD3C0] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#4D3423] focus:border-[#5C1E2B] focus:outline-none"
            />
          </label>

          {error && (
            <p className="rounded-xl bg-[#FCE8EA] p-3 text-xs text-[#8E2430]">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#5C1E2B] px-6 py-3 text-sm font-semibold text-white hover:bg-[#43131e] disabled:opacity-60 transition"
          >
            <Lock className="h-4 w-4" />
            <span>{loading ? "Signing in..." : "Sign In"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
