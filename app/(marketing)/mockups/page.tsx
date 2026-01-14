"use client";

import { useState, useMemo } from "react";
import { FadeIn, StaggerContainer, SlideIn } from "@/components/ui/motion-wrapper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import Link from "next/link";
import { 
  ArrowRight, Search, Filter, Download, Star, 
  Box, Layers, Zap, Package, Tag, FileType,
  CheckCircle2, LayoutGrid, List
} from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BabylonViewer } from "@/components/viewer/babylon-viewer";
import { MODELS } from "@/lib/model-registry";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

// --- Mock Data ---

const CATEGORIES = [
  "All", "Boxes", "Bottles", "Pouches", "Tubes", "Cans", "Apparel", "Stationery"
];

const EXTENDED_MODELS = [
  {
    id: "mailer-box-pro",
    name: "Premium Mailer Box",
    category: "Boxes",
    format: ["GLB", "OBJ", "PDF"],
    software: ["Ai", "Ps", "3D"],
    downloads: "2.4K",
    rating: 4.9,
    isPro: true,
    image: "📦",
    color: "from-orange-500/20 to-red-500/20",
    tags: ["E-commerce", "Shipping", "Corrugated"],
    dimensions: "10 x 8 x 4 in"
  },
  {
    id: "wine-bottle-classic",
    name: "Bordeaux Wine Bottle",
    category: "Bottles",
    format: ["GLB", "FBX"],
    software: ["Blender", "Dimension"],
    downloads: "1.8K",
    rating: 4.8,
    isPro: true,
    image: "🍷",
    color: "from-purple-500/20 to-pink-500/20",
    tags: ["Glass", "Beverage", "Luxury"],
    dimensions: "750ml"
  },
  {
    id: "standup-pouch",
    name: "Matte Stand-up Pouch",
    category: "Pouches",
    format: ["OBJ", "USDZ"],
    software: ["Ps", "Ai"],
    downloads: "3.1K",
    rating: 4.7,
    isPro: false,
    image: "👜",
    color: "from-emerald-500/20 to-green-500/20",
    tags: ["Food", "Coffee", "Flexible"],
    dimensions: "12oz / 340g"
  },
  {
    id: "cosmetic-tube",
    name: "Soft Touch Cosmetic Tube",
    category: "Tubes",
    format: ["GLB", "OBJ"],
    software: ["Ai", "Ps"],
    downloads: "950",
    rating: 4.6,
    isPro: false,
    image: "🧴",
    color: "from-rose-500/20 to-pink-500/20",
    tags: ["Beauty", "Skincare", "Plastic"],
    dimensions: "100ml / 3.4oz"
  },
  {
    id: "soda-can",
    name: "Aluminum Beverage Can",
    category: "Cans",
    format: ["GLB", "FBX"],
    software: ["Blender", "C4D"],
    downloads: "4.2K",
    rating: 4.9,
    isPro: false,
    image: "🥤",
    color: "from-blue-500/20 to-cyan-500/20",
    tags: ["Drink", "Metal", "Sleek"],
    dimensions: "330ml / 12oz"
  },
  {
    id: "tuck-box",
    name: "Reverse Tuck End Box",
    category: "Boxes",
    format: ["PDF", "SVG", "GLB"],
    software: ["Ai", "Esko"],
    downloads: "5.5K",
    rating: 4.8,
    isPro: false,
    image: "🎁",
    color: "from-indigo-500/20 to-violet-500/20",
    tags: ["Retail", "Cosmetic", "Folding Carton"],
    dimensions: "Custom"
  },
  {
    id: "tote-bag",
    name: "Canvas Tote Bag",
    category: "Apparel",
    format: ["OBJ", "CLO3D"],
    software: ["Ps", "Marvelous"],
    downloads: "1.2K",
    rating: 4.5,
    isPro: true,
    image: "🎒",
    color: "from-amber-500/20 to-yellow-500/20",
    tags: ["Fabric", "Merch", "Eco"],
    dimensions: "38 x 42 cm"
  },
  {
    id: "notebook",
    name: "Hardcover Notebook",
    category: "Stationery",
    format: ["GLB", "OBJ"],
    software: ["Ps", "InDesign"],
    downloads: "800",
    rating: 4.7,
    isPro: false,
    image: "📒",
    color: "from-slate-500/20 to-gray-500/20",
    tags: ["Office", "Print", "Branding"],
    dimensions: "A5"
  },
];

export default function MockupsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const heroModel = MODELS.find((m) => m.id === "packaging-closed") || MODELS[0];

  const filteredModels = useMemo(() => {
    return EXTENDED_MODELS.filter((model) => {
      const matchesSearch = model.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            model.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCategory = selectedCategory === "All" || model.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory]);

  return (
    <div className="min-h-screen pt-24 md:pt-32 pb-16 bg-background relative overflow-hidden">
      {/* Dynamic Background */}
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/5 via-background to-background" />
      <div className="fixed inset-0 -z-10 bg-grid-white/[0.02] bg-[size:32px_32px]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Interactive Hero Section */}
        <section className="mb-20 grid lg:grid-cols-2 gap-12 items-center">
          <FadeIn>
            <div className="relative z-10">
              <Badge className="mb-6 bg-primary/10 text-primary border-primary/20 px-3 py-1.5 text-sm uppercase tracking-wide">
                Professional Resource
              </Badge>
              <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight tracking-tight">
                The Ultimate <br />
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary via-purple-500 to-secondary">
                  3D Mockup Library
                </span>
              </h1>
              <p className="text-xl text-muted-foreground mb-8 text-pretty max-w-lg">
                Stop using static images. Access interactive, production-ready 3D packaging models that you can customize in the browser.
              </p>
              
              <div className="flex flex-wrap gap-4 mb-10">
                <Button size="lg" className="rounded-full h-14 px-8 text-lg font-bold shadow-lg shadow-primary/20">
                  <Zap className="mr-2 w-5 h-5" /> Get Unlimited Access
                </Button>
                <Button size="lg" variant="outline" className="rounded-full h-14 px-8 text-lg hover:bg-secondary/10">
                  View Free Models
                </Button>
              </div>

              {/* Quick Tags */}
              <div className="flex flex-wrap gap-2 text-sm text-muted-foreground items-center">
                <span>Popular:</span>
                {["Mailer Boxes", "Cosmetics", "Beverage", "Eco-friendly"].map((tag) => (
                  <Badge key={tag} variant="secondary" className="bg-secondary/30 hover:bg-secondary/50 cursor-pointer transition-colors border-transparent text-foreground/80">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          </FadeIn>

          {/* Hero 3D Preview */}
          <SlideIn direction="left" delay={0.2} className="relative h-[500px] w-full hidden lg:block perspective-1000">
             <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 via-transparent to-secondary/10 rounded-[3rem] blur-3xl -z-10 animate-pulse-slow" />
             <div className="w-full h-full rounded-[2.5rem] overflow-hidden border border-white/10 bg-card/10 backdrop-blur-md shadow-2xl relative group">
                {/* 3D Viewer */}
                <BabylonViewer
                  modelUrl={heroModel.path}
                  className="w-full h-full"
                  autoRotate
                  color="#ffffff"
                />
                
                {/* Floating UI Elements over 3D */}
                <div className="absolute top-6 left-6 right-6 flex justify-between items-start pointer-events-none">
                  <div className="bg-black/40 backdrop-blur-md text-white px-4 py-2 rounded-full border border-white/10 text-xs font-mono">
                    OBJ • GLB • USDZ
                  </div>
                  <div className="bg-black/40 backdrop-blur-md text-white p-2 rounded-full border border-white/10">
                    <Box className="w-5 h-5" />
                  </div>
                </div>

                <div className="absolute bottom-6 left-6 bg-black/40 backdrop-blur-md text-white p-4 rounded-xl border border-white/10 max-w-[200px] pointer-events-none">
                   <p className="font-bold text-sm mb-1">Interactive Preview</p>
                   <p className="text-xs text-white/70">Drag to rotate, scroll to zoom. Real-time rendering.</p>
                </div>
             </div>
          </SlideIn>
        </section>

        {/* Search & Filter Bar */}
        <div className="sticky top-20 z-40 bg-background/80 backdrop-blur-xl border border-primary/10 rounded-2xl p-4 mb-10 shadow-lg shadow-black/5">
          <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
             
             {/* Categories Scroll */}
             <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-hide mask-linear-fade">
                {CATEGORIES.map(cat => (
                  <Button
                    key={cat}
                    variant={selectedCategory === cat ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setSelectedCategory(cat)}
                    className="rounded-full whitespace-nowrap"
                  >
                    {cat}
                  </Button>
                ))}
             </div>

             {/* Search & Inputs */}
             <div className="flex gap-3 w-full md:w-auto items-center">
                <div className="relative w-full md:w-72">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search models, formats..." 
                    className="pl-9 h-10 rounded-full bg-secondary/20 border-transparent focus:bg-background transition-all"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                
                <Select defaultValue="popular">
                  <SelectTrigger className="w-[140px] h-10 rounded-full bg-secondary/20 border-transparent">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="popular">Popular</SelectItem>
                    <SelectItem value="newest">Newest</SelectItem>
                    <SelectItem value="downloads">Downloads</SelectItem>
                  </SelectContent>
                </Select>

                <div className="flex border border-input rounded-full p-1 bg-background hidden sm:flex">
                  <Button 
                    variant={viewMode === "grid" ? "secondary" : "ghost"} 
                    size="icon" 
                    className="h-8 w-8 rounded-full"
                    onClick={() => setViewMode("grid")}
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </Button>
                  <Button 
                    variant={viewMode === "list" ? "secondary" : "ghost"} 
                    size="icon" 
                    className="h-8 w-8 rounded-full"
                    onClick={() => setViewMode("list")}
                  >
                     <List className="w-4 h-4" />
                  </Button>
                </div>
             </div>
          </div>
        </div>

        {/* Results Grid */}
        
        {filteredModels.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
             <Package className="w-16 h-16 mx-auto mb-4 opacity-20" />
             <p className="text-xl">No models found for {searchQuery}</p>
             <Button variant="link" onClick={() => {setSearchQuery(""); setSelectedCategory("All");}}>Clear filters</Button>
          </div>
        ) : (
          <StaggerContainer className={cn(
            "grid gap-6",
            viewMode === "grid" ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4" : "grid-cols-1"
          )}>
            {filteredModels.map((model) => (
              <motion.div layout key={model.id}>
                {viewMode === "grid" ? (
                   // Grid Card
                   <Card className="group relative overflow-hidden border-primary/10 bg-card/5 hover:border-primary/30 transition-all hover:-translate-y-1 h-full cursor-pointer">
                      <div className="relative aspect-[4/5] overflow-hidden bg-gradient-to-br from-secondary/20 to-secondary/5">
                        <div className={`absolute inset-0 bg-gradient-to-br ${model.color} opacity-0 group-hover:opacity-100 transition-duration-500`} />
                        
                        {/* Fake 3D Object/Image Placeholder - simulating a render */}
                        <div className="absolute inset-0 flex items-center justify-center text-7xl group-hover:scale-110 transition-transform duration-500 drop-shadow-2xl filter">
                           {model.image}
                        </div>

                        {/* Badges */}
                        <div className="absolute top-3 left-3 flex gap-2">
                           {model.isPro && (
                             <Badge className="bg-yellow-500/90 hover:bg-yellow-600 text-white border-none shadow-sm">PRO</Badge>
                           )}
                           {!model.isPro && (
                             <Badge variant="secondary" className="bg-white/20 backdrop-blur-md border-white/20">Free</Badge>
                           )}
                        </div>

                        {/* Hover Overlay Actions */}
                        <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-all flex flex-col items-center justify-center gap-3 translate-y-4 group-hover:translate-y-0">
                           <Button className="rounded-full font-bold shadow-lg" size="sm">
                             <Box className="w-4 h-4 mr-2" /> Preview 3D
                           </Button>
                           <Button variant="secondary" className="rounded-full bg-white text-black hover:bg-white/90 shadow-lg" size="sm">
                             <Download className="w-4 h-4 mr-2" /> Download
                           </Button>
                        </div>
                      </div>

                      <div className="p-5">
                         <div className="flex justify-between items-start mb-2">
                            <div>
                               <h3 className="font-bold text-lg leading-tight group-hover:text-primary transition-colors">{model.name}</h3>
                               <p className="text-xs text-muted-foreground mt-1">{model.category} • {model.dimensions}</p>
                            </div>
                            <div className="flex flex-col items-end gap-1">
                                <div className="flex items-center text-xs font-bold text-amber-500">
                                  <Star className="w-3 h-3 fill-current mr-1" /> {model.rating}
                                </div>
                            </div>
                         </div>
                         
                         <div className="mt-4 flex flex-wrap gap-2 text-[10px] text-muted-foreground uppercase tracking-wider font-medium">
                            {model.format.map(fmt => (
                              <span key={fmt} className="border border-primary/20 rounded px-1.5 py-0.5">{fmt}</span>
                            ))}
                         </div>
                      </div>
                   </Card>
                ) : (
                   // List Row
                   <Card className="flex items-center gap-6 p-4 group hover:bg-secondary/5 transition-colors border-primary/10">
                      <div className={`w-24 h-24 rounded-lg bg-gradient-to-br ${model.color} flex items-center justify-center text-4xl shrink-0`}>
                         {model.image}
                      </div>
                      <div className="flex-1">
                         <div className="flex items-center gap-3 mb-1">
                            <h3 className="font-bold text-lg">{model.name}</h3>
                            {model.isPro && <Badge className="bg-yellow-500 text-white text-[10px] h-5 px-1.5">PRO</Badge>}
                         </div>
                         <p className="text-sm text-muted-foreground mb-2">{model.category} • {model.dimensions}</p>
                         <div className="flex gap-2">
                           {model.tags.map(tag => (
                             <Badge key={tag} variant="outline" className="text-xs font-normal text-muted-foreground">{tag}</Badge>
                           ))}
                         </div>
                      </div>
                      
                      {/* Technical Specs */}
                      <div className="hidden md:flex gap-8 mr-8 text-sm text-muted-foreground">
                         <div className="flex flex-col items-center">
                            <FileType className="w-4 h-4 mb-1" />
                            <span>{model.format.join("/")}</span>
                         </div>
                         <div className="flex flex-col items-center">
                            <Download className="w-4 h-4 mb-1" />
                            <span>{model.downloads}</span>
                         </div>
                         <div className="flex flex-col items-center">
                            <Layers className="w-4 h-4 mb-1" />
                            <span>{model.software.length} Apps</span>
                         </div>
                      </div>

                      <Button variant="ghost" size="icon" className="shrink-0">
                         <ArrowRight className="w-5 h-5" />
                      </Button>
                   </Card>
                )}
              </motion.div>
            ))}
          </StaggerContainer>
        )}

        {/* Categories / Trending Section bottom */}
        <section className="mt-24 py-12 border-t border-primary/5">
             <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-bold">Trending Collections</h2>
                <Link href="#" className="text-primary hover:underline text-sm font-medium">View All Collections</Link>
             </div>
             
             <div className="grid md:grid-cols-3 gap-6">
                 {[
                   { title: "Eco-Friendly Packaging", count: 124, image: "🌿", color: "bg-green-100 dark:bg-green-900/20" },
                   { title: "Luxury Cosmetics", count: 85, image: "✨", color: "bg-purple-100 dark:bg-purple-900/20" },
                   { title: "Streetwear Merch", count: 210, image: "🧢", color: "bg-blue-100 dark:bg-blue-900/20" },
                 ].map((collection) => (
                   <div key={collection.title} className="flex items-center gap-4 p-4 rounded-xl border border-primary/10 hover:bg-secondary/5 transition-colors cursor-pointer group">
                      <div className={`w-16 h-16 rounded-lg ${collection.color} flex items-center justify-center text-3xl group-hover:scale-110 transition-transform`}>
                         {collection.image}
                      </div>
                      <div>
                         <h3 className="font-bold">{collection.title}</h3>
                         <p className="text-sm text-muted-foreground">{collection.count} Models</p>
                      </div>
                      <ArrowRight className="ml-auto w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-transform" />
                   </div>
                 ))}
             </div>
        </section>

      </div>
    </div>
  );
}
