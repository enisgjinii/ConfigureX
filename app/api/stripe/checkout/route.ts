import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { STRIPE_PRICES, STRIPE_ANNUAL_PRICES, StripeTier } from "@/lib/stripe-config";

// Initialize Stripe with secret key
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { tier, successUrl, cancelUrl, customerEmail, userId, annual, existingSubscriptionId } = body as {
            tier: StripeTier;
            successUrl?: string;
            cancelUrl?: string;
            customerEmail?: string;
            userId?: string;
            annual?: boolean;
            existingSubscriptionId?: string;
        };

        // Validate tier
        const prices = annual ? STRIPE_ANNUAL_PRICES : STRIPE_PRICES;
        if (!tier || !prices[tier]) {
            return NextResponse.json(
                { error: "Invalid subscription tier" },
                { status: 400 }
            );
        }

        const priceInfo = prices[tier];

        // For Enterprise tier, redirect to contact
        if (tier === "enterprise" && priceInfo.price === null) {
            return NextResponse.json({
                mode: "contact",
                redirectUrl: "/contact?inquiry=enterprise",
            });
        }

        // Get origin for redirect URLs
        const origin = request.headers.get("origin") || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

        // Handle upgrade with proration
        if (existingSubscriptionId) {
            // Update existing subscription with proration
            const subscription = await stripe.subscriptions.retrieve(existingSubscriptionId);

            const updatedSubscription = await stripe.subscriptions.update(existingSubscriptionId, {
                items: [{
                    id: subscription.items.data[0].id,
                    price: priceInfo.priceId,
                }],
                proration_behavior: "create_prorations", // Prorate the change
                metadata: {
                    tier,
                    userId: userId || "",
                    annual: annual ? "true" : "false",
                },
            });

            return NextResponse.json({
                mode: "upgrade",
                subscription: {
                    id: updatedSubscription.id,
                    status: updatedSubscription.status,
                },
            });
        }

        // Create or get customer
        let customerId: string | undefined;
        if (customerEmail) {
            // Check if customer already exists
            const existingCustomers = await stripe.customers.list({
                email: customerEmail,
                limit: 1,
            });

            if (existingCustomers.data.length > 0) {
                customerId = existingCustomers.data[0].id;

                // Update metadata if userId is provided
                if (userId) {
                    await stripe.customers.update(customerId, {
                        metadata: { userId },
                    });
                }
            }
        }

        // Create Stripe Checkout Session
        const session = await stripe.checkout.sessions.create({
            mode: "subscription",
            payment_method_types: ["card"],
            line_items: [
                {
                    price: priceInfo.priceId,
                    quantity: 1,
                },
            ],
            success_url: successUrl || `${origin}/studio?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: cancelUrl || `${origin}/studio?upgrade=cancelled`,
            customer: customerId,
            customer_email: customerId ? undefined : customerEmail,
            metadata: {
                tier,
                source: "configurex_studio",
                userId: userId || "",
                annual: annual ? "true" : "false",
            },
            subscription_data: {
                metadata: {
                    tier,
                    userId: userId || "",
                    annual: annual ? "true" : "false",
                },
            },
            customer_update: customerId ? {
                name: "auto",
                address: "auto",
            } : undefined,
            allow_promotion_codes: true,
        });

        return NextResponse.json({
            sessionId: session.id,
            url: session.url,
        });
    } catch (error: any) {
        console.error("Stripe checkout error:", error);
        return NextResponse.json(
            { error: error.message || "Failed to create checkout session" },
            { status: 500 }
        );
    }
}

// GET endpoint to retrieve prices for display
export async function GET() {
    try {
        const prices = {
            pro: {
                ...STRIPE_PRICES.pro,
                formattedPrice: `€${STRIPE_PRICES.pro.price}/mo`,
            },
            business: {
                ...STRIPE_PRICES.business,
                formattedPrice: `€${STRIPE_PRICES.business.price}/mo`,
            },
            enterprise: {
                ...STRIPE_PRICES.enterprise,
                formattedPrice: "Custom",
            },
        };

        return NextResponse.json({ prices });
    } catch (error: any) {
        console.error("Error fetching prices:", error);
        return NextResponse.json(
            { error: "Failed to fetch prices" },
            { status: 500 }
        );
    }
}
