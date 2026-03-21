"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Box,
  Layers,
  Printer,
  Check,
  ArrowRight,
  Play,
} from "lucide-react";
import { FadeIn } from "@/components/ui/motion-wrapper";
import { Testimonials } from "@/components/testimonials";
import { BabylonViewer } from "@/components/viewer/babylon-viewer";
import { MODELS } from "@/lib/model-registry";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const INTEGRATION_LOGOS = [
  { name: "Shopify", icon: "https://cdn.simpleicons.org/shopify/95BF47" },
  { name: "React", icon: "https://cdn.simpleicons.org/react/61DAFB" },
  { name: "Next.js", icon: "https://cdn.simpleicons.org/nextdotjs/000000/ffffff" },
  { name: "Stripe", icon: "https://cdn.simpleicons.org/stripe/008CDD" },
  { name: "TypeScript", icon: "https://cdn.simpleicons.org/typescript/3178C6" },
  { name: "WordPress", icon: "https://cdn.simpleicons.org/wordpress/21759B" },
  { name: "Vue", icon: "https://cdn.simpleicons.org/vuedotjs/4FC08D" },
];

const CORE_FEATURES = [
  {
    title: "Die-line Generator",
    description: "Production-ready SVG/PDF cut and fold lines in seconds.",
    icon: Printer,
  },
  {
    title: "3D Mockups",
    description: "See your artwork on folded packaging with live previews.",
    icon: Layers,
  },
  {
    title: "Smart Warp",
    description: "Automatically fit graphics around curved and angled surfaces.",
    icon: Box,
  },
];

export default function HomePage() {
  const [packageView, setPackageView] = useState<"open" | "closed">("closed");

  const closedModel = MODELS.find((m) => m.id === "packaging-closed");
  const openModel = MODELS.find((m) => m.id === "packaging-open");

  const heroModel =
    packageView === "open"
      ? openModel || closedModel || MODELS[0]
      : closedModel || openModel || MODELS[0];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Hero */}
      <section className="px-4 pt-28 pb-20 md:pt-32 md:pb-24 border-b border-border/50">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-10 items-center">
          <FadeIn>
            <div className="max-w-xl">
              <Badge className="mb-5 bg-primary/10 text-primary border-none">
                Simple, focused packaging workflow
              </Badge>
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight mb-5 text-balance">
                Design custom packaging without the clutter.
              </h1>
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                ConfigureX helps you go from dimensions to print-ready files in
                one clean flow: build the die-line, preview in 3D, then export.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 mb-8">
                <Link href="/studio" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full sm:w-auto rounded-full px-8">
                    Start Creating Free <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/demo" className="w-full sm:w-auto">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto rounded-full px-8">
                    <Play className="mr-2 w-4 h-4" /> Watch Demo
                  </Button>
                </Link>
              </div>

              <div className="grid sm:grid-cols-2 gap-2 text-sm text-muted-foreground">
                {[
                  "No design software required",
                  "Export SVG / PDF die-lines",
                  "Live 3D packaging preview",
                  "Commercial use ready",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-primary" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </FadeIn>

          <FadeIn delay={0.05}>
            <div className="relative w-full h-[360px] md:h-[460px] rounded-3xl border border-primary/20 bg-card/30 overflow-hidden shadow-lg">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={packageView}
                  initial={{ opacity: 0, scale: 0.94, rotateY: packageView === "open" ? -8 : 8 }}
                  animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                  exit={{ opacity: 0, scale: 1.04, rotateY: packageView === "open" ? 8 : -8 }}
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                  style={{ transformPerspective: 1200 }}
                >
                  <BabylonViewer
                    modelUrl={heroModel.path}
                    className="w-full h-full"
                    autoRotate
                  />
                </motion.div>
              </AnimatePresence>

              <motion.div
                key={packageView + "-glow"}
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.22 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-primary/20 via-transparent to-secondary/10"
              />

              <div className="absolute bottom-3 right-3 z-20 rounded-full border border-border/70 bg-background/90 backdrop-blur px-1 py-1 shadow-md flex items-center gap-1">
                <Button
                  size="sm"
                  variant={packageView === "open" ? "default" : "ghost"}
                  className="relative h-8 rounded-full px-3 text-xs transition-transform active:scale-95"
                  onClick={() => setPackageView("open")}
                >
                  {packageView === "open" && (
                    <motion.span
                      layoutId="package-view-pill"
                      className="absolute inset-0 rounded-full bg-primary"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                  <span className="relative z-10">Open</span>
                </Button>
                <Button
                  size="sm"
                  variant={packageView === "closed" ? "default" : "ghost"}
                  className="relative h-8 rounded-full px-3 text-xs transition-transform active:scale-95"
                  onClick={() => setPackageView("closed")}
                >
                  {packageView === "closed" && (
                    <motion.span
                      layoutId="package-view-pill"
                      className="absolute inset-0 rounded-full bg-primary"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                  <span className="relative z-10">Close</span>
                </Button>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Integrations */}
      <section className="px-4 py-12 border-b border-border/50">
        <div className="max-w-6xl mx-auto">
          <p className="text-center text-xs sm:text-sm font-medium text-muted-foreground uppercase tracking-wider mb-6">
            Works with tools you already use
          </p>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-8 gap-3">
            {INTEGRATION_LOGOS.map((logo) => (
              <div
                key={logo.name}
                className="rounded-xl border border-border/60 bg-card/20 py-3 px-2 flex flex-col items-center justify-center gap-2"
              >
                <Image
                  src={logo.icon}
                  alt={logo.name}
                  width={24}
                  height={24}
                  className="w-5 h-5 sm:w-6 sm:h-6"
                />
                <span className="text-[11px] sm:text-xs text-muted-foreground text-center">
                  {logo.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section className="px-4 py-20 border-b border-border/50">
        <div className="max-w-6xl mx-auto">
          <FadeIn>
            <div className="text-center max-w-2xl mx-auto mb-10">
              <Badge className="mb-4 bg-primary/10 text-primary border-none">Core features</Badge>
              <h2 className="text-3xl md:text-4xl font-bold mb-3">Everything essential, nothing noisy</h2>
              <p className="text-muted-foreground">
                A cleaner first-page overview focused on the three capabilities people care about most.
              </p>
            </div>
          </FadeIn>

          <div className="grid md:grid-cols-3 gap-5">
            {CORE_FEATURES.map((feature) => (
              <Card key={feature.title} className="border-primary/10 bg-card/30">
                <CardHeader>
                  <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-3">
                    <feature.icon className="w-5 h-5" />
                  </div>
                  <CardTitle>{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="px-4 py-20 border-b border-border/50 bg-secondary/5">
        <div className="max-w-5xl mx-auto">
          <FadeIn>
            <div className="text-center mb-10">
              <Badge className="mb-4 bg-primary/10 text-primary border-none">How it works</Badge>
              <h2 className="text-3xl md:text-4xl font-bold">From idea to print in 3 steps</h2>
            </div>
          </FadeIn>

          <div className="grid md:grid-cols-3 gap-4">
            {[
              {
                step: "01",
                title: "Set dimensions",
                desc: "Pick a packaging template and enter exact measurements.",
              },
              {
                step: "02",
                title: "Design & preview",
                desc: "Upload artwork and inspect it directly on a 3D model.",
              },
              {
                step: "03",
                title: "Export",
                desc: "Download print-ready files for production and sharing.",
              },
            ].map((item) => (
              <Card key={item.step} className="border-primary/10 bg-card/30">
                <CardHeader>
                  <p className="text-xs font-semibold tracking-wider text-primary">STEP {item.step}</p>
                  <CardTitle className="text-xl">{item.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <Testimonials />

      {/* Final CTA */}
      <section className="px-4 py-20">
        <div className="max-w-4xl mx-auto rounded-3xl border border-primary/20 bg-primary/5 p-8 md:p-12 text-center">
          <FadeIn>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to build your next package design?</h2>
            <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
              Start with the free plan and move to production when you are ready.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <Link href="/register">
                <Button size="lg" className="rounded-full px-8">
                  Start Free Trial <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
              <Link href="/pricing">
                <Button size="lg" variant="outline" className="rounded-full px-8">
                  View Pricing
                </Button>
              </Link>
            </div>
          </FadeIn>
        </div>
      </section>
    </div>
  );
}
