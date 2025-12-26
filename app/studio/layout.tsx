"use client";

import type React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/mode-toggle";
import {
    Box,
    ImageIcon,
    Video,
    Home,
    Settings,
    Download,
    Share2,
} from "lucide-react";

const navItems = [
    { href: "/studio", label: "Models", icon: Box },
    { href: "/studio/images", label: "Images", icon: ImageIcon },
    { href: "/studio/videos", label: "Videos", icon: Video },
];

export default function StudioLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();

    return (
        <div className="min-h-screen bg-background flex flex-col">
            {/* Compact Header */}
            <header className="sticky top-0 z-50 border-b border-border/20 bg-background/95 backdrop-blur-xl">
                <div className="max-w-[1800px] mx-auto px-3 h-12 flex items-center justify-between">
                    {/* Left: Logo + Nav */}
                    <div className="flex items-center gap-4">
                        <Link href="/" className="flex items-center gap-2 group shrink-0">
                            <div className="bg-primary p-1.5 rounded-lg group-hover:scale-110 transition-transform">
                                <Logo className="w-4 h-4 text-primary-foreground" />
                            </div>
                            <span className="font-bold text-sm tracking-tight hidden sm:block">
                                Studio
                            </span>
                        </Link>

                        {/* Separator */}
                        <div className="w-px h-5 bg-border hidden sm:block" />

                        {/* Nav Pills */}
                        <nav className="flex items-center gap-0.5">
                            {navItems.map((item) => {
                                const isActive = pathname === item.href;
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={cn(
                                            "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all",
                                            isActive
                                                ? "bg-primary text-primary-foreground"
                                                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                                        )}
                                    >
                                        <item.icon className="w-3.5 h-3.5" />
                                        <span className="hidden md:inline">{item.label}</span>
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>

                    {/* Center: Project Name (optional) */}
                    <div className="absolute left-1/2 -translate-x-1/2 hidden lg:flex items-center gap-2">
                        <span className="text-xs text-muted-foreground font-mono">WORKSPACE</span>
                    </div>

                    {/* Right: Actions */}
                    <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                            <Share2 className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                            <Download className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                            <Settings className="w-4 h-4" />
                        </Button>
                        <div className="w-px h-5 bg-border mx-1" />
                        <ModeToggle />
                        <Link href="/">
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                                <Home className="w-4 h-4" />
                            </Button>
                        </Link>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1">{children}</main>
        </div>
    );
}
