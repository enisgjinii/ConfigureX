"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  Logo,
  HomeIcon,
  CubeIcon,
  UsersIcon,
  SettingsIcon,
  CodeIcon,
} from "@/components/icons";
import {
  ShoppingBag,
  BarChart3,
  Users,
  Download,
  Terminal,
  Sun,
  TrendingUp,
  HelpCircle,
  List,
  Sparkles,
  Box,
} from "lucide-react";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: HomeIcon },
  { href: "/admin/packaging", label: "Packaging", icon: Box },
  { href: "/admin/ai-studio", label: "AI Studio", icon: Sparkles },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/campaigns", label: "Campaigns", icon: TrendingUp },
  { href: "/admin/models", label: "Models", icon: CubeIcon },
  { href: "/admin/textures", label: "Textures", icon: List },
  { href: "/admin/environments", label: "Environments", icon: Sun },
  { href: "/admin/clients", label: "Clients", icon: UsersIcon },
  { href: "/admin/marketplace", label: "Marketplace", icon: ShoppingBag },
  { href: "/admin/developers", label: "Developers", icon: Terminal },
  { href: "/admin/support", label: "Support", icon: HelpCircle },
  { href: "/admin/teams", label: "Teams", icon: Users },
  { href: "/admin/settings", label: "Settings", icon: SettingsIcon },
];

export function AdminSidebar({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "flex flex-col relative overflow-hidden",
        mobile
          ? "w-full h-full bg-background"
          : "w-64 h-[calc(100vh-2rem)] m-4 rounded-3xl border border-border/40 bg-card/80 backdrop-blur-xl shadow-2xl",
      )}
    >
      {/* Glossy Overlay - Subtle for white - Only on desktop */}
      {!mobile && (
        <div className="absolute inset-0 bg-gradient-to-br from-background/40 to-transparent pointer-events-none" />
      )}

      {/* Logo */}
      <div className="p-6 border-b border-border/10 relative z-10">
        <Link href="/admin" className="flex items-center gap-3 group">
          <div className="bg-gradient-to-br from-primary to-primary/80 p-2 rounded-xl group-hover:scale-105 transition-transform shadow-lg shadow-primary/20">
            <Logo className="w-6 h-6 text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight text-foreground group-hover:text-primary transition-colors">
            ConfigureX
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 relative z-10 overflow-y-auto">
        <ul className="space-y-2">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/admin" && pathname.startsWith(item.href));
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 group relative overflow-hidden",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25 font-semibold"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted",
                  )}
                >
                  <item.icon
                    className={cn(
                      "w-5 h-5 transition-transform group-hover:scale-110",
                      isActive && "animate-pulse",
                    )}
                  />
                  <span className="relative z-10">{item.label}</span>
                  {isActive && (
                    <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-20" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-6 border-t border-border/10 relative z-10 bg-muted/20">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors group"
        >
          <span className="group-hover:-translate-x-1 transition-transform">
            ←
          </span>{" "}
          Back to Website
        </Link>
      </div>
    </aside>
  );
}
