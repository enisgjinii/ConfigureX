"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FadeIn, StaggerContainer } from "@/components/ui/motion-wrapper";
import { ArrowRight, CheckCircle2, PlugZap } from "lucide-react";

const featured = [
  {
    name: "Shopify",
    description: "Sync configurable products and connect checkout workflows.",
    status: "Available",
    href: "/docs/shopify",
    points: ["Product sync", "Theme embed", "Store-ready"],
  },
  {
    name: "WooCommerce",
    description: "Integrate 3D product experiences into your WordPress stack.",
    status: "Available",
    href: "/docs/woocommerce",
    points: ["Catalog mapping", "Checkout support", "Flexible setup"],
  },
  {
    name: "Webflow",
    description: "Embed interactive viewers directly into visual site builds.",
    status: "Available",
    href: "/docs/webflow",
    points: ["Responsive embed", "CMS friendly", "Fast launch"],
  },
  {
    name: "BigCommerce",
    description: "Enterprise commerce integration for high-scale catalogs.",
    status: "Beta",
    href: "/docs/bigcommerce",
    points: ["Multi-store", "B2B support", "Headless ready"],
  },
];

const ecosystem = [
  "React",
  "Next.js",
  "Vue",
  "WordPress",
  "Contentful",
  "Strapi",
  "Stripe",
  "PayPal",
  "Zapier",
  "n8n",
  "HubSpot",
  "Salesforce",
];

export default function IntegrationsPage() {
  return (
    <div className="min-h-screen bg-background pt-24 md:pt-32 pb-16 md:pb-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <section className="rounded-3xl border border-border/60 bg-card/45 p-6 md:p-10 backdrop-blur-md">
            <Badge className="bg-primary/10 text-primary border-none">Integrations</Badge>
            <h1 className="mt-4 text-4xl md:text-6xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/65">
              Connect ConfigureX with your stack
            </h1>
            <p className="mt-4 max-w-2xl text-muted-foreground md:text-lg">
              A lightweight, reliable integrations hub for commerce, CMS, and automation workflows.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href="/docs/api">
                <Button className="rounded-xl">API Reference</Button>
              </Link>
              <Link href="/contact">
                <Button variant="outline" className="rounded-xl">Request Integration</Button>
              </Link>
            </div>
          </section>
        </FadeIn>

        <section className="mt-10">
          <FadeIn>
            <h2 className="text-2xl md:text-3xl font-bold">Featured platforms</h2>
          </FadeIn>

          <StaggerContainer className="mt-6 grid gap-4 md:grid-cols-2">
            {featured.map((item) => (
              <Card key={item.name} className="border-border/60 bg-card/40 hover:border-primary/30 transition-colors">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>{item.name}</CardTitle>
                    <Badge variant="outline">{item.status}</Badge>
                  </div>
                  <CardDescription>{item.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    {item.points.map((point) => (
                      <li key={point} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-primary" />
                        {point}
                      </li>
                    ))}
                  </ul>
                  <Link href={item.href} className="mt-4 inline-flex items-center text-sm font-medium text-primary hover:underline">
                    View documentation <ArrowRight className="ml-1 h-4 w-4" />
                  </Link>
                </CardContent>
              </Card>
            ))}
          </StaggerContainer>
        </section>

        <FadeIn>
          <section className="mt-10 rounded-2xl border border-border/60 bg-card/40 p-6">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <PlugZap className="h-5 w-5 text-primary" />
              Ecosystem support
            </h3>
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {ecosystem.map((item) => (
                <div key={item} className="rounded-lg border border-border/60 bg-background/60 px-3 py-2 text-sm">
                  {item}
                </div>
              ))}
            </div>
          </section>
        </FadeIn>
      </div>
    </div>
  );
}
