"use client"

import Link from "next/link"
import { Logo } from "@/components/icons"

export function Footer() {
    return (
        <footer className="border-t border-primary/10 py-16 px-4 bg-background z-10 relative">
            <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-12 mb-12">
                <div className="col-span-1 md:col-span-2">
                    <div className="flex items-center gap-2 mb-4">
                        <Logo className="w-8 h-8 text-primary" />
                        <span className="font-bold tracking-tight text-xl">ConfigureX</span>
                    </div>
                    <p className="text-muted-foreground max-w-sm mb-6">
                        Empowering businesses with next-generation 3D product configuration tools. Build, customize, and sell in 3D.
                    </p>
                    <div className="flex gap-4 mb-8">
                        {/* Social Icons Placeholder */}
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary hover:text-black transition-colors cursor-pointer">𝕏</div>
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary hover:text-black transition-colors cursor-pointer">in</div>
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary hover:text-black transition-colors cursor-pointer">G</div>
                    </div>

                    <div className="max-w-xs">
                        <h5 className="font-bold mb-2 text-sm">Stay Updated</h5>
                        <div className="flex gap-2">
                            <input
                                type="email"
                                placeholder="Enter your email"
                                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                            />
                            <button className="h-9 px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50">
                                →
                            </button>
                        </div>
                    </div>
                </div>
                <div>
                    <h4 className="font-bold mb-4">Product</h4>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                        <li><Link href="/features" className="hover:text-primary transition-colors">Features</Link></li>
                        <li><Link href="/pricing" className="hover:text-primary transition-colors">Pricing</Link></li>
                        <li><Link href="/showcase" className="hover:text-primary transition-colors">Showcase</Link></li>
                        <li><Link href="/updates" className="hover:text-primary transition-colors">Changelog</Link></li>
                    </ul>
                </div>
                <div>
                    <h4 className="font-bold mb-4">Company</h4>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                        <li><Link href="/about" className="hover:text-primary transition-colors">About Us</Link></li>
                        <li><Link href="/careers" className="hover:text-primary transition-colors">Careers</Link></li>
                        <li><Link href="/contact" className="hover:text-primary transition-colors">Contact</Link></li>
                        <li><Link href="/legal" className="hover:text-primary transition-colors">Legal</Link></li>
                    </ul>
                </div>
            </div>
            <div className="max-w-7xl mx-auto pt-8 border-t border-primary/5 flex flex-col md:flex-row items-center justify-between text-sm text-muted-foreground/50">
                <p>&copy; 2025 ConfigureX Inc. All rights reserved.</p>
                <div className="flex gap-8 mt-4 md:mt-0">
                    <Link href="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link>
                    <Link href="/terms" className="hover:text-primary transition-colors">Terms of Service</Link>
                </div>
            </div>
        </footer >
    )
}
