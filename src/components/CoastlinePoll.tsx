"use client";

import React, { useState } from "react";
import { PollQuestion } from "@/lib/seed-data";

export function CoastlinePoll({ initialQuestions }: { initialQuestions: PollQuestion[] }) {
  const [questions, setQuestions] = useState<PollQuestion[]>(initialQuestions);
  const [voted, setVoted] = useState<Record<string, "a" | "b">>({});
  const [loadingKey, setLoadingKey] = useState<string | null>(null);

  async function castVote(questionKey: string, option: "a" | "b") {
    if (voted[questionKey] || loadingKey) return;
    setLoadingKey(questionKey);
    try {
      const res = await fetch("/api/poll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionKey, option }),
      });
      if (res.ok) {
        const data = (await res.json()) as { questions?: PollQuestion[] };
        if (data.questions) setQuestions(data.questions);
        setVoted((prev) => ({ ...prev, [questionKey]: option }));
      }
    } finally {
      setLoadingKey(null);
    }
  }

  return (
    <section className="rounded-3xl border border-[#DFD3C0] bg-white p-6 sm:p-8 space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C1E2B]">
          THE COASTLINE
        </p>
        <h2 className="mt-1 font-serif-display text-3xl font-semibold text-[#4D3423]">
          Let&apos;s settle this...
        </h2>
        <p className="font-serif-display text-base italic text-[#786557]">
          A few important questions while you wait.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {questions.map((q) => {
          const total = q.option_a_count + q.option_b_count;
          const pctA = total > 0 ? Math.round((q.option_a_count / total) * 100) : 50;
          const pctB = 100 - pctA;
          const choice = voted[q.question_key];

          return (
            <div
              key={q.question_key}
              className="rounded-2xl border border-[#EDE5D8] bg-[#FAF7F2] p-4 space-y-3"
            >
              <p className="text-sm font-semibold text-[#4D3423]">{q.prompt}</p>
              <div className="space-y-2">
                {(["a", "b"] as const).map((opt) => {
                  const label = opt === "a" ? q.option_a_label : q.option_b_label;
                  const pct = opt === "a" ? pctA : pctB;
                  const selected = choice === opt;

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={Boolean(choice) || loadingKey === q.question_key}
                      onClick={() => castVote(q.question_key, opt)}
                      className={`relative w-full overflow-hidden rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition ${
                        selected
                          ? "border-[#5C1E2B] bg-white text-[#5C1E2B]"
                          : "border-[#DFD3C0] bg-white text-[#4D3423] hover:border-[#5C1E2B]"
                      }`}
                    >
                      {choice && (
                        <span
                          className="absolute inset-y-0 left-0 bg-[#EDE5D8]/70 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      )}
                      <span className="relative z-10 flex items-center justify-between gap-2">
                        <span>{label}</span>
                        {choice && <span className="font-semibold">{pct}%</span>}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-center font-serif-display text-lg italic text-[#5C1E2B]">
        There are no wrong answers. (But we may have opinions.)
      </p>
    </section>
  );
}
