"use client";

import { FadeIn, StaggerContainer } from "@/components/ui/motion-wrapper";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { ArrowRight, Check, ExternalLink, Code } from "lucide-react";

const FEATURED_INTEGRATIONS = [
  {
    name: "Shopify",
    description: "Add 3D product configurators to your Shopify store with one click.",
    icon: "🛒",
    status: "Available",
    href: "/docs/shopify",
    features: ["Product sync", "Cart integration", "Theme compatible"],
  },
  {
    name: "WooCommerce",
    description: "Seamlessly integrate with your WordPress e-commerce store.",
    icon: "🛍️",
    status: "Available",
    href: "/docs/woocommerce",
    features: ["Product mapping", "Checkout integration", "Customizable"],
  },
  {
    name: "Webflow",
    description: "Embed interactive 3D viewers in your Webflow designs.",
    icon: "🌐",
    status: "Available",
    href: "/docs/webflow",
    features: ["Custom code embed", "Responsive", "CMS integration"],
  },
];

const ALL_INTEGRATIONS = [
  { name: "React", icon: "⚛️", status: "Available", category: "Frameworks" },
  { name: "Next.js", icon: "▲", status: "Available", category: "Frameworks" },
  { name: "Vue.js", icon: "💚", status: "Available", category: "Frameworks" },
  { name: "Angular", icon: "🅰️", status: "Beta", category: "Frameworks" },
  { name: "Svelte", icon: "🔥", status: "Coming Soon", category: "Frameworks" },
  { name: "WordPress", icon: "📝", status: "Available", category: "CMS" },
  { name: "Squarespace", icon: "⬜", status: "Coming Soon", category: "CMS" },
  { name: "Wix", icon: "✨", status: "Coming Soon", category: "CMS" },
  { name: "Zapier", icon: "⚡", status: "Available", category: "Automation" },
  { name: "Make", icon: "🔗", status: "Beta", category: "Automation" },
  { name: "Stripe", icon: "💳", status: "Available", category: "Payments" },
  { name: "PayPal", icon: "🅿️", status: "Available", category: "Payments" },
];

const CATEGORIES = ["All", "E-commerce", "Frameworks", "CMS", "Automation", "Payments"];

export default function IntegrationsPage() {
  return (
    <div className="min-h-screen pt-24 md:pt-32 pb-16 md:pb-20 bg-background">
      {/* Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 right-0 h-[600px] w-[600px] rounded-full bg-primary/10 blur-[150px] opacity-20" />
        <div className="absolute bottom-0 left-0 h-[600px] w-[600px] rounded-full bg-secondary/10 blur-[150px] opacity-20" />
      </div>

      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <FadeIn>
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-primary/10 text-primary border-none">Integrations</Badge>
            <h1 className="text-5xl md:text-6xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/60">
              Connect Everything
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Integrate ConfigureX with your favorite tools and platforms in minutes.
            </p>
          </div>
        </FadeIn>

        {/* Featured Integrations */}
        <section className="mb-20">
          <FadeIn>
            <h2 className="text-2xl font-bold mb-8">Featured Integrations</h2>
          </FadeIn>
          <StaggerContainer className="grid md:grid-cols-3 gap-6">
            {FEATURED_INTEGRATIONS.map((integration) => (
              <Card
                key={integration.name}
                className="bg-card/5 border-primary/10 hover:border-primary/30 transition-all group overflow-hidden"
              >
                <CardHeader>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-5xl">{integration.icon}</span>
                    <Badge variant="outline" className="text-xs text-green-500 border-green-500/30">
                      {integration.status}
                    </Badge>
                  </div>
                  <CardTitle className="text-xl group-hover:text-primary transition-colors">
                    {integration.name}
                  </CardTitle>
                  <CardDescription>{integration.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 mb-6">
                    {integration.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Check className="w-4 h-4 text-primary" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Link href={integration.href}>
                    <Button variant="outline" className="w-full rounded-full group/btn">
                      View Docs <ArrowRight className="ml-2 w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </StaggerContainer>
        </section>

        {/* All Integrations */}
        <section className="mb-20">
          <FadeIn>
            <h2 className="text-2xl font-bold mb-4">All Integrations</h2>
            <div className="flex gap-2 mb-8 flex-wrap">
              {CATEGORIES.map((cat, i) => (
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
          </FadeIn>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {ALL_INTEGRATIONS.map((integration) => (
              <div
                key={integration.name}
                className="p-4 rounded-xl bg-card/5 border border-primary/10 hover:border-primary/30 transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-3xl group-hover:scale-110 transition-transform">{integration.icon}</span>
                  <div>
                    <h3 className="font-bold group-hover:text-primary transition-colors">{integration.name}</h3>
                    <Badge
                      variant="outline"
                      className={`text-xs ${
                        integration.status === "Available"
                          ? "text-green-500 border-green-500/30"
                          : integration.status === "Beta"
                          ? "text-yellow-500 border-yellow-500/30"
                          : "text-muted-foreground border-muted-foreground/30"
                      }`}
                    >
                      {integration.status}
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* API Section */}
        <section className="mb-20">
          <FadeIn>
            <div className="p-8 md:p-12 rounded-3xl bg-gradient-to-br from-primary/10 to-secondary/10 border border-primary/20">
              <div className="grid md:grid-cols-2 gap-8 items-center">
                <div>
                  <div className="w-14 h-14 rounded-xl bg-primary/20 flex items-center justify-center mb-6">
                    <Code className="w-7 h-7 text-primary" />
                  </div>
                  <h2 className="text-3xl font-bold mb-4">Build Custom Integrations</h2>
                  <p className="text-muted-foreground mb-6">
                    Use our powerful REST API to build custom integrations for your specific needs.
                    Full TypeScript support included.
                  </p>
                  <div className="flex gap-4">
                    <Link href="/docs/api">
                      <Button className="rounded-full">
                        API Documentation
                      </Button>
                    </Link>
                    <Link href="/contact">
                      <Button variant="outline" className="rounded-full">
                        Request Integration
                      </Button>
                    </Link>
                  </div>
                </div>
                <div className="bg-background/50 rounded-xl p-6 font-mono text-sm border border-primary/10 overflow-x-auto">
                  <pre className="text-xs md:text-sm">
                    <code>
                      <span className="text-muted-foreground">{"// Quick example"}</span>{"\n"}
                      <span className="text-primary">const</span> configurex = <span className="text-green-500">new</span> ConfigureX({"{"}){"\n"}
                      {"  "}apiKey: <span className="text-yellow-500">{'"your_api_key"'}</span>{"\n"}
                      {"}"});{"\n\n"}
                      <span className="text-muted-foreground">{"// Create a mockup"}</span>{"\n"}
                      <span className="text-primary">const</span> mockup = <span className="text-green-500">await</span> configurex{"\n"}
                      {"  "}.create({"{"} template: <span className="text-yellow-500">{'"box"'}</span> {"}"});
                    </code>
                  </pre>
                </div>
              </div>
            </div>
          </FadeIn>
        </section>

        {/* CTA */}
        <section className="text-center">
          <FadeIn>
            <h2 className="text-3xl font-bold mb-4">Don&apos;t See Your Platform?</h2>
            <p className="text-muted-foreground mb-6 max-w-lg mx-auto">
              We&apos;re constantly adding new integrations. Let us know what you need.
            </p>
            <Link href="/contact">
              <Button size="lg" variant="outline" className="rounded-full">
                Request an Integration <ExternalLink className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </FadeIn>
        </section>
      </div>
    </div>
  );
}
