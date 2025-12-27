"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import Link from "next/link";
import {
    LayoutDashboard,
    Users,
    CreditCard,
    Box,
    MessageSquare,
    Settings,
    LogOut,
    ChevronLeft,
    Loader2,
    Shield,
    BarChart3,
    Activity,
    Key,
    Webhook,
    UserCog,
    FileText,
    Sun,
    Moon,
    Bell,
    Server
} from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

// Admin email whitelist - add your admin emails here
const ADMIN_EMAILS = [
    "enisgjini@icloud.com",
    "admin@configurex.io",
    // Add more admin emails as needed
];

interface AdminLayoutProps {
    children: React.ReactNode;
}

const navItems = [
    { href: "/admin", icon: LayoutDashboard, label: "Dashboard" },
    { href: "/admin/users", icon: Users, label: "Users" },
    { href: "/admin/plans", icon: CreditCard, label: "Plans & Billing" },
    { href: "/admin/models", icon: Box, label: "Models" },
    { href: "/admin/contacts", icon: MessageSquare, label: "Contacts" },
    { href: "/admin/analytics", icon: BarChart3, label: "Analytics" },
    { href: "/admin/reports", icon: FileText, label: "Reports" },
    { href: "/admin/audit", icon: Activity, label: "Audit Logs" },
    { href: "/admin/roles", icon: UserCog, label: "Roles" },
    { href: "/admin/api-keys", icon: Key, label: "API Keys" },
    { href: "/admin/webhook-logs", icon: Webhook, label: "Webhook Logs" },
    { href: "/admin/notifications", icon: Bell, label: "Notifications" },
    { href: "/admin/system", icon: Server, label: "System Status" },
    { href: "/admin/settings", icon: Settings, label: "Settings" },
];

export default function AdminLayout({ children }: AdminLayoutProps) {
    const { user, isLoading, logout } = useAuth();
    const { theme, setTheme } = useTheme();
    const router = useRouter();
    const pathname = usePathname();
    const [isCollapsed, setIsCollapsed] = useState(false);

    // Check admin access (Currently open to all logged-in users per request)
    const isAdmin = !!user; // user?.email && ADMIN_EMAILS.includes(user.email);

    useEffect(() => {
        if (!isLoading && !user) {
            router.push("/login?redirect=/admin");
        }
    }, [user, isLoading, router]);

    // Show loading state
    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <div className="text-center">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                    <p className="mt-2 text-muted-foreground">Loading...</p>
                </div>
            </div>
        );
    }

    // Not logged in
    if (!user) {
        return null;
    }

    // Not an admin
    if (!isAdmin) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <div className="text-center max-w-md p-8">
                    <div className="h-16 w-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
                        <Shield className="h-8 w-8 text-red-500" />
                    </div>
                    <h1 className="text-2xl font-bold mb-2">Access Denied</h1>
                    <p className="text-muted-foreground mb-6">
                        You do not have permission to access the admin panel.
                    </p>
                    <div className="flex gap-3 justify-center">
                        <Button variant="outline" onClick={() => router.push("/studio")}>
                            Go to Studio
                        </Button>
                        <Button variant="destructive" onClick={() => logout()}>
                            Sign Out
                        </Button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-muted/30 flex">
            {/* Sidebar */}
            <aside
                className={cn(
                    "fixed left-0 top-0 h-full bg-background border-r border-border flex flex-col transition-all duration-300 z-50",
                    isCollapsed ? "w-16" : "w-64"
                )}
            >
                {/* Logo */}
                <div className="h-16 border-b border-border flex items-center px-4 justify-between">
                    {!isCollapsed && (
                        <Link href="/admin" className="flex items-center gap-2">
                            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                                <span className="text-primary-foreground font-bold text-sm">CX</span>
                            </div>
                            <span className="font-semibold">Admin Panel</span>
                        </Link>
                    )}
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => setIsCollapsed(!isCollapsed)}
                    >
                        <ChevronLeft className={cn("h-4 w-4 transition-transform", isCollapsed && "rotate-180")} />
                    </Button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-3 space-y-1">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                                    isActive
                                        ? "bg-primary text-primary-foreground"
                                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                )}
                            >
                                <item.icon className="h-5 w-5 shrink-0" />
                                {!isCollapsed && <span>{item.label}</span>}
                            </Link>
                        );
                    })}
                </nav>

                {/* User section */}
                <div className="p-3 border-t border-border">
                    <div className={cn("flex items-center gap-3", isCollapsed && "justify-center")}>
                        <Avatar className="h-9 w-9">
                            <AvatarImage src={user.photoURL || undefined} />
                            <AvatarFallback className="bg-primary/10 text-primary text-sm">
                                {user.displayName?.charAt(0) || user.email?.charAt(0) || "A"}
                            </AvatarFallback>
                        </Avatar>
                        {!isCollapsed && (
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{user.displayName || "Admin"}</p>
                                <p className="text-[10px] text-muted-foreground truncate">{user.email}</p>
                            </div>
                        )}
                    </div>
                    <div className={cn("mt-4 grid gap-2", isCollapsed ? "grid-cols-1" : "grid-cols-3")}>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="w-full h-9 hover:bg-muted"
                            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                            title="Toggle Theme"
                        >
                            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                            <span className="sr-only">Toggle theme</span>
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="w-full h-9 hover:bg-muted"
                            onClick={() => router.push("/studio")}
                            title="Go to Studio"
                        >
                            <Settings className="h-4 w-4" />
                            <span className="sr-only">Studio</span>
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="w-full h-9 hover:bg-red-500/10 hover:text-red-500 text-muted-foreground"
                            onClick={() => logout()}
                            title="Sign Out"
                        >
                            <LogOut className="h-4 w-4" />
                            <span className="sr-only">Log out</span>
                        </Button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className={cn("flex-1 transition-all duration-300", isCollapsed ? "ml-16" : "ml-64")}>
                {children}
            </main>
        </div>
    );
}
