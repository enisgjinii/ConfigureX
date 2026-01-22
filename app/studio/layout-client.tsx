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
  ImageIcon,
  Video,
  Share2,
  Download,
  User,
  Settings,
  Loader2,
  LayoutDashboard,
  Folder,
} from "lucide-react";
import { UserSettingsDialog } from "@/components/studio/user-settings-dialog";
import {
  StudioHeaderActionsProvider,
  useStudioHeaderActions,
} from "@/components/studio/studio-header-actions";

const navItems = [
  { href: "/studio", label: "Models", icon: Box },
  { href: "/studio/projects", label: "Projects", icon: Folder },
  { href: "/studio/images", label: "Images", icon: ImageIcon },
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
    <StudioHeaderActionsProvider>
      <div className="min-h-screen bg-background flex flex-col">
        <StudioHeader
          pathname={pathname}
          router={router}
          user={user}
          isSettingsOpen={isSettingsOpen}
          setIsSettingsOpen={setIsSettingsOpen}
          settingsTab={settingsTab}
          handleOpenSettings={handleOpenSettings}
        />

        {/* Main Content */}
        <main className="flex-1 relative">{children}</main>
      </div>
    </StudioHeaderActionsProvider>
  );
}

function StudioHeader({
  pathname,
  router,
  user,
  isSettingsOpen,
  setIsSettingsOpen,
  settingsTab,
  handleOpenSettings,
}: {
  pathname: string;
  router: ReturnType<typeof useRouter>;
  user: any;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;
  settingsTab: "profile" | "settings";
  handleOpenSettings: (tab: "profile" | "settings") => void;
}) {
  const { saveAction, status } = useStudioHeaderActions();

  return (
    <header className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
      <div className="flex w-full h-12 items-center justify-between px-4">
        {/* Left: Logo + Nav */}
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 transition-colors group-hover:bg-primary/20">
              <Logo className="h-5 w-5 text-primary transition-transform group-hover:scale-110" />
            </div>
            <span className="text-sm font-bold tracking-tight hidden sm:block font-mono">
              Studio
            </span>
          </Link>

          {/* Separator */}
          <div className="h-4 w-px bg-border/60 hidden sm:block" />

          {/* Nav Pills */}
          <nav className="flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200",
                    isActive
                      ? "bg-primary/10 text-primary shadow-sm ring-1 ring-primary/20"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
                  )}
                >
                  <item.icon className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Center: Save Button */}
        <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-3">
          {saveAction.visible && (
            <Button
              size="lg"
              className="h-11 px-12 rounded-full text-sm md:text-base font-semibold shadow-lg bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 transition-all"
              onClick={saveAction.onClick}
              disabled={saveAction.disabled}
            >
              {saveAction.label || "Save Project"}
            </Button>
          )}
          {status.visible && (
            <span
              className={cn(
                "text-xs font-semibold px-3 py-1 rounded-full border",
                status.tone === "success"
                  ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                  : status.tone === "warning"
                    ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
                    : status.tone === "error"
                      ? "bg-destructive/10 text-destructive border-destructive/20"
                      : "bg-muted/60 text-muted-foreground border-border/60",
              )}
            >
              {status.label}
            </span>
          )}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 border-r border-border/40 pr-2 mr-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              title="Share Project"
            >
              <Share2 className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              title="Export"
            >
              <Download className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex items-center gap-3">
            <ModeToggle />

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative h-8 w-8 rounded-full"
                >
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
                <DropdownMenuItem onClick={() => router.push("/settings/profile")}
                >
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <UserSettingsDialog
              open={isSettingsOpen}
              onOpenChange={setIsSettingsOpen}
              defaultTab={settingsTab}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
