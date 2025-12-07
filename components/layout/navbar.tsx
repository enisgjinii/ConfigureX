"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Logo } from "@/components/icons"
import { ModeToggle } from "@/components/mode-toggle"
import { MagneticButton } from "@/components/ui/magnetic-button"

export function Navbar() {
    return (
        <nav className="fixed top-0 w-full z-50 border-b border-primary/10 bg-background/50 backdrop-blur-xl supports-[backdrop-filter]:bg-background/20 transition-all duration-300">
            <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
                <Link href="/" className="flex items-center gap-2 group">
                    <div className="relative">
                        <div className="absolute inset-0 bg-primary/50 blur-lg rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                        <Logo className="w-8 h-8 text-primary relative z-10 transition-transform group-hover:scale-110" />
                    </div>
                    <span className="font-bold text-xl tracking-tight">ConfigureX</span>
                </Link>
                <div className="flex items-center gap-2 sm:gap-4">
                    <ModeToggle />
                    <Link href="/demo" className="hidden sm:inline-flex">
                        <Button variant="ghost" size="sm" className="hover:bg-primary/10 hover:text-primary transition-colors">
                            Demo
                        </Button>
                    </Link>
                    <Link href="/login" className="hidden sm:inline-flex">
                        <Button variant="ghost" size="sm" className="hover:bg-primary/10">
                            Sign in
                        </Button>
                    </Link>
                    <Link href="/register">
                        <MagneticButton>
                            <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_20px_-5px_var(--primary)] transition-shadow font-bold">
                                Get Started
                            </Button>
                        </MagneticButton>
                    </Link>
                    <Link href="/showcase" className="hidden sm:inline-flex">
                        <Button variant="ghost" size="sm" className="hover:bg-primary/10 hover:text-primary transition-colors">Showcase</Button>
                    </Link>
                </div>
            </div>
        </nav>
    )
}
