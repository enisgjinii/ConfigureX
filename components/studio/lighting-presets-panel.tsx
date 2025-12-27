"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
    Sun,
    Moon,
    Lightbulb,
    X,
    Check,
    Lock,
    Zap,
    CloudSun,
    Sunset,
    Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSubscription, TIER_INFO, getTierColorClass } from "@/lib/subscription";
import { PremiumBadge } from "@/components/ui/feature-lock";

interface LightingPreset {
    id: string;
    name: string;
    tier: "free" | "pro" | "business";
    icon: React.ElementType;
    settings: {
        intensity: number;
        temperature: number; // 3000K - 10000K
        shadows: boolean;
        ambient: number;
    };
    gradientFrom: string;
    gradientTo: string;
}

const LIGHTING_PRESETS: LightingPreset[] = [
    // Free Presets
    {
        id: "daylight",
        name: "Daylight",
        tier: "free",
        icon: Sun,
        settings: { intensity: 1.0, temperature: 5500, shadows: true, ambient: 0.3 },
        gradientFrom: "#fef9c3",
        gradientTo: "#fde68a"
    },
    {
        id: "studio",
        name: "Studio",
        tier: "free",
        icon: Lightbulb,
        settings: { intensity: 1.2, temperature: 5000, shadows: false, ambient: 0.5 },
        gradientFrom: "#f5f5f5",
        gradientTo: "#e5e5e5"
    },
    {
        id: "moonlight",
        name: "Moonlight",
        tier: "free",
        icon: Moon,
        settings: { intensity: 0.3, temperature: 8000, shadows: true, ambient: 0.1 },
        gradientFrom: "#1e3a5f",
        gradientTo: "#0f172a"
    },

    // Pro Presets
    {
        id: "golden-hour",
        name: "Golden Hour",
        tier: "pro",
        icon: Sunset,
        settings: { intensity: 0.8, temperature: 3500, shadows: true, ambient: 0.4 },
        gradientFrom: "#f97316",
        gradientTo: "#dc2626"
    },
    {
        id: "soft-box",
        name: "Soft Box",
        tier: "pro",
        icon: Lightbulb,
        settings: { intensity: 1.5, temperature: 5500, shadows: false, ambient: 0.6 },
        gradientFrom: "#f0f0f0",
        gradientTo: "#d4d4d4"
    },
    {
        id: "dramatic",
        name: "Dramatic",
        tier: "pro",
        icon: Zap,
        settings: { intensity: 2.0, temperature: 4500, shadows: true, ambient: 0.1 },
        gradientFrom: "#1a1a2e",
        gradientTo: "#16213e"
    },
    {
        id: "overcast",
        name: "Overcast",
        tier: "pro",
        icon: CloudSun,
        settings: { intensity: 0.7, temperature: 6500, shadows: false, ambient: 0.7 },
        gradientFrom: "#9ca3af",
        gradientTo: "#6b7280"
    },

    // Business Presets
    {
        id: "product-pro",
        name: "Product Pro",
        tier: "business",
        icon: Sparkles,
        settings: { intensity: 1.8, temperature: 5200, shadows: true, ambient: 0.4 },
        gradientFrom: "#fafafa",
        gradientTo: "#e4e4e7"
    },
    {
        id: "jewelry",
        name: "Jewelry",
        tier: "business",
        icon: Sparkles,
        settings: { intensity: 2.5, temperature: 5800, shadows: true, ambient: 0.2 },
        gradientFrom: "#fef3c7",
        gradientTo: "#fde047"
    },
    {
        id: "neon",
        name: "Neon Glow",
        tier: "business",
        icon: Zap,
        settings: { intensity: 1.0, temperature: 4000, shadows: false, ambient: 0.8 },
        gradientFrom: "#ec4899",
        gradientTo: "#8b5cf6"
    },
];

interface LightingPresetsPanelProps {
    onApplyLighting?: (preset: LightingPreset) => void;
    onClose?: () => void;
}

export function LightingPresetsPanel({ onApplyLighting, onClose }: LightingPresetsPanelProps) {
    const { tier } = useSubscription();
    const [selectedPreset, setSelectedPreset] = useState<string | null>(null);
    const [customIntensity, setCustomIntensity] = useState(1.0);
    const [customTemperature, setCustomTemperature] = useState(5500);

    const canAccessPreset = (preset: LightingPreset) => {
        if (preset.tier === "free") return true;
        if (preset.tier === "pro") return tier === "pro" || tier === "business" || tier === "enterprise";
        if (preset.tier === "business") return tier === "business" || tier === "enterprise";
        return false;
    };

    const handleApply = () => {
        if (selectedPreset) {
            const preset = LIGHTING_PRESETS.find((p) => p.id === selectedPreset);
            if (preset && onApplyLighting) {
                onApplyLighting({
                    ...preset,
                    settings: {
                        ...preset.settings,
                        intensity: customIntensity,
                        temperature: customTemperature,
                    },
                });
            }
        }
    };

    const selectedPresetData = LIGHTING_PRESETS.find((p) => p.id === selectedPreset);

    return (
        <div className="w-80 bg-background/95 backdrop-blur-xl border border-border/50 rounded-2xl shadow-2xl flex flex-col overflow-hidden max-h-[500px]">
            {/* Header */}
            <div className="p-3 border-b border-border flex items-center justify-between bg-gradient-to-r from-yellow-500/5 to-transparent">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                        <Sun className="w-4 h-4 text-yellow-500" />
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold flex items-center gap-2">
                            Lighting Presets
                            <PremiumBadge tier="pro" size="xs" />
                        </h3>
                        <p className="text-[10px] text-muted-foreground">
                            Professional lighting setups
                        </p>
                    </div>
                </div>
                {onClose && (
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
                        <X className="w-4 h-4" />
                    </Button>
                )}
            </div>

            {/* Presets Grid */}
            <div className="flex-1 overflow-y-auto p-2">
                <div className="grid grid-cols-2 gap-2">
                    {LIGHTING_PRESETS.map((preset) => {
                        const hasAccess = canAccessPreset(preset);
                        const isSelected = selectedPreset === preset.id;
                        const PresetIcon = preset.icon;

                        return (
                            <button
                                key={preset.id}
                                onClick={() => {
                                    if (hasAccess) {
                                        setSelectedPreset(preset.id);
                                        setCustomIntensity(preset.settings.intensity);
                                        setCustomTemperature(preset.settings.temperature);
                                    }
                                }}
                                className={cn(
                                    "relative flex items-center gap-2 p-2 rounded-lg transition-all",
                                    isSelected
                                        ? "bg-primary/10 ring-2 ring-primary/30"
                                        : hasAccess
                                            ? "hover:bg-muted/50"
                                            : "opacity-50"
                                )}
                            >
                                {/* Color preview */}
                                <div
                                    className={cn(
                                        "w-10 h-10 rounded-lg border-2 flex items-center justify-center shrink-0",
                                        isSelected ? "border-primary" : "border-border"
                                    )}
                                    style={{
                                        background: `linear-gradient(135deg, ${preset.gradientFrom} 0%, ${preset.gradientTo} 100%)`,
                                    }}
                                >
                                    {!hasAccess ? (
                                        <Lock className="w-4 h-4 text-white/70" />
                                    ) : isSelected ? (
                                        <Check className="w-4 h-4 text-primary" />
                                    ) : (
                                        <PresetIcon className="w-4 h-4 text-white/70" />
                                    )}
                                </div>

                                <div className="flex-1 text-left">
                                    <span className="text-xs font-medium block">{preset.name}</span>
                                    <span className="text-[9px] text-muted-foreground">
                                        {preset.settings.intensity}x • {preset.settings.temperature}K
                                    </span>
                                </div>

                                {/* Tier badge */}
                                {preset.tier !== "free" && !hasAccess && (
                                    <span className={cn(
                                        "absolute -top-1 -right-1 px-1 py-0.5 rounded text-[7px] font-bold",
                                        getTierColorClass(preset.tier)
                                    )}>
                                        {TIER_INFO[preset.tier].name.charAt(0)}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Custom Adjustments */}
            {selectedPresetData && (
                <div className="p-3 border-t border-border/50 space-y-3 bg-muted/10">
                    <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">Intensity</span>
                            <span className="font-mono">{customIntensity.toFixed(1)}x</span>
                        </div>
                        <Slider
                            value={[customIntensity]}
                            onValueChange={([v]) => setCustomIntensity(v)}
                            min={0.1}
                            max={3}
                            step={0.1}
                            className="w-full"
                        />
                    </div>

                    <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">Temperature</span>
                            <span className="font-mono">{customTemperature}K</span>
                        </div>
                        <Slider
                            value={[customTemperature]}
                            onValueChange={([v]) => setCustomTemperature(v)}
                            min={3000}
                            max={10000}
                            step={100}
                            className="w-full"
                        />
                    </div>
                </div>
            )}

            {/* Footer */}
            <div className="p-2 border-t border-border bg-muted/20 flex items-center justify-between">
                <span className="text-[10px] text-muted-foreground">
                    {LIGHTING_PRESETS.length} presets
                </span>
                <Button
                    size="sm"
                    disabled={!selectedPreset}
                    onClick={handleApply}
                    className="h-7 text-xs"
                >
                    Apply Lighting
                </Button>
            </div>
        </div>
    );
}
