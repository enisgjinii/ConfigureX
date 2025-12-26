"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/icons";
import { ModeToggle } from "@/components/mode-toggle";
import { MagneticButton } from "@/components/ui/magnetic-button";
import { Globe } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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
        <div className="hidden md:flex items-center gap-6">
          <Link
            href="/studio"
            className="text-sm font-medium text-foreground hover:text-primary transition-colors flex items-center gap-2"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            Studio
          </Link>
          <Link
            href="/mockups"
            className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
          >
            Mockups
          </Link>
          <Link
            href="/tools"
            className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
          >
            Tools
          </Link>
          <Link
            href="/business"
            className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
          >
            Business
          </Link>
          <Link
            href="/pricing"
            className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
          >
            Pricing
          </Link>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          {/* Language Switcher */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-1">
                <Globe className="w-4 h-4" />
                <span className="hidden sm:inline">EN</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>English (EN)</DropdownMenuItem>
              <DropdownMenuItem>Albanian (SQ)</DropdownMenuItem>
              <DropdownMenuItem>German (DE)</DropdownMenuItem>
              <DropdownMenuItem>French (FR)</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <ModeToggle />

          <Link href="/login" className="hidden sm:inline-flex">
            <Button variant="ghost" size="sm" className="hover:bg-primary/10">
              Sign in
            </Button>
          </Link>
          <Link href="/register">
            <MagneticButton>
              <Button
                size="sm"
                className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_20px_-5px_var(--primary)] transition-shadow font-bold"
              >
                Get Started
              </Button>
            </MagneticButton>
          </Link>
        </div>
      </div>
    </nav>
  );
}
