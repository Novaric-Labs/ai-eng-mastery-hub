import type { SupabaseClient } from "@supabase/supabase-js";
import { mergeProgress, same } from "./progress-merge";
import type { ProgressState } from "./types";

const RETRY_MIN = 15_000;
const RETRY_MAX = 10 * 60_000;

/**
 * Saves progress by reading the saved copy, merging, and writing only if the
 * copy hasn't changed since it was read. If the read fails, nothing is written.
 */
export function createProgressSync(o: {
  supabase: SupabaseClient;
  userId: string;
  course: string;
  /** The saved copy this device started from. */
  base: ProgressState;
  getLocal: () => ProgressState;
  /** Take in progress from another device. */
  adopt: (S: ProgressState) => void;
  /** Called when `base` moves, so the offline copy can record it. */
  onSynced: (base: ProgressState) => void;
}) {
  let base = o.base;
  let sent: ProgressState | null = null; // a write whose reply never arrived
  let running = false;
  let again = false;
  let stopped = false;
  let retry: ReturnType<typeof setTimeout> | undefined;
  let wait = RETRY_MIN;

  const settle = (S: ProgressState) => {
    base = S;
    sent = null;
    o.onSynced(base);
  };

  // true = saved, false = failed, null = another device wrote first
  async function attempt(): Promise<boolean | null> {
    const { data, error } = await o.supabase
      .from("progress")
      .select("state, updated_at")
      .eq("user_id", o.userId)
      .eq("course_id", o.course)
      .maybeSingle();
    if (error) return false; // a failed read is not "nothing saved yet"

    const server = (data?.state ?? {}) as ProgressState;
    if (sent && same(server, sent)) base = sent;
    const next = mergeProgress(base, server, o.getLocal());
    if (!same(next, o.getLocal())) o.adopt(next);
    if (data && same(next, server)) {
      settle(server);
      return true;
    }

    sent = next;
    const updated_at = new Date().toISOString();
    if (data) {
      const { data: rows, error: e } = await o.supabase
        .from("progress")
        .update({ state: next, updated_at })
        .eq("user_id", o.userId)
        .eq("course_id", o.course)
        .eq("updated_at", data.updated_at)
        .select("course_id");
      if (e) return false;
      if (!rows?.length) return null;
    } else {
      const { error: e } = await o.supabase
        .from("progress")
        .insert({ user_id: o.userId, course_id: o.course, state: next, updated_at });
      if (e) return e.code === "23505" ? null : false; // 23505: row now exists
    }
    settle(next);
    return true;
  }

  async function sync(): Promise<void> {
    if (!o.userId) return;
    if (running) {
      again = true;
      return;
    }
    running = true;
    clearTimeout(retry);
    let ok: boolean | null = false;
    try {
      for (let tries = 0; tries < 5; tries++) {
        again = false;
        ok = await attempt();
        if (ok === false || (ok && !again)) break;
      }
    } catch {
      ok = false;
    }
    running = false;
    if (ok && !again) {
      wait = RETRY_MIN;
    } else if (!stopped) {
      retry = setTimeout(() => void sync(), wait);
      wait = Math.min(wait * 2, RETRY_MAX);
    }
  }

  return {
    sync,
    stop: () => {
      stopped = true;
      clearTimeout(retry);
    },
  };
}
