import { INTERVALS } from "./course";
import type { ProgressState } from "./types";

// Three-way merge of learner progress, so saving from one device never erases
// work done on another.
//
//   base   = the saved copy this device last saw
//   server = the saved copy now
//   local  = this device's copy
//
// Comparing with `base` shows which side changed. If only one did, its value is
// kept, so a stale tab can't put back an old answer or note. If both did, the
// rules below apply. A key missing on one side is never treated as deleted:
// only a reset (stamped in `reset`) removes anything.

type Dict = Record<string, unknown>;

/** Deep equality that ignores key order, which Postgres jsonb doesn't keep. */
export function same(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = Object.keys(a);
  return (
    keys.length === Object.keys(b).length &&
    keys.every((k) => k in b && same((a as Dict)[k], (b as Dict)[k]))
  );
}

type Score = { best: number; attempts: number; passed?: boolean };
type CardState = { box: number; due: string };

/** The day a card was reviewed: its due date minus its box's interval. */
function reviewedOn(c: CardState): number {
  return Date.parse(c.due) - (INTERVALS[c.box] ?? 0) * 86_400_000;
}

// Both devices changed the same thing since `base`.
function resolve(section: string, server: unknown, local: unknown): unknown {
  if (section === "cards") {
    const s = server as CardState, l = local as CardState;
    const later = reviewedOn(l) - reviewedOn(s);
    // Same day: the lower box, so a failed card isn't skipped.
    return later > 0 || (later === 0 && l.box < s.box) ? l : s;
  }
  if (section === "scennote") {
    // The learner's own writing: keep both texts unless one contains the other.
    const s = String(server), l = String(local);
    return l.includes(s) ? l : s.includes(l) ? s : `${l}\n\n${s}`;
  }
  return local;
}

function mergeValue(section: string, base: unknown, server: unknown, local: unknown): unknown {
  if (server === undefined) return local;
  if (local === undefined || same(server, local)) return server;
  // Steps completed in a lesson only go up too.
  if (section === "steps") return Math.max(Number(server), Number(local));
  // Scores only go up, whichever side is newer.
  if (section === "quiz" || section === "exams") {
    const s = server as Score, l = local as Score;
    return {
      ...s,
      ...l,
      best: Math.max(s.best, l.best),
      attempts: Math.max(s.attempts, l.attempts),
      ...(section === "exams" && { passed: !!(s.passed || l.passed) }),
    };
  }
  if (same(local, base)) return server;
  if (same(server, base)) return local;
  return resolve(section, server, local);
}

const isDict = (v: unknown): v is Dict => !!v && typeof v === "object" && !Array.isArray(v);

/** The parts of `local` that this device added or changed since `base`. */
function changesSince(base: ProgressState, local: ProgressState): ProgressState {
  const out: Dict = {};
  for (const [k, v] of Object.entries(local)) {
    const b = base[k];
    if (Array.isArray(v)) out[k] = v.filter((x) => !Array.isArray(b) || !b.includes(x));
    else if (isDict(v))
      out[k] = Object.fromEntries(
        Object.entries(v).filter(([id, x]) => !same(x, isDict(b) ? b[id] : undefined)),
      );
    else if (k !== "reset" && !same(v, b)) out[k] = v;
  }
  return out as ProgressState;
}

export function mergeProgress(
  base: ProgressState,
  server: ProgressState,
  local: ProgressState,
): ProgressState {
  // A reset wins over everything saved before it. If both sides reset, the
  // later one counts. Work done on the other device since then is kept.
  const localReset = !!local.reset && local.reset !== base.reset;
  const serverReset = !!server.reset && server.reset !== base.reset;
  if (server.reset !== local.reset) {
    if (localReset && (!serverReset || String(local.reset) > String(server.reset))) return local;
    if (serverReset) {
      local = changesSince(base, local);
      base = {};
    }
  }

  const merged: Dict = {};
  for (const k of new Set([...Object.keys(server), ...Object.keys(local)])) {
    const s = server[k], l = local[k], b = base[k];
    if (Array.isArray(s) && Array.isArray(l)) {
      merged[k] = [...new Set([...s, ...l])].sort(); // visit and study days
    } else if (isDict(s) && isDict(l)) {
      const section: Dict = {};
      for (const id of new Set([...Object.keys(s), ...Object.keys(l)]))
        section[id] = mergeValue(k, isDict(b) ? b[id] : undefined, s[id], l[id]);
      merged[k] = section;
    } else {
      merged[k] = mergeValue(k, b, s, l);
    }
  }
  return merged as ProgressState;
}
