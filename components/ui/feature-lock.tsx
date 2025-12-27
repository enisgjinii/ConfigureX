"use client";

import { ReactNode, useState } from "react";
import { Lock, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import {
    useSubscription,
    SubscriptionTier,
    PREMIUM_FEATURES,
    TIER_INFO,
    getTierColorClass,
} from "@/lib/subscription";
import { UpgradeModal } from "@/components/studio/upgrade-modal";

interface FeatureLockProps {
    /** The feature ID from PREMIUM_FEATURES */
    featureId: string;
    /** Alternative: specify tier directly */
    tier?: SubscriptionTier;
    /** Children to render (the actual feature UI) */
    children: ReactNode;
    /** Optional: show inline upgrade button instead of overlay */
    inline?: boolean;
    /** Optional: custom className */
    className?: string;
    /** Optional: show as a button instead of overlay */
    asButton?: boolean;
    /** Optional: button label when locked */
    lockedLabel?: string;
}

/**
 * FeatureLock component wraps premium features and shows a lock overlay
 * or inline upgrade CTA if the user doesn't have access.
 */
export function FeatureLock({
    featureId,
    tier: tierProp,
    children,
    inline = false,
    className,
    asButton = false,
    lockedLabel,
}: FeatureLockProps) {
    const { canAccessFeature, tier: userTier } = useSubscription();
    const [showUpgradeModal, setShowUpgradeModal] = useState(false);

    const feature = PREMIUM_FEATURES[featureId];
    const requiredTier = tierProp || feature?.tier || "pro";
    const hasAccess = tierProp
        ? canAccessFeature(featureId)
        : canAccessFeature(featureId);

    // If user has access, just render children
    if (hasAccess) {
        return <>{children}</>;
    }

    const tierInfo = TIER_INFO[requiredTier];
    const tierColorClass = getTierColorClass(requiredTier);

    // Inline mode: show small badge/button next to feature
    if (inline) {
        return (
            <div className={cn("flex items-center gap-2", className)}>
                {children}
                <button
                    onClick={() => setShowUpgradeModal(true)}
                    className={cn(
                        "flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border transition-all hover:scale-105",
                        tierColorClass
                    )}
                >
                    <Lock className="w-2.5 h-2.5" />
                    {tierInfo.name}
                </button>
                <UpgradeModal
                    open={showUpgradeModal}
                    onOpenChange={setShowUpgradeModal}
                    featureId={featureId}
                    requiredTier={requiredTier}
                />
            </div>
        );
    }

    // Button mode: replace children with locked button
    if (asButton) {
        return (
            <>
                <button
                    onClick={() => setShowUpgradeModal(true)}
                    className={cn(
                        "flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all",
                        "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground",
                        "border border-dashed border-border/50 hover:border-primary/30",
                        className
                    )}
                >
                    <Lock className="w-3.5 h-3.5" />
                    <span>{lockedLabel || feature?.name || "Upgrade to Unlock"}</span>
                    <span
                        className={cn(
                            "px-1.5 py-0.5 rounded text-[9px] font-bold uppercase",
                            tierColorClass
                        )}
                    >
                        {tierInfo.name}
                    </span>
                </button>
                <UpgradeModal
                    open={showUpgradeModal}
                    onOpenChange={setShowUpgradeModal}
                    featureId={featureId}
                    requiredTier={requiredTier}
                />
            </>
        );
    }

    // Default: Overlay mode
    return (
        <div className={cn("relative group", className)}>
            {/* Render children with reduced opacity */}
            <div className="opacity-50 pointer-events-none blur-[1px]">{children}</div>

            {/* Lock overlay */}
            <div
                className="absolute inset-0 flex items-center justify-center bg-background/60 backdrop-blur-[2px] rounded-lg cursor-pointer transition-all group-hover:bg-background/80"
                onClick={() => setShowUpgradeModal(true)}
            >
                <div className="flex flex-col items-center gap-2 text-center p-4">
                    <div
                        className={cn(
                            "w-10 h-10 rounded-full flex items-center justify-center",
                            "bg-muted border border-border group-hover:border-primary/50 transition-colors"
                        )}
                    >
                        <Lock className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                    <div className="space-y-1">
                        <p className="text-xs font-semibold text-foreground">
                            {feature?.name || "Premium Feature"}
                        </p>
                        <span
                            className={cn(
                                "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border",
                                tierColorClass
                            )}
                        >
                            <Sparkles className="w-2.5 h-2.5" />
                            {tierInfo.name}
                        </span>
                    </div>
                </div>
            </div>

            <UpgradeModal
                open={showUpgradeModal}
                onOpenChange={setShowUpgradeModal}
                featureId={featureId}
                requiredTier={requiredTier}
            />
        </div>
    );
}

/**
 * Premium badge to show next to feature labels
 */
export function PremiumBadge({
    tier = "pro",
    size = "sm",
}: {
    tier?: SubscriptionTier;
    size?: "xs" | "sm" | "md";
}) {
    const tierInfo = TIER_INFO[tier];
    const tierColorClass = getTierColorClass(tier);

    const sizeClasses = {
        xs: "text-[8px] px-1 py-0",
        sm: "text-[9px] px-1.5 py-0.5",
        md: "text-[10px] px-2 py-0.5",
    };

    return (
        <span
            className={cn(
                "inline-flex items-center gap-0.5 rounded font-bold uppercase border",
                tierColorClass,
                sizeClasses[size]
            )}
        >
            <Lock className={size === "xs" ? "w-2 h-2" : "w-2.5 h-2.5"} />
            {tierInfo.name}
        </span>
    );
}

/**
 * Locked tool button for sidebar - shows lock icon and tier badge
 */
export function LockedToolButton({
    icon: Icon,
    label,
    featureId,
    tier: tierProp,
    onClick,
}: {
    icon: React.ElementType;
    label: string;
    featureId: string;
    tier?: SubscriptionTier;
    onClick?: () => void;
}) {
    const { canAccessFeature } = useSubscription();
    const [showUpgradeModal, setShowUpgradeModal] = useState(false);

    const feature = PREMIUM_FEATURES[featureId];
    const requiredTier = tierProp || feature?.tier || "pro";
    const hasAccess = canAccessFeature(featureId);

    if (hasAccess) {
        return (
            <button
                onClick={onClick}
                className="flex items-center gap-3 w-full px-2 py-1.5 rounded-md transition-all text-xs text-left group hover:bg-muted text-muted-foreground hover:text-foreground"
            >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
            </button>
        );
    }

    return (
        <>
            <button
                onClick={() => setShowUpgradeModal(true)}
                className="flex items-center gap-3 w-full px-2 py-1.5 rounded-md transition-all text-xs text-left group hover:bg-muted/50 text-muted-foreground/60 hover:text-muted-foreground"
            >
                <Icon className="w-4 h-4 shrink-0 opacity-50" />
                <span className="opacity-70">{label}</span>
                <div className="ml-auto flex items-center gap-1">
                    <Lock className="w-3 h-3 opacity-50" />
                    <PremiumBadge tier={requiredTier} size="xs" />
                </div>
            </button>
            <UpgradeModal
                open={showUpgradeModal}
                onOpenChange={setShowUpgradeModal}
                featureId={featureId}
                requiredTier={requiredTier}
            />
        </>
    );
}
