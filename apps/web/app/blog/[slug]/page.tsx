import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Clock, Calendar, Tag } from "lucide-react";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import JsonLd from "@/components/JsonLd";
import { getAllPosts, getPostBySlug } from "@/lib/blog";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = getAllPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    return { title: "Article Not Found" };
  }

  return {
    title: post.title,
    description: post.description,
    alternates: {
      canonical: `https://croply.in/blog/${post.slug}`,
    },
    openGraph: {
      title: post.title,
      description: post.description,
      url: `https://croply.in/blog/${post.slug}`,
      type: "article",
      publishedTime: post.date,
      modifiedTime: post.updatedAt,
      authors: [post.author],
      tags: post.tags,
      images: [
        { url: "/og-default.jpg", width: 1200, height: 630, alt: post.title },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: ["/og-default.jpg"],
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) notFound();

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    url: `https://croply.in/blog/${post.slug}`,
    datePublished: post.date,
    dateModified: post.updatedAt,
    author: {
      "@type": "Organization",
      name: post.author,
      url: "https://croply.in",
    },
    publisher: {
      "@type": "Organization",
      name: "Croply",
      url: "https://croply.in",
      logo: {
        "@type": "ImageObject",
        url: "https://res.cloudinary.com/diqurtmad/image/upload/v1777874348/logo-only_jk0hat.png",
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://croply.in/blog/${post.slug}`,
    },
    keywords: post.tags.join(", "),
    articleSection: post.domain,
    image: "https://croply.in/og-default.jpg",
  };

  return (
    <div className="min-h-screen bg-white">
      <JsonLd data={articleSchema} />
      <Navbar />

      <article className="max-w-3xl mx-auto px-6 py-16">
        {/* Back link */}
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-[#16a34a] transition-colors mb-10"
        >
          <ArrowLeft size={14} />
          Back to all articles
        </Link>

        {/* Meta */}
        <div className="flex items-center gap-3 flex-wrap mb-5 text-xs text-gray-400">
          {post.domain && (
            <span className="bg-green-50 text-[#16a34a] border border-green-200 px-3 py-1 rounded-full font-medium">
              {post.domain}
            </span>
          )}
          {post.date && (
            <span className="flex items-center gap-1">
              <Calendar size={11} />
              {new Date(post.date).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          )}
          {post.readingTime && (
            <span className="flex items-center gap-1">
              <Clock size={11} />
              {post.readingTime} read
            </span>
          )}
        </div>

        {/* Title */}
        <h1 className="text-3xl md:text-4xl font-medium text-gray-900 leading-snug mb-4">
          {post.title}
        </h1>

        <p className="text-gray-500 text-base leading-relaxed mb-10 border-b border-gray-100 pb-10">
          {post.description}
        </p>

        {/* Content */}
        <div className="prose prose-sm prose-gray max-w-none prose-headings:font-medium prose-headings:text-gray-900 prose-a:text-[#16a34a] prose-a:no-underline hover:prose-a:underline prose-strong:text-gray-900">
          {/* MDX content rendered as raw HTML — will be replaced with MDX component when @next/mdx is configured */}
          <div dangerouslySetInnerHTML={{ __html: mdToHtml(post.content) }} />
        </div>

        {/* Tags */}
        {post.tags.length > 0 && (
          <div className="mt-12 pt-8 border-t border-gray-100">
            <div className="flex items-center gap-2 flex-wrap">
              <Tag size={13} className="text-gray-400" />
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs bg-gray-100 text-gray-600 px-3 py-1 rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Author */}
        <div className="mt-8 bg-green-50 rounded-2xl p-5 flex items-start gap-4">
          <div className="w-10 h-10 rounded-full bg-[#16a34a] flex items-center justify-center text-white text-sm font-medium flex-shrink-0">
            C
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">{post.author}</p>
            <p className="text-xs text-gray-500 mt-0.5">
              Croply connects Indian farmers with 200+ certified agronomists across 13+ agricultural domains.
            </p>
          </div>
        </div>
      </article>

      <Footer />
    </div>
  );
}

/**
 * Minimal Markdown → HTML converter for basic blog content.
 * For production, replace with `next-mdx-remote` or similar.
 */
function mdToHtml(md: string): string {
  return md
    .replace(/^### (.*$)/gm, "<h3>$1</h3>")
    .replace(/^## (.*$)/gm, "<h2>$1</h2>")
    .replace(/^# (.*$)/gm, "<h1>$1</h1>")
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/^\- (.*$)/gm, "<li>$1</li>")
    .replace(/(<li>.*<\/li>\n?)+/g, "<ul>$&</ul>")
    .replace(/\n\n/g, "</p><p>")
    .replace(/^(?!<[h|u|o|l])/gm, "")
    .replace(/^(.+)$/gm, (m) => (m.startsWith("<") ? m : `<p>${m}</p>`));
}
