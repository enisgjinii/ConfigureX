"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Sunrise,
    Sunset,
    Building2,
    TreePine,
    Mountain,
    CloudSun,
    Moon,
    Warehouse,
    X,
    Lock,
    Check,
    Download,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSubscription, TIER_INFO, getTierColorClass } from "@/lib/subscription";
import { FeatureLock, PremiumBadge } from "@/components/ui/feature-lock";

interface HDRIPreset {
    id: string;
    name: string;
    thumbnail: string;
    tier: "free" | "pro" | "business";
    category: string;
}

const HDRI_PRESETS: HDRIPreset[] = [
    // Free HDRIs
    { id: "studio", name: "Studio Light", thumbnail: "/hdri/studio.jpg", tier: "free", category: "Studio" },
    { id: "outdoor", name: "Outdoor Day", thumbnail: "/hdri/outdoor.jpg", tier: "free", category: "Outdoor" },
    { id: "neutral", name: "Neutral Gray", thumbnail: "/hdri/neutral.jpg", tier: "free", category: "Studio" },

    // Pro HDRIs
    { id: "sunset-beach", name: "Sunset Beach", thumbnail: "/hdri/sunset-beach.jpg", tier: "pro", category: "Outdoor" },
    { id: "forest", name: "Forest Clearing", thumbnail: "/hdri/forest.jpg", tier: "pro", category: "Nature" },
    { id: "city-night", name: "City Night", thumbnail: "/hdri/city-night.jpg", tier: "pro", category: "Urban" },
    { id: "modern-studio", name: "Modern Studio", thumbnail: "/hdri/modern-studio.jpg", tier: "pro", category: "Studio" },
    { id: "warehouse", name: "Warehouse", thumbnail: "/hdri/warehouse.jpg", tier: "pro", category: "Industrial" },
    { id: "mountain", name: "Mountain Vista", thumbnail: "/hdri/mountain.jpg", tier: "pro", category: "Nature" },

    // Business HDRIs
    { id: "luxury-showroom", name: "Luxury Showroom", thumbnail: "/hdri/luxury.jpg", tier: "business", category: "Studio" },
    { id: "jewelry-studio", name: "Jewelry Studio", thumbnail: "/hdri/jewelry.jpg", tier: "business", category: "Studio" },
    { id: "product-shot", name: "Product Photography", thumbnail: "/hdri/product.jpg", tier: "business", category: "Studio" },
];

const CATEGORIES = ["All", "Studio", "Outdoor", "Nature", "Urban", "Industrial"];

interface HDRILibraryPanelProps {
    onSelectHDRI?: (hdriId: string) => void;
    onClose?: () => void;
}

export function HDRILibraryPanel({ onSelectHDRI, onClose }: HDRILibraryPanelProps) {
    const { tier, canAccessFeature } = useSubscription();
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [selectedHDRI, setSelectedHDRI] = useState<string | null>(null);

    const filteredHDRIs = HDRI_PRESETS.filter(
        (h) => selectedCategory === "All" || h.category === selectedCategory
    );

    const handleApply = () => {
        if (selectedHDRI && onSelectHDRI) {
            onSelectHDRI(selectedHDRI);
        }
    };

    const canAccessHDRI = (hdri: HDRIPreset) => {
        if (hdri.tier === "free") return true;
        if (hdri.tier === "pro") return tier === "pro" || tier === "business" || tier === "enterprise";
        if (hdri.tier === "business") return tier === "business" || tier === "enterprise";
        return false;
    };

    return (
        <div className="w-96 bg-background/95 backdrop-blur-xl border border-border/50 rounded-2xl shadow-2xl flex flex-col overflow-hidden max-h-[500px]">
            {/* Header */}
            <div className="p-3 border-b border-border flex items-center justify-between bg-gradient-to-r from-amber-500/5 to-transparent">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
                        <Sunrise className="w-4 h-4 text-amber-500" />
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold flex items-center gap-2">
                            HDRI Library
                            <PremiumBadge tier="pro" size="xs" />
                        </h3>
                        <p className="text-[10px] text-muted-foreground">
                            Premium environment maps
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

            {/* HDRI Grid */}
            <div className="flex-1 overflow-y-auto p-2">
                <div className="grid grid-cols-3 gap-2">
                    {filteredHDRIs.map((hdri) => {
                        const hasAccess = canAccessHDRI(hdri);
                        const isSelected = selectedHDRI === hdri.id;

                        return (
                            <button
                                key={hdri.id}
                                onClick={() => hasAccess && setSelectedHDRI(hdri.id)}
                                className={cn(
                                    "relative aspect-square rounded-lg overflow-hidden border-2 transition-all group",
                                    isSelected
                                        ? "border-primary ring-2 ring-primary/20"
                                        : hasAccess
                                            ? "border-transparent hover:border-border"
                                            : "border-transparent opacity-60"
                                )}
                            >
                                {/* Placeholder gradient for HDRI preview */}
                                <div
                                    className={cn(
                                        "w-full h-full",
                                        hdri.category === "Studio" && "bg-gradient-to-br from-gray-300 to-gray-100",
                                        hdri.category === "Outdoor" && "bg-gradient-to-br from-sky-400 to-green-300",
                                        hdri.category === "Nature" && "bg-gradient-to-br from-green-500 to-emerald-300",
                                        hdri.category === "Urban" && "bg-gradient-to-br from-slate-600 to-slate-400",
                                        hdri.category === "Industrial" && "bg-gradient-to-br from-amber-600 to-amber-400"
                                    )}
                                />

                                {/* Lock overlay for premium */}
                                {!hasAccess && (
                                    <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                                        <div className="flex flex-col items-center gap-1">
                                            <Lock className="w-4 h-4 text-muted-foreground" />
                                            <span className={cn(
                                                "px-1 py-0.5 rounded text-[8px] font-bold",
                                                getTierColorClass(hdri.tier)
                                            )}>
                                                {TIER_INFO[hdri.tier].name}
                                            </span>
                                        </div>
                                    </div>
                                )}

                                {/* Selection indicator */}
                                {isSelected && (
                                    <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                                        <Check className="w-6 h-6 text-primary" />
                                    </div>
                                )}

                                {/* Name */}
                                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-1">
                                    <p className="text-[9px] text-white font-medium truncate">
                                        {hdri.name}
                                    </p>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Footer */}
            <div className="p-2 border-t border-border bg-muted/20 flex items-center justify-between">
                <span className="text-[10px] text-muted-foreground">
                    {filteredHDRIs.length} environments
                </span>
                <Button
                    size="sm"
                    disabled={!selectedHDRI}
                    onClick={handleApply}
                    className="h-7 text-xs"
                >
                    Apply Environment
                </Button>
            </div>
        </div>
    );
}
