"use client";

import { useRef } from "react";
import { FadeIn, StaggerContainer } from "@/components/ui/motion-wrapper";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Box, Palette, Code, Layers, Wand2, Zap, Shield, Globe, Check } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const CORE_FEATURES = [
  {
    icon: Box,
    title: "Photorealistic 3D Rendering",
    description: "Powered by Babylon.js 7.0, delivering industry-leading visual fidelity with PBR materials, dynamic lighting, and advanced shadows.",
    details: ["HDRI Environment Support", "Post-processing effects (Bloom, Tone Mapping)", "60 FPS performance optimization"],
    image: "💎",
  },
  {
    icon: Palette,
    title: "Infinite Customization",
    description: "Let customers personalize every detail. From material swapping to custom text engraving, our rule-based engine handles complex logic with ease.",
    details: ["Material & Color Pickers", "Text Engraving & Decals", "Conditional Logic Rules"],
    image: "🎨",
  },
  {
    icon: Code,
    title: "Seamless Integration",
    description: "Works with your existing tech stack. Whether you use Shopify, WooCommerce, or a custom React app, installation is as simple as copying a snippet.",
    details: ["One-line embed code", "React/Vue/Angular SDKs", "REST API for custom builds"],
    image: "🔌",
  },
];

const ADDITIONAL_FEATURES = [
  { icon: Layers, title: "Die-line Generator", description: "Production-ready vector exports" },
  { icon: Wand2, title: "AI Texture Studio", description: "Generate patterns with AI" },
  { icon: Zap, title: "Real-time Preview", description: "Instant visualization updates" },
  { icon: Shield, title: "Enterprise Security", description: "SOC 2 compliant infrastructure" },
  { icon: Globe, title: "Global CDN", description: "Fast loading worldwide" },
];

const USE_CASES = [
  {
    emoji: "📦",
    title: "Packaging Designers",
    description: "Create die-lines, visualize in 3D, and export for print.",
    benefits: ["Parametric dimension input", "Vector die-line export", "3D mockup generation"],
  },
  {
    emoji: "🛋️",
    title: "Furniture Manufacturers",
    description: "Reduce returns and increase confidence with 3D visualization.",
    benefits: ["Fabric and texture visualization", "Modular configuration logic", "AR-ready exports"],
  },
  {
    emoji: "💍",
    title: "Jewelry Designers",
    description: "Showcase intricate details with photorealistic rendering.",
    benefits: ["Accurate metal rendering", "Gemstone refraction effects", "Engraving text preview"],
  },
  {
    emoji: "🏎️",
    title: "Automotive Aftermarket",
    description: "Let enthusiasts build their dream setup.",
    benefits: ["Wheel and rim visualization", "Paint color matching", "Part compatibility checks"],
  },
];

export default function FeaturesPage() {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>(".feature-section").forEach((section, index) => {
        const direction = index % 2 === 0 ? -50 : 50;
        gsap.from(section, {
          scrollTrigger: {
            trigger: section,
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
          x: direction,
          opacity: 0,
          duration: 1,
          ease: "power3.out",
        });
      });
    },
    { scope: containerRef },
  );

  return (
    <div ref={containerRef} className="min-h-screen pt-24 md:pt-32 pb-16 md:pb-20 bg-background">
      {/* Background */}
      <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 h-[400px] w-[400px] md:h-[600px] md:w-[600px] rounded-full bg-primary/10 blur-[100px] md:blur-[150px] opacity-20" />
        <div className="absolute bottom-0 left-0 h-[400px] w-[400px] md:h-[600px] md:w-[600px] rounded-full bg-secondary/10 blur-[100px] md:blur-[150px] opacity-20" />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <section className="text-center mb-16 md:mb-24">
          <FadeIn>
            <Badge className="mb-4 bg-primary/10 text-primary border-none">Features</Badge>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 md:mb-6 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/50">
              Powerful Features
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto px-4">
              Everything you need to build, deploy, and manage stunning 3D product configurators.
            </p>
          </FadeIn>
        </section>

        {/* Core Features - Alternating Layout */}
        <section className="mb-16 md:mb-32 space-y-16 md:space-y-32">
          {CORE_FEATURES.map((feature, index) => (
            <div
              key={feature.title}
              className={`feature-section grid md:grid-cols-2 gap-8 md:gap-12 items-center ${
                index % 2 === 1 ? "md:flex-row-reverse" : ""
              }`}
            >
              <div className={index % 2 === 1 ? "md:order-2" : "md:order-1"}>
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-6">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h2 className="text-2xl md:text-3xl font-bold mb-4">{feature.title}</h2>
                <p className="text-muted-foreground mb-6 text-base md:text-lg">{feature.description}</p>
                <ul className="space-y-3">
                  {feature.details.map((detail) => (
                    <li key={detail} className="flex items-center gap-3 text-sm md:text-base">
                      <Check className="w-5 h-5 text-primary shrink-0" />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div
                className={`${index % 2 === 1 ? "md:order-1" : "md:order-2"} h-[250px] md:h-[400px] bg-secondary/10 rounded-2xl border border-primary/10 flex items-center justify-center relative overflow-hidden group`}
              >
                <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:32px_32px]" />
                <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <span className="text-7xl md:text-9xl">{feature.image}</span>
              </div>
            </div>
          ))}
        </section>

        {/* Additional Features Grid */}
        <section className="mb-16 md:mb-24">
          <FadeIn>
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-8 md:mb-12">
              And Much More
            </h2>
          </FadeIn>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {ADDITIONAL_FEATURES.map((feature, i) => (
              <FadeIn key={feature.title} delay={i * 0.05}>
                <div className="p-4 md:p-6 rounded-xl bg-card/5 border border-primary/10 text-center hover:border-primary/20 transition-all group h-full">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                    <feature.icon className="w-5 h-5 md:w-6 md:h-6 text-primary" />
                  </div>
                  <h3 className="font-bold text-sm md:text-base mb-1">{feature.title}</h3>
                  <p className="text-xs md:text-sm text-muted-foreground">{feature.description}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </section>

        {/* Use Cases */}
        <section className="mb-16 md:mb-24">
          <FadeIn>
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-4">Who Is This For?</h2>
            <p className="text-muted-foreground text-center max-w-2xl mx-auto mb-8 md:mb-12">
              ConfigureX is designed to solve specific challenges for different businesses.
            </p>
          </FadeIn>
          <StaggerContainer className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {USE_CASES.map((useCase) => (
              <Card key={useCase.title} className="bg-card/5 border-primary/10 hover:border-primary/20 transition-all h-full">
                <CardHeader>
                  <div className="text-4xl mb-4">{useCase.emoji}</div>
                  <CardTitle className="text-lg">{useCase.title}</CardTitle>
                  <CardDescription className="text-sm">{useCase.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {useCase.benefits.map((benefit) => (
                      <li key={benefit} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </StaggerContainer>
        </section>

        {/* CTA */}
        <section className="max-w-3xl mx-auto">
          <FadeIn>
            <div className="p-6 md:p-12 rounded-2xl md:rounded-3xl bg-gradient-to-br from-primary/10 to-secondary/10 border border-primary/20 text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-primary/5 blur-3xl" />
              <div className="relative z-10">
                <h2 className="text-2xl md:text-4xl font-bold mb-4 md:mb-6">
                  Ready to transform your products?
                </h2>
                <p className="text-muted-foreground mb-6 md:mb-8 text-base md:text-lg max-w-lg mx-auto">
                  Start your free trial today. No credit card required.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link href="/register">
                    <Button size="lg" className="w-full sm:w-auto rounded-full h-12 md:h-14 px-8 font-bold shadow-lg shadow-primary/20">
                      Get Started Now <ArrowRight className="ml-2 w-4 h-4 md:w-5 md:h-5" />
                    </Button>
                  </Link>
                  <Link href="/showcase">
                    <Button size="lg" variant="outline" className="w-full sm:w-auto rounded-full h-12 md:h-14 px-8">
                      View Examples
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </FadeIn>
        </section>
      </div>
    </div>
  );
}
