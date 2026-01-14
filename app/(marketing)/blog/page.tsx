"use client";

import { useState } from "react";
import { FadeIn, StaggerContainer } from "@/components/ui/motion-wrapper";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { ArrowRight, Clock, User, Search, Calendar, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

const FEATURED_POST = {
  title: "Introducing AI Texture Studio: Generate Unique Packaging Designs",
  description: "Our new AI-powered tool lets you create stunning patterns, textures, and label designs in seconds. See how it works and start creating today.",
  date: "Jan 10, 2026",
  author: "Enis Gjini",
  category: "Product Updates",
  readTime: "5 min read",
  slug: "ai-texture-studio-launch",
  image: "🎨",
};

const BLOG_POSTS = [
  {
    title: "Die-Line Best Practices for Print Production",
    description: "Learn the essential guidelines for creating die-lines that printers will love. Includes bleed, safety margins, and fold specifications.",
    date: "Jan 8, 2026",
    category: "Tutorials",
    readTime: "8 min read",
    slug: "dieline-best-practices",
    icon: "📐",
  },
  {
    title: "3D Packaging Mockups: A Complete Guide",
    description: "Everything you need to know about creating photorealistic 3D packaging mockups for client presentations and e-commerce.",
    date: "Jan 5, 2026",
    category: "Guides",
    readTime: "12 min read",
    slug: "3d-mockups-guide",
    icon: "📦",
  },
  {
    title: "How EcoPack Reduced Returns by 40%",
    description: "Case study: How interactive 3D configurators transformed their customer experience and reduced product returns significantly.",
    date: "Jan 3, 2026",
    category: "Case Studies",
    readTime: "6 min read",
    slug: "ecopack-case-study",
    icon: "♻️",
  },
  {
    title: "New: Export to Shopify in One Click",
    description: "Seamlessly integrate your 3D configurator with your Shopify store. Automatic product sync and real-time inventory updates.",
    date: "Dec 28, 2025",
    category: "Product Updates",
    readTime: "3 min read",
    slug: "shopify-integration",
    icon: "🛒",
  },
  {
    title: "Understanding PBR Materials in Packaging",
    description: "A deep dive into physically-based rendering for realistic packaging visualization. Metals, plastics, glass, and more.",
    date: "Dec 20, 2025",
    category: "Tutorials",
    readTime: "10 min read",
    slug: "pbr-materials-guide",
    icon: "💎",
  },
  {
    title: "2025 Packaging Design Trends",
    description: "The top packaging trends that shaped the industry this year and what's coming next. Sustainability, minimalism, and AR.",
    date: "Dec 15, 2025",
    category: "Industry",
    readTime: "7 min read",
    slug: "2025-packaging-trends",
    icon: "📈",
  },
];

const CATEGORIES = ["All", "Product Updates", "Tutorials", "Guides", "Case Studies", "Industry"];

export default function BlogPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredPosts = BLOG_POSTS.filter((post) => {
    const matchesCategory = activeCategory === "All" || post.category === activeCategory;
    const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen pt-24 md:pt-32 pb-16 md:pb-20 bg-background">
      {/* Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 right-0 h-[400px] w-[400px] md:h-[600px] md:w-[600px] rounded-full bg-primary/10 blur-[100px] md:blur-[150px] opacity-20" />
        <div className="absolute bottom-0 left-0 h-[400px] w-[400px] md:h-[600px] md:w-[600px] rounded-full bg-secondary/10 blur-[100px] md:blur-[150px] opacity-20" />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <section className="text-center mb-12 md:mb-16">
          <FadeIn>
            <Badge className="mb-4 bg-primary/10 text-primary border-none">Blog</Badge>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/60">
              Updates & Insights
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
              The latest news, tutorials, and tips from the ConfigureX team.
            </p>
          </FadeIn>
        </section>

        {/* Search & Filter */}
        <section className="mb-8 md:mb-12">
          <div className="flex flex-col gap-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-12 bg-card/5 border-primary/10 rounded-full"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {CATEGORIES.map((cat) => (
                <Button
                  key={cat}
                  variant={activeCategory === cat ? "default" : "outline"}
                  size="sm"
                  className="rounded-full text-xs md:text-sm"
                  onClick={() => setActiveCategory(cat)}
                >
                  {cat}
                </Button>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Post */}
        <section className="mb-12 md:mb-16">
          <FadeIn>
            <Card className="bg-gradient-to-br from-primary/10 to-secondary/5 border-primary/20 overflow-hidden group hover:border-primary/40 transition-all">
              <div className="grid md:grid-cols-2 gap-0">
                <div className="h-48 md:h-auto bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center text-7xl md:text-9xl">
                  {FEATURED_POST.image}
                </div>
                <CardHeader className="flex flex-col justify-center p-6 md:p-8">
                  <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-3">
                    <Badge className="bg-primary text-primary-foreground text-xs">Featured</Badge>
                    <Badge variant="outline" className="text-xs">{FEATURED_POST.category}</Badge>
                  </div>
                  <CardTitle className="text-xl md:text-3xl mb-3 group-hover:text-primary transition-colors">
                    {FEATURED_POST.title}
                  </CardTitle>
                  <CardDescription className="text-sm md:text-base mb-4 line-clamp-2 md:line-clamp-3">
                    {FEATURED_POST.description}
                  </CardDescription>
                  <div className="flex flex-wrap items-center gap-3 md:gap-4 text-xs md:text-sm text-muted-foreground mb-4">
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3 md:w-4 md:h-4" /> {FEATURED_POST.author}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 md:w-4 md:h-4" /> {FEATURED_POST.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 md:w-4 md:h-4" /> {FEATURED_POST.readTime}
                    </span>
                  </div>
                  <Button className="w-fit rounded-full group/btn">
                    Read Article <ArrowRight className="ml-2 w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                  </Button>
                </CardHeader>
              </div>
            </Card>
          </FadeIn>
        </section>

        {/* Posts Grid */}
        <section className="mb-12">
          {filteredPosts.length > 0 ? (
            <StaggerContainer className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {filteredPosts.map((post, i) => (
                <Card
                  key={post.slug}
                  className="bg-card/5 border-primary/10 hover:border-primary/30 transition-all group cursor-pointer overflow-hidden h-full"
                >
                  <div className="h-32 md:h-40 bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center text-5xl md:text-6xl group-hover:scale-105 transition-transform">
                    {post.icon}
                  </div>
                  <CardHeader className="p-4 md:p-6">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline" className="text-xs">{post.category}</Badge>
                      <span className="text-xs text-muted-foreground">{post.date}</span>
                    </div>
                    <CardTitle className="text-base md:text-lg group-hover:text-primary transition-colors line-clamp-2">
                      {post.title}
                    </CardTitle>
                    <CardDescription className="text-sm line-clamp-2">{post.description}</CardDescription>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-3">
                      <BookOpen className="w-3 h-3" /> {post.readTime}
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </StaggerContainer>
          ) : (
            <div className="text-center py-16">
              <p className="text-muted-foreground">No articles found matching your criteria.</p>
              <Button 
                variant="outline" 
                className="mt-4 rounded-full"
                onClick={() => { setActiveCategory("All"); setSearchQuery(""); }}
              >
                Clear Filters
              </Button>
            </div>
          )}
        </section>

        {/* Load More */}
        {filteredPosts.length > 0 && (
          <div className="text-center mb-16">
            <Button variant="outline" size="lg" className="rounded-full">
              Load More Articles
            </Button>
          </div>
        )}

        {/* Newsletter */}
        <section>
          <FadeIn>
            <div className="p-6 md:p-12 rounded-2xl md:rounded-3xl bg-gradient-to-br from-primary/10 to-secondary/10 border border-primary/20 text-center">
              <h2 className="text-2xl md:text-3xl font-bold mb-3">Stay in the Loop</h2>
              <p className="text-muted-foreground mb-6 max-w-lg mx-auto text-sm md:text-base">
                Get the latest updates, tutorials, and packaging tips delivered to your inbox weekly.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                <Input
                  placeholder="Enter your email"
                  type="email"
                  className="h-12 bg-background/50 border-primary/20 rounded-full"
                />
                <Button size="lg" className="rounded-full px-8 shrink-0">
                  Subscribe
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-4">
                No spam, unsubscribe anytime. Read our <Link href="/privacy" className="text-primary hover:underline">Privacy Policy</Link>.
              </p>
            </div>
          </FadeIn>
        </section>
      </div>
    </div>
  );
}
