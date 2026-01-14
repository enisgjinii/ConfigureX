"use client";

import { FadeIn, StaggerContainer } from "@/components/ui/motion-wrapper";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { ArrowRight, Book, FileQuestion, Headphones, MessageCircle, Search, Video, Zap, Mail, ChevronRight } from "lucide-react";

const HELP_CATEGORIES = [
  {
    title: "Getting Started",
    description: "New to ConfigureX? Start here.",
    icon: Zap,
    articles: 12,
    color: "from-green-500/20 to-emerald-500/20",
  },
  {
    title: "Account & Billing",
    description: "Manage your subscription and payments.",
    icon: FileQuestion,
    articles: 8,
    color: "from-blue-500/20 to-cyan-500/20",
  },
  {
    title: "Die-line Generator",
    description: "Create production-ready die-lines.",
    icon: Book,
    articles: 15,
    color: "from-purple-500/20 to-pink-500/20",
  },
  {
    title: "3D Viewer",
    description: "Configure and embed 3D viewers.",
    icon: Video,
    articles: 18,
    color: "from-orange-500/20 to-red-500/20",
  },
];

const POPULAR_ARTICLES = [
  { title: "How to create your first mockup", views: "4.2K" },
  { title: "Understanding export formats", views: "3.8K" },
  { title: "Embedding on Shopify", views: "3.1K" },
  { title: "Custom dimensions guide", views: "2.9K" },
  { title: "AI Texture Studio tutorial", views: "2.7K" },
  { title: "Troubleshooting 3D viewer", views: "2.4K" },
];

const CONTACT_OPTIONS = [
  {
    title: "Email Support",
    description: "Get help via email within 24 hours.",
    icon: Mail,
    action: "Send Email",
    href: "mailto:support@configurex.com",
  },
  {
    title: "Live Chat",
    description: "Chat with our team in real-time.",
    icon: MessageCircle,
    action: "Start Chat",
    href: "#",
  },
  {
    title: "Book a Call",
    description: "Schedule a video call with an expert.",
    icon: Headphones,
    action: "Book Now",
    href: "/contact",
  },
];

export default function HelpPage() {
  return (
    <div className="min-h-screen pt-24 md:pt-32 pb-16 md:pb-20 bg-background">
      {/* Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[600px] w-[800px] rounded-full bg-primary/5 blur-[150px]" />
      </div>

      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <FadeIn>
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-primary/10 text-primary border-none">Help Center</Badge>
            <h1 className="text-5xl md:text-6xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/60">
              How can we help?
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              Search our knowledge base or browse categories below.
            </p>
            
            {/* Search */}
            <div className="relative max-w-xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search for answers..."
                className="pl-12 h-14 text-lg bg-card/5 border-primary/10 rounded-full"
              />
            </div>
          </div>
        </FadeIn>

        {/* Categories Grid */}
        <section className="mb-16">
          <StaggerContainer className="grid md:grid-cols-2 gap-4">
            {HELP_CATEGORIES.map((category) => (
              <Card
                key={category.title}
                className="bg-card/5 border-primary/10 hover:border-primary/30 transition-all group cursor-pointer overflow-hidden"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${category.color} opacity-0 group-hover:opacity-100 transition-opacity`} />
                <CardHeader className="relative z-10">
                  <div className="flex items-start justify-between">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <category.icon className="w-6 h-6 text-primary" />
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {category.articles} articles
                    </Badge>
                  </div>
                  <CardTitle className="text-xl group-hover:text-primary transition-colors">
                    {category.title}
                  </CardTitle>
                  <CardDescription>{category.description}</CardDescription>
                </CardHeader>
                <CardContent className="relative z-10">
                  <Button variant="ghost" size="sm" className="p-0 h-auto text-primary group/btn">
                    Browse articles <ChevronRight className="ml-1 w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </StaggerContainer>
        </section>

        {/* Popular Articles */}
        <section className="mb-16">
          <FadeIn>
            <h2 className="text-2xl font-bold mb-8">Popular Articles</h2>
          </FadeIn>
          <div className="grid md:grid-cols-2 gap-3">
            {POPULAR_ARTICLES.map((article, i) => (
              <FadeIn key={article.title} delay={i * 0.05}>
                <Link
                  href="#"
                  className="flex items-center justify-between p-4 rounded-xl bg-card/5 border border-primary/10 hover:border-primary/30 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                      {i + 1}
                    </div>
                    <span className="group-hover:text-primary transition-colors">{article.title}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">{article.views} views</span>
                </Link>
              </FadeIn>
            ))}
          </div>
        </section>

        {/* Contact Options */}
        <section className="mb-16">
          <FadeIn>
            <h2 className="text-2xl font-bold mb-8 text-center">Still Need Help?</h2>
          </FadeIn>
          <StaggerContainer className="grid md:grid-cols-3 gap-6">
            {CONTACT_OPTIONS.map((option) => (
              <Card
                key={option.title}
                className="bg-card/5 border-primary/10 hover:border-primary/30 transition-all text-center"
              >
                <CardHeader>
                  <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <option.icon className="w-7 h-7 text-primary" />
                  </div>
                  <CardTitle className="text-lg">{option.title}</CardTitle>
                  <CardDescription>{option.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Link href={option.href}>
                    <Button variant="outline" className="rounded-full w-full">
                      {option.action}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </StaggerContainer>
        </section>

        {/* System Status */}
        <section className="text-center p-8 rounded-2xl bg-card/5 border border-primary/10">
          <FadeIn>
            <div className="flex items-center justify-center gap-2 mb-2">
              <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
              <span className="font-bold">All Systems Operational</span>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Last updated: January 14, 2026 at 6:00 PM CET
            </p>
            <Link href="#">
              <Button variant="ghost" size="sm" className="text-primary">
                View Status Page <ArrowRight className="ml-1 w-4 h-4" />
              </Button>
            </Link>
          </FadeIn>
        </section>
      </div>
    </div>
  );
}
