"use client";

import { createContext, useContext, useEffect, useRef } from "react";
import { useStore } from "zustand";
import { useShallow } from "zustand/react/shallow";
import { supabaseBrowser } from "@/lib/supabase/client";
import { mergeProgress } from "@/lib/progress-merge";
import { createProgressSync } from "@/lib/progress-sync";
import type { ProgressState } from "@/lib/types";
import { createCourseStore, type CourseState, type CourseStore, type StoreInit } from "@/lib/store";

const StoreContext = createContext<CourseStore | null>(null);
const LOCAL_KEY = "aihub_v2026";
// The offline cache is per account AND per course. Per account, so a second
// person signing in on a shared browser can't inherit (and then save as their
// own) the previous person's progress; per course, because module/scenario ids
// collide across courses. Caches written under the older keys name no owner, so
// they are never read: the server copy is the source of truth.
const localKey = (userId: string, slug: string) => `${LOCAL_KEY}:${userId}:${slug}`;

// The current format also holds `base`, the saved copy that S was built on, so
// work that never reached the server can be told apart from an old copy.
const syncKey = (userId: string, slug: string) => `${localKey(userId, slug)}:sync`;

function readJson<T>(key: string): T | null {
  try {
    const v = JSON.parse(localStorage.getItem(key) || "null");
    return v && typeof v === "object" ? (v as T) : null;
  } catch {
    return null;
  }
}

function isEmptyProgress(s: ProgressState): boolean {
  const has = (o?: Record<string, unknown> | unknown[]) =>
    o && (Array.isArray(o) ? o.length : Object.keys(o).length);
  return !(has(s.read) || has(s.quiz) || has(s.exams) || has(s.cards) || has(s.scen));
}

// The server's copy plus anything this browser hadn't saved yet.
function withUnsaved(userId: string, slug: string, server: ProgressState): ProgressState {
  if (!userId) return server;
  const cached = readJson<{ S: ProgressState; base: ProgressState }>(syncKey(userId, slug));
  if (cached?.S && cached.base) return mergeProgress(cached.base, server, cached.S);
  // Older caches have no base, so use one only if the server has nothing.
  const old = isEmptyProgress(server) && !server.reset ? readJson<ProgressState>(localKey(userId, slug)) : null;
  return old ?? server;
}

export function StoreProvider({
  init,
  children,
}: {
  init: StoreInit;
  children: React.ReactNode;
}) {
  const ref = useRef<CourseStore | null>(null);
  if (!ref.current) {
    ref.current = createCourseStore(init);
  }

  useEffect(() => {
    const store = ref.current!;
    const supabase = supabaseBrowser();
    const { courseSlug, userId } = store.getState();
    let base = init.initialProgress;

    // apply persisted theme
    document.documentElement.setAttribute("data-theme", store.getState().theme);

    const cacheLocal = () => {
      if (!userId) return;
      try {
        localStorage.setItem(
          syncKey(userId, courseSlug),
          JSON.stringify({ S: store.getState().S, base }),
        );
      } catch {}
    };

    // True while taking in another device's progress, which isn't the learner
    // studying, so it must not stamp an activity day or trigger another save.
    let adopting = false;
    const adopt = (S: ProgressState) => {
      adopting = true;
      try {
        store.setState({ S });
      } finally {
        adopting = false;
      }
    };
    const progress = createProgressSync({
      supabase,
      userId,
      course: courseSlug,
      base,
      getLocal: () => store.getState().S,
      adopt,
      onSynced: (b) => {
        base = b;
        cacheLocal();
      },
    });

    // After mount, so the first render matches the server's HTML.
    adopt(withUnsaved(userId, courseSlug, store.getState().S));

    // record today's visit (passive — not a study "action")
    const today = new Date().toISOString().slice(0, 10);
    const s0 = store.getState().S;
    if (!(s0.visits ?? []).includes(today)) {
      store.setState({ S: { ...s0, visits: [...(s0.visits ?? []), today] } });
    }
    // Saves the visit, and anything left over from last time.
    void progress.sync();

    let timer: ReturnType<typeof setTimeout> | undefined;
    const unsub = store.subscribe((state, prev) => {
      if (state.S === prev.S || adopting) return; // only react to the learner's changes
      // stamp a genuine study action for today's streak/goal
      const t = new Date().toISOString().slice(0, 10);
      if (!(state.S.act ?? []).includes(t)) {
        store.setState({ S: { ...state.S, act: [...(state.S.act ?? []), t] } });
        return; // re-enters with act stamped; persistence runs on that pass
      }
      cacheLocal();
      clearTimeout(timer);
      timer = setTimeout(() => {
        timer = undefined;
        void progress.sync();
      }, 600);
    });

    return () => {
      unsub();
      progress.stop();
      if (timer) {
        clearTimeout(timer);
        void progress.sync(); // leaving within the delay: save now
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <StoreContext.Provider value={ref.current}>{children}</StoreContext.Provider>;
}

export function useCourseStore<T>(selector: (s: CourseState) => T): T {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useCourseStore must be used within StoreProvider");
  // useShallow guards against the v5 footgun where object selectors return a new
  // reference each render and trigger an infinite update loop.
  return useStore(store, useShallow(selector));
}

/** Fire a celebration toast + confetti (handled by the Celebrate component). */
export function celebrate(msg: string, big = false) {
  if (typeof window !== "undefined")
    window.dispatchEvent(new CustomEvent("aihub:celebrate", { detail: { msg, big } }));
}
