import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calendar, Clock } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BLOG_POSTS } from "@/lib/blog-data";

export const metadata: Metadata = {
  title: "Blog — Guides for Indian Restaurant Owners",
  description:
    "Practical guides in English and Telugu on creating QR digital menus, cutting printing costs, and improving customer experience.",
  alternates: { canonical: "/blog" },
};

export default function BlogIndexPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-14 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-bold tracking-widest text-emerald-700 uppercase dark:text-emerald-400">
            Resources
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            QRMenu India Blog
          </h1>
          <p className="mt-2 text-sm text-[var(--muted-foreground)] sm:text-base">
            Original, practical guides for Indian restaurants, cafes, tiffin centres, and tea shops
            in English and Telugu.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {BLOG_POSTS.map((post) => (
            <article
              key={post.slug}
              className="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 transition hover:border-emerald-400 dark:hover:border-emerald-700"
            >
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                  {post.category}
                </span>
                <span className="rounded-full bg-[var(--muted)] px-2 py-0.5 text-[11px] font-semibold">
                  {post.language === "te" ? "తెలుగు" : "English"}
                </span>
              </div>
              <h2 className="mt-3 text-lg font-bold leading-snug">{post.title}</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--muted-foreground)]">
                {post.excerpt}
              </p>
              <div className="mt-5 flex items-center justify-between border-t border-[var(--border)] pt-4 text-xs text-[var(--muted-foreground)]">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" /> {post.publishedAt}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> {post.readingTime}
                  </span>
                </div>
                <Link
                  href={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1 font-bold text-emerald-800 hover:underline dark:text-emerald-300"
                >
                  Read <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
