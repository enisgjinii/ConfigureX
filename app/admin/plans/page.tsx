"use client";

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { STRIPE_PRICES, StripeTier, getTierFeatures } from "@/lib/stripe-config";
import { Check, ExternalLink } from "lucide-react";
import Link from "next/link";

export default function PlansPage() {
    const tiers: StripeTier[] = ["pro", "business", "enterprise"];

    return (
        <div className="p-6 lg:p-8 max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold">Plans & Billing</h1>
                    <p className="text-muted-foreground mt-1">
                        View current pricing configuration from Stripe
                    </p>
                </div>
                <Button asChild>
                    <Link href="https://dashboard.stripe.com" target="_blank">
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Open Stripe Dashboard
                    </Link>
                </Button>
            </div>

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
                                    <Link href={`https://dashboard.stripe.com/products/${priceInfo.priceId}`} target="_blank">
                                        View in Stripe
                                    </Link>
                                </Button>
                            </CardFooter>
                        </Card>
                    );
                })}
            </div>

            <div className="mt-12 p-6 rounded-lg border bg-muted/10">
                <h3 className="font-semibold mb-2">Configuration Info</h3>
                <p className="text-sm text-muted-foreground mb-4">
                    The pricing above is loaded from your local configuration file.
                    If you change prices in Stripe, you must also update the configuration code.
                </p>
                <div className="text-xs font-mono bg-muted p-4 rounded overflow-x-auto">
                    lib/stripe-config.ts
                </div>
            </div>
        </div>
    );
}
