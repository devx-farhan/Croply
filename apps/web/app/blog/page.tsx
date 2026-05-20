import type { Metadata } from "next";
import Link from "next/link";
import { Leaf, Clock, ArrowRight, BookOpen } from "lucide-react";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import JsonLd from "@/components/JsonLd";
import { getAllPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Agricultural Insights Blog",
  description:
    "Expert guides on crop diseases, soil testing, horticulture, animal husbandry, and agricultural best practices for Indian farmers — from Croply's certified agronomists.",
  alternates: {
    canonical: "https://croply.in/blog",
  },
  openGraph: {
    title: "Croply Blog — Agricultural Insights for Indian Farmers",
    description:
      "Expert guides on crop diseases, soil testing, horticulture, and agricultural best practices for Indian farmers.",
    url: "https://croply.in/blog",
    type: "website",
    images: [
      { url: "/og-default.jpg", width: 1200, height: 630, alt: "Croply Agricultural Blog" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Croply Blog — Agricultural Insights for Indian Farmers",
    description: "Expert guides on crop diseases, soil testing, horticulture, and agricultural best practices.",
    images: ["/og-default.jpg"],
  },
};

const blogSchema = {
  "@context": "https://schema.org",
  "@type": "Blog",
  name: "Croply Agricultural Insights",
  url: "https://croply.in/blog",
  description:
    "Expert agricultural guides and insights for Indian farmers — covering crop diseases, soil science, horticulture, animal husbandry, and more.",
  publisher: {
    "@type": "Organization",
    name: "Croply",
    url: "https://croply.in",
    logo: {
      "@type": "ImageObject",
      url: "https://res.cloudinary.com/diqurtmad/image/upload/v1777874348/logo-only_jk0hat.png",
    },
  },
};

const domainColors: Record<string, string> = {
  "Horticulture": "bg-green-100 text-green-700",
  "Floriculture": "bg-pink-100 text-pink-700",
  "Plant Pathology": "bg-red-100 text-red-700",
  "Entomology": "bg-orange-100 text-orange-700",
  "Agronomy": "bg-yellow-100 text-yellow-700",
  "Soil Science": "bg-amber-100 text-amber-700",
  "Animal Husbandry": "bg-purple-100 text-purple-700",
  "Organic Farming": "bg-emerald-100 text-emerald-700",
};

export default function BlogPage() {
  const posts = getAllPosts();

  return (
    <div className="min-h-screen bg-white">
      <JsonLd data={blogSchema} />
      <Navbar />

      {/* Hero */}
      <section className="bg-gray-50 py-20 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-green-50 text-[#16a34a] border border-green-200 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
            <Leaf size={13} />
            Agricultural Insights
          </div>
          <h1 className="text-4xl md:text-5xl font-medium text-gray-900 leading-tight mb-5">
            Expert Guides for{" "}
            <span className="text-[#16a34a] italic">Indian Farmers</span>
          </h1>
          <p className="text-gray-500 text-base leading-relaxed">
            Practical agricultural knowledge on crop diseases, soil health, horticulture, and more — written by Croply's network of certified agronomists.
          </p>
        </div>
      </section>

      {/* Posts */}
      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto">
          {posts.length === 0 ? (
            <div className="text-center py-20">
              <BookOpen size={40} className="text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-sm">Articles coming soon. Check back shortly.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              {posts.map((post) => (
                <article
                  key={post.slug}
                  className="border border-gray-100 rounded-2xl p-6 hover:shadow-sm transition-shadow"
                >
                  <div className="flex items-center gap-3 mb-3 flex-wrap">
                    {post.domain && (
                      <span
                        className={`text-xs font-medium px-3 py-1 rounded-full ${
                          domainColors[post.domain] ?? "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {post.domain}
                      </span>
                    )}
                    {post.readingTime && (
                      <span className="flex items-center gap-1 text-xs text-gray-400">
                        <Clock size={11} />
                        {post.readingTime} read
                      </span>
                    )}
                    {post.date && (
                      <span className="text-xs text-gray-400">
                        {new Date(post.date).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-medium text-gray-900 mb-2 leading-snug">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="hover:text-[#16a34a] transition-colors"
                    >
                      {post.title}
                    </Link>
                  </h2>
                  <p className="text-sm text-gray-500 leading-relaxed mb-4">{post.description}</p>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#16a34a] hover:underline"
                  >
                    Read article
                    <ArrowRight size={13} />
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
