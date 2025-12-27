"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Palette,
    Sparkles,
    X,
    Check,
    Lock,
    Diamond,
    TreeDeciduous,
    Gem,
    CircleDot,
    Layers,
    Box,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSubscription, TIER_INFO, getTierColorClass } from "@/lib/subscription";
import { PremiumBadge } from "@/components/ui/feature-lock";

interface MaterialPreset {
    id: string;
    name: string;
    category: string;
    tier: "free" | "pro" | "business";
    colors: {
        base: string;
        highlight: string;
    };
    properties: {
        metallic: number;
        roughness: number;
        clearcoat?: number;
    };
}

const MATERIAL_PRESETS: MaterialPreset[] = [
    // Free Materials
    { id: "matte-white", name: "Matte White", category: "Basic", tier: "free", colors: { base: "#ffffff", highlight: "#f5f5f5" }, properties: { metallic: 0, roughness: 0.9 } },
    { id: "matte-black", name: "Matte Black", category: "Basic", tier: "free", colors: { base: "#1a1a1a", highlight: "#333333" }, properties: { metallic: 0, roughness: 0.9 } },
    { id: "plastic-red", name: "Plastic Red", category: "Basic", tier: "free", colors: { base: "#dc2626", highlight: "#f87171" }, properties: { metallic: 0, roughness: 0.4 } },
    { id: "plastic-blue", name: "Plastic Blue", category: "Basic", tier: "free", colors: { base: "#2563eb", highlight: "#60a5fa" }, properties: { metallic: 0, roughness: 0.4 } },

    // Pro Materials
    { id: "brushed-gold", name: "Brushed Gold", category: "Metal", tier: "pro", colors: { base: "#d4af37", highlight: "#f4d03f" }, properties: { metallic: 1, roughness: 0.3, clearcoat: 0.5 } },
    { id: "chrome", name: "Chrome", category: "Metal", tier: "pro", colors: { base: "#c0c0c0", highlight: "#ffffff" }, properties: { metallic: 1, roughness: 0.05, clearcoat: 1 } },
    { id: "rose-gold", name: "Rose Gold", category: "Metal", tier: "pro", colors: { base: "#b76e79", highlight: "#e8a4b0" }, properties: { metallic: 1, roughness: 0.2, clearcoat: 0.8 } },
    { id: "copper", name: "Aged Copper", category: "Metal", tier: "pro", colors: { base: "#b87333", highlight: "#da8a17" }, properties: { metallic: 0.9, roughness: 0.4 } },
    { id: "oak-wood", name: "Oak Wood", category: "Wood", tier: "pro", colors: { base: "#8b5a2b", highlight: "#a0522d" }, properties: { metallic: 0, roughness: 0.6 } },
    { id: "walnut", name: "Walnut", category: "Wood", tier: "pro", colors: { base: "#5c4033", highlight: "#6b4423" }, properties: { metallic: 0, roughness: 0.5 } },
    { id: "marble-white", name: "White Marble", category: "Stone", tier: "pro", colors: { base: "#f5f5f5", highlight: "#e0e0e0" }, properties: { metallic: 0.1, roughness: 0.2, clearcoat: 0.3 } },
    { id: "leather-brown", name: "Brown Leather", category: "Fabric", tier: "pro", colors: { base: "#8b4513", highlight: "#a0522d" }, properties: { metallic: 0, roughness: 0.7 } },

    // Business Materials
    { id: "carbon-fiber", name: "Carbon Fiber", category: "Premium", tier: "business", colors: { base: "#2d2d2d", highlight: "#4a4a4a" }, properties: { metallic: 0.3, roughness: 0.3, clearcoat: 0.9 } },
    { id: "diamond", name: "Diamond", category: "Premium", tier: "business", colors: { base: "#b9f2ff", highlight: "#ffffff" }, properties: { metallic: 0.2, roughness: 0.05, clearcoat: 1 } },
    { id: "translucent", name: "Frosted Glass", category: "Premium", tier: "business", colors: { base: "#e8e8e8", highlight: "#ffffff" }, properties: { metallic: 0, roughness: 0.1, clearcoat: 0.5 } },
    { id: "holographic", name: "Holographic", category: "Premium", tier: "business", colors: { base: "#ff6b9d", highlight: "#00d4ff" }, properties: { metallic: 0.8, roughness: 0.1, clearcoat: 1 } },
];

const CATEGORIES = ["All", "Basic", "Metal", "Wood", "Stone", "Fabric", "Premium"];

interface MaterialPresetsPanelProps {
    onApplyMaterial?: (preset: MaterialPreset) => void;
    onClose?: () => void;
}

export function MaterialPresetsPanel({ onApplyMaterial, onClose }: MaterialPresetsPanelProps) {
    const { tier } = useSubscription();
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [selectedMaterial, setSelectedMaterial] = useState<string | null>(null);

    const filteredMaterials = MATERIAL_PRESETS.filter(
        (m) => selectedCategory === "All" || m.category === selectedCategory
    );

    const canAccessMaterial = (mat: MaterialPreset) => {
        if (mat.tier === "free") return true;
        if (mat.tier === "pro") return tier === "pro" || tier === "business" || tier === "enterprise";
        if (mat.tier === "business") return tier === "business" || tier === "enterprise";
        return false;
    };

    const handleApply = () => {
        if (selectedMaterial) {
            const mat = MATERIAL_PRESETS.find((m) => m.id === selectedMaterial);
            if (mat && onApplyMaterial) {
                onApplyMaterial(mat);
            }
        }
    };

    return (
        <div className="w-80 bg-background/95 backdrop-blur-xl border border-border/50 rounded-2xl shadow-2xl flex flex-col overflow-hidden max-h-[480px]">
            {/* Header */}
            <div className="p-3 border-b border-border flex items-center justify-between bg-gradient-to-r from-pink-500/5 to-transparent">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-pink-500/10 flex items-center justify-center">
                        <Palette className="w-4 h-4 text-pink-500" />
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold flex items-center gap-2">
                            Material Presets
                            <PremiumBadge tier="pro" size="xs" />
                        </h3>
                        <p className="text-[10px] text-muted-foreground">
                            Quick material library
                        </p>
                    </div>
                </div>
                {onClose && (
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
                        <X className="w-4 h-4" />
                    </Button>
                )}
            </div>

            {/* Category Filter */}
            <div className="p-2 border-b border-border/50 flex gap-1 overflow-x-auto">
                {CATEGORIES.map((cat) => (
                    <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={cn(
                            "px-2 py-1 rounded-md text-[10px] font-medium whitespace-nowrap transition-all",
                            selectedCategory === cat
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted/50 text-muted-foreground hover:bg-muted"
                        )}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {/* Materials Grid */}
            <div className="flex-1 overflow-y-auto p-2">
                <div className="grid grid-cols-4 gap-2">
                    {filteredMaterials.map((mat) => {
                        const hasAccess = canAccessMaterial(mat);
                        const isSelected = selectedMaterial === mat.id;

                        return (
                            <button
                                key={mat.id}
                                onClick={() => hasAccess && setSelectedMaterial(mat.id)}
                                className={cn(
                                    "relative flex flex-col items-center gap-1 p-2 rounded-lg transition-all group",
                                    isSelected
                                        ? "bg-primary/10 ring-2 ring-primary/30"
                                        : hasAccess
                                            ? "hover:bg-muted/50"
                                            : "opacity-50"
                                )}
                            >
                                {/* Material Swatch */}
                                <div
                                    className={cn(
                                        "w-10 h-10 rounded-full border-2 relative overflow-hidden",
                                        isSelected ? "border-primary" : "border-border"
                                    )}
                                    style={{
                                        background: `linear-gradient(135deg, ${mat.colors.base} 0%, ${mat.colors.highlight} 100%)`,
                                    }}
                                >
                                    {mat.properties.metallic > 0.5 && (
                                        <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent" />
                                    )}
                                    {!hasAccess && (
                                        <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                                            <Lock className="w-3 h-3 text-muted-foreground" />
                                        </div>
                                    )}
                                    {isSelected && (
                                        <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                                            <Check className="w-4 h-4 text-primary" />
                                        </div>
                                    )}
                                </div>

                                {/* Name */}
                                <span className="text-[9px] font-medium text-center leading-tight">
                                    {mat.name}
                                </span>

                                {/* Tier badge */}
                                {mat.tier !== "free" && !hasAccess && (
                                    <span className={cn(
                                        "absolute -top-1 -right-1 px-1 py-0.5 rounded text-[7px] font-bold",
                                        getTierColorClass(mat.tier)
                                    )}>
                                        {TIER_INFO[mat.tier].name.charAt(0)}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Footer */}
            <div className="p-2 border-t border-border bg-muted/20 flex items-center justify-between">
                <span className="text-[10px] text-muted-foreground">
                    {filteredMaterials.length} materials
                </span>
                <Button
                    size="sm"
                    disabled={!selectedMaterial}
                    onClick={handleApply}
                    className="h-7 text-xs"
                >
                    Apply Material
                </Button>
            </div>
        </div>
    );
}
