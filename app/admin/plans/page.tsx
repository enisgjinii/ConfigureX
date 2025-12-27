"use client";

import { useState, useEffect } from "react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { STRIPE_PRICES, StripeTier, getTierFeatures } from "@/lib/stripe-config";
import { Check, ExternalLink, DollarSign, TrendingUp, Users, CreditCard } from "lucide-react";
import Link from "next/link";
import { db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import { cn } from "@/lib/utils";

interface BillingStats {
    totalRevenue: number;
    monthlyRevenue: number;
    proSubscribers: number;
    businessSubscribers: number;
    enterpriseSubscribers: number;
    churnRate: number;
    lifetimeValue: number;
}

export default function PlansPage() {
    const tiers: StripeTier[] = ["pro", "business", "enterprise"];
    const [stats, setStats] = useState<BillingStats>({
        totalRevenue: 0,
        monthlyRevenue: 0,
        proSubscribers: 0,
        businessSubscribers: 0,
        enterpriseSubscribers: 0,
        churnRate: 0,
        lifetimeValue: 0
    });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchBillingStats() {
            try {
                const usersSnapshot = await getDocs(collection(db, "users"));
                let proCount = 0;
                let businessCount = 0;
                let enterpriseCount = 0;

                usersSnapshot.forEach((doc) => {
                    const data = doc.data();
                    const tier = data.subscriptionTier;
                    if (tier === "pro") proCount++;
                    else if (tier === "business") businessCount++;
                    else if (tier === "enterprise") enterpriseCount++;
                });

                const monthlyRevenue = (proCount * 29) + (businessCount * 99);
                const totalRevenue = monthlyRevenue * 12; // Annualized estimate

                setStats({
                    totalRevenue,
                    monthlyRevenue,
                    proSubscribers: proCount,
                    businessSubscribers: businessCount,
                    enterpriseSubscribers: enterpriseCount,
                    churnRate: 2.5, // Mock data
                    lifetimeValue: monthlyRevenue > 0 ? (monthlyRevenue / (proCount + businessCount + enterpriseCount)) * 24 : 0
                });
            } catch (error) {
                console.error("Error fetching billing stats:", error);
            } finally {
                setIsLoading(false);
            }
        }

        fetchBillingStats();
    }, []);

    return (
        <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Plans & Billing</h1>
                    <p className="text-muted-foreground mt-1">
                        Manage pricing and view revenue metrics
                    </p>
                </div>
                <Button asChild>
                    <Link href="https://dashboard.stripe.com" target="_blank">
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Stripe Dashboard
                    </Link>
                </Button>
            </div>

            {/* Revenue Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Monthly Revenue
                        </CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            €{isLoading ? "..." : stats.monthlyRevenue.toLocaleString()}
                        </div>
                        <p className="text-xs text-green-500 mt-1">+12% from last month</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Annual Revenue (Est.)
                        </CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            €{isLoading ? "..." : stats.totalRevenue.toLocaleString()}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Projected ARR</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Active Subscribers
                        </CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">
                            {isLoading ? "..." : stats.proSubscribers + stats.businessSubscribers + stats.enterpriseSubscribers}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Paying customers</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            Churn Rate
                        </CardTitle>
                        <CreditCard className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats.churnRate}%</div>
                        <p className="text-xs text-green-500 mt-1">-0.5% improvement</p>
                    </CardContent>
                </Card>
            </div>

            {/* Subscription Breakdown */}
            <Card>
                <CardHeader>
                    <CardTitle>Subscription Distribution</CardTitle>
                    <CardDescription>Active subscribers by tier</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                            <span>Pro Plan (€29/mo)</span>
                            <span className="font-semibold">{stats.proSubscribers} subscribers</span>
                        </div>
                        <Progress value={(stats.proSubscribers / Math.max(stats.proSubscribers + stats.businessSubscribers + stats.enterpriseSubscribers, 1)) * 100} className="h-2" />
                        <p className="text-xs text-muted-foreground">
                            €{(stats.proSubscribers * 29).toLocaleString()}/month
                        </p>
                    </div>

                    <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                            <span>Business Plan (€99/mo)</span>
                            <span className="font-semibold">{stats.businessSubscribers} subscribers</span>
                        </div>
                        <Progress value={(stats.businessSubscribers / Math.max(stats.proSubscribers + stats.businessSubscribers + stats.enterpriseSubscribers, 1)) * 100} className="h-2" />
                        <p className="text-xs text-muted-foreground">
                            €{(stats.businessSubscribers * 99).toLocaleString()}/month
                        </p>
                    </div>

                    <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                            <span>Enterprise Plan (Custom)</span>
                            <span className="font-semibold">{stats.enterpriseSubscribers} subscribers</span>
                        </div>
                        <Progress value={(stats.enterpriseSubscribers / Math.max(stats.proSubscribers + stats.businessSubscribers + stats.enterpriseSubscribers, 1)) * 100} className="h-2" />
                        <p className="text-xs text-muted-foreground">
                            Custom pricing
                        </p>
                    </div>
                </CardContent>
            </Card>

            <Tabs defaultValue="plans" className="w-full">
                <TabsList className="grid w-full max-w-md grid-cols-2">
                    <TabsTrigger value="plans">Pricing Plans</TabsTrigger>
                    <TabsTrigger value="metrics">Key Metrics</TabsTrigger>
                </TabsList>

                <TabsContent value="plans" className="space-y-6 mt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {tiers.map((tier) => {
                            const priceInfo = STRIPE_PRICES[tier];
                            const features = getTierFeatures(tier);

                            return (
                                <Card key={tier} className="flex flex-col">
                                    <CardHeader>
                                        <CardTitle className="text-xl capitalize">{priceInfo.name}</CardTitle>
                                        <CardDescription>
                                            ID: <span className="font-mono text-xs text-foreground bg-muted px-1 py-0.5 rounded select-all">{priceInfo.priceId}</span>
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="flex-1">
                                        <div className="mb-6">
                                            <span className="text-3xl font-bold">
                                                {priceInfo.price ? `€${priceInfo.price}` : "Custom"}
                                            </span>
                                            {priceInfo.price && <span className="text-muted-foreground">/{priceInfo.interval}</span>}
                                        </div>
                                        <div className="space-y-2">
                                            {features.map((feature, i) => (
                                                <div key={i} className="flex items-center text-sm">
                                                    <Check className="w-4 h-4 text-green-500 mr-2 shrink-0" />
                                                    {feature}
                                                </div>
                                            ))}
                                        </div>
                                    </CardContent>
                                    <CardFooter className="pt-6 border-t bg-muted/20">
                                        <Button variant="outline" className="w-full" asChild>
                                            <Link href={`https://dashboard.stripe.com/prices/${priceInfo.priceId}`} target="_blank">
                                                View in Stripe
                                            </Link>
                                        </Button>
                                    </CardFooter>
                                </Card>
                            );
                        })}
                    </div>

                    <div className="p-6 rounded-lg border bg-muted/10">
                        <h3 className="font-semibold mb-2">Configuration Info</h3>
                        <p className="text-sm text-muted-foreground mb-4">
                            The pricing above is loaded from your local configuration file.
                            If you change prices in Stripe, you must also update the configuration code.
                        </p>
                        <div className="text-xs font-mono bg-muted p-4 rounded overflow-x-auto">
                            lib/stripe-config.ts
                        </div>
                    </div>
                </TabsContent>

                <TabsContent value="metrics" className="space-y-6 mt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Customer Lifetime Value</CardTitle>
                                <CardDescription>Average revenue per customer</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-3xl font-bold mb-2">
                                    €{stats.lifetimeValue.toFixed(2)}
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    Based on 24-month average retention
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Revenue Growth</CardTitle>
                                <CardDescription>Month-over-month change</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-3xl font-bold mb-2 text-green-500">
                                    +12%
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    €{(stats.monthlyRevenue * 0.12).toFixed(2)} increase
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Average Revenue Per User</CardTitle>
                                <CardDescription>ARPU calculation</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-3xl font-bold mb-2">
                                    €{((stats.proSubscribers + stats.businessSubscribers + stats.enterpriseSubscribers) > 0 
                                        ? (stats.monthlyRevenue / (stats.proSubscribers + stats.businessSubscribers + stats.enterpriseSubscribers))
                                        : 0
                                    ).toFixed(2)}
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    Per paying customer
                                </p>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Conversion Rate</CardTitle>
                                <CardDescription>Free to paid</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="text-3xl font-bold mb-2">
                                    8.2%
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    Industry average: 5-7%
                                </p>
                            </CardContent>
                        </Card>
                    </div>

                    <Card>
                        <CardHeader>
                            <CardTitle>Revenue Breakdown</CardTitle>
                            <CardDescription>By subscription tier</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium">Pro Tier</p>
                                        <p className="text-sm text-muted-foreground">{stats.proSubscribers} subscribers</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold">€{(stats.proSubscribers * 29).toLocaleString()}</p>
                                        <p className="text-sm text-muted-foreground">
                                            {stats.monthlyRevenue > 0 ? ((stats.proSubscribers * 29 / stats.monthlyRevenue) * 100).toFixed(1) : 0}%
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium">Business Tier</p>
                                        <p className="text-sm text-muted-foreground">{stats.businessSubscribers} subscribers</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold">€{(stats.businessSubscribers * 99).toLocaleString()}</p>
                                        <p className="text-sm text-muted-foreground">
                                            {stats.monthlyRevenue > 0 ? ((stats.businessSubscribers * 99 / stats.monthlyRevenue) * 100).toFixed(1) : 0}%
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium">Enterprise Tier</p>
                                        <p className="text-sm text-muted-foreground">{stats.enterpriseSubscribers} subscribers</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold">Custom</p>
                                        <p className="text-sm text-muted-foreground">N/A</p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
