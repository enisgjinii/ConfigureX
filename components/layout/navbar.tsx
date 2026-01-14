"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/icons";
import { ModeToggle } from "@/components/mode-toggle";
import { MagneticButton } from "@/components/ui/magnetic-button";
import { Menu, X, ChevronDown, Box, Layers, Sparkles, Printer, Code, Zap, BookOpen, HelpCircle, Users, FileText, Palette } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

const NAV_LINKS = [
  { href: "/studio", label: "Studio", isLive: true },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/contact", label: "Contact" },
];

const PRODUCTS_MENU = [
  { href: "/studio", label: "Design Studio", description: "Create packaging mockups", icon: Box },
  { href: "/mockups", label: "3D Mockups", description: "Browse ready-to-use models", icon: Layers },
  { href: "/studio/uv-editor", label: "UV Editor", description: "Edit textures in real-time", icon: Palette },
  { href: "/studio/images", label: "AI Texture Studio", description: "Generate unique textures", icon: Sparkles },
  { href: "/tools", label: "Die-line Generator", description: "Production-ready exports", icon: Printer },
];

const RESOURCES_MENU = [
  { href: "/docs", label: "Documentation", description: "Learn how to use ConfigureX", icon: BookOpen },
  { href: "/blog", label: "Blog", description: "Updates and tutorials", icon: FileText },
  { href: "/templates", label: "Templates", description: "Ready-to-use templates", icon: Layers },
  { href: "/help", label: "Help Center", description: "Get support", icon: HelpCircle },
  { href: "/integrations", label: "Integrations", description: "Connect your tools", icon: Code },
];

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <div
        className="fixed top-0 left-0 right-0 z-50 flex justify-center transition-all duration-500"
        style={{ padding: isScrolled ? "1rem" : "0" }}
      >
        <nav
          className={cn(
            "w-full border transition-all duration-500 px-6 py-3",
            isScrolled
              ? "max-w-5xl rounded-full bg-background/80 backdrop-blur-xl border-border/50 shadow-lg shadow-background/10"
              : "max-w-full rounded-none bg-background/60 backdrop-blur-md border-transparent border-b border-b-primary/10",
          )}
        >
          <div className="flex items-center justify-between max-w-7xl mx-auto">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="relative">
                <div className="absolute inset-0 bg-primary/50 blur-lg rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <Logo className="w-7 h-7 text-primary relative z-10 transition-transform group-hover:scale-110 duration-300" />
              </div>
              <span className="font-bold text-lg tracking-tight">ConfigureX</span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-1">
              {/* Products Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => setActiveDropdown("products")}
                onMouseLeave={() => setActiveDropdown(null)}
              >
                <button className="flex items-center gap-1 text-sm font-medium hover:text-primary px-4 py-2 rounded-full transition-colors">
                  Products <ChevronDown className={cn("w-4 h-4 transition-transform", activeDropdown === "products" && "rotate-180")} />
                </button>
                <AnimatePresence>
                  {activeDropdown === "products" && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      transition={{ duration: 0.2 }}
                      className="absolute top-full left-0 mt-2 w-80 p-4 bg-background/95 backdrop-blur-xl border border-border rounded-2xl shadow-xl"
                    >
                      <div className="space-y-1">
                        {PRODUCTS_MENU.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            className="flex items-start gap-3 p-3 rounded-xl hover:bg-muted transition-colors group"
                          >
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                              <item.icon className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                              <div className="font-medium group-hover:text-primary transition-colors">{item.label}</div>
                              <div className="text-xs text-muted-foreground">{item.description}</div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Resources Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => setActiveDropdown("resources")}
                onMouseLeave={() => setActiveDropdown(null)}
              >
                <button className="flex items-center gap-1 text-sm font-medium hover:text-primary px-4 py-2 rounded-full transition-colors">
                  Resources <ChevronDown className={cn("w-4 h-4 transition-transform", activeDropdown === "resources" && "rotate-180")} />
                </button>
                <AnimatePresence>
                  {activeDropdown === "resources" && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      transition={{ duration: 0.2 }}
                      className="absolute top-full left-0 mt-2 w-80 p-4 bg-background/95 backdrop-blur-xl border border-border rounded-2xl shadow-xl"
                    >
                      <div className="space-y-1">
                        {RESOURCES_MENU.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            className="flex items-start gap-3 p-3 rounded-xl hover:bg-muted transition-colors group"
                          >
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                              <item.icon className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                              <div className="font-medium group-hover:text-primary transition-colors">{item.label}</div>
                              <div className="text-xs text-muted-foreground">{item.description}</div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Regular Links */}
              <Link
                href="/pricing"
                className="text-sm font-medium hover:text-primary px-4 py-2 rounded-full transition-colors"
              >
                Pricing
              </Link>
              <Link
                href="/contact"
                className="text-sm font-medium hover:text-primary px-4 py-2 rounded-full transition-colors"
              >
                Contact
              </Link>
            </div>

            <div className="flex items-center gap-2">
              <ModeToggle />

              <Link href="/login" className="hidden sm:inline-flex">
                <Button variant="ghost" size="sm" className="rounded-full px-4">
                  Sign In
                </Button>
              </Link>

              <Link href="/register" className="hidden sm:inline-flex">
                <MagneticButton>
                  <Button
                    size="sm"
                    className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-5 font-bold"
                  >
                    Get Started
                  </Button>
                </MagneticButton>
              </Link>

              {/* Mobile Menu Button */}
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden rounded-full h-9 w-9"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </Button>
            </div>
          </div>
        </nav>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className={cn(
              "fixed z-40 md:hidden bg-background/95 backdrop-blur-xl border border-border rounded-2xl shadow-xl overflow-hidden",
              isScrolled ? "inset-x-4 top-24" : "inset-x-0 top-16 rounded-none border-x-0",
            )}
          >
            <div className="flex flex-col p-4 gap-2 max-h-[70vh] overflow-y-auto">
              {/* Products Section */}
              <div className="p-2">
                <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 px-2">Products</div>
                {PRODUCTS_MENU.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-muted transition-colors"
                  >
                    <item.icon className="w-5 h-5 text-primary" />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                ))}
              </div>

              <div className="border-t border-border my-2" />

              {/* Resources Section */}
              <div className="p-2">
                <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 px-2">Resources</div>
                {RESOURCES_MENU.slice(0, 4).map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-muted transition-colors"
                  >
                    <item.icon className="w-5 h-5 text-primary" />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                ))}
              </div>

              <div className="border-t border-border my-2" />

              <Link
                href="/pricing"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-4 py-3 rounded-xl hover:bg-muted transition-colors text-lg font-medium"
              >
                Pricing
              </Link>
              <Link
                href="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-4 py-3 rounded-xl hover:bg-muted transition-colors text-lg font-medium"
              >
                Sign in
              </Link>
              <Link href="/register" onClick={() => setIsMobileMenuOpen(false)}>
                <Button className="w-full h-12 text-base font-bold rounded-xl">
                  Get Started
                </Button>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
