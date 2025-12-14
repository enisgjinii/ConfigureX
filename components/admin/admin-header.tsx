"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/lib/auth-context";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";
import { usePathname } from "next/navigation";
import { Bell, Search, Settings, LogOut, User, Menu } from "lucide-react";
import { ModeToggle } from "@/components/mode-toggle";

interface AdminHeaderProps {
  title?: string;
  description?: string;
}

export function AdminHeader({ title, description }: AdminHeaderProps) {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  // Simple breadcrumb logic
  const segments = pathname.split("/").filter(Boolean);
  const breadcrumbs = segments.map((segment, index) => {
    const href = `/${segments.slice(0, index + 1).join("/")}`;
    return { label: segment.charAt(0).toUpperCase() + segment.slice(1), href };
  });

  return (
    <header className="flex flex-col gap-4 mb-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-4">
        {/* Breadcrumbs (Floated & Rounded) - Hide on extremely small screens if needed, or keep compact */}
        <div className="flex items-center gap-2 bg-background/50 backdrop-blur-md px-4 py-2 rounded-full border border-border/20 shadow-sm self-start md:self-auto overflow-x-auto max-w-full">
          <Link
            href="/admin"
            className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors whitespace-nowrap"
          >
            Admin
          </Link>
          {breadcrumbs.length > 0 &&
            breadcrumbs.map((crumb, index) => (
              <div
                key={crumb.href}
                className="flex items-center gap-2 whitespace-nowrap"
              >
                <span className="text-muted-foreground/40">/</span>
                <Link
                  href={crumb.href}
                  className={`text-sm font-medium transition-colors ${index === breadcrumbs.length - 1 ? "text-foreground font-semibold" : "text-muted-foreground hover:text-primary"}`}
                >
                  {crumb.label}
                </Link>
              </div>
            ))}
        </div>

        <div className="flex items-center gap-2 md:gap-4 w-full md:w-auto justify-between md:justify-end">
          {/* Search */}
          <div className="bg-background/50 backdrop-blur-sm rounded-full px-3 py-1.5 border border-border/40 shadow-sm flex items-center gap-2 w-full md:w-64 focus-within:ring-2 focus-within:ring-primary/20 transition-all">
            <Search className="w-4 h-4 text-muted-foreground shrink-0" />
            <input
              type="text"
              placeholder="Search..."
              className="bg-transparent border-none outline-none text-sm w-full placeholder:text-muted-foreground/60 min-w-0"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Theme Toggle */}
            <div className="rounded-full bg-background/50 backdrop-blur-sm border border-border/40 shadow-sm">
              <ModeToggle />
            </div>

            {/* Notifications */}
            <Button
              variant="ghost"
              size="icon"
              className="rounded-full w-10 h-10 bg-background/50 backdrop-blur-sm hover:bg-background/80 border border-border/40 shadow-sm relative shrink-0"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            </Button>

            {/* User Menu */}
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative h-10 w-10 rounded-full p-0 overflow-hidden border-2 border-border/50 shadow-md shrink-0"
                >
                  <Avatar className="h-full w-full">
                    <AvatarImage
                      src={user?.photoURL || ""}
                      alt={user?.displayName || "User"}
                    />
                    <AvatarFallback className="bg-gradient-to-br from-primary to-primary/60 text-white font-bold">
                      {user?.displayName
                        ? user.displayName.substring(0, 2).toUpperCase()
                        : "AD"}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-56" align="end" forceMount>
                <div className="flex flex-col space-y-1 p-2">
                  <p className="text-sm font-medium leading-none">
                    {user?.displayName}
                  </p>
                  <p className="text-xs leading-none text-muted-foreground truncate">
                    {user?.email}
                  </p>
                </div>
                <Separator className="my-2" />
                <div className="p-2 space-y-1">
                  <Link href="/admin/settings">
                    <Button
                      variant="ghost"
                      className="w-full justify-start h-8 px-2 text-sm"
                    >
                      <Settings className="mr-2 h-4 w-4" />
                      Settings
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    className="w-full justify-start h-8 px-2 text-sm text-red-500 hover:text-red-600 hover:bg-red-50"
                    onClick={logout}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Log out
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </div>

      {title && (
        <div className="px-1 md:px-0">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
            {title}
          </h1>
          {description && (
            <p className="text-sm md:text-base text-muted-foreground mt-1">
              {description}
            </p>
          )}
        </div>
      )}
    </header>
  );
}
