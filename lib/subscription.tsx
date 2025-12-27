"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useAuth } from "@/lib/auth-context";
import { db } from "@/lib/firebase";
import { doc, onSnapshot, setDoc, updateDoc, getDoc } from "firebase/firestore";
import { StripeTier } from "@/lib/stripe-config";
import { toast } from "sonner"; // Assuming sonner is used, or console.log/alert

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
    isLoading: boolean;
    isDemoMode: boolean;
    syncSubscription?: (email?: string) => Promise<boolean>;
}

const SubscriptionContext = createContext<SubscriptionContextValue | null>(
    null
);

// Provider component
export function SubscriptionProvider({ children }: { children: ReactNode }) {
    const { user, isLoading: authLoading } = useAuth();
    const [tier, setTierState] = useState<SubscriptionTier>("free");
    const [credits, setCredits] = useState(10);
    const [loading, setLoading] = useState(true);
    const [isDemoMode, setIsDemoMode] = useState(false);

    // Sync with Firestore for logged-in users
    useEffect(() => {
        if (!user) {
            setLoading(false);
            setIsDemoMode(true);
            return;
        }

        setIsDemoMode(false);
        const userRef = doc(db, "users", user.uid);

        const unsubscribe = onSnapshot(userRef, (docSnapshot) => {
            if (docSnapshot.exists()) {
                const data = docSnapshot.data();
                if (data.subscriptionTier) {
                    setTierState(data.subscriptionTier as SubscriptionTier);
                }
                if (typeof data.credits === "number") {
                    setCredits(data.credits);
                }
            } else {
                // Create document if it doesn't exist
                setDoc(userRef, { subscriptionTier: "free", credits: 10 }, { merge: true });
            }
            setLoading(false);
        }, (error) => {
            console.error("Firestore subscription sync error:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user]);

    // Check for Stripe Session ID in URL (Verification Flow)
    useEffect(() => {
        if (typeof window === "undefined") return;

        const handleVerification = async () => {
            const params = new URLSearchParams(window.location.search);
            const sessionId = params.get("session_id");

            if (sessionId) {
                try {
                    // Verify with our backend
                    const response = await fetch(`/api/stripe/verify?session_id=${sessionId}`);
                    const data = await response.json();

                    if (data.success && data.tier) {
                        const verifiedTier = data.tier as SubscriptionTier;

                        if (user) {
                            // Update Firestore for authenticated user
                            const userRef = doc(db, "users", user.uid);
                            await setDoc(userRef, {
                                subscriptionTier: verifiedTier,
                                subscriptionStatus: 'active',
                                stripeSubscriptionId: data.subscriptionId,
                                lastUpdated: new Date()
                            }, { merge: true });

                            alert(`Successfully upgraded to ${verifiedTier}!`);
                        } else {
                            // Demo user - just update state (not persistent)
                            setTierState(verifiedTier);
                            setIsDemoMode(true);
                            alert(`Successfully upgraded to ${verifiedTier} (Demo Mode)`);
                        }

                        // Remove query param
                        const newUrl = window.location.pathname;
                        window.history.replaceState({}, "", newUrl);
                    }
                } catch (error) {
                    console.error("Verification failed:", error);
                    alert("Failed to verify subscription. Please contact support.");
                }
            }
        };

        handleVerification();
    }, [user]);

    const setTier = async (newTier: SubscriptionTier) => {
        if (user) {
            // In a real app, you wouldn't allow setting tier directly without payment
            // checking if this is just for demo/dev purposes or admin override
            // For now, allow it but log it, or treat as update for free tier
            if (newTier === "free") {
                const userRef = doc(db, "users", user.uid);
                await updateDoc(userRef, { subscriptionTier: "free" });
            } else {
                console.warn("Direct tier update blocked for persistent user. Must verify payment.");
                // Optionally allow for dev testing:
                // const userRef = doc(db, "users", user.uid);
                // await updateDoc(userRef, { subscriptionTier: newTier });
            }
        } else {
            // For guest/demo users, allow local state update
            setTierState(newTier);
        }
    };

    // Sync subscription from Stripe endpoint
    const syncSubscription = async (overrideEmail?: string) => {
        const emailToSync = overrideEmail || user?.email;
        if (!emailToSync) return false;

        try {
            setLoading(true);
            const response = await fetch('/api/stripe/sync', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: emailToSync })
            });

            const data = await response.json();

            if (data.active && data.tier && user) {
                // Update Firestore
                const userRef = doc(db, "users", user.uid);
                await setDoc(userRef, {
                    subscriptionTier: data.tier,
                    subscriptionStatus: 'active',
                    stripeSubscriptionId: data.subscriptionId,
                    stripeCustomerId: data.customerId,
                    lastSync: new Date()
                }, { merge: true });

                toast.success(`Subscription synced! Active plan: ${TIER_INFO[data.tier as SubscriptionTier].name}`);
                return true;
            } else if (data.unknownPrice) {
                toast.error(`Found subscription (${data.priceId}) but it doesn't match any known plan.`);
                console.warn("Unknown price ID:", data.priceId);
                return false;
            } else {
                toast.error("No active subscription found on Stripe.");
                return false;
            }
        } catch (error) {
            console.error("Sync error:", error);
            toast.error("Failed to sync subscription");
            return false;
        } finally {
            setLoading(false);
        }
    };

    const value: SubscriptionContextValue = {
        tier,
        setTier,
        hasAccess: (requiredTier) => hasAccess(tier, requiredTier),
        canAccessFeature: (featureId) => canAccessFeature(tier, featureId),
        credits,
        useCredits: (amount) => {
            if (credits >= amount) {
                // Optimistic update
                setCredits((c) => c - amount);
                if (user) {
                    // Sync to DB
                    const userRef = doc(db, "users", user.uid);
                    updateDoc(userRef, { credits: credits - amount });
                }
                return true;
            }
            return false;
        },
        isLoading: loading || authLoading,
        isDemoMode,
        syncSubscription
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
            isLoading: false,
            isDemoMode: false,
            syncSubscription: async (email?: string) => false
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
