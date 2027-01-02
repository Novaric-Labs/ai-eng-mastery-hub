"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Star, X } from "lucide-react";
import { useCourseStore } from "./StoreProvider";
import Html from "./Html";
import type { Activity, Step } from "@/lib/course";

// A lesson taught one idea at a time: a situation, a guess, then the
// explanation with something to try. Which step the learner reached is saved.
export default function LessonSteps({
  id,
  steps,
  intro,
}: {
  id: string;
  steps: Step[];
  /** Shown after the first explanation (the preface video). */
  intro?: React.ReactNode;
}) {
  const { done, read, reachStep, markRead, startQuiz, quizLength } = useCourseStore((s) => ({
    done: s.S.steps?.[id] ?? 0,
    read: !!s.S.read?.[id],
    reachStep: s.reachStep,
    markRead: s.markRead,
    startQuiz: s.startQuiz,
    quizLength: s.course.quizzes[id]?.length ?? 0,
  }));
  const [at, setAt] = useState(() => (read ? 0 : Math.min(done, steps.length - 1)));
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [skipped, setSkipped] = useState<Record<number, boolean>>({});
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    if (!moved.current) return;
    heading.current?.focus({ preventScroll: true });
    heading.current?.closest(".ls")?.scrollIntoView({ block: "start" });
  }, [at]);

  const goTo = (n: number) => {
    moved.current = true;
    setAt(n);
  };

  const step = steps[at];
  const choice = picked[at];
  const answered = choice !== undefined;
  const shown = answered ? choice : skipped[at] ? step.a : undefined; // whose feedback to show
  const open = shown !== undefined || at < done || read;
  const last = at === steps.length - 1;

  const next = () => {
    if (at + 1 > done) reachStep(id, at + 1);
    if (last) markRead(id);
    else goTo(at + 1);
  };

  return (
    <section className="ls" aria-label="Lesson">
      <ol className="ls-path">
        {steps.map((s, n) => {
          const complete = read || n < done;
          const reachable = complete || n <= done;
          return (
            <li key={n} className={complete ? "is-done" : undefined}>
              <button
                type="button"
                onClick={() => goTo(n)}
                disabled={!reachable}
                aria-current={n === at ? "step" : undefined}
                aria-label={`Step ${n + 1}: ${s.title}${complete ? " (done)" : ""}`}
                title={s.title}
              >
                <Star size={18} strokeWidth={1.75} aria-hidden />
              </button>
            </li>
          );
        })}
      </ol>

      <p className="ls-count">Step {at + 1} of {steps.length}</p>
      <h3 className="ls-title" ref={heading} tabIndex={-1}>{step.title}</h3>
      <p className="ls-scene">{step.scene}</p>

      <p className="ls-q" id={`ls-q-${at}`}>{step.q}</p>
      <div role="group" aria-labelledby={`ls-q-${at}`}>
        {step.o.map(([text], n) => {
          const state = shown === undefined ? "" : n === step.a ? " right" : n === choice ? " wrong" : "";
          return (
            <button
              type="button"
              key={n}
              className={`opt ls-opt${state}`}
              aria-pressed={choice === n}
              onClick={() => setPicked((p) => ({ ...p, [at]: n }))}
            >
              <span className="ls-mark" aria-hidden>
                {state === " right" && <Check size={16} strokeWidth={2.5} />}
                {state === " wrong" && <X size={16} strokeWidth={2.5} />}
              </span>
              {text}
            </button>
          );
        })}
      </div>
      <p className="ls-feedback" aria-live="polite" aria-atomic="true">
        {answered ? step.o[choice][1] : skipped[at] ? `The answer is “${step.o[step.a][0]}”.` : ""}
      </p>
      {!open && (
        <button type="button" className="tablink" onClick={() => setSkipped((s) => ({ ...s, [at]: true }))}>
          Skip the question
        </button>
      )}

      {open && (
        <>
          <Html as="p" className="ls-say" html={step.say} />
          {at === 0 && intro}
          {step.try && <Try key={at} activity={step.try} />}
          <p className="ls-key">
            <Star size={20} strokeWidth={1.75} aria-hidden />
            <span>{step.key}</span>
          </p>
          <div className="ls-nav">
            {at > 0 && (
              <button type="button" className="btn ghost" onClick={() => goTo(at - 1)}>Back</button>
            )}
            {!(last && read) && (
              <button type="button" className="btn" onClick={next}>{last ? "Finish lesson" : "Next step"}</button>
            )}
            {last && read && quizLength > 0 && (
              <button type="button" className="btn" onClick={() => startQuiz(id)}>
                Take the {quizLength}-question quiz
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}

function Try({ activity }: { activity: Activity }) {
  return (
    <div className="ls-try">
      <p className="ls-ask">{activity.ask}</p>
      {activity.kind === "compare" && <Compare a={activity} />}
      {activity.kind === "flow" && <Flow a={activity} />}
      {activity.kind === "bars" && <Bars a={activity} />}
    </div>
  );
}

/** Pick options and see how the resulting list changes. */
function Compare({ a }: { a: Extract<Activity, { kind: "compare" }> }) {
  const [sel, setSel] = useState(() => a.groups.map(() => 0));
  const view = a.views[sel.join("-")];
  const List = a.ranked ? "ol" : "ul";
  return (
    <>
      {a.groups.map((g, gi) => (
        <div className="ls-group" role="group" aria-label={g.label} key={g.label}>
          <span className="ls-label" aria-hidden>{g.label}</span>
          <div className="ls-choices">
            {g.opts.map((o, oi) => (
              <button
                type="button"
                key={o}
                className="ls-choice"
                aria-pressed={sel[gi] === oi}
                onClick={() => setSel((s) => s.map((x, i) => (i === gi ? oi : x)))}
              >
                {o}
              </button>
            ))}
          </div>
        </div>
      ))}
      <List className="ls-items">
        {view.items.map((it, n) => {
          const rank = it.n ?? n + 1;
          const cls = [
            it.mark && (it.bad ? "is-bad" : "is-good"),
            a.cut && rank > a.cut && "is-cut",
          ].filter(Boolean).join(" ");
          return (
            <li key={n} value={a.ranked ? rank : undefined} className={cls || undefined}>
              {a.ranked && <span className="ls-rank" aria-hidden>{rank}</span>}
              <span className="ls-item">{it.t}</span>
              {it.mark && <span className="ls-tag">{it.mark}</span>}
            </li>
          );
        })}
      </List>
      <p className={`ls-note ${view.ok ? "is-ok" : "is-off"}`} aria-live="polite" aria-atomic="true">
        {view.ok ? <Check size={17} strokeWidth={2.5} aria-hidden /> : <X size={17} strokeWidth={2.5} aria-hidden />}
        <span>{view.note}</span>
      </p>
    </>
  );
}

/** Stages in order; pick one to see what it does and how it fails. */
function Flow({ a }: { a: Extract<Activity, { kind: "flow" }> }) {
  const [sel, setSel] = useState(0);
  const all = a.groups.flatMap((g) => g.stages);
  let n = -1;
  return (
    <>
      <div className="ls-flow">
        {a.groups.map((g) => (
          <div className="ls-phase" role="group" aria-label={g.label} key={g.label} style={{ flexGrow: g.stages.length }}>
            <span className="ls-label" aria-hidden>{g.label}</span>
            <div className="ls-stages">
              {g.stages.map((s) => {
                const i = ++n;
                return (
                  <button type="button" key={s.name} className="ls-stage" aria-pressed={sel === i} onClick={() => setSel(i)}>
                    {s.name}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <dl className="ls-detail" aria-live="polite" aria-atomic="true">
        <dt>What it does</dt>
        <dd>{all[sel].does}</dd>
        <dt>How it fails</dt>
        <dd>{all[sel].fails}</dd>
      </dl>
    </>
  );
}

/** Add changes one at a time and watch one number move. */
function Bars({ a }: { a: Extract<Activity, { kind: "bars" }> }) {
  const [added, setAdded] = useState(0);
  const total = (n: number) => a.adds.slice(0, n).reduce((sum, [, v]) => sum + v, a.start);
  const rows: [string, number, number][] = [
    ["At the start", 0, a.start],
    ...a.adds.map(([label, v], i): [string, number, number] => [label, total(i), v]),
  ];
  const finished = added === a.adds.length;
  return (
    <>
      <ul className="ls-bars">
        {rows.slice(0, added + 1).map(([label, from, v], i) => (
          <li key={label}>
            <span className="ls-bar-label">{label}</span>
            <span className="ls-track" aria-hidden>
              <i className="was" style={{ width: `${from}%` }} />
              <i className="now" style={{ width: `${v}%` }} />
            </span>
            <span className="ls-bar-value">{i ? `+${v}, now ${from + v}%` : `${v}%`}</span>
          </li>
        ))}
      </ul>
      <div className="ls-nav">
        {finished ? (
          <button type="button" className="btn ghost sm" onClick={() => setAdded(0)}>Start again</button>
        ) : (
          <button type="button" className="btn ghost sm" onClick={() => setAdded(added + 1)}>{a.adds[added][0]}</button>
        )}
      </div>
      <p className={`ls-note${finished ? " is-ok" : ""}`} aria-live="polite" aria-atomic="true">
        {finished ? <><Check size={17} strokeWidth={2.5} aria-hidden /><span>{a.note}</span></> : `${a.unit} is ${total(added)}%.`}
      </p>
    </>
  );
}
