import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { subscriptionId, cancelReason, feedback } = body;

        if (!subscriptionId) {
            return NextResponse.json(
                { error: "Subscription ID is required" },
                { status: 400 }
            );
        }

        // Cancel the subscription at period end (don't immediately terminate)
        const subscription = await stripe.subscriptions.update(subscriptionId, {
            cancel_at_period_end: true,
            cancellation_details: {
                comment: feedback || undefined,
                feedback: cancelReason || undefined,
            },
        });

        return NextResponse.json({
            success: true,
            cancelAtPeriodEnd: subscription.cancel_at_period_end,
            currentPeriodEnd: subscription.current_period_end,
        });
    } catch (error: any) {
        console.error("Error canceling subscription:", error);
        return NextResponse.json(
            { error: error.message || "Failed to cancel subscription" },
            { status: 500 }
        );
    }
}
