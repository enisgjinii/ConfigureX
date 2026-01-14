"use client";

import { FadeIn, StaggerContainer } from "@/components/ui/motion-wrapper";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { ArrowRight, Book, Code, Zap, Box, FileText, Video, Search, ChevronRight } from "lucide-react";

const QUICK_START_CARDS = [
  {
    title: "Getting Started",
    description: "Set up your first project in under 5 minutes.",
    icon: Zap,
    href: "/docs/getting-started",
    color: "from-green-500/20 to-emerald-500/20",
  },
  {
    title: "API Reference",
    description: "Full API documentation for developers.",
    icon: Code,
    href: "/docs/api",
    color: "from-blue-500/20 to-cyan-500/20",
  },
  {
    title: "Templates",
    description: "Explore pre-built templates and examples.",
    icon: Box,
    href: "/templates",
    color: "from-purple-500/20 to-pink-500/20",
  },
  {
    title: "Video Tutorials",
    description: "Step-by-step video guides for every feature.",
    icon: Video,
    href: "/docs/tutorials",
    color: "from-orange-500/20 to-red-500/20",
  },
];

const DOC_SECTIONS = [
  {
    title: "Fundamentals",
    items: [
      { title: "Introduction", href: "/docs/intro" },
      { title: "Creating a Project", href: "/docs/create-project" },
      { title: "Uploading Models", href: "/docs/upload-models" },
      { title: "Configuration Options", href: "/docs/config" },
    ],
  },
  {
    title: "Die-lines",
    items: [
      { title: "Die-line Generator", href: "/docs/dieline-generator" },
      { title: "Custom Dimensions", href: "/docs/dimensions" },
      { title: "Export Formats", href: "/docs/export" },
      { title: "Print Guidelines", href: "/docs/print" },
    ],
  },
  {
    title: "3D Viewer",
    items: [
      { title: "Viewer Configuration", href: "/docs/viewer" },
      { title: "Materials & Textures", href: "/docs/materials" },
      { title: "Lighting Setup", href: "/docs/lighting" },
      { title: "Camera Controls", href: "/docs/camera" },
    ],
  },
  {
    title: "Integrations",
    items: [
      { title: "Shopify", href: "/docs/shopify" },
      { title: "WooCommerce", href: "/docs/woocommerce" },
      { title: "Webflow", href: "/docs/webflow" },
      { title: "Custom Embed", href: "/docs/embed" },
    ],
  },
];

const POPULAR_ARTICLES = [
  { title: "How to create your first 3D mockup", icon: "📦" },
  { title: "Understanding die-line specifications", icon: "📐" },
  { title: "Embedding in Shopify", icon: "🛒" },
  { title: "AI Texture Studio guide", icon: "🎨" },
  { title: "Exporting for print production", icon: "🖨️" },
];

export default function DocsPage() {
  return (
    <div className="min-h-screen pt-32 pb-20 px-4 bg-background relative">
      {/* Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[600px] w-[800px] rounded-full bg-primary/5 blur-[150px]" />
      </div>

      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <FadeIn>
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-primary/10 text-primary border-none">Documentation</Badge>
            <h1 className="text-5xl md:text-6xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/60">
              Learn ConfigureX
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              Everything you need to build stunning 3D configurators and packaging mockups.
            </p>
            
            {/* Search */}
            <div className="relative max-w-xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search documentation..."
                className="pl-12 h-14 text-lg bg-card/5 border-primary/10 rounded-full"
              />
              <kbd className="absolute right-4 top-1/2 -translate-y-1/2 px-2 py-1 text-xs bg-muted rounded text-muted-foreground">
                ⌘K
              </kbd>
            </div>
          </div>
        </FadeIn>

        {/* Quick Start Cards */}
        <StaggerContainer className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-16">
          {QUICK_START_CARDS.map((card) => (
            <Link key={card.title} href={card.href}>
              <Card className="h-full bg-card/5 border-primary/10 hover:border-primary/30 transition-all group cursor-pointer overflow-hidden">
                <div className={`absolute inset-0 bg-gradient-to-br ${card.color} opacity-0 group-hover:opacity-100 transition-opacity`} />
                <CardHeader className="relative z-10">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <card.icon className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle className="text-lg group-hover:text-primary transition-colors">{card.title}</CardTitle>
                  <CardDescription>{card.description}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </StaggerContainer>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Doc Sections */}
          <div className="lg:col-span-3">
            <FadeIn>
              <h2 className="text-2xl font-bold mb-8 flex items-center gap-2">
                <Book className="w-6 h-6 text-primary" />
                Documentation
              </h2>
            </FadeIn>
            
            <div className="grid md:grid-cols-2 gap-6">
              {DOC_SECTIONS.map((section, i) => (
                <FadeIn key={section.title} delay={i * 0.1}>
                  <div className="p-6 rounded-2xl bg-card/5 border border-primary/10 hover:border-primary/20 transition-all">
                    <h3 className="text-lg font-bold mb-4">{section.title}</h3>
                    <ul className="space-y-2">
                      {section.items.map((item) => (
                        <li key={item.title}>
                          <Link
                            href={item.href}
                            className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors group"
                          >
                            <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                            <span>{item.title}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <FadeIn delay={0.2}>
              <div className="sticky top-32 space-y-6">
                {/* Popular Articles */}
                <div className="p-6 rounded-2xl bg-card/5 border border-primary/10">
                  <h3 className="font-bold mb-4">Popular Articles</h3>
                  <ul className="space-y-3">
                    {POPULAR_ARTICLES.map((article) => (
                      <li key={article.title}>
                        <Link
                          href="#"
                          className="flex items-start gap-3 text-sm text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <span className="text-lg">{article.icon}</span>
                          <span className="line-clamp-2">{article.title}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Need Help */}
                <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/10 border border-primary/20">
                  <h3 className="font-bold mb-2">Need Help?</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Can't find what you're looking for?
                  </p>
                  <Link href="/contact">
                    <Button size="sm" className="w-full rounded-full">
                      Contact Support
                    </Button>
                  </Link>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </div>
    </div>
  );
}
