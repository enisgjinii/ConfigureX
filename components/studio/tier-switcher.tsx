"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Crown,
    ChevronDown,
    Check,
    Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSubscription, SubscriptionTier, TIER_INFO, getTierColorClass } from "@/lib/subscription";

/**
 * Tier Switcher component for testing different subscription tiers
 * This is visible in demo/dev mode to allow testing premium features
 */
export function TierSwitcher({ className }: { className?: string }) {
    const { tier, setTier } = useSubscription();
    const [isOpen, setIsOpen] = useState(false);

    const tiers: SubscriptionTier[] = ["free", "pro", "business", "enterprise"];
    const currentTierInfo = TIER_INFO[tier];

    return (
        <div className={cn("relative", className)}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    "flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all text-xs font-medium",
                    "bg-background/80 backdrop-blur-sm hover:bg-muted",
                    getTierColorClass(tier)
                )}
            >
                <Crown className="w-3.5 h-3.5" />
                <span>{currentTierInfo.name}</span>
                <ChevronDown className={cn("w-3 h-3 transition-transform", isOpen && "rotate-180")} />
            </button>

            {isOpen && (
                <>
                    {/* Backdrop */}
                    <div
                        className="fixed inset-0 z-40"
                        onClick={() => setIsOpen(false)}
                    />

                    {/* Dropdown */}
                    <div className="absolute top-full left-0 mt-1 z-50 bg-background/95 backdrop-blur-xl border border-border rounded-lg shadow-xl overflow-hidden min-w-[160px]">
                        <div className="p-1.5 border-b border-border/50">
                            <span className="text-[10px] text-muted-foreground font-medium px-2">
                                Demo Mode
                            </span>
                        </div>
                        <div className="p-1">
                            {tiers.map((t) => {
                                const info = TIER_INFO[t];
                                const isActive = tier === t;

                                return (
                                    <button
                                        key={t}
                                        onClick={() => {
                                            setTier(t);
                                            setIsOpen(false);
                                        }}
                                        className={cn(
                                            "w-full flex items-center justify-between gap-3 px-2 py-1.5 rounded-md transition-all text-xs",
                                            isActive
                                                ? "bg-primary/10 text-primary"
                                                : "hover:bg-muted text-foreground"
                                        )}
                                    >
                                        <div className="flex items-center gap-2">
                                            <div
                                                className={cn(
                                                    "w-2 h-2 rounded-full",
                                                    t === "free" && "bg-gray-400",
                                                    t === "pro" && "bg-blue-500",
                                                    t === "business" && "bg-purple-500",
                                                    t === "enterprise" && "bg-amber-500"
                                                )}
                                            />
                                            <span className="font-medium">{info.name}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-muted-foreground">{info.price}</span>
                                            {isActive && <Check className="w-3 h-3 text-primary" />}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                        <div className="p-2 border-t border-border/50 bg-muted/30">
                            <p className="text-[9px] text-muted-foreground text-center">
                                Switch tiers to test premium features
                            </p>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

/**
 * Compact tier badge for showing current tier in navbar
 */
export function TierBadge({ className }: { className?: string }) {
    const { tier } = useSubscription();
    const info = TIER_INFO[tier];

    if (tier === "free") return null;

    return (
        <div
            className={cn(
                "flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border",
                getTierColorClass(tier),
                className
            )}
        >
            <Sparkles className="w-2.5 h-2.5" />
            {info.name}
        </div>
    );
}
