"use client"

import { FadeIn } from "@/components/ui/motion-wrapper"
import { ProjectGallery } from "@/components/showcase/project-gallery"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function ShowcasePage() {
    return (
        <div className="min-h-screen pt-32 pb-20 px-4 bg-background">
            {/* Background Decoration */}
            <div className="fixed inset-0 -z-10 h-full w-full bg-background">
                <div className="absolute top-0 right-0 -z-10 h-[600px] w-[600px] rounded-full bg-primary/20 blur-[120px] opacity-20" />
                <div className="absolute bottom-0 left-0 -z-10 h-[600px] w-[600px] rounded-full bg-secondary/20 blur-[120px] opacity-20" />
            </div>

            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <section className="text-center mb-20 relative">
                    <FadeIn>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-6 border border-primary/20">
                            Showcase
                        </div>
                        <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-b from-foreground via-foreground/90 to-foreground/50 tracking-tight">
                            Made with <span className="text-primary">ConfigureX</span>
                        </h1>
                        <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed text-pretty">
                            Explore the next generation of 3D configurators. From industrial tools to sleek e-commerce experiences.
                        </p>
                    </FadeIn>
                </section>

                {/* Gallery */}
                <ProjectGallery />

                {/* Call to Action */}
                <section className="mt-40 text-center relative max-w-3xl mx-auto">
                    <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-transparent blur-3xl -z-10" />
                    <FadeIn delay={0.2}>
                        <h2 className="text-4xl font-bold mb-6">Ready to build your own?</h2>
                        <p className="text-muted-foreground mb-10 text-lg">
                            Join thousands of developers and brands creating immersive 3D experiences.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link href="/register">
                                <Button size="lg" className="rounded-full h-14 px-8 font-bold shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-shadow text-lg w-full sm:w-auto">
                                    Start Building Free
                                </Button>
                            </Link>
                            <Link href="/demo">
                                <Button size="lg" variant="outline" className="rounded-full h-14 px-8 font-bold border-primary/20 hover:bg-primary/5 text-lg w-full sm:w-auto">
                                    Book a Demo
                                </Button>
                            </Link>
                        </div>
                    </FadeIn>
                </section>
            </div>
        </div>
    )
}
