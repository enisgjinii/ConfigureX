"use client";

import { useState, useEffect } from "react";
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

    useEffect(() => {
        if (user) {
            loadBillingData();
        }
    }, [user]);

    const loadBillingData = async () => {
        if (!user) return;

        setIsLoading(true);
        try {
            // Load subscription details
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
            console.error("Error loading billing data:", error);
            toast.error("Failed to load billing data");
        } finally {
            setIsLoading(false);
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

    const handleCancelSubscription = async () => {
        if (!user) return;

        setIsProcessing(true);
        try {
            // In a real implementation, you'd call a backend endpoint to cancel via Stripe
            toast.info("Please contact support to cancel your subscription");
            setShowCancelDialog(false);
        } catch (error) {
            console.error("Error canceling subscription:", error);
            toast.error("Failed to cancel subscription");
        } finally {
            setIsProcessing(false);
        }
    };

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
                                You'll still have access until then.
                            </AlertDescription>
                        </Alert>
                    )}

                    {isDemoMode && (
                        <Alert>
                            <Info className="h-4 w-4" />
                            <AlertDescription>
                                You're currently in demo mode. Upgrade to unlock all features.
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

            {/* Features Card */}
            <Card>
                <CardHeader>
                    <CardTitle>Plan Features</CardTitle>
                    <CardDescription>
                        What's included in your {TIER_INFO[tier].name} plan
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <ul className="grid gap-2 md:grid-cols-2">
                        {STRIPE_PRICES[tier].features.map((feature, index) => (
                            <li key={index} className="flex items-start gap-2">
                                <Check className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                                <span className="text-sm">{feature}</span>
                            </li>
                        ))}
                    </ul>
                </CardContent>
            </Card>

            {/* Invoice History Card */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Download className="w-5 h-5" />
                        Invoice History
                    </CardTitle>
                    <CardDescription>
                        Download your past invoices and receipts
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="flex items-center justify-center py-8">
                            <Loader2 className="w-6 h-6 animate-spin text-primary" />
                        </div>
                    ) : invoices.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                            <p>No invoices yet</p>
                        </div>
                    ) : (
                        <div className="border rounded-lg">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Amount</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {invoices.map((invoice) => (
                                        <TableRow key={invoice.id}>
                                            <TableCell>
                                                {invoice.createdAt.toLocaleDateString()}
                                            </TableCell>
                                            <TableCell className="font-medium">
                                                {(invoice.amount / 100).toFixed(2)}{" "}
                                                {invoice.currency.toUpperCase()}
                                            </TableCell>
                                            <TableCell>
                                                <Badge
                                                    variant={
                                                        invoice.paid ? "default" : "destructive"
                                                    }
                                                >
                                                    {invoice.paid ? "Paid" : "Unpaid"}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    {invoice.pdfUrl && (
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            asChild
                                                        >
                                                            <a
                                                                href={invoice.pdfUrl}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="gap-1"
                                                            >
                                                                <Download className="w-4 h-4" />
                                                                PDF
                                                            </a>
                                                        </Button>
                                                    )}
                                                    {invoice.hostedUrl && (
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            asChild
                                                        >
                                                            <a
                                                                href={invoice.hostedUrl}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="gap-1"
                                                            >
                                                                <ExternalLink className="w-4 h-4" />
                                                                View
                                                            </a>
                                                        </Button>
                                                    )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Upgrade Dialog */}
            <Dialog open={showUpgradeDialog} onOpenChange={setShowUpgradeDialog}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Upgrade Your Plan</DialogTitle>
                        <DialogDescription>
                            Choose a plan that fits your needs
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        {availableUpgrades.map((upgrade) => (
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
                                                <Badge>{getFormattedPrice(upgrade.tier)}</Badge>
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
                        ))}
                    </div>
                </DialogContent>
            </Dialog>

            {/* Cancel Subscription Dialog */}
            <Dialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Cancel Subscription</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to cancel your subscription? You'll lose access
                            to all premium features at the end of your billing period.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setShowCancelDialog(false)}
                            disabled={isProcessing}
                        >
                            Keep Subscription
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
        </div>
    );
}
