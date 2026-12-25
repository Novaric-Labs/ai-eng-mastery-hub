"use client";

import { useState } from "react";
import Link from "next/link";

// One real question from the free LLM Fundamentals module, answerable on the
// homepage. Copied from QUIZ.llm in content/content.json; keep the two in sync.
const Q = {
  q: "A chatbot's monthly bill doubled while traffic stayed flat. Two weeks ago the team shipped “more detailed answers.” Which lever do you investigate first?",
  o: [
    "Input token growth as longer conversation histories accumulate and re-send on every turn",
    "A prompt cache hit-rate regression triggered by the new prompt invalidating the cached prefix",
    "Output tokens per response: detail means longer completions at 3–5× input price",
    "A quiet provider price increase on the model tier you're running, applied without notice",
  ],
  a: 2,
  exp: "All four can move a bill, but the timing points at the change. More detail means longer outputs, and output is both the priciest kind of token and what drives latency. History growth (A) and a cache regression (B) are real and worth checking second, but they don't double a bill in two weeks the way doubled completion length does.",
};

export default function TryQuestion() {
  const [sel, setSel] = useState<number | null>(null);
  const answered = sel !== null;

  return (
    <section className="tryq" aria-label="Try a question from the course">
      <p className="tryq-from">Try one from the free LLM Fundamentals module</p>
      <p className="tryq-q">{Q.q}</p>
      {Q.o.map((o, n) => (
        <button
          key={n}
          type="button"
          className={`opt${answered && n === Q.a ? " right" : answered && n === sel ? " wrong" : ""}`}
          disabled={answered}
          onClick={() => setSel(n)}
        >
          <span className="chip">{String.fromCharCode(65 + n)}</span>
          <span>{o}</span>
        </button>
      ))}
      <div aria-live="polite">
        {answered && (
          <div className="tryq-why">
            <b>{sel === Q.a ? "Right, it's C." : `It's C, not ${String.fromCharCode(65 + sel)}.`}</b>
            <p>{Q.exp}</p>
            <Link href="/login">Read the module this came from</Link>
          </div>
        )}
      </div>
    </section>
  );
}
