"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { CubeIcon, PaletteIcon, CodeIcon, UsersIcon } from "@/components/icons";
import { Box, Layers, Printer, Sparkles } from "lucide-react";
import {
  FadeIn,
  SlideIn,
  StaggerContainer,
  ScaleIn,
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
import { CheckIcon, ArrowRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export default function HomePage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const heroTextRef = useRef<HTMLDivElement>(null);
  const { theme, resolvedTheme } = useTheme();
  const [modelColor, setModelColor] = useState<string | undefined>(undefined);

  useEffect(() => {
    // Light mode -> Green (#10b981), Dark mode -> White (#ffffff)
    if (resolvedTheme === "dark") {
      setModelColor("#ffffff");
    } else {
      setModelColor("#10b981");
    }
  }, [resolvedTheme]);

  useGSAP(
    () => {
      const timeLine = gsap.timeline();

      // Simple hero fade-in sequence
      timeLine.from(heroTextRef.current, {
        y: 50,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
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
    { scope: heroRef },
  );

  // Find the luxury box model
  const heroModel =
    MODELS.find((m) => m.id === "packaging-closed") || MODELS[0];

  return (
    <div className="min-h-screen flex-col overflow-x-hidden bg-background font-sans selection:bg-primary/20">
      {/* Background Gradients */}
      <div className="fixed inset-0 -z-10 h-full w-full bg-background transition-colors duration-500">
        <div className="absolute top-0 right-0 -z-10 h-[300px] w-[300px] md:h-[600px] md:w-[600px] rounded-full bg-primary/10 blur-[80px] md:blur-[120px] opacity-20 animate-pulse" />
        <div className="absolute bottom-0 left-0 -z-10 h-[300px] w-[300px] md:h-[600px] md:w-[600px] rounded-full bg-secondary/20 blur-[80px] md:blur-[120px] opacity-20" />
        <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:32px_32px] dark:bg-grid-white/[0.02] bg-grid-black/[0.05] pointer-events-none" />
      </div>

      {/* Hero Section */}
      <section
        ref={heroRef}
        className="relative pt-32 pb-20 px-4 min-h-[90vh] flex flex-col lg:flex-row items-center justify-center overflow-hidden gap-12"
      >
        <div
          ref={heroTextRef}
          className="flex-1 max-w-2xl text-center lg:text-left z-10"
        >
          <div className="inline-flex items-center gap-2 bg-primary/5 border border-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-8 hover:bg-primary/10 transition-colors cursor-default backdrop-blur-sm group justify-center lg:justify-start">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75 group-hover:duration-500"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            New: AI Texture Studio Available
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold mb-8 text-balance bg-clip-text text-transparent bg-gradient-to-b from-foreground via-foreground/90 to-foreground/50 tracking-tight">
            Design Custom <br />
            <span className="text-primary block mt-2 drop-shadow-[0_0_15px_rgba(var(--primary),0.3)]">
              <TextScramble text="Packaging" />
            </span>
          </h1>

          <div className="text-xl md:text-2xl text-muted-foreground mb-10 max-w-2xl text-pretty leading-relaxed">
            <TextReveal
              text="Create production-ready die-lines, visualize in 3D, and export for printing. The all-in-one packaging design platform."
              delay={0.8}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start items-center">
            <Link href="/mockups" className="w-full sm:w-auto">
              <MagneticButton className="w-full sm:w-auto">
                <Button
                  size="lg"
                  className="w-full sm:w-auto h-14 px-8 text-lg rounded-full bg-primary hover:bg-primary/90 shadow-[0_0_40px_-10px_var(--primary)] transition-all hover:scale-105 font-bold hover:shadow-[0_0_60px_-10px_var(--primary)]"
                >
                  Browse Mockups
                </Button>
              </MagneticButton>
            </Link>
            <Link href="/studio" className="w-full sm:w-auto">
              <MagneticButton className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto h-14 px-8 text-lg rounded-full bg-transparent border-primary/20 hover:bg-primary/5 transition-all hover:scale-105 backdrop-blur-sm text-foreground"
                >
                  Open Studio
                </Button>
              </MagneticButton>
            </Link>
          </div>
        </div>

        {/* Hero 3D Model */}
        <div className="flex-1 w-full max-w-[600px] h-[500px] relative z-10">
          <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent rounded-3xl blur-2xl -z-10 animate-pulse" />
          {modelColor && (
            <BabylonViewer
              modelUrl={heroModel.path}
              className="w-full h-full"
              autoRotate
              color={modelColor}
            />
          )}
        </div>
      </section>

      {/* Trusted By Section */}
      <section className="py-12 border-y border-primary/5 bg-background/50 backdrop-blur-sm">
        <p className="text-center text-sm font-medium text-muted-foreground mb-8">
          TRUSTED BY PACKAGING PROFESSIONALS
        </p>
        <LogoMarquee pauseOnHover className="[--gap:3rem]">
          <div className="flex items-center gap-2 text-muted-foreground/50 hover:text-primary transition-colors font-bold text-xl">
            <span className="text-2xl">📦</span> PackQueen
          </div>
          <div className="flex items-center gap-2 text-muted-foreground/50 hover:text-primary transition-colors font-bold text-xl">
            <span className="text-2xl">⚡</span> Boxify
          </div>
          <div className="flex items-center gap-2 text-muted-foreground/50 hover:text-primary transition-colors font-bold text-xl">
            <span className="text-2xl">🎨</span> PrintFlow
          </div>
          <div className="flex items-center gap-2 text-muted-foreground/50 hover:text-primary transition-colors font-bold text-xl">
            <span className="text-2xl">♻️</span> EcoPack
          </div>
          <div className="flex items-center gap-2 text-muted-foreground/50 hover:text-primary transition-colors font-bold text-xl">
            <span className="text-2xl">🏭</span> Manufaxtor
          </div>
        </LogoMarquee>
      </section>

      {/* Features Grid */}
      <section className="py-24 px-4 relative">
        <div className="max-w-6xl mx-auto">
          <FadeIn>
            <h2 className="text-3xl md:text-5xl font-bold text-center mb-16 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/50">
              Powerful Design Tools
            </h2>
          </FadeIn>

          <StaggerContainer className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="h-full bg-card/10 border-primary/10 backdrop-blur-md hover:bg-card/20 transition-all group hover:border-primary/30 hover:-translate-y-2 duration-300">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 group-hover:bg-primary/20">
                  <Printer className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-xl">Die-line Generator</CardTitle>
                <CardDescription className="text-muted-foreground/80">
                  Input dimensions and instantly generate production-ready
                  vector SVG/PDF die-lines.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="h-full bg-card/10 border-primary/10 backdrop-blur-md hover:bg-card/20 transition-all group hover:border-primary/30 hover:-translate-y-2 duration-300">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 group-hover:bg-primary/20">
                  <Layers className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-xl">3D Mockups</CardTitle>
                <CardDescription className="text-muted-foreground/80">
                  Visualize your flat design on a 3D folded model in real-time
                  before printing.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="h-full bg-card/10 border-primary/10 backdrop-blur-md hover:bg-card/20 transition-all group hover:border-primary/30 hover:-translate-y-2 duration-300">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 group-hover:bg-primary/20">
                  <Box className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-xl">Smart Warp</CardTitle>
                <CardDescription className="text-muted-foreground/80">
                  Automatically warp logos and graphics to fit curved surfaces
                  like bottles and pouch bags.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="h-full bg-card/10 border-primary/10 backdrop-blur-md hover:bg-card/20 transition-all group hover:border-primary/30 hover:-translate-y-2 duration-300">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 group-hover:bg-primary/20">
                  <Sparkles className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-xl">AI Assistant</CardTitle>
                <CardDescription className="text-muted-foreground/80">
                  Generate unique patterns, textures, and label designs using
                  our AI Texture Studio.
                </CardDescription>
              </CardHeader>
            </Card>
          </StaggerContainer>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 px-4 border-t border-primary/5 bg-secondary/5 relative overflow-hidden">
        <div className="max-w-5xl mx-auto relative z-10">
          <FadeIn>
            <h2 className="text-3xl md:text-5xl font-bold text-center mb-16">
              From Concept to Print
            </h2>
          </FadeIn>

          <div className="relative grid md:grid-cols-3 gap-12">
            {/* Connecting Line (Desktop) */}
            <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent z-0" />

            <SlideIn
              direction="up"
              delay={0.1}
              className="text-center relative z-10"
            >
              <div className="w-24 h-24 rounded-2xl bg-card/30 border border-primary/10 flex items-center justify-center mx-auto mb-6 shadow-lg rotate-3 hover:rotate-6 transition-transform duration-300 backdrop-blur-sm">
                <span className="text-4xl font-bold text-primary">1</span>
              </div>
              <h3 className="text-xl font-bold mb-3">Choose & Resize</h3>
              <p className="text-muted-foreground leading-relaxed text-sm">
                Select a standard box template and input your exact dimensions.
              </p>
            </SlideIn>

            <SlideIn
              direction="up"
              delay={0.2}
              className="text-center relative z-10"
            >
              <div className="w-24 h-24 rounded-2xl bg-card/30 border border-primary/10 flex items-center justify-center mx-auto mb-6 shadow-lg -rotate-3 hover:-rotate-6 transition-transform duration-300 backdrop-blur-sm">
                <span className="text-4xl font-bold text-primary">2</span>
              </div>
              <h3 className="text-xl font-bold mb-3">Design in 3D</h3>
              <p className="text-muted-foreground leading-relaxed text-sm">
                Upload your artwork and see it applied instantly to the folded
                3D model.
              </p>
            </SlideIn>

            <SlideIn
              direction="up"
              delay={0.3}
              className="text-center relative z-10"
            >
              <div className="w-24 h-24 rounded-2xl bg-card/30 border border-primary/10 flex items-center justify-center mx-auto mb-6 shadow-lg rotate-3 hover:rotate-6 transition-transform duration-300 backdrop-blur-sm">
                <span className="text-4xl font-bold text-primary">3</span>
              </div>
              <h3 className="text-xl font-bold mb-3">Export & Print</h3>
              <p className="text-muted-foreground leading-relaxed text-sm">
                Download the vector die-line for cutting and high-res renders
                for marketing.
              </p>
            </SlideIn>
          </div>
        </div>
      </section>

      {/* Pricing Teaser */}
      <section className="py-24 px-4 border-t border-primary/5 bg-background">
        <div className="max-w-4xl mx-auto text-center">
          <FadeIn>
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              Start Designing Today
            </h2>
            <p className="text-muted-foreground text-lg mb-12">
              Get started with our Free tier, or upgrade for 4K exports and
              commercial rights.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link href="/pricing">
                <Button size="lg" className="rounded-full px-8">
                  View Pricing
                </Button>
              </Link>
              <Link href="/register">
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-full px-8"
                >
                  Create Free Account
                </Button>
              </Link>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Testimonials */}
      <Testimonials />

      {/* FAQ */}
      <section className="py-24 px-4 bg-secondary/5 border-t border-primary/5">
        <div className="max-w-3xl mx-auto">
          <FadeIn>
            <h2 className="text-3xl md:text-5xl font-bold text-center mb-8">
              Frequently Asked Questions
            </h2>
          </FadeIn>
          <div className="space-y-4">
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1" className="border-primary/10">
                <AccordionTrigger className="text-lg hover:text-primary transition-colors">
                  Is the die-line suitable for manufacturing?
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Yes! Our vector exports (PDF/SVG) are created with standard
                  cut and fold lines that can be sent directly to your packaging
                  supplier.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2" className="border-primary/10">
                <AccordionTrigger className="text-lg hover:text-primary transition-colors">
                  Do you support custom box shapes?
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Our library covers standard shapes (Tuck End, Mailer, Pillow,
                  etc.). For custom shapes, you can import your own die-line or
                  request a custom model from our team.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-3" className="border-primary/10">
                <AccordionTrigger className="text-lg hover:text-primary transition-colors">
                  Can I export the 3D model?
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Yes, Pro and Business users can export .GLB or .OBJ files of
                  the folded packaging for use in other 3D software or AR.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </section>

      {/* Stats Counter Section */}
      <section className="py-20 px-4 border-t border-primary/5 bg-background">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: 500, suffix: "+", label: "Designers" },
              { value: 10, suffix: "K+", label: "Models Created" },
              { value: 50, suffix: "+", label: "Templates" },
              { value: 99, suffix: "%", label: "Satisfaction" },
            ].map((stat, index) => (
              <FadeIn key={stat.label} delay={index * 0.1}>
                <div className="text-center group">
                  <div className="text-4xl md:text-5xl font-bold text-primary mb-2 group-hover:scale-110 transition-transform">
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

      {/* Final CTA Banner */}
      <section className="py-24 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-primary/5 to-primary/20 opacity-50" />
        <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:32px_32px]" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <FadeIn>
            <h2 className="text-3xl md:text-5xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/70">
              Ready to Transform Your Packaging?
            </h2>
            <p className="text-muted-foreground text-lg mb-10 max-w-2xl mx-auto">
              Join thousands of designers creating stunning packaging mockups.
              Start your free trial today.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link href="/register">
                <MagneticButton>
                  <Button
                    size="lg"
                    className="h-14 px-10 text-lg rounded-full bg-primary hover:bg-primary/90 shadow-[0_0_40px_-10px_var(--primary)] font-bold"
                  >
                    Start Free Trial <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </MagneticButton>
              </Link>
              <Link href="/contact">
                <Button
                  size="lg"
                  variant="outline"
                  className="h-14 px-10 text-lg rounded-full"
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
