"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FadeIn, StaggerContainer } from "@/components/ui/motion-wrapper";
import {
  ArrowRight,
  BookOpen,
  Boxes,
  Braces,
  Search,
  Sparkles,
  Zap,
} from "lucide-react";

const quickStart = [
  {
    title: "Start in 5 minutes",
    description: "Open studio, upload assets, and generate your first preview.",
    href: "/docs/intro",
    icon: Zap,
  },
  {
    title: "API reference",
    description: "Authentication, sessions, models, textures, and webhooks.",
    href: "/docs/api",
    icon: Braces,
  },
  {
    title: "Integrations",
    description: "Connect Shopify, Webflow, WordPress, and custom stacks.",
    href: "/integrations",
    icon: Boxes,
  },
];

const sections = [
  {
    title: "Getting Started",
    icon: "🚀",
    articles: [
      { title: "Introduction to ConfigureX", href: "/docs/intro" },
      { title: "Create your first project", href: "/docs/create-project" },
      { title: "Upload 3D models", href: "/docs/upload-models" },
      { title: "Understand the interface", href: "/docs/interface" },
    ],
  },
  {
    title: "Design & Production",
    icon: "📐",
    articles: [
      { title: "Die-line basics", href: "/docs/dieline-basics" },
      { title: "Custom dimensions", href: "/docs/dimensions" },
      { title: "Export formats", href: "/docs/export" },
      { title: "Print guidelines", href: "/docs/print" },
    ],
  },
  {
    title: "3D Viewer",
    icon: "🎬",
    articles: [
      { title: "Viewer configuration", href: "/docs/viewer" },
      { title: "Materials and textures", href: "/docs/materials" },
      { title: "Lighting setup", href: "/docs/lighting" },
      { title: "Camera and controls", href: "/docs/camera" },
    ],
  },
  {
    title: "AI & Automation",
    icon: "🤖",
    articles: [
      { title: "AI Texture Studio", href: "/docs/ai-studio" },
      { title: "Text-to-pattern generation", href: "/docs/ai-patterns" },
      { title: "AI credits usage", href: "/docs/ai-credits" },
      { title: "Webhook workflows", href: "/docs/webhooks" },
    ],
  },
];

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-background pt-24 md:pt-32 pb-16 md:pb-20">
      <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute left-1/2 top-8 h-[320px] w-[640px] -translate-x-1/2 rounded-full bg-primary/8 blur-[90px]" />
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <section className="rounded-3xl border border-border/60 bg-card/45 p-6 md:p-10 backdrop-blur-xl shadow-xl shadow-black/[0.04]">
            <Badge className="bg-primary/10 text-primary border-none">Documentation</Badge>
            <h1 className="mt-4 text-4xl md:text-6xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/65">
              Learn ConfigureX fast
            </h1>
            <p className="mt-4 max-w-2xl text-muted-foreground md:text-lg">
              Practical guides for building 3D configurators, generating textures,
              integrating commerce, and shipping production-ready workflows.
            </p>

            <div className="mt-6 grid gap-3 md:grid-cols-[1fr_auto]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input className="pl-10 h-11 rounded-xl" placeholder="Search docs topics..." />
              </div>
              <Link href="/docs/api">
                <Button className="h-11 rounded-xl w-full md:w-auto">Open API Reference</Button>
              </Link>
            </div>
          </section>
        </FadeIn>

        <section className="mt-8 grid gap-4 md:grid-cols-3">
          {quickStart.map((item) => (
            <FadeIn key={item.title}>
              <Link href={item.href}>
                <Card className="h-full border-border/60 bg-card/40 hover:border-primary/30 transition-colors">
                  <CardHeader>
                    <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                      <item.icon className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle>{item.title}</CardTitle>
                    <CardDescription>{item.description}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            </FadeIn>
          ))}
        </section>

        <section className="mt-12">
          <FadeIn>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
                <BookOpen className="h-6 w-6 text-primary" />
                Browse by section
              </h2>
              <Link href="/help" className="text-sm text-primary hover:underline">
                Need help?
              </Link>
            </div>
          </FadeIn>

          <StaggerContainer className="grid gap-4 md:grid-cols-2">
            {sections.map((section) => (
              <Card key={section.title} className="border-border/60 bg-card/40">
                <CardHeader>
                  <CardTitle className="text-xl flex items-center gap-2">
                    <span>{section.icon}</span>
                    {section.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {section.articles.map((article) => (
                    <Link
                      key={article.href}
                      href={article.href}
                      className="flex items-center justify-between rounded-lg border border-border/60 px-3 py-2 text-sm hover:border-primary/25 hover:bg-muted/40 transition-colors"
                    >
                      <span>{article.title}</span>
                      <ArrowRight className="h-4 w-4 text-muted-foreground" />
                    </Link>
                  ))}
                </CardContent>
              </Card>
            ))}
          </StaggerContainer>
        </section>

        <FadeIn>
          <section className="mt-12 rounded-2xl border border-border/60 bg-card/45 p-6 md:p-8">
            <div className="flex items-start gap-3">
              <Sparkles className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <h3 className="text-xl font-semibold">Want implementation help?</h3>
                <p className="mt-2 text-muted-foreground">
                  Jump to the Help Center for troubleshooting, support options, and direct contact.
                </p>
                <div className="mt-4 flex gap-2 flex-wrap">
                  <Link href="/help">
                    <Button className="rounded-xl">Open Help Center</Button>
                  </Link>
                  <Link href="/contact">
                    <Button variant="outline" className="rounded-xl">Contact Support</Button>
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
