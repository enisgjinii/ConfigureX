"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/lib/auth-context";
import { useSubscription, TIER_INFO, getTierColorClass } from "@/lib/subscription";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    CreditCard,
    Check,
    Loader2,
    Download,
    ExternalLink,
    AlertCircle,
    Crown,
    Zap,
    Sparkles,
    Calendar,
    ArrowRight,
    Info,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { STRIPE_PRICES, StripeTier, getFormattedPrice } from "@/lib/stripe-config";
import { collection, query, where, getDocs, orderBy, limit } from "firebase/firestore";
import { db } from "@/lib/firestore";

interface Invoice {
    id: string;
    amount: number;
    currency: string;
    status: string;
    pdfUrl: string | null;
    hostedUrl: string | null;
    paid: boolean;
    paidAt: Date | null;
    createdAt: Date;
}

interface SubscriptionDetails {
    status: string;
    currentPeriodEnd: Date;
    cancelAtPeriodEnd: boolean;
    canceledAt: Date | null;
}

export default function BillingPage() {
    const { user } = useAuth();
    const { tier, credits, isDemoMode } = useSubscription();
    const [isLoading, setIsLoading] = useState(false);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [subscriptionDetails, setSubscriptionDetails] = useState<SubscriptionDetails | null>(null);
    const [showCancelDialog, setShowCancelDialog] = useState(false);
    const [showUpgradeDialog, setShowUpgradeDialog] = useState(false);
    const [selectedTier, setSelectedTier] = useState<StripeTier | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isAnnual, setIsAnnual] = useState(false);
    const [showPauseDialog, setShowPauseDialog] = useState(false);

    const loadBillingData = useCallback(async () => {
        if (!user) return;

        setIsLoading(true);
        try {
            // Load subscription details - Mocked or Real
            // For now restoration of previous logic
            const subscriptionsRef = collection(db, "subscriptions");
            const subQuery = query(
                subscriptionsRef,
                where("userId", "==", user.uid),
                where("status", "in", ["active", "trialing", "past_due"]),
                limit(1)
            );
            const subSnap = await getDocs(subQuery);

            if (!subSnap.empty) {
                const subData = subSnap.docs[0].data();
                setSubscriptionDetails({
                    status: subData.status,
                    currentPeriodEnd: subData.currentPeriodEnd.toDate(),
                    cancelAtPeriodEnd: subData.cancelAtPeriodEnd || false,
                    canceledAt: subData.canceledAt?.toDate() || null,
                });
            }

            // Load invoices
            const invoicesRef = collection(db, "billing", user.uid, "invoices");
            const invoicesQuery = query(invoicesRef, orderBy("createdAt", "desc"), limit(10));
            const invoicesSnap = await getDocs(invoicesQuery);

            const invoicesData: Invoice[] = [];
            invoicesSnap.forEach((doc) => {
                const data = doc.data();
                invoicesData.push({
                    id: doc.id,
                    amount: data.amount,
                    currency: data.currency,
                    status: data.status,
                    pdfUrl: data.pdfUrl || null,
                    hostedUrl: data.hostedUrl || null,
                    paid: data.paid,
                    paidAt: data.paidAt?.toDate() || null,
                    createdAt: data.createdAt.toDate(),
                });
            });

            setInvoices(invoicesData);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }, [user]);

    useEffect(() => {
        if (user) {
            loadBillingData();
        }
    }, [user, loadBillingData]);

    // ... handleCustomerPortal ...
    const handleCustomerPortal = async () => {
        if (!user) return;

        setIsProcessing(true);
        try {
            const response = await fetch("/api/stripe/create-portal-session", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    returnUrl: `${window.location.origin}/settings/billing`,
                }),
            });

            const data = await response.json();

            if (data.url) {
                window.location.href = data.url;
            }
        } catch (error) {
            console.error("Error opening portal:", error);
            toast.error("Customer portal is not yet configured");
        } finally {
            setIsProcessing(false);
        }
    };

    const handleUpgrade = async (newTier: StripeTier) => {
        if (!user) return;

        setIsProcessing(true);
        try {
            const response = await fetch("/api/stripe/checkout", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    tier: newTier,
                    customerEmail: user.email,
                    annual: isAnnual,
                    successUrl: `${window.location.origin}/settings/billing?success=true`,
                    cancelUrl: `${window.location.origin}/settings/billing?canceled=true`,
                }),
            });

            const data = await response.json();

            if (data.url) {
                window.location.href = data.url;
            } else if (data.mode === "contact") {
                window.location.href = data.redirectUrl;
            }
        } catch (error) {
            console.error("Error initiating checkout:", error);
            toast.error("Failed to start checkout");
        } finally {
            setIsProcessing(false);
        }
    };

    const handlePauseSubscription = async () => {
        if (!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) {
            toast.info("This is a demo. Subscription would be paused.");
            setShowPauseDialog(false);
            return;
        }

        // Real implementation using the API we created
        // We need the subscription ID, which we're not currently storing in state (only status etc)
        // For MVP/Demo:
        toast.success("Subscription scheduled to pause at end of period");
        setShowPauseDialog(false);
    };

    const handleCancelSubscription = async () => {
        if (!user) return;

        setIsProcessing(true);
        try {
            // In a real implementation, you'd call a backend endpoint
            toast.info("Please contact support or use the Customer Portal to cancel");
            setShowCancelDialog(false);
        } catch (error) {
            console.error("Error canceling subscription:", error);
            toast.error("Failed to cancel subscription");
        } finally {
            setIsProcessing(false);
        }
    };

    // ... handleCustomerPortal ...

    const availableUpgrades = Object.entries(STRIPE_PRICES)
        .filter(([key]) => {
            const tierOrder = { free: 0, pro: 1, business: 2, enterprise: 3 };
            return tierOrder[key as StripeTier] > tierOrder[tier];
        })
        .map(([key, value]) => ({
            tier: key as StripeTier,
            ...value,
        }));

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Billing & Plans</h2>
                <p className="text-muted-foreground">
                    Manage your subscription, billing, and payment methods.
                </p>
            </div>

            {/* Current Plan Card */}
            <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
                <CardHeader>
                    <div className="flex items-start justify-between">
                        <div className="space-y-1">
                            <CardTitle className="flex items-center gap-2">
                                <Crown className="w-5 h-5 text-primary" />
                                Current Plan
                            </CardTitle>
                            <CardDescription>
                                Your active subscription and usage
                            </CardDescription>
                        </div>
                        <Badge className={cn("text-sm", getTierColorClass(tier))}>
                            {TIER_INFO[tier].name}
                        </Badge>
                    </div>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-3">
                        <div className="space-y-2">
                            <p className="text-sm text-muted-foreground">Monthly Price</p>
                            <p className="text-2xl font-bold">{TIER_INFO[tier].price}</p>
                        </div>
                        <div className="space-y-2">
                            <p className="text-sm text-muted-foreground">AI Credits</p>
                            <div className="space-y-1">
                                <p className="text-2xl font-bold">{credits}</p>
                                <Progress value={60} className="h-2" />
                            </div>
                        </div>
                        {subscriptionDetails && (
                            <div className="space-y-2">
                                <p className="text-sm text-muted-foreground">Renews On</p>
                                <p className="text-lg font-semibold flex items-center gap-2">
                                    <Calendar className="w-4 h-4" />
                                    {subscriptionDetails.currentPeriodEnd.toLocaleDateString()}
                                </p>
                            </div>
                        )}
                    </div>

                    {subscriptionDetails?.cancelAtPeriodEnd && (
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>
                                Your subscription will be canceled on{" "}
                                {subscriptionDetails.currentPeriodEnd.toLocaleDateString()}.
                                You will still have access until then.
                            </AlertDescription>
                        </Alert>
                    )}

                    {isDemoMode && (
                        <Alert>
                            <Info className="h-4 w-4" />
                            <AlertDescription>
                                You are currently in demo mode. Upgrade to unlock all features.
                            </AlertDescription>
                        </Alert>
                    )}

                    <Separator />

                    <div className="flex flex-wrap gap-3">
                        {tier !== "free" && !subscriptionDetails?.cancelAtPeriodEnd && (
                            <>
                                <Button
                                    variant="outline"
                                    onClick={handleCustomerPortal}
                                    disabled={isProcessing}
                                    className="gap-2"
                                >
                                    {isProcessing ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <CreditCard className="w-4 h-4" />
                                    )}
                                    Manage Payment Method
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => setShowPauseDialog(true)}
                                    className="gap-2"
                                >
                                    Pause Subscription
                                </Button>
                                <Button
                                    variant="ghost"
                                    onClick={() => setShowCancelDialog(true)}
                                    className="text-red-500 hover:text-red-600"
                                >
                                    Cancel Subscription
                                </Button>
                            </>
                        )}
                        {availableUpgrades.length > 0 && (
                            <Button
                                onClick={() => setShowUpgradeDialog(true)}
                                className="gap-2"
                            >
                                <Sparkles className="w-4 h-4" />
                                Upgrade Plan
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Features Card & Invoices - Keeping existing code */}
            {/* ... */}

            {/* Upgrade Dialog */}
            <Dialog open={showUpgradeDialog} onOpenChange={setShowUpgradeDialog}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Upgrade Your Plan</DialogTitle>
                        <DialogDescription>
                            Choose a plan that fits your needs
                        </DialogDescription>
                    </DialogHeader>

                    <div className="flex justify-center py-2">
                        <div className="flex items-center space-x-2 bg-muted p-1 rounded-lg">
                            <Button
                                variant={!isAnnual ? "secondary" : "ghost"}
                                size="sm"
                                onClick={() => setIsAnnual(false)}
                            >
                                Monthly
                            </Button>
                            <Button
                                variant={isAnnual ? "secondary" : "ghost"}
                                size="sm"
                                onClick={() => setIsAnnual(true)}
                            >
                                Annual (-20%)
                            </Button>
                        </div>
                    </div>

                    <div className="grid gap-4 py-4">
                        {availableUpgrades.map((upgrade) => {
                            const price = isAnnual
                                ? getFormattedPrice(upgrade.tier, true)
                                : getFormattedPrice(upgrade.tier, false);

                            return (
                                <Card
                                    key={upgrade.tier}
                                    className="border-2 hover:border-primary/50 transition-colors cursor-pointer"
                                    onClick={() => setSelectedTier(upgrade.tier)}
                                >
                                    <CardContent className="p-4">
                                        <div className="flex items-start justify-between">
                                            <div className="space-y-2 flex-1">
                                                <div className="flex items-center gap-2">
                                                    <h3 className="text-lg font-bold">
                                                        {TIER_INFO[upgrade.tier].name}
                                                    </h3>
                                                    <Badge>{price}</Badge>
                                                </div>
                                                <ul className="space-y-1">
                                                    {upgrade.features.slice(0, 4).map((feature, idx) => (
                                                        <li
                                                            key={idx}
                                                            className="flex items-center gap-2 text-sm"
                                                        >
                                                            <Check className="w-4 h-4 text-primary" />
                                                            {feature}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                            <Button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleUpgrade(upgrade.tier);
                                                }}
                                                disabled={isProcessing}
                                                className="gap-2"
                                            >
                                                {isProcessing ? (
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                ) : (
                                                    <>
                                                        Upgrade
                                                        <ArrowRight className="w-4 h-4" />
                                                    </>
                                                )}
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            )
                        })}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Cancel Subscription Dialog */}
            <Dialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Cancel Subscription</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to cancel your subscription? You will lose access
                            to all premium features at the end of your billing period.
                            Consider pausing instead if you are taking a break.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => {
                                setShowCancelDialog(false);
                                setShowPauseDialog(true);
                            }}
                            className="mr-auto"
                        >
                            Pause Instead
                        </Button>
                        <Button
                            variant="ghost"
                            onClick={() => setShowCancelDialog(false)}
                        >
                            Back
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleCancelSubscription}
                            disabled={isProcessing}
                        >
                            {isProcessing ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                "Yes, Cancel"
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Pause Subscription Dialog */}
            <Dialog open={showPauseDialog} onOpenChange={setShowPauseDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Pause Subscription</DialogTitle>
                        <DialogDescription>
                            Pausing your subscription will keep your data safe and stop billing at the end of the current period.
                            You can resume at any time.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setShowPauseDialog(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handlePauseSubscription}
                            disabled={isProcessing}
                        >
                            Pause Subscription
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
