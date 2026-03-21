"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FadeIn, StaggerContainer } from "@/components/ui/motion-wrapper";
import { ArrowRight, CalendarDays, Clock3, Search, Sparkles, User2 } from "lucide-react";
import { cn } from "@/lib/utils";

const POSTS = [
  {
    slug: "ai-texture-studio-launch",
    title: "Introducing AI Texture Studio for faster design iterations",
    description:
      "Generate texture concepts in seconds and apply them directly to live 3D previews.",
    category: "Product Updates",
    date: "Jan 10, 2026",
    author: "ConfigureX Team",
    readTime: "5 min",
    emoji: "🎨",
    featured: true,
  },
  {
    slug: "dieline-production-checklist",
    title: "Die-line production checklist before sending to print",
    description: "Avoid print mistakes with an actionable pre-export checklist.",
    category: "Tutorials",
    date: "Jan 8, 2026",
    author: "Enis Gjini",
    readTime: "8 min",
    emoji: "📐",
  },
  {
    slug: "3d-packaging-realism-guide",
    title: "How to make 3D packaging previews look photoreal",
    description: "Lighting, camera, materials, and texture tricks used by top studios.",
    category: "Guides",
    date: "Jan 4, 2026",
    author: "ConfigureX Team",
    readTime: "9 min",
    emoji: "📦",
  },
  {
    slug: "shopify-one-click-sync",
    title: "One-click Shopify sync for configurable products",
    description: "Publish product variants and preview assets directly to your store.",
    category: "Integrations",
    date: "Jan 2, 2026",
    author: "ConfigureX Team",
    readTime: "4 min",
    emoji: "🛒",
  },
  {
    slug: "texture-consistency-for-brands",
    title: "Keeping brand consistency across generated textures",
    description: "Prompting patterns and reusable presets for design teams.",
    category: "Design Ops",
    date: "Dec 28, 2025",
    author: "Enis Gjini",
    readTime: "7 min",
    emoji: "🧩",
  },
  {
    slug: "embedding-viewer-performance",
    title: "Embedding the 3D viewer without hurting page performance",
    description: "Practical loading, compression, and hydration strategies.",
    category: "Engineering",
    date: "Dec 22, 2025",
    author: "ConfigureX Team",
    readTime: "10 min",
    emoji: "⚡",
  },
];

const categories = [
  "All",
  "Product Updates",
  "Tutorials",
  "Guides",
  "Integrations",
  "Design Ops",
  "Engineering",
];

export default function BlogPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");

  const featured = POSTS.find((p) => p.featured) ?? POSTS[0];

  const filtered = useMemo(() => {
    return POSTS.filter((post) => {
      const categoryOk = activeCategory === "All" || post.category === activeCategory;
      const searchOk =
        post.title.toLowerCase().includes(search.toLowerCase()) ||
        post.description.toLowerCase().includes(search.toLowerCase());
      return categoryOk && searchOk && post.slug !== featured.slug;
    });
  }, [activeCategory, search, featured.slug]);

  return (
    <div className="min-h-screen bg-background pt-24 md:pt-32 pb-16 md:pb-20">
      <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 h-[320px] w-[320px] rounded-full bg-primary/10 blur-[80px]" />
        <div className="absolute bottom-0 left-0 h-[300px] w-[300px] rounded-full bg-fuchsia-500/10 blur-[75px]" />
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <section className="rounded-3xl border border-border/60 bg-card/45 backdrop-blur-xl p-6 md:p-10 shadow-xl shadow-black/[0.04]">
            <Badge className="bg-primary/10 text-primary border-none">Blog</Badge>
            <h1 className="mt-4 text-4xl md:text-6xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/65">
              Product updates, guides, and deep dives
            </h1>
            <p className="mt-4 max-w-2xl text-muted-foreground md:text-lg">
              Insights from the ConfigureX team on 3D workflows, integrations, AI textures, and production quality.
            </p>

            <div className="mt-6 grid gap-3 md:grid-cols-[1fr_auto]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 h-11 rounded-xl"
                  placeholder="Search blog posts..."
                />
              </div>
              <Link href="/docs">
                <Button variant="outline" className="h-11 rounded-xl w-full md:w-auto">
                  Browse Docs
                </Button>
              </Link>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-xs md:text-sm border transition-colors",
                    activeCategory === cat
                      ? "bg-primary text-primary-foreground border-primary"
                      : "border-border/60 text-muted-foreground hover:text-foreground hover:border-primary/30",
                  )}
                  onClick={() => setActiveCategory(cat)}
                  type="button"
                >
                  {cat}
                </button>
              ))}
            </div>
          </section>
        </FadeIn>

        <section className="mt-8">
          <FadeIn>
            <Link href={`/blog/${featured.slug}`}>
              <Card className="overflow-hidden border-border/60 bg-card/45 hover:border-primary/30 transition-colors">
                <div className="grid md:grid-cols-[220px_1fr]">
                  <div className="flex items-center justify-center bg-gradient-to-br from-primary/15 to-fuchsia-500/10 text-7xl md:text-8xl py-10">
                    {featured.emoji}
                  </div>
                  <CardHeader>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge className="bg-primary text-primary-foreground">Featured</Badge>
                      <Badge variant="outline">{featured.category}</Badge>
                    </div>
                    <CardTitle className="text-2xl md:text-3xl leading-tight">{featured.title}</CardTitle>
                    <CardDescription className="md:text-base">{featured.description}</CardDescription>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1"><User2 className="h-3.5 w-3.5" />{featured.author}</span>
                      <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />{featured.date}</span>
                      <span className="inline-flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" />{featured.readTime}</span>
                    </div>
                    <div className="pt-2">
                      <Button className="rounded-xl">Read article</Button>
                    </div>
                  </CardHeader>
                </div>
              </Card>
            </Link>
          </FadeIn>
        </section>

        <section className="mt-10">
          <FadeIn>
            <h2 className="text-2xl md:text-3xl font-bold">Latest posts</h2>
          </FadeIn>

          {filtered.length === 0 ? (
            <FadeIn>
              <div className="mt-6 rounded-2xl border border-border/60 bg-card/40 p-8 text-center">
                <p className="text-muted-foreground">No posts matched your filters.</p>
                <Button className="mt-4 rounded-xl" variant="outline" onClick={() => { setSearch(""); setActiveCategory("All"); }}>
                  Reset filters
                </Button>
              </div>
            </FadeIn>
          ) : (
            <StaggerContainer className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((post) => (
                <Link key={post.slug} href={`/blog/${post.slug}`}>
                  <Card className="h-full border-border/60 bg-card/40 hover:border-primary/30 transition-colors">
                    <CardHeader>
                      <div className="mb-2 text-4xl">{post.emoji}</div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-[11px]">{post.category}</Badge>
                        <span className="text-xs text-muted-foreground">{post.date}</span>
                      </div>
                      <CardTitle className="text-lg leading-snug">{post.title}</CardTitle>
                      <CardDescription>{post.description}</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" />{post.readTime}</span>
                        <span className="inline-flex items-center gap-1 text-primary font-medium">Read <ArrowRight className="h-3.5 w-3.5" /></span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </StaggerContainer>
          )}
        </section>

        <FadeIn>
          <section className="mt-12 rounded-2xl border border-border/60 bg-card/45 p-6 md:p-8">
            <div className="flex items-start gap-3">
              <Sparkles className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <h3 className="text-xl font-semibold">Stay updated weekly</h3>
                <p className="mt-2 text-muted-foreground">
                  Get product announcements, feature tips, and implementation guides in your inbox.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button className="rounded-xl">Subscribe</Button>
                  <Link href="/help">
                    <Button variant="outline" className="rounded-xl">Visit Help Center</Button>
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </FadeIn>
      </div>
    </div>
  );
}
