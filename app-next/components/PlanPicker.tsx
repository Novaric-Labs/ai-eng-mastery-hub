"use client";

import { useState } from "react";
import { PLANS } from "@/lib/plans";
import { paymentsEnabled } from "@/lib/payments";
import { trackEvent } from "@/lib/analytics";

// Renders the membership plans and starts Stripe Checkout for the chosen plan.
// Not-signed-in users are bounced to /login (then back to pricing) so checkout
// always has a user to attach the subscription to.
export default function PlanPicker() {
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  // Invite/free mode (Stripe not yet configured): don't render checkout, which
  // would fail. Point people at the free start + access codes instead.
  if (!paymentsEnabled) {
    return (
      <div className="card" style={{ padding: 22, marginBottom: 0 }}>
        <b style={{ fontSize: 15 }}>Memberships are opening soon</b>
        <p style={{ color: "var(--dim)", fontSize: 13.5, marginTop: 8 }}>
          Novacademy is invite-only right now. Sign in to start free, then unlock the full course with an
          access code. Paid membership ({PLANS[0].priceLabel}/mo) is coming shortly.
        </p>
      </div>
    );
  }

  async function choose(plan: string) {
    setBusy(plan);
    setMsg(null);
    trackEvent("checkout_started", { plan });
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const d = await res.json();
      if (res.status === 401) {
        location.href = "/login?next=/pricing";
        return;
      }
      if (res.status === 409) {
        setBusy(null);
        setMsg("You already have a membership, possibly waiting on a payment retry. Manage it from your account page.");
        return;
      }
      if (d.url) {
        location.href = d.url;
        return;
      }
      setBusy(null);
      setMsg("Couldn't start checkout: " + (d.error ?? "unknown"));
    } catch {
      setBusy(null);
      setMsg("Couldn't start checkout. Please try again.");
    }
  }

  return (
    <>
      <div className="rates">
        {PLANS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => choose(p.id)}
            disabled={!!busy}
            className={`rate${p.highlight ? " pick" : ""}`}
          >
            <span>
              <span className="rate-name">
                {p.label}
                {p.badge && <span className="rate-tag">{p.badge}</span>}
              </span>
              <span className="rate-note">{p.priceLabel} {p.cadence}</span>
            </span>
            <span className="rate-price">
              {p.perMonth.replace("/mo", "")}<small>/mo</small>
              {p.save && <span className="rate-save">{p.save}</span>}
            </span>
            <span className="rate-go">{busy === p.id ? "Opening…" : "Choose"}</span>
          </button>
        ))}
      </div>
      {msg && <p role="alert" style={{ color: "var(--amber)", marginTop: 14 }}>{msg}</p>}
    </>
  );
}
