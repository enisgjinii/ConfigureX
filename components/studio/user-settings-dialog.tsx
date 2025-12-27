"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
    User,
    LogOut,
    Moon,
    Sun,
    Monitor,
    Loader2,
    Camera,
    Mail,
    Sparkles,
    Shield,
    Bell,
    Palette,
    Check,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface UserSettingsDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    defaultTab?: "profile" | "settings";
}

export function UserSettingsDialog({
    open,
    onOpenChange,
    defaultTab = "profile",
}: UserSettingsDialogProps) {
    const { user, updateUserProfile, logout } = useAuth();
    const { theme, setTheme } = useTheme();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<"profile" | "settings">(defaultTab);
    const [name, setName] = useState(user?.displayName || "");
    const [isLoading, setIsLoading] = useState(false);
    const [isSaved, setIsSaved] = useState(false);

    useEffect(() => {
        if (open) {
            setActiveTab(defaultTab);
            setName(user?.displayName || "");
        }
    }, [open, defaultTab, user?.displayName]);

    const handleSaveProfile = async () => {
        if (!name.trim()) return;
        setIsLoading(true);
        try {
            await updateUserProfile(name);
            setIsSaved(true);
            toast.success("Profile updated successfully!");
            setTimeout(() => {
                setIsSaved(false);
                onOpenChange(false);
            }, 1000);
        } catch (error) {
            toast.error("Failed to update profile");
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            await logout();
            onOpenChange(false);
            router.push("/");
        } catch (error) {
            console.error("Logout failed", error);
        }
    };

    const themeOptions = [
        { value: "light", label: "Light", icon: Sun, description: "Bright and clear" },
        { value: "dark", label: "Dark", icon: Moon, description: "Easy on the eyes" },
        { value: "system", label: "System", icon: Monitor, description: "Match device" },
    ];

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[580px] p-0 overflow-hidden gap-0">
                <DialogHeader className="sr-only">
                    <DialogTitle>User Settings</DialogTitle>
                    <DialogDescription>
                        Manage your profile details and appearance settings
                    </DialogDescription>
                </DialogHeader>
                <div className="flex h-[460px]">
                    {/* Sidebar */}
                    <div className="w-[180px] border-r border-border bg-muted/30 p-4 flex flex-col shrink-0">
                        {/* User Info */}
                        <div className="mb-4 text-center">
                            <Avatar className="h-14 w-14 mx-auto mb-2 ring-2 ring-primary/20 ring-offset-2 ring-offset-background">
                                <AvatarImage src={user?.photoURL || undefined} alt={user?.displayName || "User"} />
                                <AvatarFallback className="text-lg font-bold bg-gradient-to-br from-primary/20 to-primary/10 text-primary">
                                    {user?.displayName?.charAt(0).toUpperCase() || "U"}
                                </AvatarFallback>
                            </Avatar>
                            <p className="text-sm font-semibold truncate">{user?.displayName || "User"}</p>
                            <p className="text-[10px] text-muted-foreground truncate">{user?.email}</p>
                        </div>

                        <Separator className="mb-3" />

                        {/* Navigation */}
                        <nav className="space-y-1">
                            <button
                                onClick={() => setActiveTab("profile")}
                                className={cn(
                                    "w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all",
                                    activeTab === "profile"
                                        ? "bg-primary text-primary-foreground shadow-sm"
                                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                )}
                            >
                                <User className="w-4 h-4" />
                                Profile
                            </button>
                            <button
                                onClick={() => setActiveTab("settings")}
                                className={cn(
                                    "w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all",
                                    activeTab === "settings"
                                        ? "bg-primary text-primary-foreground shadow-sm"
                                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                )}
                            >
                                <Palette className="w-4 h-4" />
                                Appearance
                            </button>
                        </nav>

                        <div className="flex-1" />

                        <Separator className="my-3" />
                        <Button
                            variant="ghost"
                            size="sm"
                            className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-500/10"
                            onClick={handleLogout}
                        >
                            <LogOut className="w-4 h-4 mr-2" />
                            Sign Out
                        </Button>
                    </div>

                    {/* Content */}
                    <div className="flex-1 flex flex-col min-w-0">
                        {/* Profile Tab */}
                        {activeTab === "profile" && (
                            <>
                                <div className="p-5 border-b border-border">
                                    <div className="flex items-center gap-3">
                                        <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                                            <User className="w-4 h-4 text-primary" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold">Profile</h3>
                                            <p className="text-xs text-muted-foreground">Manage your personal information</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex-1 p-5 overflow-y-auto space-y-5">
                                    {/* Avatar */}
                                    <div className="flex items-center gap-4 p-3 rounded-lg bg-muted/30 border border-border/50">
                                        <div className="relative group">
                                            <Avatar className="h-16 w-16 ring-2 ring-background shadow-md">
                                                <AvatarImage src={user?.photoURL || undefined} alt={user?.displayName || "User"} />
                                                <AvatarFallback className="text-xl font-bold bg-gradient-to-br from-primary to-primary/60 text-primary-foreground">
                                                    {user?.displayName?.charAt(0).toUpperCase() || "U"}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div className="absolute inset-0 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                                                <Camera className="w-4 h-4 text-white" />
                                            </div>
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium">Profile Picture</p>
                                            <p className="text-xs text-muted-foreground mb-2">JPG, PNG or GIF. Max 2MB.</p>
                                            <Button variant="outline" size="sm" className="h-7 text-xs" disabled>
                                                <Camera className="w-3 h-3 mr-1" />
                                                Upload
                                            </Button>
                                        </div>
                                    </div>

                                    {/* Form */}
                                    <div className="space-y-4">
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-medium flex items-center gap-1.5">
                                                <Mail className="w-3 h-3 text-muted-foreground" />
                                                Email
                                            </Label>
                                            <Input value={user?.email || ""} disabled className="h-9 bg-muted/30 text-sm" />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-xs font-medium flex items-center gap-1.5">
                                                <Sparkles className="w-3 h-3 text-muted-foreground" />
                                                Display Name
                                            </Label>
                                            <Input
                                                value={name}
                                                onChange={(e) => setName(e.target.value)}
                                                placeholder="Your name"
                                                className="h-9 text-sm"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="p-4 border-t border-border bg-muted/20 flex justify-end">
                                    <Button
                                        onClick={handleSaveProfile}
                                        disabled={isLoading || !name.trim() || name === user?.displayName}
                                        size="sm"
                                        className={cn("min-w-[100px]", isSaved && "bg-green-500 hover:bg-green-600")}
                                    >
                                        {isLoading ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : isSaved ? (
                                            <>
                                                <Check className="mr-1.5 h-4 w-4" />
                                                Saved
                                            </>
                                        ) : (
                                            "Save Changes"
                                        )}
                                    </Button>
                                </div>
                            </>
                        )}

                        {/* Settings Tab */}
                        {activeTab === "settings" && (
                            <>
                                <div className="p-5 border-b border-border">
                                    <div className="flex items-center gap-3">
                                        <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                                            <Palette className="w-4 h-4 text-primary" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold">Appearance</h3>
                                            <p className="text-xs text-muted-foreground">Customize how the app looks</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex-1 p-5 overflow-y-auto space-y-5">
                                    {/* Theme */}
                                    <div className="space-y-2">
                                        <Label className="text-xs font-medium flex items-center gap-1.5">
                                            <Sun className="w-3 h-3 text-muted-foreground" />
                                            Theme
                                        </Label>
                                        <div className="grid grid-cols-3 gap-2">
                                            {themeOptions.map((option) => {
                                                const Icon = option.icon;
                                                const isActive = theme === option.value;
                                                return (
                                                    <button
                                                        key={option.value}
                                                        onClick={() => setTheme(option.value)}
                                                        className={cn(
                                                            "relative flex flex-col items-center gap-2 rounded-lg border-2 p-3 transition-all",
                                                            isActive
                                                                ? "border-primary bg-primary/5"
                                                                : "border-border hover:border-muted-foreground/30 hover:bg-muted/50"
                                                        )}
                                                    >
                                                        {isActive && (
                                                            <div className="absolute top-1.5 right-1.5 h-4 w-4 rounded-full bg-primary flex items-center justify-center">
                                                                <Check className="h-2.5 w-2.5 text-primary-foreground" />
                                                            </div>
                                                        )}
                                                        <div className={cn(
                                                            "h-8 w-8 rounded-md flex items-center justify-center",
                                                            isActive ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                                                        )}>
                                                            <Icon className="h-4 w-4" />
                                                        </div>
                                                        <p className="text-xs font-medium">{option.label}</p>
                                                        <p className="text-[10px] text-muted-foreground">{option.description}</p>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Coming Soon */}
                                    <div className="space-y-2">
                                        <Label className="text-xs text-muted-foreground">Coming Soon</Label>
                                        <div className="space-y-1.5">
                                            {[
                                                { icon: Bell, label: "Notifications" },
                                                { icon: Shield, label: "Privacy" },
                                            ].map((item) => (
                                                <div
                                                    key={item.label}
                                                    className="flex items-center gap-2.5 p-2.5 rounded-lg bg-muted/20 border border-border/30 opacity-50"
                                                >
                                                    <div className="h-7 w-7 rounded-md bg-muted flex items-center justify-center">
                                                        <item.icon className="w-3.5 h-3.5 text-muted-foreground" />
                                                    </div>
                                                    <span className="text-sm">{item.label}</span>
                                                    <span className="ml-auto text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                                                        Soon
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
