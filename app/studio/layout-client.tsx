"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/mode-toggle";
import { useAuth } from "@/lib/auth-context";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Box,
  Sparkles,
  Scan,
  Video,
  User,
  Settings,
  Loader2,
  LayoutDashboard,
  PlusCircle,
  LifeBuoy,
  BookOpen,
  ArrowUpRight,
} from "lucide-react";
import { UserSettingsDialog } from "@/components/studio/user-settings-dialog";

const navItems = [
  { href: "/studio", label: "Models", icon: Box },
  { href: "/studio/images", label: "AI Texture", icon: Sparkles },
  { href: "/studio/uv-editor", label: "UV Preview", icon: Scan },
  { href: "/studio/videos", label: "Videos", icon: Video },
];

export default function StudioLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [isMounted, setIsMounted] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<"profile" | "settings">(
    "profile",
  );

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isMounted && !isLoading && !user) {
      router.push("/login?redirect=/studio");
    }
  }, [isMounted, isLoading, user, router]);

  const handleOpenSettings = (tab: "profile" | "settings") => {
    setSettingsTab(tab);
    setIsSettingsOpen(true);
  };

  if (!isMounted || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background md:flex md:gap-4 md:p-4">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-72 md:shrink-0 md:flex-col md:sticky md:top-4 md:h-[calc(100vh-2rem)] rounded-2xl border border-border/60 bg-card/65 backdrop-blur-xl shadow-xl shadow-black/5">
        <div className="h-16 px-4 border-b border-border/50 flex items-center rounded-t-2xl">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 transition-colors group-hover:bg-primary/20">
              <Logo className="h-5 w-5 text-primary transition-transform group-hover:scale-110" />
            </div>
            <div>
              <span className="block text-sm font-semibold tracking-tight">
                ConfigureX Studio
              </span>
              <span className="text-[11px] text-muted-foreground">Creative workspace</span>
            </div>
          </Link>
        </div>

        <div className="px-3 pt-3">
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-primary/90">Workspace</p>
              <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                Live
              </span>
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Everything you need to upload, generate and preview assets.
            </p>
          </div>
        </div>

        <nav className="px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-all",
                  isActive
                    ? "bg-primary/10 text-primary border border-primary/20 shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/60 border border-transparent",
                )}
              >
                <span className="flex items-center gap-2.5">
                  <item.icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </span>
                {isActive && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
              </Link>
            );
          })}
        </nav>

        <div className="px-3 pb-3 space-y-2">
          <p className="px-1 text-[11px] font-medium uppercase tracking-wider text-muted-foreground/80">
            Quick actions
          </p>
          <Button
            variant="outline"
            className="w-full justify-start gap-2"
            onClick={() => router.push("/studio/images")}
          >
            <PlusCircle className="h-4 w-4" />
            New AI Texture
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start gap-2"
            onClick={() => router.push("/studio/uv-editor")}
          >
            <Scan className="h-4 w-4" />
            Open UV Workspace
          </Button>

          <div className="rounded-xl border border-border/60 bg-background/60 p-2.5">
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground/80">
              Resources
            </p>
            <div className="mt-2 space-y-1">
              <Link
                href="/docs"
                className="flex items-center justify-between rounded-md px-2 py-1.5 text-xs text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              >
                <span className="flex items-center gap-2">
                  <BookOpen className="h-3.5 w-3.5" />
                  Docs
                </span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/help"
                className="flex items-center justify-between rounded-md px-2 py-1.5 text-xs text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              >
                <span className="flex items-center gap-2">
                  <LifeBuoy className="h-3.5 w-3.5" />
                  Help Center
                </span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-auto p-3 border-t border-border/50">
          <div className="flex items-center justify-between gap-2 rounded-lg border border-border/60 bg-background/70 p-2.5">
            <div className="min-w-0">
              <p className="text-xs font-medium truncate">{user.displayName || "User"}</p>
              <p className="text-[11px] text-muted-foreground truncate">{user.email}</p>
            </div>
            <div className="flex items-center gap-1">
              <ModeToggle />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full p-0">
                    <Avatar className="h-8 w-8 bg-primary/10">
                      <AvatarImage
                        src={user.photoURL || undefined}
                        alt={user.displayName || "User"}
                      />
                      <AvatarFallback className="text-xs font-medium text-primary">
                        {user.displayName
                          ? user.displayName.charAt(0).toUpperCase()
                          : "U"}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {user.displayName || "User"}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => router.push("/admin")}>
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    <span>Admin Panel</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => handleOpenSettings("profile")}>
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push("/settings/profile")}>
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </aside>

      {/* Content Area */}
      <div className="flex-1 min-w-0 flex flex-col md:rounded-2xl md:border md:border-border/50 md:bg-card/20 md:backdrop-blur-sm md:overflow-hidden">
        {/* Mobile Topbar */}
        <header className="md:hidden sticky top-0 z-50 border-b border-border/50 bg-background/90 backdrop-blur-sm">
          <div className="h-14 px-4 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                <Logo className="h-5 w-5 text-primary" />
              </div>
              <span className="text-sm font-semibold">Studio</span>
            </Link>

            <div className="flex items-center gap-2">
              <ModeToggle />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full p-0">
                    <Avatar className="h-8 w-8 bg-primary/10">
                      <AvatarImage
                        src={user.photoURL || undefined}
                        alt={user.displayName || "User"}
                      />
                      <AvatarFallback className="text-xs font-medium text-primary">
                        {user.displayName
                          ? user.displayName.charAt(0).toUpperCase()
                          : "U"}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {user.displayName || "User"}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => router.push("/admin")}>
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    <span>Admin Panel</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => handleOpenSettings("profile")}>
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push("/settings/profile")}>
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <nav className="px-3 pb-2 flex gap-1 overflow-x-auto">
            {navItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary border border-primary/20"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/60",
                  )}
                >
                  <item.icon className="w-3.5 h-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </header>

        <main className="flex-1 relative">{children}</main>
      </div>

      <UserSettingsDialog
        open={isSettingsOpen}
        onOpenChange={setIsSettingsOpen}
        defaultTab={settingsTab}
      />
    </div>
  );
}
