import fs from "fs";
import path from "path";
import matter from "gray-matter";

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  date: string;
  updatedAt: string;
  author: string;
  domain: string;
  tags: string[];
  readingTime: string;
  content: string;
}

export type BlogPostMeta = Omit<BlogPost, "content">;

/** Returns all blog posts sorted by date (newest first), without body content */
export function getAllPosts(): BlogPostMeta[] {
  if (!fs.existsSync(BLOG_DIR)) return [];

  const files = fs.readdirSync(BLOG_DIR);
  return files
    .filter((f) => f.endsWith(".mdx") || f.endsWith(".md"))
    .map((file): BlogPostMeta => {
      const raw = fs.readFileSync(path.join(BLOG_DIR, file), "utf-8");
      const { data } = matter(raw);
      return {
        slug: file.replace(/\.(mdx|md)$/, ""),
        title: data.title ?? "",
        description: data.description ?? "",
        date: data.date ?? "",
        updatedAt: data.updatedAt ?? data.date ?? "",
        author: data.author ?? "Croply Agricultural Team",
        domain: data.domain ?? "",
        tags: data.tags ?? [],
        readingTime: data.readingTime ?? "",
      };
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

/** Returns a single blog post including its MDX content, or null if not found */
export function getPostBySlug(slug: string): BlogPost | null {
  const extensions = [".mdx", ".md"];
  let filePath: string | null = null;

  for (const ext of extensions) {
    const candidate = path.join(BLOG_DIR, `${slug}${ext}`);
    if (fs.existsSync(candidate)) {
      filePath = candidate;
      break;
    }
  }

  if (!filePath) return null;

  const raw = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(raw);

  return {
    slug,
    title: data.title ?? "",
    description: data.description ?? "",
    date: data.date ?? "",
    updatedAt: data.updatedAt ?? data.date ?? "",
    author: data.author ?? "Croply Agricultural Team",
    domain: data.domain ?? "",
    tags: data.tags ?? [],
    readingTime: data.readingTime ?? "",
    content,
  };
}
