"use client";

import { FadeIn, StaggerContainer } from "@/components/ui/motion-wrapper";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import {
  ArrowRight,
  Book,
  CalendarDays,
  CircleHelp,
  CreditCard,
  FileQuestion,
  Headphones,
  LifeBuoy,
  Mail,
  MessageCircle,
  Search,
  Sparkles,
  Video,
  Zap,
} from "lucide-react";

const HELP_CATEGORIES = [
  {
    title: "Getting Started",
    description: "New to ConfigureX? Start here.",
    icon: Zap,
    articles: 12,
    href: "/docs/intro",
    color: "from-emerald-500/25 to-green-500/10",
  },
  {
    title: "Account & Billing",
    description: "Manage your subscription and payments.",
    icon: CreditCard,
    articles: 8,
    href: "/pricing",
    color: "from-blue-500/20 to-cyan-500/10",
  },
  {
    title: "Die-line Generator",
    description: "Create production-ready die-lines.",
    icon: Book,
    articles: 15,
    href: "/docs/dieline-basics",
    color: "from-fuchsia-500/20 to-purple-500/10",
  },
  {
    title: "3D Viewer",
    description: "Configure and embed 3D viewers.",
    icon: Video,
    articles: 18,
    href: "/docs/viewer",
    color: "from-orange-500/20 to-rose-500/10",
  },
];

const POPULAR_ARTICLES = [
  { title: "How to create your first mockup", views: "4.2K", href: "/docs/create-project" },
  { title: "Understanding export formats", views: "3.8K", href: "/docs/export" },
  { title: "Embedding on Shopify", views: "3.1K", href: "/docs/shopify" },
  { title: "Custom dimensions guide", views: "2.9K", href: "/docs/dimensions" },
  { title: "AI Texture Studio tutorial", views: "2.7K", href: "/docs/ai-studio" },
  { title: "Troubleshooting 3D viewer", views: "2.4K", href: "/docs/viewer" },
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
    href: "/contact",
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
      <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute top-12 left-1/2 -translate-x-1/2 h-[360px] w-[620px] rounded-full bg-primary/10 blur-[90px]" />
        <div className="absolute top-[35%] right-[8%] h-40 w-40 rounded-full bg-blue-500/10 blur-[80px]" />
        <div className="absolute bottom-[8%] left-[10%] h-40 w-40 rounded-full bg-fuchsia-500/10 blur-[80px]" />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <FadeIn>
          <div className="mb-12 rounded-3xl border border-border/60 bg-card/50 backdrop-blur-xl p-6 md:p-10 shadow-xl shadow-black/[0.04]">
            <div className="flex flex-col gap-7">
              <div className="space-y-4 text-center md:text-left">
                <Badge className="bg-primary/10 text-primary border-none">Help Center</Badge>
                <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/65">
                  How can we help today?
                </h1>
                <p className="text-base md:text-lg text-muted-foreground max-w-2xl">
                  Find answers quickly, browse popular docs, or contact the team when you need hands-on support.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    placeholder="Search guides, tutorials, integrations..."
                    className="pl-12 h-12 md:h-14 text-base bg-background/70 border-primary/20 rounded-xl"
                  />
                </div>
                <div className="flex flex-wrap gap-2 md:justify-end">
                  <Link href="/docs">
                    <Button className="rounded-xl">Open Docs</Button>
                  </Link>
                  <Link href="/contact">
                    <Button variant="outline" className="rounded-xl">
                      Contact Team
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-border/60 bg-background/70 px-4 py-3 text-sm">
                  <p className="font-semibold">Average reply time</p>
                  <p className="text-muted-foreground">&lt; 24 hours</p>
                </div>
                <div className="rounded-xl border border-border/60 bg-background/70 px-4 py-3 text-sm">
                  <p className="font-semibold">Docs available</p>
                  <p className="text-muted-foreground">60+ articles</p>
                </div>
                <div className="rounded-xl border border-border/60 bg-background/70 px-4 py-3 text-sm">
                  <p className="font-semibold">API status</p>
                  <p className="text-emerald-600 dark:text-emerald-400">Operational</p>
                </div>
                <div className="rounded-xl border border-border/60 bg-background/70 px-4 py-3 text-sm">
                  <p className="font-semibold">Priority support</p>
                  <p className="text-muted-foreground">Pro & Enterprise</p>
                </div>
              </div>
            </div>
          </div>
        </FadeIn>

        {/* Categories Grid */}
        <section className="mb-14">
          <FadeIn>
            <div className="mb-6 flex items-center justify-between gap-3">
              <h2 className="text-2xl md:text-3xl font-bold">Browse by topic</h2>
              <Link href="/docs" className="text-sm text-primary hover:underline">
                View all documentation
              </Link>
            </div>
          </FadeIn>
          <StaggerContainer className="grid md:grid-cols-2 gap-4">
            {HELP_CATEGORIES.map((category) => (
              <Link key={category.title} href={category.href}>
                <Card className="h-full overflow-hidden border-border/60 bg-card/40 backdrop-blur-md hover:border-primary/30 transition-all duration-200 group cursor-pointer">
                  <div className={`absolute inset-0 bg-gradient-to-br ${category.color} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
                  <CardHeader className="relative z-10">
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center group-hover:scale-105 transition-transform">
                        <category.icon className="w-5 h-5 text-primary" />
                      </div>
                      <Badge variant="outline" className="text-[11px]">
                        {category.articles} articles
                      </Badge>
                    </div>
                    <CardTitle className="text-xl group-hover:text-primary transition-colors">
                      {category.title}
                    </CardTitle>
                    <CardDescription>{category.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="relative z-10 pt-0">
                    <span className="inline-flex items-center text-sm text-primary font-medium">
                      Browse articles <ArrowRight className="ml-1 h-4 w-4" />
                    </span>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </StaggerContainer>
        </section>

        {/* Popular Articles */}
        <section className="mb-14 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <FadeIn>
              <h2 className="text-2xl md:text-3xl font-bold mb-6">Popular articles</h2>
            </FadeIn>
            <div className="grid gap-3">
              {POPULAR_ARTICLES.map((article, i) => (
                <FadeIn key={article.title} delay={i * 0.04}>
                  <Link
                    href={article.href}
                    className="flex items-center justify-between rounded-xl border border-border/60 bg-card/40 px-4 py-3.5 hover:border-primary/30 transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">
                        {i + 1}
                      </div>
                      <span className="font-medium group-hover:text-primary transition-colors">
                        {article.title}
                      </span>
                    </div>
                    <span className="text-xs sm:text-sm text-muted-foreground">{article.views} views</span>
                  </Link>
                </FadeIn>
              ))}
            </div>
          </div>

          <FadeIn>
            <Card className="border-border/60 bg-card/45 backdrop-blur-md h-fit">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                  <Sparkles className="h-5 w-5 text-primary" />
                  Quick links
                </CardTitle>
                <CardDescription>
                  Jump straight to the most useful resources.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Link href="/studio" className="flex items-center justify-between rounded-lg border border-border/60 px-3 py-2 text-sm hover:bg-muted/50">
                  <span>Open Design Studio</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/studio/images" className="flex items-center justify-between rounded-lg border border-border/60 px-3 py-2 text-sm hover:bg-muted/50">
                  <span>AI Texture Studio</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/docs/api" className="flex items-center justify-between rounded-lg border border-border/60 px-3 py-2 text-sm hover:bg-muted/50">
                  <span>API Reference</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/integrations" className="flex items-center justify-between rounded-lg border border-border/60 px-3 py-2 text-sm hover:bg-muted/50">
                  <span>Integrations</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </CardContent>
            </Card>
          </FadeIn>
        </section>

        {/* Contact Options */}
        <section className="mb-14">
          <FadeIn>
            <h2 className="text-2xl md:text-3xl font-bold mb-6 text-center">Still need help?</h2>
            <p className="text-muted-foreground text-center max-w-2xl mx-auto mb-8">
              Choose your preferred support channel and we’ll help you move forward fast.
            </p>
          </FadeIn>
          <StaggerContainer className="grid md:grid-cols-3 gap-4">
            {CONTACT_OPTIONS.map((option) => (
              <Card
                key={option.title}
                className="border-border/60 bg-card/45 hover:border-primary/30 transition-all text-center"
              >
                <CardHeader>
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                    <option.icon className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle className="text-lg">{option.title}</CardTitle>
                  <CardDescription>{option.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Link href={option.href}>
                    <Button variant="outline" className="rounded-xl w-full">
                      {option.action}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </StaggerContainer>
        </section>

        {/* System Status */}
        <section className="grid gap-4 md:grid-cols-3">
          <FadeIn className="md:col-span-2">
            <div className="rounded-2xl border border-border/60 bg-card/45 p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    All systems operational
                  </div>
                  <p className="mt-3 text-sm text-muted-foreground">
                    Last updated: January 14, 2026 at 6:00 PM CET
                  </p>
                </div>
                <LifeBuoy className="h-5 w-5 text-primary" />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href="/docs">
                  <Button variant="outline" size="sm" className="rounded-lg">View Docs</Button>
                </Link>
                <Link href="/contact">
                  <Button size="sm" className="rounded-lg">Open Support Ticket</Button>
                </Link>
              </div>
            </div>
          </FadeIn>

          <FadeIn>
            <Card className="border-border/60 bg-card/45 h-full">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-primary" />
                  Support hours
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-1">
                <p>Mon – Fri: 09:00 – 18:00 CET</p>
                <p>Enterprise: 24/7 priority lane</p>
                <p className="pt-1 text-foreground font-medium">Avg. first response: under 24h</p>
              </CardContent>
            </Card>
          </FadeIn>
        </section>

        <section className="mt-14">
          <FadeIn>
            <div className="rounded-2xl border border-border/60 bg-card/40 p-6 md:p-8">
              <h3 className="text-xl md:text-2xl font-bold mb-3">Can’t find your answer?</h3>
              <p className="text-muted-foreground mb-5 max-w-2xl">
                Send a quick message with screenshots or project details, and we’ll point you to the exact fix.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="mailto:support@configurex.com">
                  <Button className="rounded-xl">
                    <Mail className="mr-2 h-4 w-4" />
                    Email support
                  </Button>
                </Link>
                <Link href="/contact">
                  <Button variant="outline" className="rounded-xl">
                    <CircleHelp className="mr-2 h-4 w-4" />
                    Open contact form
                  </Button>
                </Link>
                <Link href="/docs">
                  <Button variant="ghost" className="rounded-xl text-primary">
                    <FileQuestion className="mr-2 h-4 w-4" />
                    Browse full docs
                  </Button>
                </Link>
              </div>
            </div>
          </FadeIn>
        </section>
      </div>
    </div>
  );
}
