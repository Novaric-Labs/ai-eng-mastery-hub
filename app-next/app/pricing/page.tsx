import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import FoundingBanner from "@/components/FoundingBanner";
import PlanPicker from "@/components/PlanPicker";
import JsonLd from "@/components/JsonLd";
import { paymentsEnabled } from "@/lib/payments";
import { FOUNDING, foundingActive } from "@/lib/offer";
import { breadcrumbSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Pricing — One Membership, Every AI Course",
  description:
    "One membership unlocks every Novacademy course. $35/month, or save with a 3-month, 6-month, or annual plan. Cancel anytime.",
  alternates: { canonical: "/pricing" },
  openGraph: {
    title: "Pricing — Novacademy",
    description: "One membership, every course. From $21/mo. Cancel anytime.",
    url: "/pricing",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pricing — Novacademy",
    description: "One membership, every course. From $21/mo. Cancel anytime.",
  },
};

// What the membership includes.
const INCLUDES = [
  "Every course on the platform — current and future",
  "All modules, quizzes, and block mastery exams",
  "Spaced-repetition flashcards + production scenarios",
  "Runnable code patterns + debugging guides",
  "AI tutor + scenario grading",
  "Progress synced across your devices",
];

// Pricing — Server Component shell (SEO) with a client plan picker for checkout.
export default function Pricing() {
  return (
    <>
      <JsonLd
        schema={breadcrumbSchema([
          ["Home", "/"],
          ["Pricing", "/pricing"],
        ])}
      />
      <FoundingBanner />
      <SiteHeader />
      <main className="site pricing">
        <div>
          <h1>One membership, every course</h1>
          <p className="lede">
            {paymentsEnabled
              ? "Pay monthly, or pay for longer and bring the rate down. Every plan opens the whole library, and you can cancel anytime."
              : "One membership will unlock the whole platform. While we finish setting up payments, Novacademy is invite-only. Start free and unlock with an access code."}
          </p>
          <ul className="checklist" style={{ marginTop: 26 }}>
            {INCLUDES.map((f) => (
              <li key={f}><Check size={16} strokeWidth={2} aria-hidden /> {f}</li>
            ))}
          </ul>
        </div>

        <div>
          <PlanPicker />

          {paymentsEnabled && foundingActive && (
            <p style={{ marginTop: 18 }}>
              Founding offer: enter code <b>{FOUNDING.code}</b> at checkout for {FOUNDING.percentOff}% off for life.
              Ends {FOUNDING.endsLabel}.
            </p>
          )}
          <p className="fine" style={{ marginTop: 18 }}>
            Just browsing? <Link href="/login">Sign in</Link> to read the orientation, glossary, and a
            full sample module free. Have an access code? Enter it on the course page.
          </p>
          <p className="fine" style={{ marginTop: 10 }}>
            {paymentsEnabled ? (
              <>
                Cancel anytime from your account. Access runs to the end of the period you paid for. By
                subscribing you agree to our <Link href="/terms">Terms</Link>.
              </>
            ) : (
              <>
                Access is governed by our <Link href="/terms">Terms</Link>.
              </>
            )}
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
