"use client";

import { FadeIn, StaggerContainer } from "@/components/ui/motion-wrapper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { ArrowRight, Box, Layers, Wand2, FileOutput, Palette, Ruler, Sparkles, Grid3X3 } from "lucide-react";

const TOOLS = [
  {
    id: "dieline",
    title: "Die-line Generator",
    description: "Create parametric packaging patterns instantly. Input your dimensions and get production-ready vector files.",
    icon: Box,
    color: "from-blue-500/20 to-cyan-500/20",
    features: [
      "Custom dimensions (mm, cm, inches)",
      "Standard packaging templates",
      "SVG and PDF export",
      "Bleed and crop marks",
    ],
    action: "Generate Die-line",
    href: "/studio",
    primary: true,
  },
  {
    id: "editor",
    title: "3D Design Editor",
    description: "Visualize your artwork on 3D models in real-time. Drag and drop your designs and see them wrap onto the packaging.",
    icon: Layers,
    color: "from-purple-500/20 to-pink-500/20",
    features: [
      "Real-time texture wrapping",
      "50+ material presets",
      "Studio lighting controls",
      "4K render export",
    ],
    action: "Open Editor",
    href: "/studio",
    primary: false,
  },
  {
    id: "ai",
    title: "AI Texture Studio",
    description: "Generate unique patterns and textures using AI. Describe what you want and apply it directly to your packaging.",
    icon: Wand2,
    color: "from-emerald-500/20 to-green-500/20",
    features: [
      "Text-to-texture generation",
      "Seamless pattern creation",
      "Style transfer",
      "High-resolution output",
    ],
    action: "Generate Textures",
    href: "/studio/images",
    primary: false,
  },
];

const ADDITIONAL_FEATURES = [
  { icon: FileOutput, title: "Multi-format Export", description: "PDF, SVG, PNG, JPEG, GLB" },
  { icon: Palette, title: "Color Management", description: "Pantone & CMYK support" },
  { icon: Ruler, title: "Precision Tools", description: "Snap-to-grid, rulers, guides" },
  { icon: Grid3X3, title: "Template Library", description: "50+ ready-to-use templates" },
];

export default function ToolsPage() {
  return (
    <div className="min-h-screen pt-24 md:pt-32 pb-16 md:pb-20 bg-background">
      {/* Background */}
      <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 h-[400px] w-[400px] md:h-[600px] md:w-[600px] rounded-full bg-primary/10 blur-[100px] md:blur-[150px] opacity-20" />
        <div className="absolute bottom-0 left-0 h-[400px] w-[400px] md:h-[600px] md:w-[600px] rounded-full bg-secondary/10 blur-[100px] md:blur-[150px] opacity-20" />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <section className="text-center mb-12 md:mb-20">
          <FadeIn>
            <Badge className="mb-4 bg-primary/10 text-primary border-none">Tools</Badge>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 md:mb-6 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/60">
              Professional Design Tools
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
              Everything you need to design, visualize, and export production-ready 
              packaging. All in one browser-based workflow.
            </p>
          </FadeIn>
        </section>

        {/* Main Tools Grid */}
        <section className="mb-16 md:mb-24">
          <StaggerContainer className="grid md:grid-cols-3 gap-6">
            {TOOLS.map((tool) => (
              <Card 
                key={tool.id} 
                className="bg-card/5 border-primary/10 hover:border-primary/30 transition-all group overflow-hidden relative"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${tool.color} opacity-0 group-hover:opacity-100 transition-opacity`} />
                <CardHeader className="relative z-10">
                  <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <tool.icon className="w-7 h-7 text-primary" />
                  </div>
                  <CardTitle className="text-xl group-hover:text-primary transition-colors">
                    {tool.title}
                  </CardTitle>
                  <CardDescription className="text-base">
                    {tool.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="relative z-10">
                  <ul className="space-y-2 mb-6">
                    {tool.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <Sparkles className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Link href={tool.href}>
                    <Button 
                      className="w-full rounded-full" 
                      variant={tool.primary ? "default" : "outline"}
                    >
                      {tool.action} <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </StaggerContainer>
        </section>

        {/* Additional Features */}
        <section className="mb-16 md:mb-24">
          <FadeIn>
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-8 md:mb-12">
              Packed with Features
            </h2>
          </FadeIn>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {ADDITIONAL_FEATURES.map((feature, i) => (
              <FadeIn key={feature.title} delay={i * 0.1}>
                <div className="p-4 md:p-6 rounded-xl bg-card/5 border border-primary/10 text-center hover:border-primary/20 transition-all group">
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

        {/* CTA */}
        <section className="max-w-3xl mx-auto">
          <FadeIn>
            <div className="p-6 md:p-12 rounded-2xl md:rounded-3xl bg-gradient-to-br from-primary/10 to-secondary/10 border border-primary/20 text-center">
              <h2 className="text-2xl md:text-3xl font-bold mb-3 md:mb-4">
                Ready to start designing?
              </h2>
              <p className="text-muted-foreground mb-6 md:mb-8 max-w-lg mx-auto">
                Access all professional tools with a free account. No credit card required.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/studio">
                  <Button size="lg" className="w-full sm:w-auto rounded-full h-12 md:h-14 px-8 font-bold">
                    Open Studio <ArrowRight className="ml-2 w-4 h-4 md:w-5 md:h-5" />
                  </Button>
                </Link>
                <Link href="/templates">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto rounded-full h-12 md:h-14 px-8">
                    Browse Templates
                  </Button>
                </Link>
              </div>
            </div>
          </FadeIn>
        </section>
      </div>
    </div>
  );
}
