"use client"

import { FadeIn } from "@/components/ui/motion-wrapper"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function AboutPage() {
    return (
        <div className="min-h-screen pt-32 pb-20 px-4 bg-background">
            <div className="max-w-4xl mx-auto">
                <FadeIn>
                    <h1 className="text-5xl font-bold mb-8">We're on a mission to democratize 3D.</h1>
                    <p className="text-xl text-muted-foreground mb-12 leading-relaxed">
                        ConfigureX was founded in 2024 with a simple belief: every e-commerce product deserves to be experienced in 3D.
                        We are building the infrastructure that powers the next generation of shopping experiences.
                    </p>
                </FadeIn>

                <FadeIn delay={0.2}>
                    <div className="grid md:grid-cols-2 gap-8 mb-20">
                        <div className="p-8 rounded-2xl bg-secondary/10 border border-primary/10">
                            <h3 className="text-2xl font-bold mb-4">Innovation First</h3>
                            <p className="text-muted-foreground">We push the boundaries of what's possible in the browser, leveraging WebGL and WebGPU.</p>
                        </div>
                        <div className="p-8 rounded-2xl bg-secondary/10 border border-primary/10">
                            <h3 className="text-2xl font-bold mb-4">Customer Obsession</h3>
                            <p className="text-muted-foreground">We succeed only when our customers sell more. Your metrics are our metrics.</p>
                        </div>
                    </div>
                </FadeIn>

                <FadeIn delay={0.4}>
                    <h2 className="text-3xl font-bold mb-8">Meet the Team</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-20">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="text-center">
                                <div className="aspect-square rounded-full bg-secondary/20 mb-4 mx-auto w-32 border border-primary/10" />
                                <h4 className="font-bold">Team Member {i}</h4>
                                <p className="text-xs text-muted-foreground">Co-Founder</p>
                            </div>
                        ))}
                    </div>
                </FadeIn>

                <section className="text-center border-t border-primary/10 pt-12">
                    <h2 className="text-2xl font-bold mb-4">Want to join us?</h2>
                    <p className="text-muted-foreground mb-6">We are always looking for talented engineers and designers.</p>
                    <Link href="/careers">
                        <Button variant="outline">View Openings</Button>
                    </Link>
                </section>
            </div>
        </div>
    )
}
