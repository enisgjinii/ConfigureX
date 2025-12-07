"use client"

import { useRef } from "react"
import { FadeIn, StaggerContainer } from "@/components/ui/motion-wrapper"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import {
    CubeIcon,
    PaletteIcon,
    CodeIcon,
    UsersIcon,
    LayersIcon,
    LightningBoltIcon,
    GlobeIcon,
    LockClosedIcon
} from "@/components/icons" // Assuming these icons exist or generic ones can be used
import Link from "next/link"
import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(ScrollTrigger)

export default function FeaturesPage() {
    const containerRef = useRef<HTMLDivElement>(null)

    useGSAP(() => {
        // Staggered reveal for feature sections
        gsap.utils.toArray<HTMLElement>('.feature-section').forEach((section, index) => {
            const direction = index % 2 === 0 ? -50 : 50

            gsap.from(section, {
                scrollTrigger: {
                    trigger: section,
                    start: "top 80%",
                    toggleActions: "play none none reverse"
                },
                x: direction,
                opacity: 0,
                duration: 1,
                ease: "power3.out"
            })
        })
    }, { scope: containerRef })

    return (
        <div ref={containerRef} className="min-h-screen pt-32 pb-20 px-4 bg-background">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <section className="text-center mb-20">
                    <FadeIn>
                        <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/50">
                            Powerful Features
                        </h1>
                        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                            Everything you need to build, deploy, and manage stunning 3D product configurators.
                        </p>
                    </FadeIn>
                </section>

                {/* Feature Grid - detailed */}
                <div className="space-y-32">

                    {/* Visual Quality */}
                    <div className="feature-section grid md:grid-cols-2 gap-12 items-center">
                        <div className="order-2 md:order-1">
                            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6">
                                <CubeIcon className="w-6 h-6 text-primary" />
                            </div>
                            <h2 className="text-3xl font-bold mb-4">Photorealistic 3D Rendering</h2>
                            <p className="text-lg text-muted-foreground mb-6">
                                Powered by Babylon.js 7.0, our viewer delivers industry-leading visual fidelity. Support for PBR materials, dynamic lighting, and advanced shadows ensures your products look real.
                            </p>
                            <ul className="space-y-3">
                                <li className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                                    <span>HDRI Environment Support</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                                    <span>Post-processing effects (Bloom, Tone Mapping)</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                                    <span>High-performance optimization</span>
                                </li>
                            </ul>
                        </div>
                        <div className="order-1 md:order-2 h-[400px] bg-secondary/20 rounded-2xl border border-primary/10 flex items-center justify-center relative overflow-hidden group">
                            <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:32px_32px]" />
                            <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                            <span className="text-9xl">💎</span>
                        </div>
                    </div>

                    {/* Customization */}
                    <div className="feature-section grid md:grid-cols-2 gap-12 items-center">
                        <div className="order-1 h-[400px] bg-secondary/20 rounded-2xl border border-primary/10 flex items-center justify-center relative overflow-hidden group">
                            <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:32px_32px]" />
                            <div className="absolute inset-0 bg-gradient-to-bl from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                            <span className="text-9xl">🎨</span>
                        </div>
                        <div className="order-2">
                            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6">
                                <PaletteIcon className="w-6 h-6 text-primary" />
                            </div>
                            <h2 className="text-3xl font-bold mb-4">Infinite Customization</h2>
                            <p className="text-lg text-muted-foreground mb-6">
                                Let customers personalize every detail. From material swapping to custom text engraving, our rule-based engine handles complex logic with ease.
                            </p>
                            <ul className="space-y-3">
                                <li className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                                    <span>Material & Color Pickers</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                                    <span>Text Engraving & Decals</span>
                                </li>
                                <li className="flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                                    <span>Conditional Logic Rules</span>
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* Integration */}
                    <div className="feature-section grid md:grid-cols-2 gap-12 items-center">
                        <div className="order-2 md:order-1">
                            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6">
                                <CodeIcon className="w-6 h-6 text-primary" />
                            </div>
                            <h2 className="text-3xl font-bold mb-4">Seamless Integration</h2>
                            <p className="text-lg text-muted-foreground mb-6">
                                Works with your existing tech stack. Whether you use Shopify, WooCommerce, or a custom React app, installation is as simple as copying a snippet.
                            </p>
                            <div className="bg-muted p-4 rounded-lg font-mono text-xs md:text-sm text-muted-foreground overflow-x-auto border border-primary/10 relative group">
                                <div className="absolute top-2 right-2 text-xs text-primary opacity-50">JS</div>
                                <p>{`<script src="https://cdn.configurex.com/embed.js"></script>`}</p>
                                <p className="mt-2">{`<configure-x model="sofa-v2" theme="dark"></configure-x>`}</p>
                            </div>
                        </div>
                        <div className="order-1 md:order-2 h-[400px] bg-secondary/20 rounded-2xl border border-primary/10 flex items-center justify-center relative overflow-hidden group">
                            <div className="absolute inset-0 bg-grid-white/[0.02] bg-[size:32px_32px]" />
                            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                            <span className="text-9xl">🔌</span>
                        </div>
                    </div>


                </div>

                {/* Use Cases / Industry Solutions */}
                <section className="py-32">
                    <FadeIn>
                        <h2 className="text-3xl md:text-5xl font-bold text-center mb-6">Who is this for?</h2>
                        <p className="text-xl text-muted-foreground text-center max-w-2xl mx-auto mb-16">
                            ConfigureX is designed to solve specific challenges for different businesses.
                        </p>
                    </FadeIn>

                    <div className="grid md:grid-cols-3 gap-8">
                        <Card className="bg-card/5 border-primary/10 hover:border-primary/20 transition-colors">
                            <CardHeader>
                                <div className="text-4xl mb-4">🛋️</div>
                                <CardTitle>Furniture Manufacturers</CardTitle>
                                <CardDescription>Reduce returns and increase confidence.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ul className="space-y-2 text-sm text-muted-foreground">
                                    <li>• Visualize fabrics and textures in 4K</li>
                                    <li>• Modular sofa configuration logic</li>
                                    <li>• Real-time dimension updates</li>
                                    <li>• Export bill of materials</li>
                                </ul>
                            </CardContent>
                        </Card>

                        <Card className="bg-card/5 border-primary/10 hover:border-primary/20 transition-colors">
                            <CardHeader>
                                <div className="text-4xl mb-4">💍</div>
                                <CardTitle>Jewelry Designers</CardTitle>
                                <CardDescription>Showcase intricate details perfectly.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ul className="space-y-2 text-sm text-muted-foreground">
                                    <li>• Accurate metal rendering (Gold, Silver)</li>
                                    <li>• Gemstone refraction and sparkle</li>
                                    <li>• Engraving text preview</li>
                                    <li>• Ring sizing visualisation</li>
                                </ul>
                            </CardContent>
                        </Card>

                        <Card className="bg-card/5 border-primary/10 hover:border-primary/20 transition-colors">
                            <CardHeader>
                                <div className="text-4xl mb-4">🏎️</div>
                                <CardTitle>Automotive Aftermarket</CardTitle>
                                <CardDescription>Let enthusiasts build their dream setup.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ul className="space-y-2 text-sm text-muted-foreground">
                                    <li>• Wheel and rim visualization</li>
                                    <li>• Paint color matching</li>
                                    <li>• Decal placement</li>
                                    <li>• Part compatibility checks</li>
                                </ul>
                            </CardContent>
                        </Card>
                    </div>
                </section>

                {/* CTA */}
                <section className="mt-32 text-center bg-card/10 border border-primary/10 rounded-3xl p-12 md:p-20 relative overflow-hidden">
                    <div className="absolute inset-0 bg-primary/5 blur-3xl" />
                    <FadeIn>
                        <h2 className="text-3xl md:text-5xl font-bold mb-6 relative z-10">Ready to transform your products?</h2>
                        <p className="text-muted-foreground mb-8 text-lg relative z-10">Start your free trial today. No credit card required.</p>
                        <div className="relative z-10">
                            <Link href="/register">
                                <Button size="lg" className="rounded-full h-14 px-8 text-lg font-bold shadow-[0_0_20px_-5px_var(--primary)] hover:shadow-[0_0_30px_-5px_var(--primary)] transition-shadow">
                                    Get Started Now
                                </Button>
                            </Link>
                        </div>
                    </FadeIn>
                </section>
            </div>
        </div>
    )
}
