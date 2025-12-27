"use client";

import { createContext, useContext, useState, ReactNode } from "react";

// Subscription tier definitions
export type SubscriptionTier = "free" | "pro" | "business" | "enterprise";

export interface SubscriptionFeature {
    id: string;
    name: string;
    description: string;
    tier: SubscriptionTier;
    icon?: string;
}

// Feature definitions with required tiers
export const PREMIUM_FEATURES: Record<string, SubscriptionFeature> = {
    // Export features
    export4K: {
        id: "export4K",
        name: "4K Export",
        description: "Export screenshots in 4K resolution (3840×2160)",
        tier: "pro",
        icon: "📸",
    },
    export8K: {
        id: "export8K",
        name: "8K Export",
        description: "Export screenshots in 8K resolution (7680×4320)",
        tier: "business",
        icon: "🖼️",
    },
    videoExport: {
        id: "videoExport",
        name: "Video Export",
        description: "Export 360° turntable videos",
        tier: "pro",
        icon: "🎬",
    },
    video4K: {
        id: "video4K",
        name: "4K Video Export",
        description: "Export videos in 4K resolution",
        tier: "business",
        icon: "📹",
    },
    noWatermark: {
        id: "noWatermark",
        name: "Remove Watermark",
        description: "Export without ConfigureX branding",
        tier: "pro",
        icon: "✨",
    },
    // 3D features
    exportGLB: {
        id: "exportGLB",
        name: "GLB Export",
        description: "Download 3D model in GLB format",
        tier: "pro",
        icon: "📦",
    },
    exportOBJ: {
        id: "exportOBJ",
        name: "OBJ Export",
        description: "Download 3D model in OBJ format",
        tier: "pro",
        icon: "📦",
    },
    aiTextures: {
        id: "aiTextures",
        name: "AI Textures",
        description: "Generate textures using AI",
        tier: "pro",
        icon: "🤖",
    },
    hdriLibrary: {
        id: "hdriLibrary",
        name: "Premium HDRIs",
        description: "Access premium environment maps",
        tier: "pro",
        icon: "🌅",
    },
    // Advanced features
    batchRender: {
        id: "batchRender",
        name: "Batch Rendering",
        description: "Queue multiple renders at once",
        tier: "business",
        icon: "📚",
    },
    animations: {
        id: "animations",
        name: "Animation Timeline",
        description: "Create keyframe animations",
        tier: "business",
        icon: "🎞️",
    },
    collaboration: {
        id: "collaboration",
        name: "Team Collaboration",
        description: "Share and comment on projects",
        tier: "business",
        icon: "👥",
    },
    whiteLabel: {
        id: "whiteLabel",
        name: "White Label",
        description: "Custom branding for embeds",
        tier: "enterprise",
        icon: "🏷️",
    },
    customDomain: {
        id: "customDomain",
        name: "Custom Domain",
        description: "Use your own domain",
        tier: "enterprise",
        icon: "🌐",
    },
    apiAccess: {
        id: "apiAccess",
        name: "API Access",
        description: "Programmatic access to renders",
        tier: "business",
        icon: "⚡",
    },
};

// Tier hierarchy (higher index = higher tier)
const TIER_HIERARCHY: SubscriptionTier[] = [
    "free",
    "pro",
    "business",
    "enterprise",
];

// Tier display info
export const TIER_INFO: Record<
    SubscriptionTier,
    { name: string; color: string; price: string }
> = {
    free: { name: "Free", color: "gray", price: "€0/mo" },
    pro: { name: "Pro", color: "blue", price: "€59/mo" },
    business: { name: "Business", color: "purple", price: "€99/mo" },
    enterprise: { name: "Enterprise", color: "gold", price: "Custom" },
};

// Check if user tier has access to a feature tier
export function hasAccess(
    userTier: SubscriptionTier,
    requiredTier: SubscriptionTier
): boolean {
    const userIndex = TIER_HIERARCHY.indexOf(userTier);
    const requiredIndex = TIER_HIERARCHY.indexOf(requiredTier);
    return userIndex >= requiredIndex;
}

// Check if a specific feature is accessible
export function canAccessFeature(
    userTier: SubscriptionTier,
    featureId: string
): boolean {
    const feature = PREMIUM_FEATURES[featureId];
    if (!feature) return true;
    return hasAccess(userTier, feature.tier);
}

// Subscription context
interface SubscriptionContextValue {
    tier: SubscriptionTier;
    setTier: (tier: SubscriptionTier) => void;
    hasAccess: (requiredTier: SubscriptionTier) => boolean;
    canAccessFeature: (featureId: string) => boolean;
    credits: number;
    useCredits: (amount: number) => boolean;
}

const SubscriptionContext = createContext<SubscriptionContextValue | null>(
    null
);

// Provider component
export function SubscriptionProvider({children}: { children: ReactNode }) {
    const [tier, setTier] = useState<SubscriptionTier>("free");
    const [credits, setCredits] = useState(10);

    const value: SubscriptionContextValue = {
        tier,
        setTier,
        hasAccess: (requiredTier) => hasAccess(tier, requiredTier),
        canAccessFeature: (featureId) => canAccessFeature(tier, featureId),
        credits,
        useCredits: (amount) => {
            if (credits >= amount) {
                setCredits((c) => c - amount);
                return true;
            }
            return false;
        },
    };

    return (
        <SubscriptionContext.Provider value={value}>
        {children}
        </SubscriptionContext.Provider>
  );
}

// Hook to access subscription context
export function useSubscription() {
    const context = useContext(SubscriptionContext);
    if (!context) {
        return {
            tier: "free" as SubscriptionTier,
            setTier: () => { },
            hasAccess: () => false,
            canAccessFeature: () => false,
            credits: 0,
            useCredits: () => false,
        };
    }
    return context;
}

// Get the tier badge color class
export function getTierColorClass(tier: SubscriptionTier): string {
    switch (tier) {
        case "pro":
            return "bg-blue-500/10 text-blue-500 border-blue-500/20";
        case "business":
            return "bg-purple-500/10 text-purple-500 border-purple-500/20";
        case "enterprise":
            return "bg-amber-500/10 text-amber-500 border-amber-500/20";
        default:
            return "bg-gray-500/10 text-gray-500 border-gray-500/20";
    }
}
