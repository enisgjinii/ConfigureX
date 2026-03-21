"use client";

import { FadeIn, StaggerContainer } from "@/components/ui/motion-wrapper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ProjectGallery, PROJECTS } from "@/components/showcase/project-gallery";
import Link from "next/link";
import { ArrowRight, ExternalLink, Star, TrendingUp, Users, Zap } from "lucide-react";

const STATS = [
  { value: "8+", label: "Live Projects", icon: Zap },
  { value: "100K+", label: "Monthly Users", icon: Users },
  { value: "4.9", label: "Avg Rating", icon: Star },
  { value: "50%", label: "Conversion Lift", icon: TrendingUp },
];

const INDUSTRIES = [
  { name: "E-commerce", projects: 4, icon: "🛒" },
  { name: "Furniture", projects: 2, icon: "🛋️" },
  { name: "Packaging", projects: 3, icon: "📦" },
  { name: "Real Estate", projects: 1, icon: "🏠" },
  { name: "Fashion", projects: 2, icon: "👕" },
  { name: "Architecture", projects: 1, icon: "🏗️" },
];

export default function ShowcasePage() {
  return (
    <div className="min-h-screen pt-24 md:pt-32 pb-16 md:pb-20 bg-background">
      {/* Background */}
      <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 h-[400px] w-[400px] md:h-[600px] md:w-[600px] rounded-full bg-primary/10 blur-[100px] md:blur-[150px] opacity-20" />
        <div className="absolute bottom-0 left-0 h-[400px] w-[400px] md:h-[600px] md:w-[600px] rounded-full bg-secondary/10 blur-[100px] md:blur-[150px] opacity-20" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <section className="text-center mb-12 md:mb-20">
          <FadeIn>
            <Badge className="mb-4 bg-primary/10 text-primary border-none">Showcase</Badge>
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-4 md:mb-6 bg-clip-text text-transparent bg-gradient-to-b from-foreground via-foreground/90 to-foreground/50 tracking-tight">
              Made with <span className="text-primary">ConfigureX</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed px-4">
              Real projects powering businesses worldwide. From furniture configurators 
              to packaging tools - explore what&apos;s possible with ConfigureX.
            </p>
          </FadeIn>
        </section>

        {/* Stats */}
        <section className="mb-12 md:mb-20">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6">
            {STATS.map((stat, i) => (
              <FadeIn key={stat.label} delay={i * 0.1}>
                <div className="p-4 md:p-6 rounded-xl md:rounded-2xl bg-card/5 border border-primary/10 text-center">
                  <stat.icon className="w-5 h-5 md:w-6 md:h-6 text-primary mx-auto mb-2" />
                  <div className="text-2xl md:text-3xl font-bold text-primary mb-1">{stat.value}</div>
                  <div className="text-xs md:text-sm text-muted-foreground">{stat.label}</div>
                </div>
              </FadeIn>
            ))}
          </div>
        </section>

        {/* Industries Filter */}
        <section className="mb-8 md:mb-12">
          <FadeIn>
            <div className="flex flex-wrap gap-2 md:gap-3 justify-center">
              <Button variant="default" size="sm" className="rounded-full text-xs md:text-sm">
                All Projects
              </Button>
              {INDUSTRIES.slice(0, 5).map((industry) => (
                <Button 
                  key={industry.name} 
                  variant="outline" 
                  size="sm" 
                  className="rounded-full text-xs md:text-sm"
                >
                  <span className="mr-1 md:mr-2">{industry.icon}</span>
                  {industry.name}
                </Button>
              ))}
            </div>
          </FadeIn>
        </section>

        {/* Project Gallery */}
        <section className="mb-16 md:mb-24">
          <ProjectGallery />
        </section>

        {/* Industries Grid */}
        <section className="mb-16 md:mb-24">
          <FadeIn>
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-8 md:mb-12">
              Trusted Across Industries
            </h2>
          </FadeIn>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
            {INDUSTRIES.map((industry, i) => (
              <FadeIn key={industry.name} delay={i * 0.05}>
                <div className="p-4 md:p-6 rounded-xl bg-card/5 border border-primary/10 text-center hover:border-primary/30 transition-all cursor-default group">
                  <span className="text-2xl md:text-3xl block mb-2 group-hover:scale-110 transition-transform">
                    {industry.icon}
                  </span>
                  <div className="font-bold text-sm md:text-base">{industry.name}</div>
                  <div className="text-xs text-muted-foreground">{industry.projects} projects</div>
                </div>
              </FadeIn>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="max-w-3xl mx-auto px-4">
          <FadeIn>
            <div className="p-6 md:p-12 rounded-2xl md:rounded-3xl bg-gradient-to-br from-primary/10 to-secondary/10 border border-primary/20 text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 to-transparent" />
              <div className="relative z-10">
                <h2 className="text-2xl md:text-4xl font-bold mb-3 md:mb-6">
                  Ready to build your own?
                </h2>
                <p className="text-muted-foreground mb-6 md:mb-10 text-base md:text-lg max-w-lg mx-auto">
                  Join the companies creating immersive 3D experiences with ConfigureX.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center">
                  <Link href="/register">
                    <Button
                      size="lg"
                      className="w-full sm:w-auto rounded-full h-12 md:h-14 px-6 md:px-8 font-bold shadow-lg shadow-primary/20 text-base md:text-lg"
                    >
                      Start Building Free <ArrowRight className="ml-2 w-4 h-4 md:w-5 md:h-5" />
                    </Button>
                  </Link>
                  <Link href="/contact">
                    <Button
                      size="lg"
                      variant="outline"
                      className="w-full sm:w-auto rounded-full h-12 md:h-14 px-6 md:px-8 font-bold border-primary/20 text-base md:text-lg"
                    >
                      Talk to Sales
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
