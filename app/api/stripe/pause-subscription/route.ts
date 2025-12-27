import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: NextRequest) {
    try {
        const { subscriptionId, action } = await req.json();

        if (!subscriptionId) {
            return NextResponse.json(
                { error: "Subscription ID is required" },
                { status: 400 }
            );
        }

        if (!["pause", "resume"].includes(action)) {
            return NextResponse.json(
                { error: "Action must be 'pause' or 'resume'" },
                { status: 400 }
            );
        }

        let subscription;

        if (action === "pause") {
            // Pause the subscription at the end of the current period
            subscription = await stripe.subscriptions.update(subscriptionId, {
                pause_collection: {
                    behavior: "mark_uncollectible",
                },
            });
        } else {
            // Resume the subscription
            subscription = await stripe.subscriptions.update(subscriptionId, {
                pause_collection: null as any, // Remove pause
            });
        }

        return NextResponse.json({
            success: true,
            subscription: {
                id: subscription.id,
                status: subscription.status,
                pauseCollection: subscription.pause_collection,
            },
        });
    } catch (error: any) {
        console.error("Subscription pause/resume error:", error);
        return NextResponse.json(
            { error: error.message || "Failed to update subscription" },
            { status: 500 }
        );
    }
}
