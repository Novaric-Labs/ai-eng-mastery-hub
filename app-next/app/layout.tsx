import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Next, Jost } from "next/font/google";
import { GeistMono } from "geist/font/mono";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import JsonLd from "@/components/JsonLd";
import { SITE_URL, organizationSchema, webSiteSchema } from "@/lib/seo";
import "./globals.css";

// Jost for display: the geometric lettering of printed star wheels. Atkinson
// Hyperlegible for everything you read at length; it was drawn for legibility.
const display = Jost({ subsets: ["latin"], variable: "--font-jost", display: "swap" });
const body = Atkinson_Hyperlegible_Next({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Novacademy — Learn AI Skills: RAG, Agents & Evals",
    template: "%s · Novacademy",
  },
  description:
    "Novacademy is an online learning platform for modern AI skills. One membership unlocks every course — RAG, agents, harnesses, evals, and the engineering judgment to ship. From $21/mo, cancel anytime.",
  applicationName: "Novacademy",
  keywords: [
    "AI courses",
    "learn AI engineering",
    "RAG course",
    "AI agents course",
    "LLM evals",
    "prompt engineering",
    "AI foundations for beginners",
    "online AI education",
  ],
  openGraph: {
    title: "Novacademy — Learn AI Skills: RAG, Agents & Evals",
    description:
      "Online courses on the real AI job — RAG, agents, evals, and the judgment to ship. One membership unlocks every course.",
    type: "website",
    url: SITE_URL,
    siteName: "Novacademy",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Novacademy — Learn AI Skills: RAG, Agents & Evals",
    description:
      "Online courses on the real AI job — RAG, agents, evals, and the judgment to ship. One membership unlocks every course.",
  },
};

// Apply the saved theme before first paint to avoid a dark→light flash.
const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('aihub_theme');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${GeistMono.variable}`}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <JsonLd schema={[organizationSchema(), webSiteSchema()]} />
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
