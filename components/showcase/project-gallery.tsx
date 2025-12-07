"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, ExternalLink, ChevronLeft, ChevronRight, Loader2, Smartphone, Monitor } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const PROJECTS = [
    {
        id: "box",
        title: "Box Customization",
        description: "Interactive 3D packaging configurator",
        url: "https://v0-box-customization-tool.vercel.app/",
        color: "from-orange-500 to-red-500",
        icon: "📦"
    },
    {
        id: "mimic",
        title: "Project Mimic",
        description: "Advanced model replication tool",
        url: "https://project-mimic-nine.vercel.app/",
        color: "from-blue-500 to-indigo-500",
        icon: "🧬"
    },
    {
        id: "poster",
        title: "Poster Configurator",
        description: "Wall art visualizer with frame options",
        url: "https://poster-configurator-psi.vercel.app/",
        color: "from-green-500 to-emerald-500",
        icon: "🖼️"
    },
    {
        id: "svg",
        title: "SVG to 3D",
        description: "Instant logo extrusion engine",
        url: "https://svg-to-3d-one.vercel.app/",
        color: "from-purple-500 to-pink-500",
        icon: "⚡"
    },
    {
        id: "besu",
        title: "Besu Customs",
        description: "Apparel design studio",
        url: "https://besu-customs.vercel.app/",
        color: "from-yellow-400 to-orange-500",
        icon: "👕"
    },
    {
        id: "diva",
        title: "Diva Sofa",
        description: "High-fidelity furniture configurator",
        url: "https://diva-sofa-3d.vercel.app/",
        color: "from-rose-500 to-pink-600",
        icon: "🛋️"
    },
    {
        id: "roomi",
        title: "Roomi Space",
        description: "Interior planning helper",
        url: "https://roomi-space-v3.vercel.app/",
        color: "from-cyan-500 to-blue-500",
        icon: "🏠"
    },
    {
        id: "pergola",
        title: "Pergola Builder",
        description: "Outdoor structure designer",
        url: "https://pergola-beige.vercel.app/",
        color: "from-stone-500 to-stone-700",
        icon: "🏗️"
    }
]

interface ProjectGalleryProps {
    limit?: number;
    className?: string;
}

export function ProjectGallery({ limit, className }: ProjectGalleryProps) {
    const [selectedId, setSelectedId] = useState<string | null>(null)
    const [iframeLoading, setIframeLoading] = useState(true)
    const [viewMode, setViewMode] = useState<"desktop" | "mobile">("desktop")

    const displayProjects = limit ? PROJECTS.slice(0, limit) : PROJECTS
    const selectedProject = PROJECTS.find(p => p.id === selectedId)
    const selectedIndex = PROJECTS.findIndex(p => p.id === selectedId)

    const handleNext = (e: React.MouseEvent) => {
        e.stopPropagation()
        const nextIndex = (selectedIndex + 1) % PROJECTS.length
        setSelectedId(PROJECTS[nextIndex].id)
        setIframeLoading(true)
    }

    const handlePrev = (e: React.MouseEvent) => {
        e.stopPropagation()
        const prevIndex = (selectedIndex - 1 + PROJECTS.length) % PROJECTS.length
        setSelectedId(PROJECTS[prevIndex].id)
        setIframeLoading(true)
    }

    // Lock body scroll when modal is open
    useEffect(() => {
        if (selectedId) {
            document.body.style.overflow = "hidden"
        } else {
            document.body.style.overflow = "unset"
        }
        return () => {
            document.body.style.overflow = "unset"
        }
    }, [selectedId])

    return (
        <>
            {/* Grid */}
            <div className={cn("grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto", className)}>
                {displayProjects.map((project) => (
                    <motion.div
                        key={project.id}
                        layoutId={`card-${project.id}`}
                        onClick={() => {
                            setSelectedId(project.id)
                            setIframeLoading(true)
                        }}
                        className="group relative cursor-pointer rounded-3xl overflow-hidden bg-card border border-border/50 hover:border-primary/50 transition-all h-[300px] hover:shadow-lg"
                        whileHover={{ y: -5, transition: { duration: 0.2 } }}
                    >
                        {/* Background Gradient */}
                        <div className={cn(
                            "absolute inset-0 bg-gradient-to-br opacity-5 group-hover:opacity-10 transition-opacity duration-500",
                            project.color
                        )} />

                        <div className="absolute inset-0 p-8 flex flex-col justify-between">
                            <div className="flex justify-between items-start">
                                <motion.span
                                    layoutId={`icon-${project.id}`}
                                    className="text-4xl bg-background/50 w-16 h-16 rounded-2xl flex items-center justify-center border border-border/50 backdrop-blur-md shadow-sm"
                                >
                                    {project.icon}
                                </motion.span>
                                <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-background/50 p-2 rounded-full backdrop-blur-md border border-border/50">
                                    <ExternalLink className="w-5 h-5 text-muted-foreground" />
                                </div>
                            </div>

                            <div>
                                <motion.h3
                                    layoutId={`title-${project.id}`}
                                    className="text-2xl font-bold mb-2 text-card-foreground"
                                >
                                    {project.title}
                                </motion.h3>
                                <motion.p
                                    layoutId={`desc-${project.id}`}
                                    className="text-muted-foreground"
                                >
                                    {project.description}
                                </motion.p>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Modal */}
            <AnimatePresence>
                {selectedId && selectedProject && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSelectedId(null)}
                            className="absolute inset-0 bg-background/80 backdrop-blur-md"
                        />

                        <motion.div
                            layoutId={`card-${selectedId}`}
                            className="relative w-full h-full max-w-[1600px] bg-card rounded-3xl overflow-hidden shadow-2xl border border-border flex flex-col"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Header */}
                            <div className="h-16 border-b border-border flex items-center justify-between px-6 bg-card/50 backdrop-blur-xl z-20">
                                <div className="flex items-center gap-4">
                                    <motion.span layoutId={`icon-${selectedId}`} className="text-2xl">
                                        {selectedProject.icon}
                                    </motion.span>
                                    <div>
                                        <motion.h3 layoutId={`title-${selectedId}`} className="font-bold text-lg">
                                            {selectedProject.title}
                                        </motion.h3>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    {/* View Mode Toggles */}
                                    <div className="hidden md:flex bg-secondary rounded-full p-1 border border-border">
                                        <button
                                            onClick={() => setViewMode("desktop")}
                                            className={cn("p-2 rounded-full transition-all", viewMode === "desktop" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}
                                        >
                                            <Monitor className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => setViewMode("mobile")}
                                            className={cn("p-2 rounded-full transition-all", viewMode === "mobile" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}
                                        >
                                            <Smartphone className="w-4 h-4" />
                                        </button>
                                    </div>

                                    <div className="h-6 w-px bg-border" />

                                    <a
                                        href={selectedProject.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2"
                                    >
                                        Open <ExternalLink className="w-4 h-4" />
                                    </a>

                                    <button
                                        onClick={() => setSelectedId(null)}
                                        className="p-2 hover:bg-secondary rounded-full transition-colors"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>

                            {/* Content */}
                            <div className="flex-1 relative bg-muted/20 flex items-center justify-center p-4 sm:p-8">
                                <div className={cn(
                                    "relative transition-all duration-500 ease-in-out shadow-2xl overflow-hidden bg-background",
                                    viewMode === "mobile" ? "w-[375px] h-[700px] rounded-[3rem] border-8 border-stone-800" : "w-full h-full rounded-xl border border-border"
                                )}>
                                    {iframeLoading && (
                                        <div className="absolute inset-0 flex items-center justify-center bg-background z-10">
                                            <Loader2 className="w-8 h-8 animate-spin text-primary" />
                                        </div>
                                    )}
                                    <iframe
                                        src={selectedProject.url}
                                        className="w-full h-full bg-background"
                                        onLoad={() => setIframeLoading(false)}
                                        title={selectedProject.title}
                                    />
                                </div>
                            </div>

                            {/* Navigation */}
                            <button
                                onClick={handlePrev}
                                className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-background/50 border border-border backdrop-blur-md text-muted-foreground hover:text-foreground hover:bg-background/80 transition-all z-30 shadow-lg"
                            >
                                <ChevronLeft className="w-6 h-6" />
                            </button>
                            <button
                                onClick={handleNext}
                                className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-background/50 border border-border backdrop-blur-md text-muted-foreground hover:text-foreground hover:bg-background/80 transition-all z-30 shadow-lg"
                            >
                                <ChevronRight className="w-6 h-6" />
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    )
}
