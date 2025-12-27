"use client";

import { useState, useEffect, useCallback } from "react";
import { useTheme } from "next-themes";
import { useAuth } from "@/lib/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import {
    Sun,
    Moon,
    Monitor,
    Check,
    Palette,
    Eye,
    Zap,
    Sparkles,
    Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { doc, updateDoc, getDoc, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firestore";

const themeOptions = [
    {
        value: "light",
        label: "Light",
        icon: Sun,
        description: "Bright and clean interface",
        preview: "bg-white border-gray-200",
    },
    {
        value: "dark",
        label: "Dark",
        icon: Moon,
        description: "Easy on the eyes",
        preview: "bg-gray-900 border-gray-700",
    },
    {
        value: "system",
        label: "System",
        icon: Monitor,
        description: "Follows your device settings",
        preview: "bg-gradient-to-br from-white to-gray-900 border-gray-400",
    },
];

const accentColors = [
    { name: "Blue", value: "blue", class: "bg-blue-500" },
    { name: "Purple", value: "purple", class: "bg-purple-500" },
    { name: "Green", value: "green", class: "bg-green-500" },
    { name: "Orange", value: "orange", class: "bg-orange-500" },
    { name: "Pink", value: "pink", class: "bg-pink-500" },
    { name: "Red", value: "red", class: "bg-red-500" },
];

const fontSizes = [
    { label: "Small", value: "small", scale: 0.9 },
    { label: "Medium", value: "medium", scale: 1.0 },
    { label: "Large", value: "large", scale: 1.1 },
];

const animations = [
    { label: "Reduced", value: "reduced" },
    { label: "Normal", value: "normal" },
    { label: "Enhanced", value: "enhanced" },
];

export default function AppearancePage() {
    const { theme, setTheme } = useTheme();
    const { user } = useAuth();
    const [mounted, setMounted] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isSaved, setIsSaved] = useState(false);

    // Appearance preferences
    const [accentColor, setAccentColor] = useState("blue");
    const [fontSize, setFontSize] = useState("medium");
    const [animationLevel, setAnimationLevel] = useState("normal");
    const [compactMode, setCompactMode] = useState(false);
    const [highContrast, setHighContrast] = useState(false);
    const [reduceMotion, setReduceMotion] = useState(false);
    const [showGridlines, setShowGridlines] = useState(true);
    const [enableBlur, setEnableBlur] = useState(true);

    const loadAppearanceSettings = useCallback(async () => {
        if (!user) return;

        try {
            const userDoc = await getDoc(doc(db, "users", user.uid));
            if (userDoc.exists()) {
                const data = userDoc.data();
                const prefs = data.appearancePreferences || {};
                setAccentColor(prefs.accentColor || "blue");
                setFontSize(prefs.fontSize || "medium");
                setAnimationLevel(prefs.animationLevel || "normal");
                setCompactMode(prefs.compactMode || false);
                setHighContrast(prefs.highContrast || false);
                setReduceMotion(prefs.reduceMotion || false);
                setShowGridlines(prefs.showGridlines !== false);
                setEnableBlur(prefs.enableBlur !== false);
            }
        } catch (error) {
            console.error("Error loading appearance settings:", error);
        }
    }, [user]);

    useEffect(() => {
        setMounted(true);
        loadAppearanceSettings();
    }, [loadAppearanceSettings]);

    const handleSaveSettings = async () => {
        if (!user) return;

        setIsLoading(true);
        try {
            const userRef = doc(db, "users", user.uid);
            await updateDoc(userRef, {
                appearancePreferences: {
                    accentColor,
                    fontSize,
                    animationLevel,
                    compactMode,
                    highContrast,
                    reduceMotion,
                    showGridlines,
                    enableBlur,
                },
                updatedAt: Timestamp.now(),
            });

            setIsSaved(true);
            toast.success("Appearance settings saved!");

            setTimeout(() => setIsSaved(false), 2000);
        } catch (error) {
            console.error("Error saving settings:", error);
            toast.error("Failed to save settings");
        } finally {
            setIsLoading(false);
        }
    };

    if (!mounted) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Appearance</h2>
                <p className="text-muted-foreground">
                    Customize the look and feel of the application.
                </p>
            </div>

            {/* Theme Selection Card */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Palette className="w-5 h-5" />
                        Theme
                    </CardTitle>
                    <CardDescription>
                        Choose your preferred color theme for the interface.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {themeOptions.map((option) => {
                            const Icon = option.icon;
                            const isActive = theme === option.value;
                            return (
                                <button
                                    key={option.value}
                                    onClick={() => setTheme(option.value)}
                                    className={cn(
                                        "relative flex flex-col items-center gap-3 rounded-lg border-2 p-4 transition-all hover:bg-muted/50",
                                        isActive
                                            ? "border-primary bg-primary/5"
                                            : "border-border"
                                    )}
                                >
                                    {isActive && (
                                        <div className="absolute top-2 right-2 h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                                            <Check className="h-3 w-3 text-primary-foreground" />
                                        </div>
                                    )}
                                    <div className={cn(
                                        "h-12 w-12 rounded-lg flex items-center justify-center border-2",
                                        option.preview,
                                        isActive ? "ring-2 ring-primary ring-offset-2" : ""
                                    )}>
                                        <Icon className={cn(
                                            "h-6 w-6",
                                            option.value === "dark" ? "text-white" : "text-gray-900"
                                        )} />
                                    </div>
                                    <div className="text-center">
                                        <p className="font-medium">{option.label}</p>
                                        <p className="text-xs text-muted-foreground">{option.description}</p>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </CardContent>
            </Card>

            {/* Accent Color Card */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5" />
                        Accent Color
                    </CardTitle>
                    <CardDescription>
                        Choose your preferred accent color (Coming Soon).
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                        {accentColors.map((color) => (
                            <button
                                key={color.value}
                                onClick={() => setAccentColor(color.value)}
                                disabled
                                className={cn(
                                    "relative h-12 w-full rounded-lg transition-all hover:scale-105 opacity-50 cursor-not-allowed",
                                    color.class,
                                    accentColor === color.value && "ring-2 ring-offset-2 ring-gray-900 dark:ring-gray-100"
                                )}
                            >
                                {accentColor === color.value && (
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <Check className="h-5 w-5 text-white drop-shadow-lg" />
                                    </div>
                                )}
                            </button>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Display Preferences Card */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Eye className="w-5 h-5" />
                        Display Preferences
                    </CardTitle>
                    <CardDescription>
                        Adjust how content is displayed.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Font Size */}
                    <div className="space-y-3">
                        <Label className="text-sm font-medium">Font Size</Label>
                        <RadioGroup value={fontSize} onValueChange={setFontSize}>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                {fontSizes.map((size) => (
                                    <label
                                        key={size.value}
                                        className={cn(
                                            "flex items-center space-x-3 rounded-lg border-2 p-3 cursor-pointer transition-all",
                                            fontSize === size.value
                                                ? "border-primary bg-primary/5"
                                                : "border-border hover:bg-muted/50"
                                        )}
                                    >
                                        <RadioGroupItem value={size.value} />
                                        <span className="text-sm font-medium">{size.label}</span>
                                    </label>
                                ))}
                            </div>
                        </RadioGroup>
                    </div>

                    <Separator />

                    {/* Toggle Options */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label className="text-sm font-medium">Compact Mode</Label>
                                <p className="text-xs text-muted-foreground">
                                    Reduce spacing between elements
                                </p>
                            </div>
                            <Switch checked={compactMode} onCheckedChange={setCompactMode} />
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label className="text-sm font-medium">High Contrast</Label>
                                <p className="text-xs text-muted-foreground">
                                    Increase contrast for better visibility
                                </p>
                            </div>
                            <Switch checked={highContrast} onCheckedChange={setHighContrast} />
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label className="text-sm font-medium">Show Grid Lines</Label>
                                <p className="text-xs text-muted-foreground">
                                    Display grid in 3D viewport
                                </p>
                            </div>
                            <Switch checked={showGridlines} onCheckedChange={setShowGridlines} />
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                                <Label className="text-sm font-medium">Enable Blur Effects</Label>
                                <p className="text-xs text-muted-foreground">
                                    Use backdrop blur for overlays
                                </p>
                            </div>
                            <Switch checked={enableBlur} onCheckedChange={setEnableBlur} />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Animation Preferences Card */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Zap className="w-5 h-5" />
                        Animations
                    </CardTitle>
                    <CardDescription>
                        Control the amount of motion in the interface.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-3">
                        <Label className="text-sm font-medium">Animation Level</Label>
                        <RadioGroup value={animationLevel} onValueChange={setAnimationLevel}>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                {animations.map((anim) => (
                                    <label
                                        key={anim.value}
                                        className={cn(
                                            "flex items-center space-x-3 rounded-lg border-2 p-3 cursor-pointer transition-all",
                                            animationLevel === anim.value
                                                ? "border-primary bg-primary/5"
                                                : "border-border hover:bg-muted/50"
                                        )}
                                    >
                                        <RadioGroupItem value={anim.value} />
                                        <span className="text-sm font-medium">{anim.label}</span>
                                    </label>
                                ))}
                            </div>
                        </RadioGroup>
                    </div>

                    <Separator />

                    <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                            <Label className="text-sm font-medium">Reduce Motion</Label>
                            <p className="text-xs text-muted-foreground">
                                Minimize animations for accessibility
                            </p>
                        </div>
                        <Switch checked={reduceMotion} onCheckedChange={setReduceMotion} />
                    </div>
                </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex justify-end gap-3">
                <Button
                    variant="outline"
                    onClick={loadAppearanceSettings}
                    disabled={isLoading}
                >
                    Reset to Saved
                </Button>
                <Button
                    onClick={handleSaveSettings}
                    disabled={isLoading}
                    className={cn(
                        "min-w-[120px]",
                        isSaved && "bg-green-500 hover:bg-green-600"
                    )}
                >
                    {isLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : isSaved ? (
                        <>
                            <Check className="mr-2 h-4 w-4" />
                            Saved
                        </>
                    ) : (
                        "Save Preferences"
                    )}
                </Button>
            </div>
        </div>
    );
}
