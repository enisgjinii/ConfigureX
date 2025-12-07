"use client"

import { useRef } from "react"
import { FadeIn, StaggerContainer } from "@/components/ui/motion-wrapper"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { MODELS } from "@/lib/model-registry"
import { BabylonViewer } from "@/components/viewer/babylon-viewer"

gsap.registerPlugin(ScrollTrigger)

export default function ShowcasePage() {
    const containerRef = useRef<HTMLDivElement>(null)

    return (
        <div ref={containerRef} className="min-h-screen pt-32 pb-20 px-4 bg-background">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <section className="text-center mb-20">
                    <FadeIn>
                        <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/50">
                            Made with ConfigureX
                        </h1>
                        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                            See what our customers are building. From simple products to complex industrial equipment.
                        </p>
                    </FadeIn>
                </section>

                {/* Showcase Grid */}
                <StaggerContainer className="grid md:grid-cols-2 gap-12">

                    {MODELS.map((model, index) => (
                        <div key={model.id} className="group cursor-pointer">
                            <div className="overflow-hidden rounded-2xl bg-secondary/20 aspect-[16/9] mb-4 border border-primary/10 relative">
                                {/* 3D Viewer */}
                                <div className="absolute inset-0 z-0">
                                    <BabylonViewer modelUrl={model.path} className="w-full h-full" autoRotate={true} />
                                </div>

                                {/* Overlay on hover (optional, or maybe we want clear view) */}
                                <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-transparent z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                            </div>
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="text-2xl font-bold mb-2 group-hover:text-primary transition-colors">{model.name}</h3>
                                    <p className="text-muted-foreground">{model.description}</p>
                                </div>
                                <div className="text-xs font-mono uppercase border border-primary/20 px-2 py-1 rounded bg-secondary/50">
                                    {model.category}
                                </div>
                            </div>
                        </div>
                    ))}

                </StaggerContainer>

                {/* Call to Action */}
                <section className="mt-32 text-center">
                    <FadeIn>
                        <h2 className="text-3xl font-bold mb-6">Build your own showcase</h2>
                        <Link href="/register">
                            <Button size="lg" className="rounded-full h-12 px-8 font-bold"> Start Building </Button>
                        </Link>
                    </FadeIn>
                </section>

            </div>
        </div>
    )
}
