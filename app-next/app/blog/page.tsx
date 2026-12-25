import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import JsonLd from "@/components/JsonLd";
import { getAllPosts, formatDate } from "@/lib/blog";
import { blogSchema, breadcrumbSchema } from "@/lib/seo";

const TITLE = "Blog — AI Engineering Guides & Tutorials";
const DESCRIPTION =
  "Practical guides on building with AI — RAG, agents, evals, and shipping real LLM features — from the team behind Novacademy.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/blog" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/blog", type: "website" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export default function BlogIndex() {
  const posts = getAllPosts();

  return (
    <>
      <JsonLd
        schema={[
          blogSchema(posts),
          breadcrumbSchema([
            ["Home", "/"],
            ["Blog", "/blog"],
          ]),
        ]}
      />
      <SiteHeader />
      <main className="site" style={{ paddingTop: 64, paddingBottom: 72 }}>
        <h1>Guides for building with AI</h1>
        <p className="lede" style={{ marginTop: 16 }}>
          Plain-English explainers and practical walkthroughs on RAG, agents, evals, and the
          engineering judgment to ship real AI features.
        </p>

        {posts.length === 0 ? (
          <p className="fine" style={{ marginTop: 28 }}>The first guide is on its way.</p>
        ) : (
          <ul className="posts">
            {posts.map((post) => (
              <li key={post.slug}>
                <Link href={`/blog/${post.slug}`}>
                  <time dateTime={post.date}>{formatDate(post.date)}</time>
                  <div>
                    <h2>{post.title}</h2>
                    <p>{post.description}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
