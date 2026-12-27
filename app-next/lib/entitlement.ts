import type { SupabaseClient } from "@supabase/supabase-js";
import { isAdmin } from "./admin";

// True if the signed-in user has an active, non-expired membership.
export async function hasActiveMembership(
  supabase: SupabaseClient,
): Promise<boolean> {
  const { data } = await supabase
    .from("subscriptions")
    .select("status, current_period_end")
    .maybeSingle();
  if (!data) return false;
  const paying = data.status === "active" || data.status === "trialing";
  const live =
    !data.current_period_end || new Date(data.current_period_end) > new Date();
  return paying && live;
}

// Access to ONE course's paid content: a membership unlocks every course, a
// per-course grant (access code / comp) only its own. Use this, not
// hasFullAccess, wherever the service role reads a specific course's paid rows
// or vouches for that course (grading, videos, certificates).
export async function hasCourseAccess(
  supabase: SupabaseClient,
  user: { email?: string | null } | null,
  course: string,
): Promise<boolean> {
  if (!user || !course) return false;
  if (isAdmin(user.email)) return true;
  if (await hasActiveMembership(supabase)) return true;
  const { data } = await supabase
    .from("entitlements")
    .select("course_id")
    .eq("course_id", course)
    .eq("active", true)
    .limit(1);
  return !!data && data.length > 0;
}

// Full access = an active membership, a per-course grant (access code/comp), OR
// an admin/owner. Used by course-agnostic features that gate on payment (tutor,
// explain).
export async function hasFullAccess(
  supabase: SupabaseClient,
  user: { email?: string | null } | null,
): Promise<boolean> {
  if (!user) return false;
  if (isAdmin(user.email)) return true;
  if (await hasActiveMembership(supabase)) return true;
  // ANY active per-course grant (access code / comp) unlocks these global,
  // course-agnostic features (tutor / explain). Must tolerate
  // multiple entitlement rows now that a user can own more than one course —
  // .maybeSingle() would error on 2+ rows, so select-limit-1 and test presence.
  const { data } = await supabase
    .from("entitlements")
    .select("course_id")
    .eq("active", true)
    .limit(1);
  return !!data && data.length > 0;
}
