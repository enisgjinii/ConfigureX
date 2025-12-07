"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Logo, CubeIcon, PaletteIcon, CodeIcon, UsersIcon } from "@/components/icons"
import { FadeIn, SlideIn, StaggerContainer, ScaleIn } from "@/components/ui/motion-wrapper"
import { TextScramble, TextReveal } from "@/components/ui/gsap-text"
import { ModeToggle } from "@/components/mode-toggle"
import { MouseSpotlight } from "@/components/ui/mouse-spotlight"
import { MagneticButton } from "@/components/ui/magnetic-button"
import { motion, useScroll, useTransform, useMotionValue, useSpring, useMotionTemplate } from "framer-motion"
import { useRef, MouseEvent } from "react"
import { cn } from "@/lib/utils"
import { LogoMarquee } from "@/components/ui/logo-marquee"
import { Testimonials } from "@/components/testimonials"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from "@/components/ui/accordion"
import { CountUp, GSAPParallaxCard } from "@/components/ui/gsap-wrappers"

const TiltCard = ({ children, className }: { children: React.ReactNode, className?: string }) => {
  const ref = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  const mouseX = useSpring(x, { stiffness: 500, damping: 100 })
  const mouseY = useSpring(y, { stiffness: 500, damping: 100 })

  function onMouseMove(e: MouseEvent<HTMLDivElement>) {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const width = rect.width
    const height = rect.height
    const mouseXFromCenter = e.clientX - rect.left - width / 2
    const mouseYFromCenter = e.clientY - rect.top - height / 2
    x.set(mouseXFromCenter / 25)
    y.set(mouseYFromCenter / 25)
  }

  function onMouseLeave() {
    x.set(0)
    y.set(0)
  }

  const transform = useMotionTemplate`perspective(1000px) rotateX(${mouseY}deg) rotateY(${-mouseX}deg)` // Note the negative X rotation for natural feel

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      style={{ transform, transformStyle: "preserve-3d" }}
      className={cn("relative transition-all duration-200 ease-out h-full", className)}
    >
      {children}
    </motion.div>
  )
}

export default function HomePage() {
  const targetRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start start", "end start"],
  })

  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0])
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.8])
  const position = useTransform(scrollYProgress, [0, 0.5], [0, -50])

  return (
    <MouseSpotlight className="min-h-screen flex-col overflow-x-hidden">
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
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section ref={targetRef} className="relative pt-32 pb-20 px-4 min-h-[90vh] flex items-center justify-center overflow-hidden">
        <motion.div
          style={{ opacity, scale, y: position }}
          className="max-w-5xl mx-auto text-center z-10"
        >
          <FadeIn delay={0.2}>
            <div className="inline-flex items-center gap-2 bg-primary/5 border border-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-8 hover:bg-primary/10 transition-colors cursor-default backdrop-blur-sm group">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75 group-hover:duration-500"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              Now with Babylon.js 7.0 Support
            </div>
          </FadeIn>

          <FadeIn delay={0.4}>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold mb-8 text-balance bg-clip-text text-transparent bg-gradient-to-b from-foreground via-foreground/90 to-foreground/50 tracking-tight">
              Embeddable 3D <br />
              <span className="text-primary block mt-2 drop-shadow-[0_0_15px_rgba(var(--primary),0.3)]">
                <TextScramble text="Configurators" />
              </span>
            </h1>
          </FadeIn>

          <FadeIn delay={0.6}>
            <div className="text-xl md:text-2xl text-muted-foreground mb-10 max-w-2xl mx-auto text-pretty leading-relaxed">
              <TextReveal text="Transform your e-commerce with real-time, interactive 3D customization." delay={0.8} />
            </div>
          </FadeIn>

          <FadeIn delay={1.0} className="flex flex-col sm:flex-row gap-4 justify-center items-center">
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
          </FadeIn>
        </motion.div>

        {/* Abstract 3D shape placeholders / background elements */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 w-[800px] h-[800px] opacity-20 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-tr from-primary/30 to-purple-500/30 blur-[100px] rounded-full animate-pulse" />
        </div>
      </section>

      {/* Trusted By Section */}
      <section className="py-12 border-y border-primary/5 bg-background/50 backdrop-blur-sm">
        <p className="text-center text-sm font-medium text-muted-foreground mb-8">TRUSTED BY INNOVATIVE BRANDS</p>
        <LogoMarquee pauseOnHover className="[--gap:3rem]">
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
            <TiltCard>
              <Card className="h-full bg-card/10 border-primary/10 backdrop-blur-md hover:bg-card/20 transition-all group hover:border-primary/30">
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 group-hover:bg-primary/20">
                    <CubeIcon className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle className="text-xl">3D Viewer</CardTitle>
                  <CardDescription className="text-muted-foreground/80">Powered by Babylon.js with smooth controls and real-time rendering</CardDescription>
                </CardHeader>
              </Card>
            </TiltCard>

            <TiltCard>
              <Card className="h-full bg-card/10 border-primary/10 backdrop-blur-md hover:bg-card/20 transition-all group hover:border-primary/30">
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 group-hover:bg-primary/20">
                    <PaletteIcon className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle className="text-xl">Customization</CardTitle>
                  <CardDescription className="text-muted-foreground/80">Materials, colors, textures, and text engraving with safe areas</CardDescription>
                </CardHeader>
              </Card>
            </TiltCard>

            <TiltCard>
              <Card className="h-full bg-card/10 border-primary/10 backdrop-blur-md hover:bg-card/20 transition-all group hover:border-primary/30">
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 group-hover:bg-primary/20">
                    <CodeIcon className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle className="text-xl">Easy Embed</CardTitle>
                  <CardDescription className="text-muted-foreground/80">One-line script to embed configurators on any website instantly</CardDescription>
                </CardHeader>
              </Card>
            </TiltCard>

            <TiltCard>
              <Card className="h-full bg-card/10 border-primary/10 backdrop-blur-md hover:bg-card/20 transition-all group hover:border-primary/30">
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 group-hover:bg-primary/20">
                    <UsersIcon className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle className="text-xl">Multi-Client</CardTitle>
                  <CardDescription className="text-muted-foreground/80">Manage multiple clients distinctively with custom branding and models</CardDescription>
                </CardHeader>
              </Card>
            </TiltCard>
          </StaggerContainer>
        </div>
      </section>

      {/* Industry Solutions (New) */}
      <section className="py-24 px-4 bg-secondary/5 border-y border-primary/5">
        <div className="max-w-6xl mx-auto">
          <FadeIn>
            <h2 className="text-3xl md:text-5xl font-bold text-center mb-6">Built for Every Industry</h2>
            <p className="text-muted-foreground text-center mb-16 max-w-2xl mx-auto">
              From e-commerce to manufacturing, ConfigureX adapts to your products.
            </p>
          </FadeIn>

          <div className="grid md:grid-cols-3 gap-8">
            <GSAPParallaxCard>
              <div className="group relative overflow-hidden rounded-xl aspect-[4/3] bg-card border border-primary/10 hover:border-primary/50 transition-all h-full">
                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10" />
                <div className="absolute inset-0 bg-grid-white/[0.05] z-0" />
                <div className="absolute inset-0 flex items-center justify-center text-9xl font-bold select-none text-primary/10 group-hover:text-primary/20 group-hover:scale-110 transition-all duration-500">
                  🛋️
                </div>
                <div className="absolute bottom-0 left-0 p-6 z-20 translate-y-2 group-hover:translate-y-0 transition-transform">
                  <h3 className="text-2xl font-bold mb-2 text-primary group-hover:text-white transition-colors">Furniture</h3>
                  <p className="text-muted-foreground text-sm group-hover:text-white/80 transition-colors">Modular sofas, shelving units, and custom finishes.</p>
                </div>
              </div>
            </GSAPParallaxCard>

            <GSAPParallaxCard>
              <div className="group relative overflow-hidden rounded-xl aspect-[4/3] bg-card border border-primary/10 hover:border-primary/50 transition-all h-full">
                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10" />
                <div className="absolute inset-0 bg-grid-white/[0.05] z-0" />
                <div className="absolute inset-0 flex items-center justify-center text-9xl font-bold select-none text-primary/10 group-hover:text-primary/20 group-hover:scale-110 transition-all duration-500">
                  🚗
                </div>
                <div className="absolute bottom-0 left-0 p-6 z-20 translate-y-2 group-hover:translate-y-0 transition-transform">
                  <h3 className="text-2xl font-bold mb-2 text-primary group-hover:text-white transition-colors">Automotive</h3>
                  <p className="text-muted-foreground text-sm group-hover:text-white/80 transition-colors">Aftermarket parts, rims, and livery configuration.</p>
                </div>
              </div>
            </GSAPParallaxCard>

            <GSAPParallaxCard>
              <div className="group relative overflow-hidden rounded-xl aspect-[4/3] bg-card border border-primary/10 hover:border-primary/50 transition-all h-full">
                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10" />
                <div className="absolute inset-0 bg-grid-white/[0.05] z-0" />
                <div className="absolute inset-0 flex items-center justify-center text-9xl font-bold select-none text-primary/10 group-hover:text-primary/20 group-hover:scale-110 transition-all duration-500">
                  👔
                </div>
                <div className="absolute bottom-0 left-0 p-6 z-20 translate-y-2 group-hover:translate-y-0 transition-transform">
                  <h3 className="text-2xl font-bold mb-2 text-primary group-hover:text-white transition-colors">Fashion</h3>
                  <p className="text-muted-foreground text-sm group-hover:text-white/80 transition-colors">Custom apparel, jewelry visualization, and accessories.</p>
                </div>
              </div>
            </GSAPParallaxCard>
          </div>
        </div>
      </section>

      {/* Impact Metrics (New) */}
      <section className="py-20 px-4 border-b border-primary/5">
        <div className="max-w-4xl mx-auto">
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

      {/* Testimonials (New) */}
      <section className="py-24 px-4 bg-background">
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
    </MouseSpotlight>
  )
}
