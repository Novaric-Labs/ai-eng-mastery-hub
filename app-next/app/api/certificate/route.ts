import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { buildCourse, courseComplete, completionSummary } from "@/lib/course";
import { hasCourseAccess } from "@/lib/entitlement";
import type { ContentRow, ProgressState } from "@/lib/types";

export const dynamic = "force-dynamic";

// Issue (or return the already-issued) completion certificate for a course.
// An already-issued certificate is always handed back: it stays valid if the
// membership lapses or the course later gains modules. A new one needs both:
//  1. Access to THIS course. Certificates are publicly verifiable, so a free
//     account must not be able to mint one.
//  2. Completion, re-checked against content and the caller's progress row. The
//     browser writes that row, so this stops mistakes, not deliberate forgery.
// Idempotent — one certificate per (user, course, tier).
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { course?: unknown } | null;
  const course = typeof body?.course === "string" ? body.course : "";
  if (!course) {
    return NextResponse.json({ error: "missing course" }, { status: 400 });
  }

  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const admin = supabaseAdmin();
  const tier = "completion";

  const { data: existing } = await admin
    .from("certificates")
    .select("id")
    .eq("user_id", user.id)
    .eq("course_id", course)
    .eq("tier", tier)
    .maybeSingle();
  if (existing) {
    return NextResponse.json({ id: existing.id });
  }

  if (!(await hasCourseAccess(supabase, user, course))) {
    return NextResponse.json({ error: "not entitled" }, { status: 403 });
  }

  const [{ data: rows }, { data: prog }] = await Promise.all([
    // Content (blocks + catalog are public; admin read also covers paid rows).
    admin.from("content").select("id,tier,data").eq("course_id", course),
    // The caller's own progress for this course.
    supabase.from("progress").select("state").eq("course_id", course).maybeSingle(),
  ]);

  if (!rows || rows.length === 0) {
    return NextResponse.json({ error: "unknown course" }, { status: 404 });
  }

  const built = buildCourse(rows as ContentRow[]);
  const S = (prog?.state ?? {}) as ProgressState;
  if (!courseComplete(built, S)) {
    return NextResponse.json({ error: "course not complete" }, { status: 400 });
  }

  const recipient =
    (typeof S.name === "string" && S.name.trim()) ||
    user.email?.split("@")[0] ||
    "Learner";

  const { data: created, error } = await admin
    .from("certificates")
    .insert({
      user_id: user.id,
      course_id: course,
      tier,
      recipient_name: recipient,
      summary: completionSummary(built, S),
    })
    .select("id")
    .single();

  if (error || !created) {
    return NextResponse.json(
      { error: "could not issue certificate" },
      { status: 500 },
    );
  }
  return NextResponse.json({ id: created.id });
}
