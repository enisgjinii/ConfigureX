"use client";

import { FadeIn, StaggerContainer } from "@/components/ui/motion-wrapper";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { ArrowRight, Book, Code, Zap, Box, Video, Search, ChevronRight, ExternalLink, MessageCircle } from "lucide-react";

const QUICK_START_CARDS = [
  {
    title: "Getting Started",
    description: "Set up your first project in under 5 minutes.",
    icon: Zap,
    href: "/studio",
    color: "from-green-500/20 to-emerald-500/20",
    time: "5 min",
  },
  {
    title: "API Reference",
    description: "Full REST API documentation for developers.",
    icon: Code,
    href: "/docs/api",
    color: "from-blue-500/20 to-cyan-500/20",
    time: "Reference",
  },
  {
    title: "Templates",
    description: "Explore pre-built templates and examples.",
    icon: Box,
    href: "/templates",
    color: "from-purple-500/20 to-pink-500/20",
    time: "50+ examples",
  },
  {
    title: "Video Tutorials",
    description: "Step-by-step video guides for every feature.",
    icon: Video,
    href: "/docs/tutorials",
    color: "from-orange-500/20 to-red-500/20",
    time: "15+ videos",
  },
];

const DOC_SECTIONS = [
  {
    title: "Getting Started",
    icon: "🚀",
    items: [
      { title: "Introduction to ConfigureX", href: "/docs/intro", new: false },
      { title: "Creating Your First Project", href: "/docs/create-project", new: false },
      { title: "Uploading 3D Models", href: "/docs/upload-models", new: false },
      { title: "Understanding the Interface", href: "/docs/interface", new: false },
    ],
  },
  {
    title: "Die-line Generator",
    icon: "📐",
    items: [
      { title: "Die-line Basics", href: "/docs/dieline-basics", new: false },
      { title: "Custom Dimensions", href: "/docs/dimensions", new: false },
      { title: "Export Formats (SVG/PDF)", href: "/docs/export", new: false },
      { title: "Print Production Guidelines", href: "/docs/print", new: false },
    ],
  },
  {
    title: "3D Viewer",
    icon: "🎬",
    items: [
      { title: "Viewer Configuration", href: "/docs/viewer", new: false },
      { title: "Materials & Textures", href: "/docs/materials", new: false },
      { title: "Lighting Setup", href: "/docs/lighting", new: false },
      { title: "Camera & Controls", href: "/docs/camera", new: false },
    ],
  },
  {
    title: "Integrations",
    icon: "🔌",
    items: [
      { title: "Shopify Integration", href: "/docs/shopify", new: true },
      { title: "WooCommerce Setup", href: "/docs/woocommerce", new: false },
      { title: "Webflow Embed", href: "/docs/webflow", new: false },
      { title: "Custom HTML Embed", href: "/docs/embed", new: false },
    ],
  },
  {
    title: "AI Features",
    icon: "🤖",
    items: [
      { title: "AI Texture Studio", href: "/docs/ai-studio", new: true },
      { title: "Text-to-Pattern Generation", href: "/docs/ai-patterns", new: true },
      { title: "Smart Background Removal", href: "/docs/ai-background", new: false },
      { title: "AI Credits & Usage", href: "/docs/ai-credits", new: false },
    ],
  },
  {
    title: "API & SDK",
    icon: "💻",
    items: [
      { title: "REST API Overview", href: "/docs/api", new: false },
      { title: "Authentication", href: "/docs/api-auth", new: false },
      { title: "Webhooks", href: "/docs/webhooks", new: false },
      { title: "SDK Libraries", href: "/docs/sdk", new: false },
    ],
  },
];

const POPULAR_ARTICLES = [
  { title: "How to create your first 3D mockup", icon: "📦", views: "12.4K" },
  { title: "Understanding die-line specifications", icon: "📐", views: "8.7K" },
  { title: "Embedding in Shopify stores", icon: "🛒", views: "7.2K" },
  { title: "AI Texture Studio guide", icon: "🎨", views: "6.9K" },
  { title: "Exporting for print production", icon: "🖨️", views: "5.4K" },
];

export default function DocsPage() {
  return (
    <div className="min-h-screen pt-24 md:pt-32 pb-16 md:pb-20 bg-background">
      {/* Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[400px] w-[600px] md:h-[600px] md:w-[800px] rounded-full bg-primary/5 blur-[120px] md:blur-[150px]" />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <section className="text-center mb-12 md:mb-16">
          <FadeIn>
            <Badge className="mb-4 bg-primary/10 text-primary border-none">Documentation</Badge>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/60">
              Learn ConfigureX
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 px-4">
              Everything you need to build stunning 3D configurators and packaging mockups.
            </p>

            {/* Search */}
            <div className="relative max-w-xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search documentation..."
                className="pl-12 h-12 md:h-14 text-base md:text-lg bg-card/5 border-primary/10 rounded-full"
              />
              <kbd className="absolute right-4 top-1/2 -translate-y-1/2 px-2 py-1 text-xs bg-muted rounded text-muted-foreground hidden sm:block">
                ⌘K
              </kbd>
            </div>
          </FadeIn>
        </section>

        {/* Quick Start Cards */}
        <section className="mb-12 md:mb-16">
          <StaggerContainer className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            {QUICK_START_CARDS.map((card) => (
              <Link key={card.title} href={card.href}>
                <Card className="h-full bg-card/5 border-primary/10 hover:border-primary/30 transition-all group cursor-pointer overflow-hidden relative">
                  <div className={`absolute inset-0 bg-gradient-to-br ${card.color} opacity-0 group-hover:opacity-100 transition-opacity`} />
                  <CardHeader className="relative z-10 p-4 md:p-6">
                    <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-3 md:mb-4 group-hover:scale-110 transition-transform">
                      <card.icon className="w-5 h-5 md:w-6 md:h-6 text-primary" />
                    </div>
                    <CardTitle className="text-sm md:text-lg group-hover:text-primary transition-colors">
                      {card.title}
                    </CardTitle>
                    <CardDescription className="text-xs md:text-sm line-clamp-2">
                      {card.description}
                    </CardDescription>
                    <Badge variant="outline" className="text-xs mt-2 w-fit">
                      {card.time}
                    </Badge>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </StaggerContainer>
        </section>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-4 gap-6 md:gap-8">
          {/* Doc Sections */}
          <div className="lg:col-span-3">
            <FadeIn>
              <h2 className="text-xl md:text-2xl font-bold mb-6 md:mb-8 flex items-center gap-2">
                <Book className="w-5 h-5 md:w-6 md:h-6 text-primary" />
                Documentation
              </h2>
            </FadeIn>

            <div className="grid sm:grid-cols-2 gap-4 md:gap-6">
              {DOC_SECTIONS.map((section, i) => (
                <FadeIn key={section.title} delay={i * 0.05}>
                  <div className="p-4 md:p-6 rounded-xl md:rounded-2xl bg-card/5 border border-primary/10 hover:border-primary/20 transition-all h-full">
                    <h3 className="text-base md:text-lg font-bold mb-3 md:mb-4 flex items-center gap-2">
                      <span className="text-xl">{section.icon}</span>
                      {section.title}
                    </h3>
                    <ul className="space-y-2">
                      {section.items.map((item) => (
                        <li key={item.title}>
                          <Link
                            href={item.href}
                            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors group"
                          >
                            <ChevronRight className="w-3 h-3 md:w-4 md:h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                            <span className="flex-1">{item.title}</span>
                            {item.new && (
                              <Badge className="text-[10px] px-1.5 py-0 bg-green-500/20 text-green-500 border-none">
                                NEW
                              </Badge>
                            )}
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
              <div className="lg:sticky lg:top-32 space-y-4 md:space-y-6">
                {/* Popular Articles */}
                <div className="p-4 md:p-6 rounded-xl md:rounded-2xl bg-card/5 border border-primary/10">
                  <h3 className="font-bold mb-3 md:mb-4 text-sm md:text-base">Popular Articles</h3>
                  <ul className="space-y-3">
                    {POPULAR_ARTICLES.map((article) => (
                      <li key={article.title}>
                        <Link
                          href="#"
                          className="flex items-start gap-3 text-xs md:text-sm text-muted-foreground hover:text-foreground transition-colors group"
                        >
                          <span className="text-base md:text-lg shrink-0">{article.icon}</span>
                          <div className="flex-1 min-w-0">
                            <span className="block line-clamp-2 group-hover:text-primary transition-colors">
                              {article.title}
                            </span>
                            <span className="text-xs text-muted-foreground/60">{article.views} views</span>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Need Help */}
                <div className="p-4 md:p-6 rounded-xl md:rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/10 border border-primary/20">
                  <div className="flex items-center gap-2 mb-2">
                    <MessageCircle className="w-4 h-4 md:w-5 md:h-5 text-primary" />
                    <h3 className="font-bold text-sm md:text-base">Need Help?</h3>
                  </div>
                  <p className="text-xs md:text-sm text-muted-foreground mb-4">
                    Can&apos;t find what you&apos;re looking for? Our team is here to help.
                  </p>
                  <div className="space-y-2">
                    <Link href="/help">
                      <Button size="sm" className="w-full rounded-full text-xs md:text-sm">
                        Help Center
                      </Button>
                    </Link>
                    <Link href="/contact">
                      <Button size="sm" variant="outline" className="w-full rounded-full text-xs md:text-sm">
                        Contact Support
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* API Status */}
                <div className="p-4 rounded-xl bg-card/5 border border-primary/10 flex items-center justify-between">
                  <span className="text-xs md:text-sm text-muted-foreground">API Status</span>
                  <Badge className="bg-green-500/20 text-green-500 border-none text-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5 animate-pulse" />
                    Operational
                  </Badge>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </div>
    </div>
  );
}
