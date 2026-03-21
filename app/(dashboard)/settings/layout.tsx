"use client";

import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  User,
  Palette,
  CreditCard,
  Shield,
  Bell,
  ChevronLeft,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

const settingsNav = [
  {
    title: "Profile",
    href: "/settings/profile",
    icon: User,
    description: "Manage your personal information",
  },
  {
    title: "Appearance",
    href: "/settings/appearance",
    icon: Palette,
    description: "Customize the interface",
  },
  {
    title: "Billing & Plans",
    href: "/settings/billing",
    icon: CreditCard,
    description: "Manage subscriptions and payment",
  },
  {
    title: "Security",
    href: "/settings/security",
    icon: Shield,
    description: "Password and authentication",
  },
  {
    title: "Notifications",
    href: "/settings/notifications",
    icon: Bell,
    description: "Email and push preferences",
    badge: "Soon",
  },
];

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isMounted && !isLoading && !user) {
      router.push("/login?redirect=" + pathname);
    }
  }, [isMounted, isLoading, user, router, pathname]);

  if (!isMounted || isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20">
      {/* Header */}
      <div className="sticky top-0 z-20 border-b border-border/60 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto w-full max-w-7xl px-4 py-3 sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/studio")}
              className="gap-2 text-muted-foreground hover:text-foreground"
            >
              <ChevronLeft className="w-4 h-4" />
              Back to Studio
            </Button>
            <Separator orientation="vertical" className="h-6" />
            <div className="flex items-center gap-3">
              <Avatar className="h-8 w-8 ring-2 ring-primary/20 ring-offset-2">
                <AvatarImage
                  src={user?.photoURL || undefined}
                  alt={user?.displayName || "User"}
                />
                <AvatarFallback className="text-xs font-bold bg-gradient-to-br from-primary to-primary/60 text-primary-foreground">
                  {user?.displayName?.charAt(0).toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-sm font-semibold tracking-tight">Settings</h1>
                <p className="text-xs text-muted-foreground">
                  {user?.displayName || user?.email}
                </p>
              </div>
            </div>
            </div>
            <div className="hidden sm:flex items-center gap-2 rounded-full border border-border/70 bg-card px-3 py-1.5">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs text-muted-foreground">Compact Workspace</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[260px_1fr]">
          {/* Sidebar Navigation */}
          <aside className="space-y-3">
            <div className="rounded-xl border border-border/60 bg-background p-2 shadow-sm">
              {settingsNav.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                const isDisabled = !!item.badge;

                return (
                  <Link
                    key={item.href}
                    href={isDisabled ? "#" : item.href}
                    className={cn(
                      "group flex items-start gap-2.5 rounded-lg px-2.5 py-2 transition-all",
                      isActive
                        ? "bg-primary/10 text-foreground ring-1 ring-primary/30"
                        : "hover:bg-muted/70",
                      isDisabled && "opacity-50 cursor-not-allowed",
                    )}
                    onClick={(e) => {
                      if (isDisabled) {
                        e.preventDefault();
                      }
                    }}
                  >
                    <Icon
                      className={cn(
                        "mt-0.5 h-4 w-4 shrink-0",
                        isActive
                          ? "text-primary"
                          : "text-muted-foreground group-hover:text-foreground",
                      )}
                    />
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <p
                          className={cn(
                            "text-sm font-medium leading-none tracking-tight",
                            isActive ? "text-foreground" : "",
                          )}
                        >
                          {item.title}
                        </p>
                        {item.badge && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-medium">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <p
                        className={cn(
                          "text-[11px] leading-snug",
                          isActive
                            ? "text-foreground/70"
                            : "text-muted-foreground",
                        )}
                      >
                        {item.description}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Help Card */}
            <div className="space-y-2 rounded-xl border border-border/60 bg-background p-3 shadow-sm">
              <p className="text-sm font-medium">Need Help?</p>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Check out our documentation or contact support.
              </p>
              <Button variant="outline" size="sm" className="w-full" asChild>
                <Link href="/contact">Contact Support</Link>
              </Button>
            </div>
          </aside>

          {/* Page Content */}
          <main className="min-w-0">{children}</main>
        </div>
      </div>
    </div>
  );
}
