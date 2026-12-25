import Link from "next/link";
import { paymentsEnabled } from "@/lib/payments";
import { FOUNDING, foundingActive } from "@/lib/offer";

// Slim launch announcement bar for the Founding Member offer. Rendered above the
// page content on the marketing pages. Hidden once the offer has ended, and in
// invite/free mode (no checkout to redeem against). The code itself is entered on the Stripe Checkout page.
export default function FoundingBanner() {
  if (!paymentsEnabled || !foundingActive) return null;

  return (
    <Link href="/pricing" className="founding">
      Founding offer: {FOUNDING.percentOff}% off for life with code <b>{FOUNDING.code}</b>. Ends {FOUNDING.endsLabel}.
    </Link>
  );
}
