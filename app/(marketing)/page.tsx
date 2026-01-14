"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Box,
  Layers,
  Printer,
  Sparkles,
  Play,
  ArrowRight,
  Check,
  Users,
  Star,
  ChevronRight,
  MousePointer,
  Code,
  ExternalLink,
} from "lucide-react";
import {
  FadeIn,
  SlideIn,
} from "@/components/ui/motion-wrapper";
import { TextScramble, TextReveal } from "@/components/ui/gsap-text";
import { MagneticButton } from "@/components/ui/magnetic-button";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { LogoMarquee } from "@/components/ui/logo-marquee";
import { Testimonials } from "@/components/testimonials";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { CountUp } from "@/components/ui/gsap-wrappers";
import { BabylonViewer } from "@/components/viewer/babylon-viewer";
import { MODELS } from "@/lib/model-registry";
import { useTheme } from "next-themes";
import { Badge } from "@/components/ui/badge";

gsap.registerPlugin(ScrollTrigger);

const INTEGRATION_LOGOS = [
  { name: "Shopify", icon: "https://cdn.simpleicons.org/shopify/95BF47" },
  { name: "React", icon: "https://cdn.simpleicons.org/react/61DAFB" },
  { name: "Next.js", icon: "https://cdn.simpleicons.org/nextdotjs/000000/ffffff" },
  { name: "Vue", icon: "https://cdn.simpleicons.org/vuedotjs/4FC08D" },
  { name: "Angular", icon: "https://cdn.simpleicons.org/angular/DD0031" },
  { name: "Stripe", icon: "https://cdn.simpleicons.org/stripe/008CDD" },
  { name: "WordPress", icon: "https://cdn.simpleicons.org/wordpress/21759B" },
  { name: "TypeScript", icon: "https://cdn.simpleicons.org/typescript/3178C6" },
];

const FEATURES_BENTO = [
  {
    title: "Die-line Generator",
    description:
      "Production-ready vector SVG/PDF die-lines from any dimension.",
    icon: Printer,
    size: "large",
    gradient: "from-orange-500/20 to-red-500/20",
  },
  {
    title: "3D Mockups",
    description: "Real-time visualization on folded 3D models.",
    icon: Layers,
    size: "small",
    gradient: "from-blue-500/20 to-purple-500/20",
  },
  {
    title: "Smart Warp",
    description: "Auto-warp graphics for curved surfaces.",
    icon: Box,
    size: "small",
    gradient: "from-green-500/20 to-teal-500/20",
  },
  {
    title: "AI Texture Studio",
    description:
      "Generate unique patterns, textures, and label designs using AI.",
    icon: Sparkles,
    size: "large",
    gradient: "from-purple-500/20 to-pink-500/20",
  },
];

const COMPARISON_DATA = [
  { feature: "3D Visualization", configurex: true, others: "Limited" },
  { feature: "Die-line Export", configurex: true, others: false },
  { feature: "AI Texture Generation", configurex: true, others: false },
  { feature: "Real-time Preview", configurex: true, others: "Basic" },
  { feature: "No Watermarks", configurex: true, others: "Paid only" },
  { feature: "Commercial License", configurex: true, others: "Extra cost" },
];

export default function HomePage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const heroTextRef = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const [modelColor, setModelColor] = useState<string | undefined>(undefined);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [activeFeature, setActiveFeature] = useState(0);

  useEffect(() => {
    if (resolvedTheme === "dark") {
      setModelColor("#ffffff");
    } else {
      setModelColor("#10b981");
    }
  }, [resolvedTheme]);

  useGSAP(
    () => {
      const timeLine = gsap.timeline();

      timeLine.from(heroTextRef.current, {
        y: 50,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
      });

      // Floating particles animation
      gsap.utils
        .toArray<HTMLElement>(".floating-particle")
        .forEach((particle, i) => {
          gsap.to(particle, {
            y: "random(-20, 20)",
            x: "random(-10, 10)",
            duration: "random(2, 4)",
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            delay: i * 0.2,
          });
        });

      // Parallax background effect
      gsap.to(".hero-bg-shape", {
        yPercent: 50,
        ease: "none",
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    },
    { scope: heroRef }
  );

  const heroModel =
    MODELS.find((m) => m.id === "packaging-closed") || MODELS[0];

  return (
    <div className="min-h-screen flex-col overflow-x-hidden bg-background font-sans selection:bg-primary/20">
      {/* Animated Mesh Gradient Background */}
      <div className="fixed inset-0 -z-10 h-full w-full bg-background transition-colors duration-500">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
        <div className="hero-bg-shape absolute top-0 right-0 -z-10 h-[400px] w-[400px] md:h-[800px] md:w-[800px] rounded-full bg-primary/10 blur-[100px] md:blur-[150px] opacity-30 animate-pulse" />
        <div className="hero-bg-shape absolute bottom-0 left-0 -z-10 h-[400px] w-[400px] md:h-[800px] md:w-[800px] rounded-full bg-secondary/20 blur-[100px] md:blur-[150px] opacity-30" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[300px] w-[300px] md:h-[600px] md:w-[600px] rounded-full bg-gradient-to-r from-primary/10 to-secondary/10 blur-[80px] opacity-20" />
        <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:40px_40px] dark:bg-grid-white/[0.02] bg-grid-black/[0.03] pointer-events-none" />

        {/* Floating Particles */}
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="floating-particle absolute w-2 h-2 rounded-full bg-primary/30"
            style={{
              top: `${20 + i * 15}%`,
              left: `${10 + i * 15}%`,
            }}
          />
        ))}
      </div>

      {/* Hero Section */}
      <section
        ref={heroRef}
        className="relative pt-28 md:pt-32 pb-16 md:pb-20 px-4 min-h-[95vh] flex flex-col lg:flex-row items-center justify-center overflow-hidden gap-8 lg:gap-12"
      >
        <div
          ref={heroTextRef}
          className="flex-1 max-w-2xl text-center lg:text-left z-10"
        >
          {/* Animated Badge */}
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/20 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6 hover:bg-primary/15 transition-all cursor-default backdrop-blur-sm group">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/70">
              New: AI Texture Studio Available
            </span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold mb-6 text-balance tracking-tight">
            <span className="bg-clip-text text-transparent bg-gradient-to-b from-foreground via-foreground/90 to-foreground/60">
              Design Custom
            </span>
            <br />
            <span className="text-primary drop-shadow-[0_0_30px_rgba(var(--primary),0.4)] inline-block mt-2">
              <TextScramble text="Packaging" />
            </span>
          </h1>

          <div className="text-lg md:text-xl text-muted-foreground mb-8 max-w-xl text-pretty leading-relaxed mx-auto lg:mx-0">
            <TextReveal
              text="Create production-ready die-lines, visualize in 3D, and export for printing. The all-in-one packaging design platform."
              delay={0.8}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start items-center mb-8">
            <Link href="/studio" className="w-full sm:w-auto">
              <MagneticButton className="w-full sm:w-auto">
                <Button
                  size="lg"
                  className="w-full sm:w-auto h-14 px-8 text-lg rounded-full bg-primary hover:bg-primary/90 shadow-[0_0_50px_-12px_var(--primary)] transition-all hover:scale-105 font-bold hover:shadow-[0_0_80px_-12px_var(--primary)] group"
                >
                  Start Creating Free
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </MagneticButton>
            </Link>
            <Link href="/demo" className="w-full sm:w-auto">
              <MagneticButton className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto h-14 px-8 text-lg rounded-full bg-transparent border-primary/30 hover:bg-primary/5 transition-all hover:scale-105 backdrop-blur-sm text-foreground group"
                >
                  <Play className="mr-2 w-5 h-5 group-hover:scale-110 transition-transform" />
                  Watch Demo
                </Button>
              </MagneticButton>
            </Link>
          </div>

          {/* Social Proof Mini */}
          <div className="flex items-center justify-center lg:justify-start gap-4 text-sm text-muted-foreground">
            <div className="flex -space-x-2">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/30 to-secondary/30 border-2 border-background flex items-center justify-center text-xs font-bold"
                >
                  {String.fromCharCode(65 + i)}
                </div>
              ))}
            </div>
            <span>
              Join <strong className="text-foreground">500+</strong> designers
            </span>
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className="w-4 h-4 fill-yellow-500 text-yellow-500"
                />
              ))}
            </div>
          </div>
        </div>

        {/* Hero 3D Model */}
        <div className="flex-1 w-full max-w-[550px] h-[400px] md:h-[500px] relative z-10">
          <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 via-transparent to-secondary/10 rounded-3xl blur-2xl -z-10 animate-pulse" />
          <div className="absolute -inset-4 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-3xl opacity-50 blur-xl -z-10" />
          {modelColor && (
            <BabylonViewer
              modelUrl={heroModel.path}
              className="w-full h-full"
              autoRotate
              color={modelColor}
            />
          )}
          {/* Floating tooltip */}
          <div className="absolute bottom-4 left-4 bg-background/90 backdrop-blur-sm border border-primary/20 rounded-lg px-3 py-2 text-sm shadow-lg">
            <div className="flex items-center gap-2">
              <MousePointer className="w-4 h-4 text-primary" />
              <span className="text-muted-foreground">Drag to rotate</span>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce">
          <span className="text-xs text-muted-foreground uppercase tracking-widest">
            Scroll
          </span>
          <div className="w-6 h-10 rounded-full border-2 border-primary/30 flex items-start justify-center p-2">
            <div className="w-1.5 h-3 rounded-full bg-primary animate-pulse" />
          </div>
        </div>
      </section>

      {/* Trusted By Section */}
      <section className="py-16 border-y border-primary/5 bg-background/50 backdrop-blur-sm">
        <p className="text-center text-sm font-medium text-muted-foreground mb-8 uppercase tracking-widest">
          Trusted by packaging professionals worldwide
        </p>
        <LogoMarquee pauseOnHover className="[--gap:3rem]">
          {INTEGRATION_LOGOS.map((logo) => (
            <div
              key={logo.name}
              className="flex items-center gap-3 text-muted-foreground/50 hover:text-primary transition-colors font-bold text-xl px-4 group"
            >
              <img 
                src={logo.icon} 
                alt={logo.name} 
                className="w-8 h-8 grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-300"
              />
              <span>{logo.name}</span>
            </div>
          ))}
        </LogoMarquee>
      </section>

      {/* Bento Features Grid */}
      <section className="py-24 px-4 relative">
        <div className="max-w-6xl mx-auto">
          <FadeIn>
            <div className="text-center mb-16">
              <Badge className="mb-4 bg-primary/10 text-primary border-none">
                Features
              </Badge>
              <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/60">
                Everything You Need
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                A complete toolkit for packaging designers, from concept to
                production.
              </p>
            </div>
          </FadeIn>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURES_BENTO.map((feature, i) => (
              <Card
                key={feature.title}
                className={cn(
                  "group relative overflow-hidden bg-card/5 border-primary/10 backdrop-blur-md hover:bg-card/10 transition-all duration-500 hover:border-primary/30 hover:-translate-y-1",
                  feature.size === "large" && "lg:col-span-2"
                )}
                onMouseEnter={() => setActiveFeature(i)}
              >
                <div
                  className={cn(
                    "absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br",
                    feature.gradient
                  )}
                />
                <CardHeader className="relative z-10">
                  <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-primary/20 transition-all duration-300">
                    <feature.icon className="w-7 h-7 text-primary" />
                  </div>
                  <CardTitle className="text-xl group-hover:text-primary transition-colors">
                    {feature.title}
                  </CardTitle>
                  <CardDescription className="text-muted-foreground/80">
                    {feature.description}
                  </CardDescription>
                </CardHeader>
                <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ArrowRight className="w-5 h-5 text-primary" />
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Demo Section */}
      <section className="py-24 px-4 border-t border-primary/5 bg-secondary/5 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent" />
        <div className="max-w-6xl mx-auto relative z-10">
          <FadeIn>
            <div className="text-center mb-16">
              <Badge className="mb-4 bg-primary/10 text-primary border-none">
                See It In Action
              </Badge>
              <h2 className="text-4xl md:text-5xl font-bold mb-4">
                From Concept to Print
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Watch how easy it is to create professional packaging designs in
                minutes.
              </p>
            </div>
          </FadeIn>

          <div className="relative grid md:grid-cols-3 gap-8 lg:gap-12">
            {/* Connecting Line */}
            <div className="hidden md:block absolute top-16 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-transparent via-primary/30 to-transparent z-0" />

            {[
              {
                step: 1,
                title: "Choose & Resize",
                desc: "Select a template and input your exact dimensions.",
                icon: "📐",
              },
              {
                step: 2,
                title: "Design in 3D",
                desc: "Upload artwork and see it applied to the folded model.",
                icon: "🎨",
              },
              {
                step: 3,
                title: "Export & Print",
                desc: "Download vector die-lines and high-res renders.",
                icon: "🖨️",
              },
            ].map((item, i) => (
              <SlideIn
                key={item.step}
                direction="up"
                delay={i * 0.15}
                className="text-center relative z-10"
              >
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-card/80 to-card/40 border border-primary/20 flex items-center justify-center mx-auto mb-6 shadow-xl backdrop-blur-sm group hover:scale-105 transition-transform duration-300">
                  <span className="text-4xl">{item.icon}</span>
                </div>
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm shadow-lg">
                  {item.step}
                </div>
                <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm max-w-xs mx-auto">
                  {item.desc}
                </p>
              </SlideIn>
            ))}
          </div>

          <div className="text-center mt-16">
            <Link href="/studio">
              <Button
                size="lg"
                className="rounded-full h-14 px-10 text-lg font-bold shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-shadow"
              >
                Try It Now <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Comparison Section */}
      <section className="py-24 px-4 border-t border-primary/5 bg-background">
        <div className="max-w-4xl mx-auto">
          <FadeIn>
            <div className="text-center mb-16">
              <Badge className="mb-4 bg-primary/10 text-primary border-none">
                Why ConfigureX?
              </Badge>
              <h2 className="text-4xl md:text-5xl font-bold mb-4">
                The Complete Solution
              </h2>
              <p className="text-lg text-muted-foreground">
                See how ConfigureX compares to other tools.
              </p>
            </div>
          </FadeIn>

          <div className="overflow-hidden rounded-2xl border border-primary/10 bg-card/5 backdrop-blur-sm">
            <table className="w-full">
              <thead>
                <tr className="border-b border-primary/10 bg-primary/5">
                  <th className="text-left p-4 font-medium text-muted-foreground">
                    Feature
                  </th>
                  <th className="p-4 font-bold text-lg text-primary">
                    ConfigureX
                  </th>
                  <th className="p-4 font-medium text-muted-foreground">
                    Others
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-primary/5">
                {COMPARISON_DATA.map((row, i) => (
                  <tr key={i} className="hover:bg-primary/5 transition-colors">
                    <td className="p-4 font-medium">{row.feature}</td>
                    <td className="p-4 text-center">
                      {row.configurex === true ? (
                        <Check className="w-6 h-6 text-primary mx-auto" />
                      ) : (
                        <span className="text-muted-foreground">
                          {row.configurex}
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-center text-muted-foreground">
                      {row.others === true ? (
                        <Check className="w-5 h-5 mx-auto" />
                      ) : row.others === false ? (
                        <span className="text-red-500">✕</span>
                      ) : (
                        row.others
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Integrations Section */}
      <section className="py-24 px-4 border-t border-primary/5 bg-secondary/5">
        <div className="max-w-6xl mx-auto">
          <FadeIn>
            <div className="text-center mb-16">
              <Badge className="mb-4 bg-primary/10 text-primary border-none">
                Integrations
              </Badge>
              <h2 className="text-4xl md:text-5xl font-bold mb-4">
                Works With Your Stack
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Embed ConfigureX anywhere with a simple code snippet.
              </p>
            </div>
          </FadeIn>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {INTEGRATION_LOGOS.map((logo) => (
              <div
                key={logo.name}
                className="p-6 rounded-xl bg-card/5 border border-primary/10 hover:border-primary/30 hover:bg-card/10 transition-all group cursor-default"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 relative grayscale group-hover:grayscale-0 transition-all duration-300 group-hover:scale-110">
                    <img 
                      src={logo.icon} 
                      alt={logo.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <span className="font-bold">{logo.name}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link href="/integrations">
              <Button variant="outline" className="rounded-full">
                View All Integrations <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Counter Section */}
      <section className="py-24 px-4 border-t border-primary/5 bg-background">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              {
                value: 500,
                suffix: "+",
                label: "Active Designers",
                icon: Users,
              },
              { value: 10, suffix: "K+", label: "Models Created", icon: Box },
              { value: 50, suffix: "+", label: "Templates", icon: Layers },
              {
                value: 99,
                suffix: "%",
                label: "Satisfaction Rate",
                icon: Star,
              },
            ].map((stat, index) => (
              <FadeIn key={stat.label} delay={index * 0.1}>
                <div className="text-center group p-6 rounded-2xl hover:bg-primary/5 transition-colors">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <stat.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div className="text-4xl md:text-5xl font-bold text-primary mb-2">
                    <CountUp to={stat.value} />
                    {stat.suffix}
                  </div>
                  <p className="text-muted-foreground text-sm font-medium uppercase tracking-wider">
                    {stat.label}
                  </p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <Testimonials />

      {/* Pricing Teaser */}
      <section className="py-24 px-4 border-t border-primary/5 bg-background">
        <div className="max-w-4xl mx-auto text-center">
          <FadeIn>
            <Badge className="mb-4 bg-primary/10 text-primary border-none">
              Pricing
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Start Designing Today
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Get started with our Free tier, or upgrade for 4K exports and
              commercial rights.
            </p>

            <div className="grid md:grid-cols-3 gap-6 mb-10">
              {[
                { name: "Free", price: "€0", desc: "Perfect for trying out" },
                {
                  name: "Pro",
                  price: "€59",
                  desc: "For professionals",
                  popular: true,
                },
                { name: "Empire", price: "€99", desc: "For agencies" },
              ].map((plan) => (
                <div
                  key={plan.name}
                  className={cn(
                    "p-6 rounded-2xl border transition-all",
                    plan.popular
                      ? "bg-primary/10 border-primary shadow-lg shadow-primary/10 scale-105"
                      : "bg-card/5 border-primary/10 hover:border-primary/30"
                  )}
                >
                  {plan.popular && (
                    <Badge className="mb-2 bg-primary text-primary-foreground">
                      Most Popular
                    </Badge>
                  )}
                  <h3 className="text-xl font-bold mb-1">{plan.name}</h3>
                  <p className="text-3xl font-bold text-primary mb-2">
                    {plan.price}
                    <span className="text-sm font-normal text-muted-foreground">
                      /mo
                    </span>
                  </p>
                  <p className="text-sm text-muted-foreground">{plan.desc}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link href="/pricing">
                <Button size="lg" className="rounded-full px-8">
                  View Full Pricing
                </Button>
              </Link>
              <Link href="/register">
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-full px-8"
                >
                  Start Free Trial
                </Button>
              </Link>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 px-4 bg-secondary/5 border-t border-primary/5">
        <div className="max-w-3xl mx-auto">
          <FadeIn>
            <div className="text-center mb-12">
              <Badge className="mb-4 bg-primary/10 text-primary border-none">
                FAQ
              </Badge>
              <h2 className="text-4xl md:text-5xl font-bold">
                Frequently Asked Questions
              </h2>
            </div>
          </FadeIn>
          <Accordion type="single" collapsible className="w-full space-y-3">
            {[
              {
                q: "Is the die-line suitable for manufacturing?",
                a: "Yes! Our vector exports (PDF/SVG) are created with standard cut and fold lines that can be sent directly to your packaging supplier.",
              },
              {
                q: "Do you support custom box shapes?",
                a: "Our library covers standard shapes (Tuck End, Mailer, Pillow, etc.). For custom shapes, you can import your own die-line or request a custom model from our team.",
              },
              {
                q: "Can I export the 3D model?",
                a: "Yes, Pro and Business users can export .GLB or .OBJ files of the folded packaging for use in other 3D software or AR.",
              },
              {
                q: "How does the AI Texture Studio work?",
                a: "Simply describe what you want, and our AI generates unique patterns and textures. You can refine results and apply them directly to your packaging.",
              },
            ].map((item, i) => (
              <AccordionItem
                key={i}
                value={`item-${i}`}
                className="border border-primary/10 rounded-xl px-6 bg-card/5"
              >
                <AccordionTrigger className="text-lg hover:text-primary transition-colors py-5">
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-5">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Final CTA Banner */}
      <section className="py-32 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-primary/5 to-secondary/20 opacity-50" />
        <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:32px_32px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-primary/10 rounded-full blur-[150px] opacity-50" />

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <FadeIn>
            <h2 className="text-4xl md:text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/70">
              Ready to Transform Your Packaging?
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              Join thousands of designers creating stunning packaging mockups.
              Start your free trial today.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link href="/register">
                <MagneticButton>
                  <Button
                    size="lg"
                    className="h-16 px-12 text-lg rounded-full bg-primary hover:bg-primary/90 shadow-[0_0_60px_-15px_var(--primary)] font-bold hover:shadow-[0_0_80px_-15px_var(--primary)] transition-all"
                  >
                    Start Free Trial <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </MagneticButton>
              </Link>
              <Link href="/contact">
                <Button
                  size="lg"
                  variant="outline"
                  className="h-16 px-12 text-lg rounded-full border-primary/30 hover:bg-primary/5"
                >
                  Talk to Sales
                </Button>
              </Link>
            </div>
          </FadeIn>
        </div>
      </section>
    </div>
  );
}
