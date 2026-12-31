import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BLOG_POSTS } from "@/lib/blog-data";

export function generateStaticParams() {
  return BLOG_POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) return { title: "Article Not Found" };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      publishedTime: post.publishedAt,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) notFound();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:underline dark:text-emerald-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Blog
        </Link>

        <article className="mt-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted-foreground)]">
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-bold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" /> {post.publishedAt}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" /> {post.readingTime}
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">{post.title}</h1>
          <p className="mt-3 text-base leading-relaxed text-[var(--muted-foreground)]">
            {post.excerpt}
          </p>

          <div className="mt-8 space-y-8 border-t border-[var(--border)] pt-8">
            {post.sections.map((sec) => (
              <section key={sec.heading}>
                <h2 className="text-xl font-bold">{sec.heading}</h2>
                <div className="mt-3 space-y-3 text-sm leading-7 text-[var(--foreground)]/90 sm:text-base">
                  {sec.body.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </article>

        <div className="mt-12 rounded-2xl bg-emerald-900 p-6 text-center text-white">
          <h2 className="text-xl font-extrabold">Ready to create your free QR menu?</h2>
          <p className="mt-1.5 text-sm text-emerald-100">
            Set up your restaurant menu and print your permanent table QR poster today.
          </p>
          <Link
            href="/register"
            className="mt-4 inline-flex rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-bold text-emerald-950 hover:bg-emerald-300"
          >
            Create Free Menu
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
