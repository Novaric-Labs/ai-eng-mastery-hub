import { NextResponse } from "next/server";
import Stripe from "stripe";
import { supabaseServer } from "@/lib/supabase/server";
import { planById } from "@/lib/plans";
import { canStillBill, listSubscriptions } from "@/lib/stripe-sync";

export const runtime = "nodejs";

// Starts a Stripe Checkout session for a membership plan (recurring). One
// membership unlocks the whole platform, so checkout is plan-based, not
// course-based.
export async function POST(request: Request) {
  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "not_authenticated" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const plan = planById(String(body.plan ?? "monthly"));
  if (!plan) {
    return NextResponse.json({ error: "unknown_plan" }, { status: 400 });
  }
  const price = process.env[plan.priceEnv];
  if (!price) {
    return NextResponse.json({ error: "price_not_configured" }, { status: 400 });
  }

  // Reuse an existing Stripe customer so a re-subscribe doesn't create
  // duplicates. Our row can lag behind the webhook, so also look by email.
  const { data: sub } = await supabase
    .from("subscriptions")
    .select("stripe_customer_id")
    .maybeSingle();

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  const site = process.env.NEXT_PUBLIC_SITE_URL!;

  const customerIds = sub?.stripe_customer_id ? [sub.stripe_customer_id as string] : [];
  if (user.email) {
    const found = await stripe.customers.list({ email: user.email, limit: 10 });
    for (const c of found.data) if (!customerIds.includes(c.id)) customerIds.push(c.id);
  }

  // A second live subscription would bill twice while we track only one. Ask
  // Stripe rather than our own row, which can be missing or out of date.
  if ((await listSubscriptions(stripe, customerIds)).some(canStillBill)) {
    return NextResponse.json({ error: "already_subscribed" }, { status: 409 });
  }

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price, quantity: 1 }],
    allow_promotion_codes: true,
    client_reference_id: user.id,
    ...(customerIds[0]
      ? { customer: customerIds[0] }
      : { customer_email: user.email ?? undefined }),
    metadata: { user_id: user.id, plan: plan.id },
    subscription_data: { metadata: { user_id: user.id, plan: plan.id } },
    success_url: `${site}/courses?subscribed=1`,
    cancel_url: `${site}/pricing?checkout=cancel`,
  });

  return NextResponse.json({ url: session.url });
}
