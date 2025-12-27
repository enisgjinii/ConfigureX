"use client";

import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Palette, CreditCard, Shield, Bell, ChevronLeft } from "lucide-react";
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
        badge: "Soon",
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
        <div className="min-h-screen bg-background">
            {/* Header */}
            <div className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex items-center gap-4">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => router.push("/studio")}
                            className="gap-2"
                        >
                            <ChevronLeft className="w-4 h-4" />
                            Back to Studio
                        </Button>
                        <Separator orientation="vertical" className="h-6" />
                        <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8 ring-2 ring-primary/20">
                                <AvatarImage src={user?.photoURL || undefined} alt={user?.displayName || "User"} />
                                <AvatarFallback className="text-xs font-bold bg-gradient-to-br from-primary to-primary/60 text-primary-foreground">
                                    {user?.displayName?.charAt(0).toUpperCase() || "U"}
                                </AvatarFallback>
                            </Avatar>
                            <div>
                                <h1 className="text-sm font-semibold">Settings</h1>
                                <p className="text-xs text-muted-foreground">{user?.displayName || user?.email}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="container mx-auto px-4 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8">
                    {/* Sidebar Navigation */}
                    <aside className="space-y-2">
                        <div className="rounded-lg border border-border bg-card p-2">
                            {settingsNav.map((item) => {
                                const Icon = item.icon;
                                const isActive = pathname === item.href;
                                const isDisabled = !!item.badge;

                                return (
                                    <Link
                                        key={item.href}
                                        href={isDisabled ? "#" : item.href}
                                        className={cn(
                                            "flex items-start gap-3 rounded-md px-3 py-2.5 transition-all",
                                            isActive
                                                ? "bg-primary text-primary-foreground shadow-sm"
                                                : "hover:bg-muted",
                                            isDisabled && "opacity-50 cursor-not-allowed"
                                        )}
                                        onClick={(e) => {
                                            if (isDisabled) {
                                                e.preventDefault();
                                            }
                                        }}
                                    >
                                        <Icon className={cn(
                                            "w-5 h-5 mt-0.5 shrink-0",
                                            isActive ? "text-primary-foreground" : "text-muted-foreground"
                                        )} />
                                        <div className="flex-1 space-y-0.5">
                                            <div className="flex items-center gap-2">
                                                <p className={cn(
                                                    "text-sm font-medium leading-none",
                                                    isActive ? "text-primary-foreground" : ""
                                                )}>
                                                    {item.title}
                                                </p>
                                                {item.badge && (
                                                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-medium">
                                                        {item.badge}
                                                    </span>
                                                )}
                                            </div>
                                            <p className={cn(
                                                "text-xs",
                                                isActive ? "text-primary-foreground/80" : "text-muted-foreground"
                                            )}>
                                                {item.description}
                                            </p>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>

                        {/* Help Card */}
                        <div className="rounded-lg border border-border bg-card p-4 space-y-2">
                            <p className="text-sm font-medium">Need Help?</p>
                            <p className="text-xs text-muted-foreground">
                                Check out our documentation or contact support.
                            </p>
                            <Button variant="outline" size="sm" className="w-full" asChild>
                                <Link href="/contact">Contact Support</Link>
                            </Button>
                        </div>
                    </aside>

                    {/* Page Content */}
                    <main>{children}</main>
                </div>
            </div>
        </div>
    );
}
