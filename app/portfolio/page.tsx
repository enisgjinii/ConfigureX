"use client";

import { useState } from "react";
import { Navbar } from "@/components/layout/navbar";
import { FadeIn } from "@/components/ui/motion-wrapper";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ExternalLink, ArrowRight, Star, Maximize2 } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

// Live Demo Projects with iframes
const PROJECTS = [
    { id: 1, title: "Besu Customs", category: "3D Web", url: "https://besu-customs.vercel.app", tags: ["3D", "Configurator"] },
    { id: 2, title: "Poster Configurator", category: "Design", url: "https://poster-configurator.vercel.app", tags: ["Design", "Editor"] },
    { id: 3, title: "Project Mimic", category: "AI", url: "https://project-mimic-nine.vercel.app", tags: ["AI", "Web App"] },
    { id: 4, title: "Roomi Space", category: "3D Web", url: "https://roomi-space-v3.vercel.app", tags: ["3D", "Interior"] },
    { id: 5, title: "3D Wearing Configurator", category: "3D Web", url: "https://3d-wearing-configurator.vercel.app", tags: ["3D", "Fashion"] },
    { id: 6, title: "3D Jewelry Configurator", category: "3D Web", url: "https://3d-jewelry-configurator.vercel.app", tags: ["3D", "Jewelry"] },
    { id: 7, title: "Cuban Chain Customizer", category: "3D Web", url: "https://cuban-chain-customizer.vercel.app/", tags: ["3D", "Jewelry"] },
    { id: 8, title: "Box Customization Tool", category: "3D Web", url: "https://box-customization-tool.vercel.app", tags: ["3D", "Packaging"] },
    { id: 9, title: "SVG to 3D", category: "3D Web", url: "https://svg-to-3d-one.vercel.app", tags: ["3D", "Converter"] },
    { id: 10, title: "Diva Sofa 3D", category: "3D Web", url: "https://diva-sofa-3d.vercel.app/", tags: ["3D", "Furniture"] },
    { id: 11, title: "Pergola Configurator", category: "3D Web", url: "https://pergola-beige.vercel.app/", tags: ["3D", "Outdoor"] },
    { id: 12, title: "Tooth Dental", category: "3D Web", url: "https://tooth-dental.vercel.app/", tags: ["3D", "Medical"] },
    { id: 13, title: "3D Model Texture Upload", category: "3D Web", url: "https://v0-3d-model-texture-upload.vercel.app/", tags: ["3D", "Texture"] },
    { id: 14, title: "3D Solar Planner", category: "3D Web", url: "https://3d-solar-planner-web-app.vercel.app/", tags: ["3D", "Solar"] },
    { id: 15, title: "Virtual Room Designer", category: "Design", url: "https://virtual-room-designer.vercel.app/", tags: ["3D", "Interior"] },
    { id: 16, title: "Dive Pro", category: "3D Web", url: "https://for-dive-pro-pre-final.vercel.app/", tags: ["3D", "Sports"] },
    { id: 17, title: "AR JS Prototype", category: "AR", url: "https://ar-js-prototype.vercel.app/", tags: ["AR", "Prototype"] },
    { id: 18, title: "AC Configurator", category: "3D Web", url: "https://ac-configurator.vercel.app/", tags: ["3D", "HVAC"] },
    { id: 19, title: "Thread Craft", category: "Design", url: "https://thread-craft-one.vercel.app/config", tags: ["Design", "Fabric"] },
    { id: 20, title: "Design Your Cap", category: "Design", url: "https://design-your-cap.vercel.app/", tags: ["Design", "Fashion"] },
    { id: 21, title: "3D Text UFC Generator", category: "3D Web", url: "https://3d-text-ufc-generator.vercel.app/", tags: ["3D", "Text"] },
    { id: 22, title: "Baresha Web", category: "Web App", url: "https://baresha-web.vercel.app/", tags: ["Web App"] },
    { id: 23, title: "30/70 Split Layout", category: "Design", url: "https://v0-30-70-split-layout.vercel.app/", tags: ["Layout", "Design"] },
];

const CATEGORIES = ["All", "3D Web", "Design", "AI", "AR", "Web App"];

export default function PortfolioPage() {
    const [activeCategory, setActiveCategory] = useState("All");

    const filteredProjects = PROJECTS.filter(
        (project) => activeCategory === "All" || project.category === activeCategory
    );

    const featuredProject = PROJECTS[0];

    return (
        <>
            <Navbar />
            <div className="min-h-screen pt-32 pb-20 px-4 bg-background">
                <div className="max-w-7xl mx-auto">
                    {/* Featured Project Hero */}
                    <FadeIn>
                        <div className="mb-20 relative rounded-3xl overflow-hidden border border-primary/20 group">
                            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent z-10 pointer-events-none" />
                            <iframe
                                src={featuredProject.url}
                                className="w-full h-[400px] md:h-[500px] border-0"
                                loading="lazy"
                                sandbox="allow-scripts allow-same-origin allow-forms"
                            />
                            <div className="absolute bottom-0 left-0 right-0 z-20 p-8 md:p-16">
                                <div className="flex items-center gap-2 mb-4">
                                    <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                                    <span className="text-sm font-semibold text-yellow-500">Featured Project</span>
                                </div>
                                <h2 className="text-3xl md:text-5xl font-bold mb-4">{featuredProject.title}</h2>
                                <div className="flex gap-3">
                                    <Link href={featuredProject.url} target="_blank">
                                        <Button size="lg" className="rounded-full">
                                            Open Full Demo <ExternalLink className="ml-2 w-4 h-4" />
                                        </Button>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </FadeIn>

                    <FadeIn>
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
                            <div>
                                <h1 className="text-5xl font-bold mb-4 tracking-tight">
                                    Live <span className="text-primary">Demos</span>
                                </h1>
                                <p className="text-xl text-muted-foreground max-w-2xl leading-relaxed">
                                    Interactive demos of my work. Click any project to explore it in full.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {CATEGORIES.map((category) => (
                                    <button
                                        key={category}
                                        onClick={() => setActiveCategory(category)}
                                        className={cn(
                                            "px-4 py-2 rounded-full text-sm font-medium transition-all duration-300",
                                            activeCategory === category
                                                ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                                                : "bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground"
                                        )}
                                    >
                                        {category}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </FadeIn>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        <AnimatePresence mode="popLayout">
                            {filteredProjects.map((project) => (
                                <motion.div
                                    key={project.id}
                                    layout
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <div className="group relative rounded-2xl overflow-hidden border border-border bg-card hover:shadow-2xl hover:shadow-primary/5 hover:border-primary/30 transition-all duration-500 h-full flex flex-col">
                                        {/* Iframe Container */}
                                        <div className="relative aspect-video overflow-hidden">
                                            <iframe
                                                src={project.url}
                                                className="w-full h-full border-0 pointer-events-none group-hover:pointer-events-auto transition-all"
                                                loading="lazy"
                                                sandbox="allow-scripts allow-same-origin allow-forms"
                                            />
                                            <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors pointer-events-none" />

                                            <div className="absolute top-4 right-4 z-20 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                                <Link
                                                    href={project.url}
                                                    target="_blank"
                                                    className="p-2 bg-background/80 backdrop-blur-md rounded-full hover:bg-primary hover:text-white transition-colors"
                                                >
                                                    <Maximize2 className="w-4 h-4" />
                                                </Link>
                                            </div>

                                            <div className="absolute top-4 left-4 z-20">
                                                <Badge variant="secondary" className="backdrop-blur-md bg-background/50">
                                                    {project.category}
                                                </Badge>
                                            </div>
                                        </div>

                                        {/* Content */}
                                        <div className="p-6 flex-1 flex flex-col">
                                            <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">
                                                {project.title}
                                            </h3>

                                            <div className="flex flex-wrap gap-2 mt-auto">
                                                {project.tags.map((tag) => (
                                                    <span key={tag} className="text-xs px-2 py-1 rounded-md bg-secondary text-secondary-foreground font-medium">
                                                        {tag}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>

                    <FadeIn delay={0.4}>
                        <div className="mt-20 p-12 rounded-3xl bg-secondary/5 border border-primary/10 text-center relative overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5 opacity-50" />
                            <div className="relative z-10">
                                <h2 className="text-3xl font-bold mb-4">Have a project in mind?</h2>
                                <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
                                    I'm currently available for freelance work and new opportunities.
                                    Let's discuss how we can build something amazing together.
                                </p>
                                <Link href="/contact">
                                    <Button size="lg" className="rounded-full px-8 h-12 text-base font-bold shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-shadow">
                                        Start a Conversation <ArrowRight className="ml-2 w-4 h-4" />
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </FadeIn>
                </div>
            </div>
        </>
    );
}
