import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import JsonLd from "./JsonLd";
import { breadcrumbSchema } from "@/lib/seo";

// Shared shell for Terms / Privacy / Refund — SiteHeader + a readable prose column.
export default function LegalPage({
  title,
  updated,
  path,
  children,
}: {
  title: string;
  updated: string;
  /** Route path for this page, e.g. "/terms" — used for the breadcrumb schema. */
  path: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <JsonLd
        schema={breadcrumbSchema([
          ["Home", "/"],
          [title, path],
        ])}
      />
      <SiteHeader />
      <main className="wrap legal" style={{ paddingTop: 48, paddingBottom: 64, maxWidth: 760 }}>
        <h1 style={{ fontSize: 40, fontWeight: 500, letterSpacing: "-.015em", marginBottom: 6 }}>{title}</h1>
        <p style={{ color: "var(--faint)", fontSize: 13.5, marginBottom: 28 }}>Last updated: {updated}</p>
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
