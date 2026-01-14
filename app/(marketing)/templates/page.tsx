"use client";

import { FadeIn, StaggerContainer } from "@/components/ui/motion-wrapper";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { ArrowRight, Download, Eye, Filter, Search, Star } from "lucide-react";

const FEATURED_TEMPLATES = [
  {
    name: "Luxury Gift Box",
    description: "Premium packaging with magnetic closure and velvet interior.",
    category: "Retail",
    downloads: "2.4K",
    rating: 4.9,
    isPremium: true,
    icon: "🎁",
  },
  {
    name: "Eco Mailer Box",
    description: "Sustainable corrugated mailer for e-commerce shipping.",
    category: "E-commerce",
    downloads: "5.1K",
    rating: 4.8,
    isPremium: false,
    icon: "📦",
  },
  {
    name: "Cosmetics Tube",
    description: "Cylindrical packaging perfect for beauty products.",
    category: "Beauty",
    downloads: "1.8K",
    rating: 4.7,
    isPremium: true,
    icon: "💄",
  },
];

const ALL_TEMPLATES = [
  { name: "Tuck End Box", category: "Standard", downloads: "8.2K", icon: "📦", isPremium: false },
  { name: "Sleeve Box", category: "Premium", downloads: "3.1K", icon: "🎴", isPremium: true },
  { name: "Pillow Box", category: "Gift", downloads: "4.5K", icon: "🎀", isPremium: false },
  { name: "Display Box", category: "Retail", downloads: "2.9K", icon: "🏪", isPremium: false },
  { name: "Wine Box", category: "Beverage", downloads: "1.7K", icon: "🍷", isPremium: true },
  { name: "Food Tray", category: "Food", downloads: "3.8K", icon: "🍕", isPremium: false },
  { name: "Hexagon Box", category: "Specialty", downloads: "1.2K", icon: "⬡", isPremium: true },
  { name: "Book Box", category: "Publishing", downloads: "2.1K", icon: "📚", isPremium: false },
  { name: "Pouch Bag", category: "Flexible", downloads: "6.4K", icon: "👜", isPremium: false },
  { name: "Bottle Label", category: "Labels", downloads: "4.9K", icon: "🏷️", isPremium: false },
  { name: "Sachets Pack", category: "Food", downloads: "2.3K", icon: "☕", isPremium: false },
  { name: "Blister Pack", category: "Medical", downloads: "890", icon: "💊", isPremium: true },
];

const CATEGORIES = ["All", "Standard", "Premium", "Gift", "Retail", "E-commerce", "Food", "Beauty"];

export default function TemplatesPage() {
  return (
    <div className="min-h-screen pt-24 md:pt-32 pb-16 md:pb-20 bg-background">
      {/* Background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-0 right-0 h-[600px] w-[600px] rounded-full bg-primary/10 blur-[150px] opacity-20" />
        <div className="absolute bottom-0 left-0 h-[600px] w-[600px] rounded-full bg-secondary/10 blur-[150px] opacity-20" />
      </div>

      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <FadeIn>
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-primary/10 text-primary border-none">Templates</Badge>
            <h1 className="text-5xl md:text-6xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/60">
              Ready-to-Use Templates
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Start with professionally designed templates and customize to your needs.
            </p>
          </div>
        </FadeIn>

        {/* Search & Filter */}
        <div className="flex flex-col md:flex-row gap-4 mb-12">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search templates..."
              className="pl-10 h-12 bg-card/5 border-primary/10"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {CATEGORIES.slice(0, 5).map((cat, i) => (
              <Button
                key={cat}
                variant={i === 0 ? "default" : "outline"}
                size="sm"
                className="rounded-full"
              >
                {cat}
              </Button>
            ))}
            <Button variant="outline" size="sm" className="rounded-full">
              <Filter className="w-4 h-4 mr-1" /> More
            </Button>
          </div>
        </div>

        {/* Featured Templates */}
        <section className="mb-16">
          <FadeIn>
            <h2 className="text-2xl font-bold mb-8 flex items-center gap-2">
              <Star className="w-6 h-6 text-yellow-500" /> Featured Templates
            </h2>
          </FadeIn>
          <StaggerContainer className="grid md:grid-cols-3 gap-6">
            {FEATURED_TEMPLATES.map((template) => (
              <Card
                key={template.name}
                className="bg-card/5 border-primary/10 hover:border-primary/30 transition-all group overflow-hidden"
              >
                <div className="h-48 bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center text-7xl group-hover:scale-105 transition-transform relative">
                  {template.icon}
                  {template.isPremium && (
                    <Badge className="absolute top-3 right-3 bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-none">
                      PRO
                    </Badge>
                  )}
                </div>
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="outline" className="text-xs">{template.category}</Badge>
                    <div className="flex items-center gap-1 text-sm">
                      <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                      <span>{template.rating}</span>
                    </div>
                  </div>
                  <CardTitle className="text-lg group-hover:text-primary transition-colors">
                    {template.name}
                  </CardTitle>
                  <CardDescription>{template.description}</CardDescription>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2">
                    <span className="flex items-center gap-1">
                      <Download className="w-4 h-4" /> {template.downloads}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1 rounded-full">
                      <Eye className="w-4 h-4 mr-1" /> Preview
                    </Button>
                    <Button size="sm" className="flex-1 rounded-full">
                      Use Template
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </StaggerContainer>
        </section>

        {/* All Templates Grid */}
        <section className="mb-16">
          <FadeIn>
            <h2 className="text-2xl font-bold mb-8">All Templates</h2>
          </FadeIn>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {ALL_TEMPLATES.map((template) => (
              <div
                key={template.name}
                className="p-4 rounded-xl bg-card/5 border border-primary/10 hover:border-primary/30 transition-all group cursor-pointer relative"
              >
                {template.isPremium && (
                  <Badge className="absolute top-2 right-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-none text-xs px-1.5 py-0.5">
                    PRO
                  </Badge>
                )}
                <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">
                  {template.icon}
                </div>
                <h3 className="font-bold text-sm group-hover:text-primary transition-colors mb-1">
                  {template.name}
                </h3>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{template.category}</span>
                  <span className="flex items-center gap-1">
                    <Download className="w-3 h-3" /> {template.downloads}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Load More */}
        <div className="text-center mb-16">
          <Button variant="outline" size="lg" className="rounded-full">
            Load More Templates
          </Button>
        </div>

        {/* Custom Request */}
        <section className="p-8 md:p-12 rounded-3xl bg-gradient-to-br from-primary/10 to-secondary/10 border border-primary/20 text-center">
          <FadeIn>
            <h2 className="text-3xl font-bold mb-3">Need a Custom Template?</h2>
            <p className="text-muted-foreground mb-6 max-w-lg mx-auto">
              Our team can create bespoke packaging templates tailored to your exact specifications.
            </p>
            <Link href="/contact">
              <Button size="lg" className="rounded-full">
                Request Custom Template <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </FadeIn>
        </section>
      </div>
    </div>
  );
}
