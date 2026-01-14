"use client";

import { FadeIn, StaggerContainer } from "@/components/ui/motion-wrapper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { ArrowRight, Box, Package, ShoppingBag, Wine, Coffee, Pill, Gift, Cylinder, Search, Filter } from "lucide-react";

const CATEGORIES = [
  {
    id: "boxes",
    title: "Boxes & Cartons",
    description: "Mailer boxes, folding cartons, product boxes, and rigid setup boxes for retail and e-commerce.",
    icon: Box,
    count: 45,
    models: ["Tuck End Box", "Mailer Box", "Sleeve Box", "Display Box"],
    color: "from-blue-500/20 to-cyan-500/20",
  },
  {
    id: "bottles",
    title: "Bottles & Containers",
    description: "Glass bottles, plastic containers, cosmetic jars, pump bottles, and beverage cans.",
    icon: Wine,
    count: 32,
    models: ["Wine Bottle", "Pump Bottle", "Spray Bottle", "Dropper Bottle"],
    color: "from-purple-500/20 to-pink-500/20",
  },
  {
    id: "pouches",
    title: "Pouches & Bags",
    description: "Stand-up pouches, sachet bags, coffee bags, and flexible packaging.",
    icon: ShoppingBag,
    count: 28,
    models: ["Stand-up Pouch", "Flat Pouch", "Sachet", "Coffee Bag"],
    color: "from-emerald-500/20 to-green-500/20",
  },
  {
    id: "tubes",
    title: "Tubes & Cylinders",
    description: "Cosmetic tubes, paper tubes, and cylindrical packaging.",
    icon: Cylinder,
    count: 18,
    models: ["Cosmetic Tube", "Paper Tube", "Lip Balm Tube", "Cream Tube"],
    color: "from-orange-500/20 to-red-500/20",
  },
  {
    id: "food",
    title: "Food Packaging",
    description: "Food trays, takeout containers, cereal boxes, and snack packaging.",
    icon: Coffee,
    count: 24,
    models: ["Food Tray", "Cereal Box", "Snack Box", "Takeout Container"],
    color: "from-yellow-500/20 to-amber-500/20",
  },
  {
    id: "specialty",
    title: "Specialty Packaging",
    description: "Blister packs, gift boxes, hexagon boxes, and unique packaging shapes.",
    icon: Gift,
    count: 15,
    models: ["Gift Box", "Hexagon Box", "Pillow Box", "Window Box"],
    color: "from-rose-500/20 to-pink-500/20",
  },
];

const FEATURED_MODELS = [
  { name: "Premium Mailer Box", category: "Boxes", downloads: "2.4K", isPro: false },
  { name: "Wine Bottle with Label", category: "Bottles", downloads: "1.8K", isPro: true },
  { name: "Stand-up Coffee Pouch", category: "Pouches", downloads: "3.1K", isPro: false },
  { name: "Luxury Gift Box", category: "Specialty", downloads: "1.5K", isPro: true },
];

export default function MockupsPage() {
  return (
    <div className="min-h-screen pt-24 md:pt-32 pb-16 md:pb-20 bg-background">
      {/* Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 right-0 h-[400px] w-[400px] md:h-[600px] md:w-[600px] rounded-full bg-primary/10 blur-[100px] md:blur-[150px] opacity-20" />
        <div className="absolute bottom-0 left-0 h-[400px] w-[400px] md:h-[600px] md:w-[600px] rounded-full bg-secondary/10 blur-[100px] md:blur-[150px] opacity-20" />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <section className="text-center mb-12 md:mb-16">
          <FadeIn>
            <Badge className="mb-4 bg-primary/10 text-primary border-none">Mockups</Badge>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-4 md:mb-6 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/60">
              3D Packaging Library
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 px-4">
              Browse our collection of high-quality 3D packaging mockups. 
              Customize dimensions, apply your artwork, and export in minutes.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="rounded-full h-12 px-8 font-bold">
                <Search className="mr-2 w-4 h-4" /> Browse All Mockups
              </Button>
              <Button size="lg" variant="outline" className="rounded-full h-12 px-8">
                <Filter className="mr-2 w-4 h-4" /> Filter by Category
              </Button>
            </div>
          </FadeIn>
        </section>

        {/* Stats */}
        <section className="mb-12 md:mb-16">
          <div className="grid grid-cols-3 gap-4 md:gap-6 max-w-xl mx-auto">
            <FadeIn delay={0.1}>
              <div className="p-4 md:p-6 rounded-xl bg-card/5 border border-primary/10 text-center">
                <div className="text-2xl md:text-3xl font-bold text-primary">162+</div>
                <div className="text-xs md:text-sm text-muted-foreground">Total Models</div>
              </div>
            </FadeIn>
            <FadeIn delay={0.2}>
              <div className="p-4 md:p-6 rounded-xl bg-card/5 border border-primary/10 text-center">
                <div className="text-2xl md:text-3xl font-bold text-primary">6</div>
                <div className="text-xs md:text-sm text-muted-foreground">Categories</div>
              </div>
            </FadeIn>
            <FadeIn delay={0.3}>
              <div className="p-4 md:p-6 rounded-xl bg-card/5 border border-primary/10 text-center">
                <div className="text-2xl md:text-3xl font-bold text-primary">Weekly</div>
                <div className="text-xs md:text-sm text-muted-foreground">New Releases</div>
              </div>
            </FadeIn>
          </div>
        </section>

        {/* Categories Grid */}
        <section className="mb-16 md:mb-24">
          <FadeIn>
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-8 md:mb-12">
              Browse by Category
            </h2>
          </FadeIn>
          <StaggerContainer className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CATEGORIES.map((category) => (
              <Card 
                key={category.id} 
                className="bg-card/5 border-primary/10 hover:border-primary/30 transition-all group overflow-hidden relative cursor-pointer"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${category.color} opacity-0 group-hover:opacity-100 transition-opacity`} />
                <CardHeader className="relative z-10">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <category.icon className="w-6 h-6 text-primary" />
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {category.count} models
                    </Badge>
                  </div>
                  <CardTitle className="text-xl group-hover:text-primary transition-colors">
                    {category.title}
                  </CardTitle>
                  <CardDescription className="text-sm">
                    {category.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="relative z-10">
                  <div className="flex flex-wrap gap-2 mb-4">
                    {category.models.map((model) => (
                      <Badge key={model} variant="secondary" className="text-xs bg-background/50">
                        {model}
                      </Badge>
                    ))}
                  </div>
                  <Link href={`/studio?category=${category.id}`}>
                    <Button variant="outline" className="w-full rounded-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      View Collection <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </StaggerContainer>
        </section>

        {/* Featured Models */}
        <section className="mb-16 md:mb-24">
          <FadeIn>
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-8 md:mb-12">
              Popular This Week
            </h2>
          </FadeIn>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {FEATURED_MODELS.map((model, i) => (
              <FadeIn key={model.name} delay={i * 0.1}>
                <div className="p-4 rounded-xl bg-card/5 border border-primary/10 hover:border-primary/20 transition-all group cursor-pointer relative">
                  {model.isPro && (
                    <Badge className="absolute top-2 right-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-none text-xs">
                      PRO
                    </Badge>
                  )}
                  <div className="aspect-square rounded-lg bg-gradient-to-br from-primary/10 to-secondary/10 mb-3 flex items-center justify-center text-3xl group-hover:scale-105 transition-transform">
                    📦
                  </div>
                  <h3 className="font-bold text-sm mb-1 line-clamp-1">{model.name}</h3>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{model.category}</span>
                    <span>{model.downloads} uses</span>
                  </div>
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
                Need a Custom Model?
              </h2>
              <p className="text-muted-foreground mb-6 md:mb-8 max-w-lg mx-auto">
                Our team can create bespoke 3D models tailored to your exact packaging specifications.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/contact">
                  <Button size="lg" className="w-full sm:w-auto rounded-full h-12 md:h-14 px-8 font-bold">
                    Request Custom Model
                  </Button>
                </Link>
                <Link href="/studio">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto rounded-full h-12 md:h-14 px-8">
                    Open Studio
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
