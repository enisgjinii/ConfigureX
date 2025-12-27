"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import {
    SubscriptionTier,
    PREMIUM_FEATURES,
    TIER_INFO,
    getTierColorClass,
    useSubscription,
} from "@/lib/subscription";
import { useAuth } from "@/lib/auth-context";
import { STRIPE_PRICES, getFormattedPrice } from "@/lib/stripe-config";
import {
    Check,
    Sparkles,
    Zap,
    Crown,
    ArrowRight,
    X,
    Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface UpgradeModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    featureId?: string;
    requiredTier?: SubscriptionTier;
}

const TIER_FEATURES: Record<SubscriptionTier, string[]> = {
    free: [
        "3 Active Projects",
        "Standard Resolution Exports",
        "Basic Templates",
        "Community Support",
    ],
    pro: [...STRIPE_PRICES.pro.features],
    business: [...STRIPE_PRICES.business.features],
    enterprise: [...STRIPE_PRICES.enterprise.features],
};

const TIER_ICONS: Record<SubscriptionTier, React.ElementType> = {
    free: Zap,
    pro: Sparkles,
    business: Crown,
    enterprise: Crown,
};

export function UpgradeModal({
    open,
    onOpenChange,
    featureId,
    requiredTier = "pro",
}: UpgradeModalProps) {
    const { tier: currentTier, setTier } = useSubscription();
    const { user } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const feature = featureId ? PREMIUM_FEATURES[featureId] : null;
    const tierInfo = TIER_INFO[requiredTier];
    const TierIcon = TIER_ICONS[requiredTier];

    // Get price from Stripe config
    const stripePrice = requiredTier !== "free" ? STRIPE_PRICES[requiredTier as keyof typeof STRIPE_PRICES] : null;
    const displayPrice = stripePrice ? getFormattedPrice(requiredTier as keyof typeof STRIPE_PRICES) : "Free";

    // Handle real Stripe checkout
    const handleStripeCheckout = async () => {
        if (requiredTier === "free") return;

        setIsLoading(true);
        setError(null);

        try {
            const response = await fetch("/api/stripe/checkout", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    tier: requiredTier,
                    customerEmail: user?.email,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Failed to create checkout session");
            }

            // Handle enterprise contact redirect
            if (data.mode === "contact") {
                window.location.href = data.redirectUrl;
                return;
            }

            // Redirect to Stripe Checkout
            if (data.url) {
                window.location.href = data.url;
            }
        } catch (err: any) {
            console.error("Checkout error:", err);
            setError(err.message);

            // Fallback to demo mode if Stripe fails
            console.log("Falling back to demo mode");
        } finally {
            setIsLoading(false);
        }
    };

    // Demo mode upgrade (fallback)
    const handleDemoUpgrade = () => {
        setTier(requiredTier);
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-xl p-0 overflow-hidden bg-background border-border">
                {/* Header with gradient */}
                <div className="relative p-6 pb-4 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent">
                    <div className="absolute top-4 right-4">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-full"
                            onClick={() => onOpenChange(false)}
                        >
                            <X className="w-4 h-4" />
                        </Button>
                    </div>

                    <div className="flex items-start gap-4">
                        <div
                            className={cn(
                                "w-14 h-14 rounded-2xl flex items-center justify-center",
                                "bg-primary/10 border border-primary/20"
                            )}
                        >
                            <TierIcon className="w-7 h-7 text-primary" />
                        </div>
                        <div>
                            <DialogTitle className="text-xl font-bold mb-1">
                                Upgrade to {tierInfo.name}
                            </DialogTitle>
                            <DialogDescription className="text-sm">
                                {feature
                                    ? `Unlock "${feature.name}" and more premium features.`
                                    : "Unlock powerful features to supercharge your workflow."}
                            </DialogDescription>
                        </div>
                    </div>

                    {/* Feature highlight */}
                    {feature && (
                        <div className="mt-4 p-3 rounded-lg bg-background/80 border border-border/50">
                            <div className="flex items-center gap-2 text-sm">
                                <span className="text-lg">{feature.icon}</span>
                                <span className="font-semibold">{feature.name}</span>
                                <span
                                    className={cn(
                                        "ml-auto px-2 py-0.5 rounded text-[10px] font-bold border",
                                        getTierColorClass(requiredTier)
                                    )}
                                >
                                    {tierInfo.name}
                                </span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                                {feature.description}
                            </p>
                        </div>
                    )}
                </div>

                {/* Features list */}
                <div className="p-6 pt-2">
                    <h4 className="text-sm font-semibold text-muted-foreground mb-3">
                        What you will get with {tierInfo.name}:
                    </h4>
                    <div className="grid grid-cols-2 gap-2">
                        {TIER_FEATURES[requiredTier].map((f, i) => (
                            <div key={i} className="flex items-center gap-2 text-sm py-1">
                                <Check className="w-4 h-4 text-green-500 shrink-0" />
                                <span>{f}</span>
                            </div>
                        ))}
                    </div>

                    {/* Error message */}
                    {error && (
                        <div className="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-600">
                            {error}
                        </div>
                    )}

                    {/* Pricing */}
                    <div className="mt-6 p-4 rounded-xl bg-muted/30 border border-border/50 flex items-center justify-between">
                        <div>
                            <p className="text-2xl font-bold">{displayPrice}</p>
                            <p className="text-xs text-muted-foreground">
                                Cancel anytime • 14-day free trial
                            </p>
                        </div>
                        <div className="flex gap-2">
                            <Link href="/pricing">
                                <Button variant="outline" size="sm">
                                    Compare Plans
                                </Button>
                            </Link>
                            <Button
                                onClick={handleStripeCheckout}
                                disabled={isLoading}
                                className="gap-2"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        Upgrade Now
                                        <ArrowRight className="w-4 h-4" />
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>

                    {/* Demo mode fallback */}
                    <div className="mt-4 text-center">
                        <button
                            onClick={handleDemoUpgrade}
                            className="text-[10px] text-muted-foreground hover:text-foreground transition-colors"
                        >
                            🎮 Try Demo Mode (unlock features for this session)
                        </button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}

/**
 * Simple upgrade CTA button for inline use
 */
export function UpgradeButton({
    tier = "pro",
    size = "default",
    className,
}: {
    tier?: SubscriptionTier;
    size?: "sm" | "default" | "lg";
    className?: string;
}) {
    const [showModal, setShowModal] = useState(false);
    const tierInfo = TIER_INFO[tier];

    return (
        <>
            <Button
                onClick={() => setShowModal(true)}
                size={size}
                className={cn("gap-2", className)}
            >
                <Sparkles className="w-4 h-4" />
                Upgrade to {tierInfo.name}
            </Button>
            <UpgradeModal
                open={showModal}
                onOpenChange={setShowModal}
                requiredTier={tier}
            />
        </>
    );
}
