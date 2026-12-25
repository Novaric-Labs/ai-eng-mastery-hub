import Link from "next/link";

// Shared footer for the public pages.
export default function SiteFooter() {
  return (
    <footer className="sitefoot">
      <div className="site">
        <span>© 2026 Novacademy</span>
        <Link href="/pricing">Pricing</Link>
        <Link href="/blog">Blog</Link>
        <Link href="/terms">Terms</Link>
        <Link href="/privacy">Privacy</Link>
        <Link href="/refund">Refunds</Link>
      </div>
    </footer>
  );
}
