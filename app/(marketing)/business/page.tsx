"use client";

import { FadeIn, StaggerContainer } from "@/components/ui/motion-wrapper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { ArrowRight, Check, Shield, Users, Zap, Globe, Lock, Headphones, Building, BarChart3, Code } from "lucide-react";

const ENTERPRISE_FEATURES = [
  {
    icon: Code,
    title: "Headless API",
    description: "Integrate our 3D rendering engine directly into your e-commerce store, CRM, or ERP. Generate renders programmatically with our REST API.",
    features: ["RESTful API", "Webhook Events", "SDK Libraries"],
  },
  {
    icon: Users,
    title: "Team Collaboration",
    description: "Shared workspaces for your entire design team. Manage assets, review mockups, and control access rights centrally.",
    features: ["Role-Based Access", "Shared Libraries", "Version History"],
  },
  {
    icon: Shield,
    title: "Enterprise Security",
    description: "SOC 2 compliant infrastructure with SSO/SAML support. Run on private cloud or on-premise deployment options.",
    features: ["SSO/SAML", "SOC 2 Type II", "Private Cloud"],
  },
];

const SOLUTIONS = [
  {
    title: "Manufacturing & CPG",
    description: "Streamline product visualization for your manufacturing pipeline.",
    icon: Building,
    benefits: ["Reduce prototyping costs", "Faster time-to-market", "Consistent brand assets"],
  },
  {
    title: "Agencies & Studios",
    description: "Scale your client work with white-label 3D solutions.",
    icon: BarChart3,
    benefits: ["White-label exports", "Client portals", "Bulk processing"],
  },
  {
    title: "E-commerce Platforms",
    description: "Boost conversions with interactive product experiences.",
    icon: Globe,
    benefits: ["Reduce returns by 40%", "Increase engagement", "AR-ready exports"],
  },
];

const ENTERPRISE_BENEFITS = [
  "Unlimited API calls",
  "SSO & SAML integration",
  "Dedicated success manager",
  "Custom SLA agreements",
  "Priority support 24/7",
  "On-premise deployment",
  "Custom integrations",
  "Training & onboarding",
];

export default function BusinessPage() {
  return (
    <div className="min-h-screen pt-24 md:pt-32 pb-16 md:pb-20 bg-background">
      {/* Background */}
      <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 h-[400px] w-[400px] md:h-[600px] md:w-[600px] rounded-full bg-primary/10 blur-[100px] md:blur-[150px] opacity-20" />
        <div className="absolute bottom-0 left-0 h-[400px] w-[400px] md:h-[600px] md:w-[600px] rounded-full bg-secondary/10 blur-[100px] md:blur-[150px] opacity-20" />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero */}
        <section className="text-center mb-16 md:mb-24">
          <FadeIn>
            <Badge className="mb-4 bg-primary/10 text-primary border-none">Enterprise</Badge>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 md:mb-6 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/60">
              Built for Scale
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 md:mb-10 px-4">
              Enterprise-grade 3D product configuration with API access, team collaboration, 
              and dedicated support. Perfect for agencies, manufacturers, and platforms.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/contact">
                <Button size="lg" className="w-full sm:w-auto rounded-full h-12 md:h-14 px-8 font-bold text-base md:text-lg">
                  Contact Sales <ArrowRight className="ml-2 w-4 h-4 md:w-5 md:h-5" />
                </Button>
              </Link>
              <Link href="/docs/api">
                <Button size="lg" variant="outline" className="w-full sm:w-auto rounded-full h-12 md:h-14 px-8 text-base md:text-lg">
                  View API Docs
                </Button>
              </Link>
            </div>
          </FadeIn>
        </section>

        {/* Enterprise Features */}
        <section className="mb-16 md:mb-24">
          <FadeIn>
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-8 md:mb-12">
              Enterprise-Grade Infrastructure
            </h2>
          </FadeIn>
          <StaggerContainer className="grid md:grid-cols-3 gap-6">
            {ENTERPRISE_FEATURES.map((feature) => (
              <Card key={feature.title} className="bg-card/5 border-primary/10 hover:border-primary/20 transition-all">
                <CardHeader>
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                  <CardDescription className="text-base">{feature.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {feature.features.map((f) => (
                      <Badge key={f} variant="outline" className="text-xs">
                        {f}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </StaggerContainer>
        </section>

        {/* Solutions by Industry */}
        <section className="mb-16 md:mb-24">
          <FadeIn>
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-4">
              Solutions for Every Industry
            </h2>
            <p className="text-muted-foreground text-center max-w-lg mx-auto mb-8 md:mb-12">
              Tailored solutions for your specific business needs.
            </p>
          </FadeIn>
          <div className="grid md:grid-cols-3 gap-6">
            {SOLUTIONS.map((solution, i) => (
              <FadeIn key={solution.title} delay={i * 0.1}>
                <div className="p-6 rounded-2xl bg-card/5 border border-primary/10 hover:border-primary/20 transition-all h-full">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                    <solution.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{solution.title}</h3>
                  <p className="text-muted-foreground mb-4">{solution.description}</p>
                  <ul className="space-y-2">
                    {solution.benefits.map((benefit) => (
                      <li key={benefit} className="flex items-center gap-2 text-sm">
                        <Check className="w-4 h-4 text-primary shrink-0" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </FadeIn>
            ))}
          </div>
        </section>

        {/* Enterprise Plan CTA */}
        <section className="mb-16 md:mb-24">
          <FadeIn>
            <div className="p-6 md:p-12 rounded-2xl md:rounded-3xl bg-gradient-to-br from-primary/10 to-secondary/10 border border-primary/20">
              <div className="grid md:grid-cols-2 gap-8 items-center">
                <div>
                  <Badge className="mb-4 bg-primary text-primary-foreground">Enterprise</Badge>
                  <h2 className="text-2xl md:text-3xl font-bold mb-4">
                    ConfigureX for Enterprise
                  </h2>
                  <p className="text-muted-foreground mb-6">
                    Custom solutions built for your organization&apos;s unique requirements. 
                    Dedicated support, flexible deployment, and unlimited scale.
                  </p>
                  <div className="grid grid-cols-2 gap-3 mb-6">
                    {ENTERPRISE_BENEFITS.map((benefit) => (
                      <div key={benefit} className="flex items-center gap-2 text-sm">
                        <Check className="w-4 h-4 text-primary shrink-0" />
                        <span>{benefit}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="text-center md:text-right">
                  <div className="inline-block p-6 md:p-8 rounded-2xl bg-background/50 border border-primary/20">
                    <p className="text-sm text-muted-foreground mb-2">Starting at</p>
                    <p className="text-4xl md:text-5xl font-bold text-primary mb-2">Custom</p>
                    <p className="text-sm text-muted-foreground mb-6">Tailored to your needs</p>
                    <Link href="/contact">
                      <Button size="lg" className="w-full rounded-full font-bold">
                        Get a Custom Quote
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </FadeIn>
        </section>

        {/* Trust Badges */}
        <section className="text-center">
          <FadeIn>
            <p className="text-sm text-muted-foreground mb-6">Trusted by leading companies</p>
            <div className="flex flex-wrap justify-center gap-8 text-3xl md:text-4xl opacity-50">
              <span>🏭</span>
              <span>🏢</span>
              <span>🏪</span>
              <span>🏬</span>
              <span>🏛️</span>
            </div>
          </FadeIn>
        </section>
      </div>
    </div>
  );
}
