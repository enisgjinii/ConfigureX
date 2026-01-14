"use client";

import { FadeIn, StaggerContainer } from "@/components/ui/motion-wrapper";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { ArrowRight, Clock, User, Search, Tag } from "lucide-react";

const FEATURED_POST = {
  title: "Introducing AI Texture Studio: Generate Unique Packaging Designs",
  description: "Our new AI-powered tool lets you create stunning patterns, textures, and label designs in seconds. See how it works and start creating today.",
  date: "Jan 10, 2026",
  author: "Enis Gjini",
  category: "Product Updates",
  readTime: "5 min read",
  image: "🎨",
};

const BLOG_POSTS = [
  {
    title: "Die-Line Best Practices for Print Production",
    description: "Learn the essential guidelines for creating die-lines that printers will love.",
    date: "Jan 8, 2026",
    category: "Tutorials",
    readTime: "8 min read",
    icon: "📐",
  },
  {
    title: "3D Packaging Mockups: A Complete Guide",
    description: "Everything you need to know about creating photorealistic 3D packaging mockups.",
    date: "Jan 5, 2026",
    category: "Guides",
    readTime: "12 min read",
    icon: "📦",
  },
  {
    title: "How EcoPack Reduced Returns by 40%",
    description: "Case study: How interactive 3D configurators transformed their customer experience.",
    date: "Jan 3, 2026",
    category: "Case Studies",
    readTime: "6 min read",
    icon: "♻️",
  },
  {
    title: "New: Export to Shopify in One Click",
    description: "Seamlessly integrate your 3D configurator with your Shopify store.",
    date: "Dec 28, 2025",
    category: "Product Updates",
    readTime: "3 min read",
    icon: "🛒",
  },
  {
    title: "Understanding PBR Materials in Packaging",
    description: "A deep dive into physically-based rendering for realistic packaging visualization.",
    date: "Dec 20, 2025",
    category: "Tutorials",
    readTime: "10 min read",
    icon: "💎",
  },
  {
    title: "2025 Packaging Design Trends",
    description: "The top packaging trends that shaped the industry this year and what's coming next.",
    date: "Dec 15, 2025",
    category: "Industry",
    readTime: "7 min read",
    icon: "📈",
  },
];

const CATEGORIES = ["All", "Product Updates", "Tutorials", "Guides", "Case Studies", "Industry"];

export default function BlogPage() {
  return (
    <div className="min-h-screen pt-32 pb-20 px-4 bg-background relative">
      {/* Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 right-0 h-[600px] w-[600px] rounded-full bg-primary/10 blur-[150px] opacity-20" />
        <div className="absolute bottom-0 left-0 h-[600px] w-[600px] rounded-full bg-secondary/10 blur-[150px] opacity-20" />
      </div>

      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <FadeIn>
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-primary/10 text-primary border-none">Blog</Badge>
            <h1 className="text-5xl md:text-6xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/60">
              Updates & Insights
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              The latest news, tutorials, and tips from the ConfigureX team.
            </p>
          </div>
        </FadeIn>

        {/* Search & Filter */}
        <div className="flex flex-col md:flex-row gap-4 mb-12">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search articles..."
              className="pl-10 h-12 bg-card/5 border-primary/10"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {CATEGORIES.slice(0, 4).map((cat, i) => (
              <Button
                key={cat}
                variant={i === 0 ? "default" : "outline"}
                size="sm"
                className="rounded-full"
              >
                {cat}
              </Button>
            ))}
          </div>
        </div>

        {/* Featured Post */}
        <FadeIn delay={0.1}>
          <Card className="mb-12 bg-gradient-to-br from-primary/10 to-secondary/5 border-primary/20 overflow-hidden group hover:border-primary/40 transition-all">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="h-64 md:h-auto bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center text-9xl">
                {FEATURED_POST.image}
              </div>
              <CardHeader className="flex flex-col justify-center">
                <div className="flex items-center gap-3 mb-3">
                  <Badge className="bg-primary text-primary-foreground">{FEATURED_POST.category}</Badge>
                  <span className="text-sm text-muted-foreground">{FEATURED_POST.date}</span>
                </div>
                <CardTitle className="text-3xl mb-3 group-hover:text-primary transition-colors">
                  {FEATURED_POST.title}
                </CardTitle>
                <CardDescription className="text-base mb-4">
                  {FEATURED_POST.description}
                </CardDescription>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <User className="w-4 h-4" /> {FEATURED_POST.author}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" /> {FEATURED_POST.readTime}
                  </span>
                </div>
                <Button className="w-fit mt-4 rounded-full group/btn">
                  Read Article <ArrowRight className="ml-2 w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                </Button>
              </CardHeader>
            </div>
          </Card>
        </FadeIn>

        {/* Posts Grid */}
        <StaggerContainer className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {BLOG_POSTS.map((post, i) => (
            <Card
              key={i}
              className="bg-card/5 border-primary/10 hover:border-primary/30 transition-all group cursor-pointer overflow-hidden"
            >
              <div className="h-40 bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center text-6xl group-hover:scale-105 transition-transform">
                {post.icon}
              </div>
              <CardHeader>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline" className="text-xs">{post.category}</Badge>
                  <span className="text-xs text-muted-foreground">{post.date}</span>
                </div>
                <CardTitle className="text-lg group-hover:text-primary transition-colors line-clamp-2">
                  {post.title}
                </CardTitle>
                <CardDescription className="line-clamp-2">{post.description}</CardDescription>
                <div className="flex items-center gap-2 text-xs text-muted-foreground mt-2">
                  <Clock className="w-3 h-3" /> {post.readTime}
                </div>
              </CardHeader>
            </Card>
          ))}
        </StaggerContainer>

        {/* Load More */}
        <div className="text-center mt-12">
          <Button variant="outline" size="lg" className="rounded-full">
            Load More Articles
          </Button>
        </div>

        {/* Newsletter Section */}
        <section className="mt-24 p-8 md:p-12 rounded-3xl bg-gradient-to-br from-primary/10 to-secondary/10 border border-primary/20 text-center">
          <FadeIn>
            <h2 className="text-3xl font-bold mb-3">Stay in the Loop</h2>
            <p className="text-muted-foreground mb-6 max-w-lg mx-auto">
              Get the latest updates, tutorials, and packaging tips delivered to your inbox.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <Input
                placeholder="Enter your email"
                type="email"
                className="h-12 bg-background/50 border-primary/20"
              />
              <Button size="lg" className="rounded-full px-8">
                Subscribe
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-4">
              No spam, unsubscribe anytime.
            </p>
          </FadeIn>
        </section>
      </div>
    </div>
  );
}
