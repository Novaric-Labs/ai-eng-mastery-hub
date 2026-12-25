import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import FoundingBanner from "@/components/FoundingBanner";
import SiteFooter from "@/components/SiteFooter";
import StarChart from "@/components/StarChart";
import Testimonials from "@/components/Testimonials";
import TryQuestion from "@/components/TryQuestion";
import JsonLd from "@/components/JsonLd";
import { COURSES } from "@/lib/courses";
import { SYLLABUS } from "@/lib/syllabus";
import { coursesItemListSchema, faqSchema, breadcrumbSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Learn AI Skills Online — Courses on RAG, Agents & Evals",
  description:
    "Hands-on AI courses on the real job, not prompt tricks: RAG, agents, harnesses, evals, and the judgment to ship. One Novacademy membership unlocks every course — from $21/mo, cancel anytime.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Novacademy — Learn AI Skills Online",
    description:
      "Hands-on AI courses on the real job: RAG, agents, evals, and the judgment to ship. One membership unlocks every course.",
    url: "/",
  },
};

const FAQ: Array<[string, string]> = [
  ["Do I need an ML background?", "No — just basic programming and what an API is. No math or model training."],
  ["Is it up to date?", "Yes — courses are built for today's model landscape, and updates are included as the field moves."],
  ["What do I actually get?", "Concepts, mechanics, worked examples, runnable code patterns, quizzes, spaced-repetition flashcards, and production scenarios."],
  ["Can I try before buying?", "Yes — sign in to read the orientation, glossary, and a full sample module free."],
];

export default function Home() {
  return (
    <>
      <JsonLd
        schema={[
          coursesItemListSchema(),
          faqSchema(FAQ),
          breadcrumbSchema([["Home", "/"]]),
        ]}
      />
      <FoundingBanner />
      <SiteHeader />
      <main className="site">
        <section className="hero">
          <div className="hero-copy">
            <h1>Learn AI by making the calls the job asks for.</h1>
            <p className="lede">
              Hands-on courses on RAG, agents, evals and the judgment to ship,
              starting from zero if you need to. One membership covers every
              course, from $21/mo.
            </p>
            <div className="hero-cta">
              <Link href="/login" className="btn lg">Start free preview</Link>
              <Link href="#courses">See what each course covers</Link>
            </div>
            <p className="fine" style={{ marginTop: 14 }}>The preview needs no card.</p>
          </div>
          <TryQuestion />
        </section>

        <div id="courses">
          {COURSES.map((c) => (
            <section className="course" key={c.slug} aria-labelledby={`course-${c.slug}`}>
              <div className="course-head">
                <div>
                  <h2 id={`course-${c.slug}`}>{c.title}</h2>
                  <p>{c.subtitle}</p>
                  <p className="course-facts">
                    {c.level} level, {c.moduleCount} modules, {c.estHours}
                  </p>
                </div>
                {c.status === "live" ? (
                  <Link href="/login" className="btn ghost">Start free preview</Link>
                ) : (
                  <span className="fine">Coming soon</span>
                )}
              </div>
              <StarChart blocks={SYLLABUS[c.slug] ?? []} />
            </section>
          ))}
        </div>

        {/* testimonials: renders only once real quotes exist */}
        <Testimonials />

        <section className="faq">
          <h2>Questions</h2>
          <dl>
            {FAQ.map(([q, a]) => (
              <div key={q}>
                <dt>{q}</dt>
                <dd>{a}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
