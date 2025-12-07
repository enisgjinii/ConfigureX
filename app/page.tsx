"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Logo, CubeIcon, PaletteIcon, CodeIcon, UsersIcon } from "@/components/icons"
import { FadeIn, SlideIn, StaggerContainer, ScaleIn } from "@/components/ui/motion-wrapper"
import { TextScramble, TextReveal } from "@/components/ui/gsap-text"
import { ModeToggle } from "@/components/mode-toggle"
import { MagneticButton } from "@/components/ui/magnetic-button"
import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useRef, useState, useEffect } from "react"
import { cn } from "@/lib/utils"
import { LogoMarquee } from "@/components/ui/logo-marquee"
import { Testimonials } from "@/components/testimonials"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from "@/components/ui/accordion"
import { CountUp } from "@/components/ui/gsap-wrappers"
import { BabylonViewer } from "@/components/viewer/babylon-viewer"
import { MODELS } from "@/lib/model-registry"
import { ProjectGallery } from "@/components/showcase/project-gallery"
import { useTheme } from "next-themes"

gsap.registerPlugin(ScrollTrigger)

export default function HomePage() {
  const heroRef = useRef<HTMLDivElement>(null)
  const heroTextRef = useRef<HTMLDivElement>(null)
  const { theme, resolvedTheme } = useTheme()
  const [modelColor, setModelColor] = useState<string | undefined>(undefined)

  useEffect(() => {
    // Light mode -> Green (#10b981), Dark mode -> White (#ffffff)
    // Adjust colors to be "very good":
    // Light mode: Use the Primary Green (#10b981) for a vibrant look
    // Dark mode: Use White (#ffffff) for high contrast against dark background
    if (resolvedTheme === "dark") {
      setModelColor("#ffffff")
    } else {
      setModelColor("#10b981")
    }
  }, [resolvedTheme])

  useGSAP(() => {
    const timeLine = gsap.timeline()

    // Simple hero fade-in sequence using GSAP instead of framer-motion
    timeLine.from(heroTextRef.current, {
      y: 50,
      opacity: 0,
      duration: 1,
      ease: "power3.out"
    })

    // Parallax background effect
    gsap.to(".hero-bg-shape", {
      yPercent: 50,
      ease: "none",
      scrollTrigger: {
        trigger: heroRef.current,
        start: "top top",
        end: "bottom top",
        scrub: true
      }
    })
  }, { scope: heroRef })

  return (
    <div className="min-h-screen flex-col overflow-x-hidden bg-background font-sans selection:bg-primary/20">
      {/* Background Gradients */}
      <div className="fixed inset-0 -z-10 h-full w-full bg-background transition-colors duration-500">
        <div className="absolute top-0 right-0 -z-10 h-[300px] w-[300px] md:h-[600px] md:w-[600px] rounded-full bg-primary/10 blur-[80px] md:blur-[120px] opacity-20 animate-pulse" />
        <div className="absolute bottom-0 left-0 -z-10 h-[300px] w-[300px] md:h-[600px] md:w-[600px] rounded-full bg-secondary/20 blur-[80px] md:blur-[120px] opacity-20" />
        <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:32px_32px] dark:bg-grid-white/[0.02] bg-grid-black/[0.05] pointer-events-none" />
      </div>

      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 border-b border-primary/10 bg-background/50 backdrop-blur-xl supports-[backdrop-filter]:bg-background/20 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/50 blur-lg rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
              <Logo className="w-8 h-8 text-primary relative z-10 transition-transform group-hover:scale-110" />
            </div>
            <span className="font-bold text-xl tracking-tight">ConfigureX</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-4">
            <ModeToggle />
            <Link href="/demo" className="hidden sm:inline-flex">
              <Button variant="ghost" size="sm" className="hover:bg-primary/10 hover:text-primary transition-colors">
                Demo
              </Button>
            </Link>
            <Link href="/login" className="hidden sm:inline-flex">
              <Button variant="ghost" size="sm" className="hover:bg-primary/10">
                Sign in
              </Button>
            </Link>
            <Link href="/register">
              <MagneticButton>
                <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_20px_-5px_var(--primary)] transition-shadow font-bold">
                  Get Started
                </Button>
              </MagneticButton>
            </Link>
            <Link href="/showcase" className="hidden sm:inline-flex">
              <Button variant="ghost" size="sm" className="hover:bg-primary/10 hover:text-primary transition-colors">Showcase</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section ref={heroRef} className="relative pt-32 pb-20 px-4 min-h-[90vh] flex flex-col lg:flex-row items-center justify-center overflow-hidden gap-12">
        <div ref={heroTextRef} className="flex-1 max-w-2xl text-center lg:text-left z-10">
          <div className="inline-flex items-center gap-2 bg-primary/5 border border-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-8 hover:bg-primary/10 transition-colors cursor-default backdrop-blur-sm group justify-center lg:justify-start">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75 group-hover:duration-500"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            Now with Babylon.js 7.0 Support
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold mb-8 text-balance bg-clip-text text-transparent bg-gradient-to-b from-foreground via-foreground/90 to-foreground/50 tracking-tight">
            Embeddable 3D <br />
            <span className="text-primary block mt-2 drop-shadow-[0_0_15px_rgba(var(--primary),0.3)]">
              <TextScramble text="Configurators" />
            </span>
          </h1>

          <div className="text-xl md:text-2xl text-muted-foreground mb-10 max-w-2xl text-pretty leading-relaxed">
            <TextReveal text="Transform your e-commerce with real-time, interactive 3D customization." delay={0.8} />
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start items-center">
            <Link href="/register" className="w-full sm:w-auto">
              <MagneticButton className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto h-14 px-8 text-lg rounded-full bg-primary hover:bg-primary/90 shadow-[0_0_40px_-10px_var(--primary)] transition-all hover:scale-105 font-bold hover:shadow-[0_0_60px_-10px_var(--primary)]">
                  Start Free Trial
                </Button>
              </MagneticButton>
            </Link>
            <Link href="/demo" className="w-full sm:w-auto">
              <MagneticButton className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="w-full sm:w-auto h-14 px-8 text-lg rounded-full bg-transparent border-primary/20 hover:bg-primary/5 transition-all hover:scale-105 backdrop-blur-sm text-foreground">
                  View Interactive Demo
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
              modelUrl={MODELS[7].path} // Sofa-MODEL.glb
              className="w-full h-full"
              autoRotate
              color={modelColor}
            />
          )}
        </div>
      </section>

      {/* Trusted By Section */}
      <section className="py-12 border-y border-primary/5 bg-background/50 backdrop-blur-sm">
        <p className="text-center text-sm font-medium text-muted-foreground mb-8">TRUSTED BY INNOVATIVE BRANDS</p>
        <LogoMarquee pauseOnHover className="[--gap:3rem]">
          {/* ... existing marquee content ... */}
          <div className="flex items-center gap-2 text-muted-foreground/50 hover:text-primary transition-colors font-bold text-xl">
            <span className="text-2xl">❖</span> ACME Corp
          </div>
          <div className="flex items-center gap-2 text-muted-foreground/50 hover:text-primary transition-colors font-bold text-xl">
            <span className="text-2xl">◈</span> Globex
          </div>
          <div className="flex items-center gap-2 text-muted-foreground/50 hover:text-primary transition-colors font-bold text-xl">
            <span className="text-2xl">◎</span> Soylent
          </div>
          <div className="flex items-center gap-2 text-muted-foreground/50 hover:text-primary transition-colors font-bold text-xl">
            <span className="text-2xl">◉</span> Umbrella
          </div>
          <div className="flex items-center gap-2 text-muted-foreground/50 hover:text-primary transition-colors font-bold text-xl">
            <span className="text-2xl">▣</span> Cyberdyne
          </div>
          <div className="flex items-center gap-2 text-muted-foreground/50 hover:text-primary transition-colors font-bold text-xl">
            <span className="text-2xl">◬</span> Massiv
          </div>
        </LogoMarquee>
      </section>

      {/* Features Grid */}
      <section className="py-24 px-4 relative">
        <div className="max-w-6xl mx-auto">
          <FadeIn>
            <h2 className="text-3xl md:text-5xl font-bold text-center mb-16 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/50">
              Platform Features
            </h2>
          </FadeIn>

          <StaggerContainer className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="h-full bg-card/10 border-primary/10 backdrop-blur-md hover:bg-card/20 transition-all group hover:border-primary/30 hover:-translate-y-2 duration-300">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 group-hover:bg-primary/20">
                  <CubeIcon className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-xl">3D Viewer</CardTitle>
                <CardDescription className="text-muted-foreground/80">Powered by Babylon.js with smooth controls and real-time rendering</CardDescription>
              </CardHeader>
            </Card>

            <Card className="h-full bg-card/10 border-primary/10 backdrop-blur-md hover:bg-card/20 transition-all group hover:border-primary/30 hover:-translate-y-2 duration-300">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 group-hover:bg-primary/20">
                  <PaletteIcon className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-xl">Customization</CardTitle>
                <CardDescription className="text-muted-foreground/80">Materials, colors, textures, and text engraving with safe areas</CardDescription>
              </CardHeader>
            </Card>

            <Card className="h-full bg-card/10 border-primary/10 backdrop-blur-md hover:bg-card/20 transition-all group hover:border-primary/30 hover:-translate-y-2 duration-300">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 group-hover:bg-primary/20">
                  <CodeIcon className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-xl">Easy Embed</CardTitle>
                <CardDescription className="text-muted-foreground/80">One-line script to embed configurators on any website instantly</CardDescription>
              </CardHeader>
            </Card>

            <Card className="h-full bg-card/10 border-primary/10 backdrop-blur-md hover:bg-card/20 transition-all group hover:border-primary/30 hover:-translate-y-2 duration-300">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 group-hover:bg-primary/20">
                  <UsersIcon className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-xl">Multi-Client</CardTitle>
                <CardDescription className="text-muted-foreground/80">Manage multiple clients distinctively with custom branding and models</CardDescription>
              </CardHeader>
            </Card>
          </StaggerContainer>
        </div>
      </section>

      {/* Industry Solutions (Expanded) */}
      <section className="py-24 px-4 bg-secondary/5 border-y border-primary/5">
        <div className="max-w-7xl mx-auto">
          <FadeIn>
            <h2 className="text-3xl md:text-5xl font-bold text-center mb-6">Built for Every Industry</h2>
            <p className="text-muted-foreground text-center mb-16 max-w-2xl mx-auto">
              From e-commerce to manufacturing, ConfigureX adapts to your products.
            </p>
          </FadeIn>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Furniture - Sofa */}
            <div className="group relative overflow-hidden rounded-xl aspect-[4/3] bg-card border border-primary/10 hover:border-primary/50 transition-all h-full hover:scale-[1.02] duration-300">
              <div className="absolute inset-0 z-0 opacity-50">
                {modelColor && <BabylonViewer modelUrl={MODELS[0].path} className="w-full h-full pointer-events-none" autoRotate color={modelColor} />}
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10 group-hover:from-black/90 group-hover:via-black/50 transition-colors duration-500" />
              <div className="absolute bottom-0 left-0 p-6 z-20 translate-y-2 group-hover:translate-y-0 transition-transform">
                <h3 className="text-2xl font-bold mb-2 text-primary group-hover:text-white transition-colors">Furniture</h3>
                <p className="text-muted-foreground text-sm group-hover:text-white/80 transition-colors">Modular sofas, shelving units, and custom finishes.</p>
              </div>
            </div>

            {/* Accessories - Backpack */}
            <div className="group relative overflow-hidden rounded-xl aspect-[4/3] bg-card border border-primary/10 hover:border-primary/50 transition-all h-full hover:scale-[1.02] duration-300">
              <div className="absolute inset-0 z-0 opacity-50">
                {modelColor && <BabylonViewer modelUrl={MODELS[3].path} className="w-full h-full pointer-events-none" autoRotate color={modelColor} />}
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10 group-hover:from-black/90 group-hover:via-black/50 transition-colors duration-500" />
              <div className="absolute bottom-0 left-0 p-6 z-20 translate-y-2 group-hover:translate-y-0 transition-transform">
                <h3 className="text-2xl font-bold mb-2 text-primary group-hover:text-white transition-colors">Accessories</h3>
                <p className="text-muted-foreground text-sm group-hover:text-white/80 transition-colors">Backpacks, bags, and travel gear.</p>
              </div>
            </div>

            {/* Fashion - Skirt */}
            <div className="group relative overflow-hidden rounded-xl aspect-[4/3] bg-card border border-primary/10 hover:border-primary/50 transition-all h-full hover:scale-[1.02] duration-300">
              <div className="absolute inset-0 z-0 opacity-50">
                {modelColor && <BabylonViewer modelUrl={MODELS[6].path} className="w-full h-full pointer-events-none" autoRotate color={modelColor} />}
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10 group-hover:from-black/90 group-hover:via-black/50 transition-colors duration-500" />
              <div className="absolute bottom-0 left-0 p-6 z-20 translate-y-2 group-hover:translate-y-0 transition-transform">
                <h3 className="text-2xl font-bold mb-2 text-primary group-hover:text-white transition-colors">Fashion</h3>
                <p className="text-muted-foreground text-sm group-hover:text-white/80 transition-colors">Custom apparel, jewelry visualization, and accessories.</p>
              </div>
            </div>

            {/* Packaging - Box */}
            <div className="group relative overflow-hidden rounded-xl aspect-[4/3] bg-card border border-primary/10 hover:border-primary/50 transition-all h-full hover:scale-[1.02] duration-300">
              <div className="absolute inset-0 z-0 opacity-50">
                {modelColor && <BabylonViewer modelUrl={MODELS[12].path} className="w-full h-full pointer-events-none" autoRotate color={modelColor} />}
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10 group-hover:from-black/90 group-hover:via-black/50 transition-colors duration-500" />
              <div className="absolute bottom-0 left-0 p-6 z-20 translate-y-2 group-hover:translate-y-0 transition-transform">
                <h3 className="text-2xl font-bold mb-2 text-primary group-hover:text-white transition-colors">Packaging</h3>
                <p className="text-muted-foreground text-sm group-hover:text-white/80 transition-colors">Luxury boxes, bottles, and custom containers.</p>
              </div>
            </div>

            {/* Jewelry - Chain */}
            <div className="group relative overflow-hidden rounded-xl aspect-[4/3] bg-card border border-primary/10 hover:border-primary/50 transition-all h-full hover:scale-[1.02] duration-300">
              <div className="absolute inset-0 z-0 opacity-50">
                {modelColor && <BabylonViewer modelUrl={MODELS[8].path} className="w-full h-full pointer-events-none" autoRotate color={modelColor} />}
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10 group-hover:from-black/90 group-hover:via-black/50 transition-colors duration-500" />
              <div className="absolute bottom-0 left-0 p-6 z-20 translate-y-2 group-hover:translate-y-0 transition-transform">
                <h3 className="text-2xl font-bold mb-2 text-primary group-hover:text-white transition-colors">Jewelry</h3>
                <p className="text-muted-foreground text-sm group-hover:text-white/80 transition-colors">Rings, chains, and precious metals visualization.</p>
              </div>
            </div>

            {/* Home Decor - Glass */}
            <div className="group relative overflow-hidden rounded-xl aspect-[4/3] bg-card border border-primary/10 hover:border-primary/50 transition-all h-full hover:scale-[1.02] duration-300">
              <div className="absolute inset-0 z-0 opacity-50">
                {modelColor && <BabylonViewer modelUrl={MODELS[9].path} className="w-full h-full pointer-events-none" autoRotate color={modelColor} />}
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10 group-hover:from-black/90 group-hover:via-black/50 transition-colors duration-500" />
              <div className="absolute bottom-0 left-0 p-6 z-20 translate-y-2 group-hover:translate-y-0 transition-transform">
                <h3 className="text-2xl font-bold mb-2 text-primary group-hover:text-white transition-colors">Home Decor</h3>
                <p className="text-muted-foreground text-sm group-hover:text-white/80 transition-colors">Vases, glassware, and interior accents.</p>
              </div>
            </div>

            {/* Appliances - Air Conditioner */}
            <div className="group relative overflow-hidden rounded-xl aspect-[4/3] bg-card border border-primary/10 hover:border-primary/50 transition-all h-full hover:scale-[1.02] duration-300">
              <div className="absolute inset-0 z-0 opacity-50">
                {modelColor && <BabylonViewer modelUrl={MODELS[2].path} className="w-full h-full pointer-events-none" autoRotate color={modelColor} />}
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10 group-hover:from-black/90 group-hover:via-black/50 transition-colors duration-500" />
              <div className="absolute bottom-0 left-0 p-6 z-20 translate-y-2 group-hover:translate-y-0 transition-transform">
                <h3 className="text-2xl font-bold mb-2 text-primary group-hover:text-white transition-colors">Appliances</h3>
                <p className="text-muted-foreground text-sm group-hover:text-white/80 transition-colors">Interactive cooling units and home electronics.</p>
              </div>
            </div>

            {/* Kitchenware - Mug */}
            <div className="group relative overflow-hidden rounded-xl aspect-[4/3] bg-card border border-primary/10 hover:border-primary/50 transition-all h-full hover:scale-[1.02] duration-300">
              <div className="absolute inset-0 z-0 opacity-50">
                {modelColor && <BabylonViewer modelUrl={MODELS[11].path} className="w-full h-full pointer-events-none" autoRotate color={modelColor} />}
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10 group-hover:from-black/90 group-hover:via-black/50 transition-colors duration-500" />
              <div className="absolute bottom-0 left-0 p-6 z-20 translate-y-2 group-hover:translate-y-0 transition-transform">
                <h3 className="text-2xl font-bold mb-2 text-primary group-hover:text-white transition-colors">Kitchenware</h3>
                <p className="text-muted-foreground text-sm group-hover:text-white/80 transition-colors">Mugs, cups, and drinkware with custom branding.</p>
              </div>
            </div>

            {/* Signage - Quarterboard */}
            <div className="group relative overflow-hidden rounded-xl aspect-[4/3] bg-card border border-primary/10 hover:border-primary/50 transition-all h-full hover:scale-[1.02] duration-300">
              <div className="absolute inset-0 z-0 opacity-50">
                {modelColor && <BabylonViewer modelUrl={MODELS[14].path} className="w-full h-full pointer-events-none" autoRotate color={modelColor} />}
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10 group-hover:from-black/90 group-hover:via-black/50 transition-colors duration-500" />
              <div className="absolute bottom-0 left-0 p-6 z-20 translate-y-2 group-hover:translate-y-0 transition-transform">
                <h3 className="text-2xl font-bold mb-2 text-primary group-hover:text-white transition-colors">Signage</h3>
                <p className="text-muted-foreground text-sm group-hover:text-white/80 transition-colors">Custom signs, plaques, and carved wood lettering.</p>
              </div>
            </div>

            {/* Art - Poster */}
            <div className="group relative overflow-hidden rounded-xl aspect-[4/3] bg-card border border-primary/10 hover:border-primary/50 transition-all h-full hover:scale-[1.02] duration-300">
              <div className="absolute inset-0 z-0 opacity-50">
                {modelColor && <BabylonViewer modelUrl={MODELS[15].path} className="w-full h-full pointer-events-none" autoRotate color={modelColor} />}
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10 group-hover:from-black/90 group-hover:via-black/50 transition-colors duration-500" />
              <div className="absolute bottom-0 left-0 p-6 z-20 translate-y-2 group-hover:translate-y-0 transition-transform">
                <h3 className="text-2xl font-bold mb-2 text-primary group-hover:text-white transition-colors">Art & Prints</h3>
                <p className="text-muted-foreground text-sm group-hover:text-white/80 transition-colors">Framed posters, canvases, and wall art.</p>
              </div>
            </div>

            {/* Fashion - Cap */}
            <div className="group relative overflow-hidden rounded-xl aspect-[4/3] bg-card border border-primary/10 hover:border-primary/50 transition-all h-full hover:scale-[1.02] duration-300">
              <div className="absolute inset-0 z-0 opacity-50">
                {modelColor && <BabylonViewer modelUrl={MODELS[4].path} className="w-full h-full pointer-events-none" autoRotate color={modelColor} />}
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10 group-hover:from-black/90 group-hover:via-black/50 transition-colors duration-500" />
              <div className="absolute bottom-0 left-0 p-6 z-20 translate-y-2 group-hover:translate-y-0 transition-transform">
                <h3 className="text-2xl font-bold mb-2 text-primary group-hover:text-white transition-colors">Headwear</h3>
                <p className="text-muted-foreground text-sm group-hover:text-white/80 transition-colors">Caps, hats, and custom embroidery options.</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Impact Metrics (New) */}
      <section className="py-20 px-4 border-b border-primary/5">
        <div className="max-w-4xl mx-auto">
          {/* ... metrics ... */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl md:text-5xl font-bold text-primary mb-2 flex justify-center">
                <CountUp to={40} suffix="%" />
              </div>
              <div className="text-sm text-muted-foreground">Increase in Conversion</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold text-primary mb-2 flex justify-center">
                <CountUp to={80} suffix="%" />
              </div>
              <div className="text-sm text-muted-foreground">Fewer Returns</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold text-primary mb-2 flex justify-center">
                <CountUp to={2} suffix="x" />
              </div>
              <div className="text-sm text-muted-foreground">Time on Page</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-bold text-primary mb-2 flex justify-center">
                <CountUp to={50} suffix="k+" />
              </div>
              <div className="text-sm text-muted-foreground">Configs Generated</div>
            </div>
          </div>
        </div>
      </section>


      {/* Featured Showcase (New) */}
      <section className="py-24 px-4 bg-background relative overflow-hidden">
        <div className="absolute top-0 right-0 -z-10 h-[500px] w-[500px] rounded-full bg-primary/10 blur-[120px] opacity-30" />
        <div className="max-w-7xl mx-auto">
          <FadeIn>
            <div className="text-center mb-16">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-6 border border-primary/20">
                Showcase
              </div>
              <h2 className="text-3xl md:text-5xl font-bold mb-6">Built with ConfigureX</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
                See what's possible. Interactive experiences that drive engagement.
              </p>
            </div>
          </FadeIn>

          <ProjectGallery limit={3} className="grid-cols-1 md:grid-cols-3" />

          <div className="text-center mt-12">
            <Link href="/showcase">
              <Button variant="outline" size="lg" className="rounded-full px-8 text-lg hover:bg-primary/5 border-primary/20 group">
                View All Projects <span className="ml-2 group-hover:translate-x-1 transition-transform">→</span>
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials (New) */}
      <section className="py-24 px-4 bg-background border-t border-primary/5">
        <div className="max-w-6xl mx-auto">
          <FadeIn>
            <h2 className="text-3xl md:text-5xl font-bold text-center mb-16">Loved by Innovators</h2>
          </FadeIn>
          <Testimonials />
        </div>
      </section>

      {/* FAQ (New) */}
      <section className="py-24 px-4 bg-secondary/5 border-t border-primary/5">
        <div className="max-w-3xl mx-auto">
          {/* ... FAQ content ... */}
          <FadeIn>
            <h2 className="text-3xl md:text-5xl font-bold text-center mb-8">Frequently Asked Questions</h2>
          </FadeIn>
          <div className="space-y-4">
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1" className="border-primary/10">
                <AccordionTrigger className="text-lg hover:text-primary transition-colors">Do I need coding skills?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Not for the basics! You can upload models and configure materials using our visual editor. Embedding is just a copy-paste. For advanced logic, we have a JS API.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2" className="border-primary/10">
                <AccordionTrigger className="text-lg hover:text-primary transition-colors">What 3D formats do you support?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  We primarily support .GLB and .GLTF files, which are the standard for web 3D. We also provide tools to help you convert from .OBJ or .FBX.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-3" className="border-primary/10">
                <AccordionTrigger className="text-lg hover:text-primary transition-colors">Does it work on mobile?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Absolutely. Our viewer is touch-optimized and responsive, ensuring a smooth experience on iOS and Android devices.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-4" className="border-primary/10">
                <AccordionTrigger className="text-lg hover:text-primary transition-colors">Can I remove the branding?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  Yes, the "Pro" and "Business" plans allow you to remove the ConfigureX branding and use your own logo.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 px-4 border-t border-primary/5 bg-secondary/5 relative overflow-hidden">
        <div className="max-w-5xl mx-auto relative z-10">
          {/* ... HIW content ... */}
          <FadeIn>
            <h2 className="text-3xl md:text-5xl font-bold text-center mb-16">How It Works</h2>
          </FadeIn>

          <div className="relative grid md:grid-cols-3 gap-12">
            {/* Connecting Line (Desktop) */}
            <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent z-0" />

            <SlideIn direction="up" delay={0.1} className="text-center relative z-10">
              <div className="w-24 h-24 rounded-2xl bg-card/30 border border-primary/10 flex items-center justify-center mx-auto mb-6 shadow-lg rotate-3 hover:rotate-6 transition-transform duration-300 backdrop-blur-sm">
                <span className="text-4xl font-bold text-primary">1</span>
              </div>
              <h3 className="text-xl font-bold mb-3">Upload Model</h3>
              <p className="text-muted-foreground leading-relaxed text-sm">
                Upload your GLB/GLTF 3D model and configure materials, colors, and safe areas
              </p>
            </SlideIn>

            <SlideIn direction="up" delay={0.2} className="text-center relative z-10">
              <div className="w-24 h-24 rounded-2xl bg-card/30 border border-primary/10 flex items-center justify-center mx-auto mb-6 shadow-lg -rotate-3 hover:-rotate-6 transition-transform duration-300 backdrop-blur-sm">
                <span className="text-4xl font-bold text-primary">2</span>
              </div>
              <h3 className="text-xl font-bold mb-3">Customize Options</h3>
              <p className="text-muted-foreground leading-relaxed text-sm">
                Define which parts can be customized and set available colors and textures
              </p>
            </SlideIn>

            <SlideIn direction="up" delay={0.3} className="text-center relative z-10">
              <div className="w-24 h-24 rounded-2xl bg-card/30 border border-primary/10 flex items-center justify-center mx-auto mb-6 shadow-lg rotate-3 hover:rotate-6 transition-transform duration-300 backdrop-blur-sm">
                <span className="text-4xl font-bold text-primary">3</span>
              </div>
              <h3 className="text-xl font-bold mb-3">Embed & Go</h3>
              <p className="text-muted-foreground leading-relaxed text-sm">
                Copy the optimized embed code and paste it into your website. That's it!
              </p>
            </SlideIn>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-24 px-4 border-t border-primary/5 bg-background">
        <div className="max-w-5xl mx-auto">
          {/* ... pricing content ... */}
          <FadeIn>
            <h2 className="text-3xl md:text-5xl font-bold text-center mb-6">Simple Pricing</h2>
            <p className="text-muted-foreground text-center mb-16 text-lg">Choose the perfect plan for your business needs</p>
          </FadeIn>

          <StaggerContainer className="grid md:grid-cols-3 gap-8 items-start">
            <ScaleIn delay={0}>
              <Card className="bg-card/10 border-primary/10 backdrop-blur-sm hover:border-primary/50 transition-colors duration-300">
                <CardHeader>
                  <CardTitle className="text-xl">Basic</CardTitle>
                  <div className="text-4xl font-bold my-2 flex items-baseline gap-1">
                    €29<span className="text-sm font-normal text-muted-foreground">/mo</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-4 text-sm text-muted-foreground mb-8">
                    <li className="flex items-center gap-3">
                      <span className="text-primary text-lg">✓</span> 1 Model
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="text-primary text-lg">✓</span> Basic customization
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="text-primary text-lg">✓</span> Embed script
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="text-primary text-lg">✓</span> Email support
                    </li>
                  </ul>
                  <Link href="/register?plan=basic" className="block">
                    <Button variant="outline" className="w-full bg-transparent border-primary/10 hover:bg-primary/5 hover:text-primary">
                      Get Started
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </ScaleIn>

            <ScaleIn delay={0.1}>
              <Card className="bg-card/40 border-primary shadow-[0_0_30px_-10px_var(--primary)] relative transform md:-translate-y-4 backdrop-blur-md">
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-bold px-4 py-1.5 rounded-full shadow-lg">
                  MOST POPULAR
                </div>
                <CardHeader>
                  <CardTitle className="text-xl">Pro</CardTitle>
                  <div className="text-4xl font-bold my-2 flex items-baseline gap-1">
                    €59<span className="text-sm font-normal text-muted-foreground">/mo</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-4 text-sm mb-8">
                    <li className="flex items-center gap-3">
                      <span className="text-primary text-lg">✓</span> 5 Models
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="text-primary text-lg">✓</span> Advanced customization
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="text-primary text-lg">✓</span> Custom branding
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="text-primary text-lg">✓</span> Snapshot export
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="text-primary text-lg">✓</span> Priority support
                    </li>
                  </ul>
                  <Link href="/register?plan=pro" className="block">
                    <Button className="w-full font-bold shadow-lg hover:shadow-primary/25 transition-shadow">Get Started</Button>
                  </Link>
                </CardContent>
              </Card>
            </ScaleIn>

            <ScaleIn delay={0.2}>
              <Card className="bg-card/10 border-primary/10 backdrop-blur-sm hover:border-primary/50 transition-colors duration-300">
                <CardHeader>
                  <CardTitle className="text-xl">Business</CardTitle>
                  <div className="text-4xl font-bold my-2 flex items-baseline gap-1">
                    €99<span className="text-sm font-normal text-muted-foreground">/mo</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-4 text-sm text-muted-foreground mb-8">
                    <li className="flex items-center gap-3">
                      <span className="text-primary text-lg">✓</span> Unlimited models
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="text-primary text-lg">✓</span> GIF export
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="text-primary text-lg">✓</span> API access
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="text-primary text-lg">✓</span> Analytics
                    </li>
                    <li className="flex items-center gap-3">
                      <span className="text-primary text-lg">✓</span> Dedicated support
                    </li>
                  </ul>
                  <Link href="/register?plan=business" className="block">
                    <Button variant="outline" className="w-full bg-transparent border-primary/10 hover:bg-primary/5 hover:text-primary">
                      Get Started
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </ScaleIn>
          </StaggerContainer>
        </div>
      </section>

      {/* Footer (Enhanced) */}
      <footer className="border-t border-primary/10 py-16 px-4 bg-background z-10 relative">
        <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-12 mb-12">
          {/* ... footer content ... */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <Logo className="w-8 h-8 text-primary" />
              <span className="font-bold tracking-tight text-xl">ConfigureX</span>
            </div>
            <p className="text-muted-foreground max-w-sm mb-6">
              Empowering businesses with next-generation 3D product configuration tools. Build, customize, and sell in 3D.
            </p>
            <div className="flex gap-4">
              {/* Social Icons Placeholder */}
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary hover:text-black transition-colors cursor-pointer">𝕏</div>
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary hover:text-black transition-colors cursor-pointer">in</div>
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary hover:text-black transition-colors cursor-pointer">G</div>
            </div>
          </div>
          <div>
            <h4 className="font-bold mb-4">Product</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/features" className="hover:text-primary transition-colors">Features</Link></li>
              <li><Link href="/pricing" className="hover:text-primary transition-colors">Pricing</Link></li>
              <li><Link href="/showcase" className="hover:text-primary transition-colors">Showcase</Link></li>
              <li><Link href="/updates" className="hover:text-primary transition-colors">Changelog</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4">Company</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/about" className="hover:text-primary transition-colors">About Us</Link></li>
              <li><Link href="/careers" className="hover:text-primary transition-colors">Careers</Link></li>
              <li><Link href="/contact" className="hover:text-primary transition-colors">Contact</Link></li>
              <li><Link href="/legal" className="hover:text-primary transition-colors">Legal</Link></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto pt-8 border-t border-primary/5 flex flex-col md:flex-row items-center justify-between text-sm text-muted-foreground/50">
          <p>&copy; 2025 ConfigureX Inc. All rights reserved.</p>
          <div className="flex gap-8 mt-4 md:mt-0">
            <Link href="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-primary transition-colors">Terms of Service</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
